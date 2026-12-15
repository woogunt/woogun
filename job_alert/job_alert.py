#!/usr/bin/env python3
"""채용공고 알리미.

사람인 · 잡코리아 · 고용24 에서 조건에 맞는 공고를 찾아
이전에 알린 적 없는 새 공고만 골라 보고서(마크다운)로 출력한다.

조건 (config.json 에서 변경 가능)
  - 지역: 울산
  - 직무: 지게차 (제목·요약·상세 내용 중 어디든)
  - 교대근무: 공고 상세페이지까지 열어서 '교대' 관련 문구 확인
  - 급여: 필터 없음 (표시만)

사용법
  python3 job_alert/job_alert.py            # 새 공고 찾고 seen.json 갱신
  python3 job_alert/job_alert.py --dry-run  # seen.json 갱신 없이 결과만 출력
  python3 job_alert/job_alert.py --all      # 이미 알린 공고까지 모두 출력
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from dataclasses import dataclass, field, asdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CONFIG_PATH = BASE_DIR / "config.json"
SEEN_PATH = BASE_DIR / "seen.json"
REPORT_PATH = BASE_DIR / "latest_report.md"

KST = timezone(timedelta(hours=9))
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0 Safari/537.36"
)


# ---------------------------------------------------------------- 공통 도구
def fetch(url: str, retries: int = 2) -> str:
    last = None
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ko-KR,ko;q=0.9"})
            with urllib.request.urlopen(req, timeout=30) as r:
                raw = r.read()
                charset = r.headers.get_content_charset() or "utf-8"
            return raw.decode(charset, errors="ignore")
        except Exception as e:  # 네트워크 오류는 재시도
            last = e
            time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"가져오기 실패: {url} ({last})")


def strip_tags(s: str) -> str:
    s = re.sub(r"<(script|style)\b.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s).replace("\xa0", " ")
    return re.sub(r"\s+", " ", s).strip()


@dataclass
class Job:
    site: str
    id: str
    title: str
    company: str = ""
    location: str = ""
    salary: str = ""
    url: str = ""
    deadline: str = ""
    shift: str = ""          # 상세에서 찾은 교대 관련 문구
    status: str = ""         # match / unknown / no
    extra: dict = field(default_factory=dict)

    @property
    def key(self) -> str:
        return f"{self.site}:{self.id}"


# ---------------------------------------------------------------- 사람인
def search_saramin(cfg: dict) -> list[Job]:
    q = urllib.parse.urlencode({
        "searchword": cfg["keyword"],
        "loc_mcd": cfg["saramin_loc_mcd"],
        "recruitPageCount": 100,
        "recruitSort": "reg_dt",
    })
    page = fetch(f"https://www.saramin.co.kr/zf_user/search/recruit?{q}")
    jobs = []
    for it in page.split('<div class="item_recruit"')[1:]:
        m = re.search(r'value="(\d+)"', it)
        t = re.search(r'class="job_tit">\s*<a[^>]*title="([^"]*)"', it, re.S)
        if not (m and t):
            continue
        cond = re.search(r'class="job_condition">(.*?)</div>', it, re.S)
        cond_txt = strip_tags(cond.group(1)) if cond else ""
        corp = re.search(r'class="corp_name">(.*?)</strong>', it, re.S)
        date = re.search(r'class="date">(.*?)</span>', it, re.S)
        sector = re.search(r'class="job_sector">(.*?)</div>', it, re.S)
        loc = re.search(r'class="job_condition">\s*<span>(.*?)</span>', it, re.S)
        sal = re.search(r"([\d,]+\s*(?:만원|원))", cond_txt)
        jid = m.group(1)
        jobs.append(Job(
            site="사람인", id=jid, title=html.unescape(t.group(1)).strip(),
            company=strip_tags(corp.group(1)) if corp else "",
            location=strip_tags(loc.group(1)) if loc else "",
            salary=sal.group(1) if sal else "",
            deadline=strip_tags(date.group(1)) if date else "",
            url=f"https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx={jid}",
            extra={"summary": cond_txt + " " + (strip_tags(sector.group(1)) if sector else "")},
        ))
    return jobs


def detail_saramin(job: Job) -> str:
    return strip_tags(fetch(f"https://www.saramin.co.kr/zf_user/jobs/relay/view-detail?rec_idx={job.id}"))


# ---------------------------------------------------------------- 잡코리아
REGION_RE = r"(?:서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주|전국)[^|]{0,15}"


def search_jobkorea(cfg: dict) -> list[Job]:
    jobs: dict[str, Job] = {}
    stext = f"{cfg['region_name']} {cfg['keyword']}"
    for page_no in range(1, cfg.get("jobkorea_pages", 4) + 1):
        q = urllib.parse.urlencode({"stext": stext, "Page_No": page_no})
        page = fetch(f"https://www.jobkorea.co.kr/Search/?{q}")
        occ = [(m.start(), m.group(1)) for m in re.finditer(r"Recruit/GI_Read/(\d+)", page)]
        order, first = [], {}
        for pos, g in occ:
            if g not in first:
                first[g] = pos
                order.append(g)
        if not order:
            break
        new_on_page = 0
        for i, gid in enumerate(order):
            end = first[order[i + 1]] if i + 1 < len(order) else first[gid] + 8000
            seg = page[first[gid]:end]
            title_m = re.search(r'data-sentry-component="Title"[^>]*>(.*?)</a>', seg, re.S)
            parts = [html.unescape(x).strip() for x in re.sub(r"<[^>]+>", "|", seg).split("|")]
            parts = [p for p in parts if p and not p.startswith(("Recruit/", '"', "<a"))]
            title = strip_tags(title_m.group(1)) if title_m else ""
            if not title:
                cands = [p for p in parts if p not in ("스크랩", "신입 지원 가능", "즉시 지원") and len(p) > 6]
                title = cands[0] if cands else ""
            if not title or gid in jobs:
                continue
            idx = parts.index(title) if title in parts else 0
            after = parts[idx + 1:]
            norm = lambda x: re.sub(r"\s+", "", x)
            company = next((p for p in after if p not in ("스크랩", "신입 지원 가능", "즉시 지원", "•")
                            and norm(p) != norm(title)), "")
            loc = next((p for p in after if re.fullmatch(REGION_RE, p)), "")
            sal = next((p for p in after if re.match(r"(연봉|월급|시급|일급|주급|건당)", p)), "")
            jobs[gid] = Job(
                site="잡코리아", id=gid, title=title, company=company, location=loc, salary=sal,
                url=f"https://www.jobkorea.co.kr/Recruit/GI_Read/{gid}",
                extra={"summary": " ".join(after[:8])},
            )
            new_on_page += 1
        if new_on_page == 0:
            break
    # 지역 확인: 목록 지역이나 제목에 울산이 있어야 함
    region = cfg["region_name"]
    return [j for j in jobs.values() if region in j.location or region in j.title]


def detail_jobkorea(job: Job) -> str:
    main = strip_tags(fetch(job.url))
    try:
        body = strip_tags(fetch(f"https://www.jobkorea.co.kr/Recruit/GI_Read_Comt_Ifrm?Gno={job.id}"))
    except Exception:
        body = ""
    return main + " " + body


# ---------------------------------------------------------------- 고용24
PROVINCE_RE = (r"(?:서울|부산|대구|인천|광주|대전|울산|세종)(?:광역시|특별시|특별자치시)\s"
               r"|(?:경기|강원|충청|전라|경상|제주)[가-힣]*도\s")


def search_work24(cfg: dict) -> list[Job]:
    jobs: dict[str, Job] = {}
    for page_no in range(1, cfg.get("work24_pages", 2) + 1):
        q = urllib.parse.urlencode({
            "srcKeyword": cfg["keyword"], "region": cfg["work24_region"],
            "resultCnt": 50, "pageIndex": page_no, "sortField": "DATE", "sortOrderBy": "DESC",
        })
        page = fetch(f"https://www.work24.go.kr/wk/a/b/1200/retriveDtlEmpSrchList.do?{q}")
        rows = re.findall(r'<tr[^>]*id="list\d+"[^>]*>(.*?)</tr>', page, re.S)
        if not rows:
            break
        for r in rows:
            link = re.search(r'href="(/wk/a/b/1500/empDetailAuthView\.do\?[^"]*wantedAuthNo=([A-Za-z0-9]+)[^"]*)"', r)
            if not link:
                continue
            wid = link.group(2)
            if wid in jobs:
                continue
            r2 = re.sub(r"<script\b.*?</script>", " ", r, flags=re.S)
            parts = [re.sub(r"\s+", " ", html.unescape(x)).strip() for x in re.sub(r"<[^>]+>", "|", r2).split("|")]
            parts = [p for p in parts if p]
            company = parts[0] if parts else ""
            try:
                stop = parts.index("고용24 입사지원 가능")
            except ValueError:
                stop = next((i for i, p in enumerate(parts) if p in ("해제됨", "요약보기")), 2)
            title = " ".join(parts[1:stop]).replace("( ", "(").replace(" )", ")")
            sal = next((p for p in parts if re.match(r"(연봉|월급|시급|일급)", p)), "")
            loc = next((p for p in parts if re.match(PROVINCE_RE, p)), "")
            dl = re.search(r"var date\s*=\s*'([\d-]+)'", r)
            jobs[wid] = Job(
                site="고용24", id=wid, title=title, company=company, location=loc, salary=sal,
                deadline=dl.group(1) if dl else "",
                url="https://www.work24.go.kr" + html.unescape(link.group(1)),
                extra={"summary": " ".join(parts)},
            )
    return list(jobs.values())


def detail_work24(job: Job) -> str:
    return strip_tags(fetch(job.url))


# ---------------------------------------------------------------- 판정
SITES = {
    "사람인": (search_saramin, detail_saramin),
    "잡코리아": (search_jobkorea, detail_jobkorea),
    "고용24": (search_work24, detail_work24),
}


def is_target(job: Job, cfg: dict) -> bool:
    """제목에 '지게차'가 있는 공고만 대상 (여러 직무를 한꺼번에 뽑는 공고 제외)."""
    return cfg["keyword"] in job.title


def in_region(job: Job, cfg: dict, detail: str = "") -> bool:
    """근무지에 울산이 포함돼야 함. 목록에 근무지가 없으면 제목·상세에서 확인."""
    region = cfg["region_name"]
    if job.location.strip(" -"):
        return region in job.location
    return region in job.title or region in detail


def classify(job: Job, detail: str, cfg: dict) -> None:
    head = f"{job.title} {job.extra.get('summary', '')}"
    text = f"{head} {detail}"
    if not is_target(job, cfg) or not in_region(job, cfg, detail):
        job.status = "no"
        return
    pat = re.compile(cfg["shift_regex"])
    hits = []
    for m in pat.finditer(text):
        snip = text[max(0, m.start() - 15): m.end() + 20].strip()
        if not re.search(cfg.get("shift_negative_regex", r"$^"), snip):
            hits.append(snip)
    if hits:
        job.status = "match"
        job.shift = hits[0]
    elif len(detail) < cfg.get("min_detail_chars", 400):
        # 상세가 이미지 등이라 글자를 거의 못 읽음 → 직접 확인 필요
        job.status = "unknown"
    else:
        job.status = "no"


def _safe_detail(detail_fn, job: Job) -> str:
    try:
        return detail_fn(job)
    except Exception:
        return ""


def annual_salary_max(text: str) -> float | None:
    """급여 문구를 연봉(만원)으로 환산. 범위면 최대값 기준. 판단 불가면 None.

    월급 ×12, 시급 ×209시간×12. 사람인처럼 종류 표기가 없으면
    '만원' 값이 1000 이상이면 연봉, 미만이면 월급 / '원' 값이 10만 미만이면 시급으로 본다.
    """
    if not text:
        return None
    t = text.replace(",", "")
    nums = [float(n) for n in re.findall(r"\d+(?:\.\d+)?", t)]
    if not nums:
        return None
    v = max(nums)
    is_manwon = "만원" in t or "만 원" in t
    if t.startswith("연봉"):
        return v if is_manwon else v / 10000
    if t.startswith("월급"):
        return (v if is_manwon else v / 10000) * 12
    if t.startswith("시급"):
        return v * 209 * 12 / 10000
    if t.startswith(("일급", "주급", "건당")):
        return None
    if is_manwon:
        return v if v >= 1000 else v * 12
    if v < 100000:                       # 'NN,NNN 원' → 시급
        return v * 209 * 12 / 10000
    return None                          # 일급 등


def run(args) -> int:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    seen = json.loads(SEEN_PATH.read_text(encoding="utf-8")) if SEEN_PATH.exists() else {}
    errors, found, checked, high = [], [], [], []
    high_min = cfg.get("high_salary_min_manwon", 4000)

    for site, (search, detail) in SITES.items():
        try:
            jobs = search(cfg)
        except Exception as e:
            errors.append(f"{site} 목록 실패: {e}")
            continue
        for job in jobs:
            # 고연봉 지게차 공고: 교대 여부와 상관없이 목록 급여만으로 판단 (상세 안 열어도 됨)
            if is_target(job, cfg):
                ann = annual_salary_max(job.salary)
                if (ann is not None and ann >= high_min and ("high:" + job.key not in seen or args.all)
                        and in_region(job, cfg, "" if job.location.strip(" -") else _safe_detail(detail, job))):
                    job.extra["annual"] = ann
                    high.append(job)
            if job.key in seen and not args.all:
                continue
            if not is_target(job, cfg) or (job.location.strip(" -") and not in_region(job, cfg)):
                job.status = "no"          # 상세를 열 필요도 없음
            else:
                try:
                    d = detail(job)
                except Exception as e:
                    if "404" in str(e):    # 삭제·마감된 공고: 기록만 하고 넘어감
                        job.status = "gone"
                        checked.append(job)
                        continue
                    errors.append(f"{site} 상세 실패({job.id}): {e}")
                    continue               # 기록하지 않음 → 다음 실행 때 다시 시도
                classify(job, d, cfg)
                time.sleep(cfg.get("delay_sec", 0.7))  # 사이트에 부담 주지 않도록
            checked.append(job)
            if job.status in ("match", "unknown"):
                found.append(job)

    now = datetime.now(KST)
    match = [j for j in found if j.status == "match"]
    unknown = [j for j in found if j.status == "unknown"]

    lines = [f"# 지게차 채용 알림 ({now:%Y-%m-%d %H:%M} KST)", "",
             f"조건: {cfg['region_name']} 근무 · 제목에 {cfg['keyword']} · 교대근무 / 급여 무관", "",
             f"새 공고 **{len(match)}건** (교대 확인) · 직접 확인 필요 {len(unknown)}건"
             f" · 연봉 {high_min:,}만원↑ 지게차 {len(high)}건", ""]

    def fmt(j: Job) -> list[str]:
        out = [f"- **[{j.site}] {j.title}**",
               f"  - {j.company} · {j.location or '-'} · 급여: {j.salary or '미표기/회사내규'}"
               + (f" · 마감: {j.deadline}" if j.deadline else "")]
        if j.shift:
            out.append(f"  - 교대: …{j.shift}…")
        out.append(f"  - {j.url}")
        return out

    if high:
        lines += [f"## 연봉 {high_min:,}만원 이상 지게차 공고 (교대 무관)", "",
                  "_월급×12, 시급×209시간×12로 환산 · 범위는 최대값 기준_", ""]
        for j in sorted(high, key=lambda x: -x.extra["annual"]):
            lines += fmt(j)
            lines[-1:-1] = [f"  - 환산 연봉 약 {j.extra['annual']:,.0f}만원"]
        lines.append("")
    if match:
        lines += ["## 교대근무 확인된 공고", ""]
        for j in match:
            lines += fmt(j)
        lines.append("")
    if unknown:
        lines += ["## 상세가 이미지라 교대 여부 직접 확인 필요", ""]
        for j in unknown:
            lines += fmt(j)
        lines.append("")
    if not found and not high:
        lines += ["오늘은 새로 올라온 조건 맞는 공고가 없습니다.", ""]
    if errors:
        lines += ["## 오류", ""] + [f"- {e}" for e in errors] + [""]

    report = "\n".join(lines)
    print(report)
    REPORT_PATH.write_text(report, encoding="utf-8")

    if not args.dry_run and not args.all:
        stamp = now.strftime("%Y-%m-%d")
        # 조건에 안 맞는 공고도 기록해서 다음 날 다시 열어보지 않음
        for j in checked:
            seen[j.key] = {"title": j.title, "status": j.status, "salary": j.salary, "checked": stamp}
        for j in high:
            seen["high:" + j.key] = {"title": j.title, "salary": j.salary, "checked": stamp}
        SEEN_PATH.write_text(json.dumps(seen, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")

    summary = {"new_match": len(match), "new_unknown": len(unknown), "new_high_salary": len(high),
               "errors": len(errors)}
    print("\nSUMMARY " + json.dumps(summary, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="seen.json 을 갱신하지 않음")
    ap.add_argument("--all", action="store_true", help="이미 알린 공고까지 모두 출력")
    sys.exit(run(ap.parse_args()))
