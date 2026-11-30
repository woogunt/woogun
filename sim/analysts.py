"""애널리스트 5명의 종목 분석 회의.

사용: python3 analysts.py ask 005930.KS   # 새로 물어본 종목: 첫 결과를 asks.json에 저장
      python3 analysts.py show 005930.KS  # 저장 없이 지금 결과만 출력
각자 다른 방법으로 매수/보류/매도를 낸 뒤 다수결(매수와 매도가 같으면 보류).
규칙 근거는 oversold.py, backtest.py, intramonth.py 결과. 투자 권유가 아님.
"""
import json, sys, pathlib, datetime as dt
import numpy as np, pandas as pd
from fetch import fetch
from universe import STOCKS, market_of

HERE = pathlib.Path(__file__).parent
ASKS = HERE / "asks.json"
HOLDS = HERE / "holds.json"   # 보유 수량·평단: 저장소에 올리지 않음 (.gitignore). 원본은 페이지 저장소(db)의 asks/<심볼>.hold
BUY, HOLD, SELL = "매수", "보류", "매도"

def rsi(s, n=14):
    d = s.diff(); up = d.clip(lower=0).ewm(alpha=1/n, adjust=False).mean(); dn = (-d.clip(upper=0)).ewm(alpha=1/n, adjust=False).mean()
    return 100 - 100 / (1 + up / dn)

def universe_mom():
    try:
        px = pd.read_csv(HERE / "data" / "prices.csv", index_col=0, parse_dates=True)[list(STOCKS)].ffill(limit=5)
        return (px.iloc[-22] / px.iloc[-252] - 1).dropna()
    except Exception:
        return pd.Series(dtype=float)

def analyze(sym, name=None, seed=None, hold=None):
    s, meta = fetch(sym, "10y"); s = s.dropna()
    if len(s) < 300: raise ValueError(f"{sym}: 거래 기록이 너무 짧음 ({len(s)}일)")
    name = name or STOCKS.get(sym) or meta.get("shortName") or sym
    last = float(s.iloc[-1]); ma20, ma60, ma200 = (float(s.rolling(n).mean().iloc[-1]) for n in (20, 60, 200))
    r = rsi(s); R = float(r.iloc[-1])
    mom = float(s.iloc[-22] / s.iloc[-252] - 1)
    um = universe_mom(); pct = float((um < mom).mean()) if len(um) else float("nan")
    lr = np.log(s).diff().dropna()
    out = []

    # 1) 호성 — 전망 분석: 최근 2년 일별 수익률을 5일 묶음으로 다시 뽑아 60거래일 뒤를 3,000번 시뮬레이션
    rng = np.random.default_rng(seed if seed is not None else int(dt.datetime.now().timestamp()))
    x = lr.iloc[-504:].values; B, H, N = 5, 60, 3000
    starts = rng.integers(0, len(x) - B, size=(N, H // B))
    paths = np.exp(np.stack([x[st:st + B] for row in starts for st in row]).reshape(N, -1).sum(axis=1)) - 1
    pu, med, p5 = float((paths > 0).mean()), float(np.median(paths)), float(np.percentile(paths, 5))
    v = BUY if (pu >= .6 and med > .03) else SELL if pu <= .45 else HOLD
    out.append(dict(who="호성", role="전망 분석", method="과거 2년 흐름으로 60거래일 뒤를 3,000번 시뮬레이션",
                    stat=f"오를 확률 {pu:.0%} · 중앙 {med:+.1%} · 나쁜 5% {p5:+.1%}", vote=v,
                    spark=[round(float(q), 4) for q in np.percentile(paths, [5, 25, 50, 75, 95])]))

    # 2) 성호 — 추세·모멘텀 (매달 고르는 규칙과 같음)
    above = last > ma200
    v = BUY if (above and pct >= .7) else SELL if (not above and mom < 0) else HOLD
    out.append(dict(who="성호", role="추세·모멘텀", method="12개월 상승률 순위 + 200일 평균선",
                    stat=f"12개월 {mom:+.0%} (86종목 중 상위 {(1 - pct) * 100:.0f}%) · 200일선 {'위' if above else '아래'} {last / ma200 - 1:+.0%}",
                    vote=v))

    # 3) 미나 — 과매도/과열
    if R < 25 and pct >= .7: v, why = BUY, "강한 종목의 급락 (과거 20일 뒤 평균 +6.4%, 오른 비율 65%)"
    elif R < 30 and mom > 0: v, why = BUY, "과매도 + 12개월 상승 (과거 20일 뒤 평균 +3.0%)"
    elif R > 75 and not above: v, why = SELL, "200일선 아래에서 과열 (과거 20일 뒤 평균 +0.4%, 오른 비율 35%, 49번)"
    else: v, why = HOLD, "과매도도 과열도 아님" if 30 <= R <= 75 else ("과열이지만 추세가 살아 있음" if R > 75 else "과매도지만 12개월 하락 중")
    out.append(dict(who="미나", role="과매도 판단", method="RSI(14) + 12개월 상승률", stat=f"RSI {R:.0f} · {why}", vote=v))

    # 4) 호길 — 단기 트레이더: 20일선·60일선
    up20 = ma20 > ma60; above20 = last > ma20
    v = BUY if (up20 and above20) else SELL if (not up20 and not above20) else HOLD
    atr = float((s.diff().abs()).rolling(14).mean().iloc[-1])
    out.append(dict(who="호길", role="단기 트레이더", method="20일선과 60일선의 방향",
                    stat=f"20일선 {'>' if up20 else '<'} 60일선 · 현재가 20일선 {'위' if above20 else '아래'} · 손절 참고 {last - 2 * atr:,.0f}",
                    vote=v))

    # 5) 대길 — 이 종목의 과거 '비슷한 날' 백테스트
    ma200s = s.rolling(200).mean(); r3 = s / s.shift(63) - 1; fwd = s.shift(-21) / s.shift(-1) - 1
    df = pd.DataFrame(dict(rsi=r, above=s > ma200s, up3=r3 > 0, fwd=fwd)).dropna().iloc[:-21]
    sim_days = df[(df.above == above) & (df.up3 == (float(r3.iloc[-1]) > 0)) & ((df.rsi - R).abs() <= 7)]
    n = len(sim_days); avg = float(sim_days.fwd.mean()) if n else float("nan"); win = float((sim_days.fwd > 0).mean()) if n else float("nan")
    base = float(df.fwd.mean())
    v = HOLD if n < 15 else BUY if (avg > base + .01 and win >= .55) else SELL if (avg < 0 and win < .45) else HOLD
    out.append(dict(who="대길", role="과거 패턴 백테스트", method="이 종목의 과거 비슷한 날(추세·RSI·3개월 흐름) 뒤 20거래일",
                    stat=(f"{n}번 · 평균 {avg:+.1%} (평소 {base:+.1%}) · 오른 비율 {win:.0%}" if n else "비슷한 날이 없음"), vote=v))

    nb, ns = sum(a["vote"] == BUY for a in out), sum(a["vote"] == SELL for a in out)
    final = BUY if nb > ns and nb >= 3 else SELL if ns > nb and ns >= 3 else HOLD
    res = dict(sym=sym, name=name, market=market_of(sym), price=last, currency=meta.get("currency"),
               at=dt.datetime.now(dt.timezone.utc).isoformat(), analysts=out,
               tally={BUY: nb, HOLD: 5 - nb - ns, SELL: ns}, final=final,
               rule="5명 중 3명 이상이 같은 쪽이면 그 결정, 아니면 보류")
    if hold and hold.get("qty") and hold.get("avg"):
        res["position"] = position(last, float(hold["qty"]), float(hold["avg"]), atr, x, final, rng, hold.get("defense"))
        if hold.get("estimated"): res["position"]["estimated"] = True
    return res

def position(last, qty, avg, atr, x, final, rng, custom=None):
    """보유자 관점: 손익, 방어선(이 아래로 마감하면 정리 검토), 60거래일 안에 방어선·평단에 닿을 확률(과거 2년 흐름 가정)."""
    stop = last - 2 * atr                      # 호길의 손절 참고선
    if custom == "avg":
        defense, why = avg, "직접 정한 방어선: 평단"
    elif isinstance(custom, (int, float)) and custom > 0:
        defense, why = float(custom), "직접 정한 방어선"
    elif last > avg:
        defense, why = max(avg, stop), ("평단" if avg >= stop else "손절 참고선(현재가 − 2×평균 변동폭)") + " · 수익을 지키는 선"
    else:
        defense, why = stop, "손절 참고선(현재가 − 2×평균 변동폭) · 손실이 더 커지지 않게 하는 선"
    paths = np.cumsum(x[rng.integers(0, len(x), size=(4000, 60))], axis=1)
    low = last * np.exp(paths.min(axis=1)); high = last * np.exp(paths.max(axis=1))
    stance = {BUY: "보유 · 추가 매수도 고려할 만함", SELL: "정리 검토", HOLD: "보유 유지 · 방어선 아래로 마감하면 정리 검토"}[final]
    return dict(qty=qty, avg=avg, cost=qty * avg, value=qty * last, pnl=qty * (last - avg), pnl_pct=last / avg - 1,
                defense=float(defense), defense_why=why, breached=bool(last < defense),
                p_touch_def=float((low < defense).mean()), p_below_avg=float((low < avg).mean()) if last >= avg else None,
                p_recover=float((high >= avg).mean()) if last < avg else None, stance=stance)

def resolve(q, by_name=False):
    """'삼성전자', '005930', 'AAPL', '애플' 같은 입력을 Yahoo 심볼로 바꾼다. 못 찾으면 None."""
    import re, requests
    q = q.strip()
    for sym, nm in STOCKS.items():
        if q.replace(" ", "").lower() in (nm.replace(" ", "").lower(), sym.lower(), sym.split(".")[0].lower()):
            return sym, nm
    cands = []
    if re.fullmatch(r"\d{6}", q): cands = [q + ".KS", q + ".KQ"]
    elif not by_name and re.fullmatch(r"[A-Za-z][A-Za-z.\-]{0,5}", q): cands = [q.upper().replace(".", "-")]
    if not cands and re.fullmatch(r"[A-Za-z0-9 .&'\-]+", q):   # 영문 회사 이름: 이름에 그 단어가 들어간 결과만
        try:
            r = requests.get("https://query1.finance.yahoo.com/v1/finance/search", params={"q": q, "quotesCount": 5, "newsCount": 0},
                             headers={"User-Agent": "Mozilla/5.0"}, timeout=15).json()
            key = q.lower().replace(" ", "")
            cands = [x["symbol"] for x in r.get("quotes", []) if x.get("quoteType") == "EQUITY"
                     and key in (x.get("shortname", "") + x.get("longname", "")).lower().replace(" ", "")]
        except Exception:
            cands = []
    for c in cands:
        try:
            s, meta = fetch(c, "5d")
            if len(s.dropna()): return c, STOCKS.get(c) or meta.get("shortName") or meta.get("longName") or c
        except Exception:
            continue
    if not by_name and cands and re.fullmatch(r"[A-Za-z]+", q) and len(q) > 2:
        return resolve(q, by_name=True)   # 티커가 아니면 회사 이름으로 한 번 더
    return None

def load():
    try: return json.loads(ASKS.read_text())
    except Exception: return []

def load_holds():
    try: h = json.loads(HOLDS.read_text())
    except Exception: h = {}
    for a in load():                       # db에서 받아 asks.json에 hold가 들어온 경우(예약 실행)도 함께
        if a.get("hold"): h.setdefault(a["sym"], a["hold"])
    return h

def save_hold(sym, hold):
    h = {}
    try: h = json.loads(HOLDS.read_text())
    except Exception: pass
    h[sym] = hold; HOLDS.write_text(json.dumps(h, ensure_ascii=False, indent=1))

if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(); ap.add_argument("cmd"); ap.add_argument("sym"); ap.add_argument("name", nargs="?")
    ap.add_argument("--qty", type=float); ap.add_argument("--avg", type=float)
    ap.add_argument("--defense", help="방어선: avg(평단) 또는 가격. 비우면 규칙대로")
    A = ap.parse_args(); cmd, sym = A.cmd, A.sym
    hold = dict(qty=A.qty, avg=A.avg) if A.qty and A.avg else None
    if hold and A.defense: hold["defense"] = "avg" if A.defense == "avg" else float(A.defense)
    if cmd == "resolve":
        r = resolve(sym)
        print(json.dumps(dict(sym=r[0], name=r[1]) if r else dict(error="못 찾음"), ensure_ascii=False)); sys.exit(0 if r else 1)
    name = A.name
    asks = load(); prev = next((a for a in asks if a["sym"] == sym), None)
    if hold: save_hold(sym, hold)
    if cmd == "hold" and not prev: sys.exit(f"{sym}: 먼저 ask 하세요")
    res = analyze(sym, name or (prev or {}).get("name"), hold=hold or load_holds().get(sym))
    if cmd == "ask":
        asks = [a for a in asks if a["sym"] != sym]
        first = {k: v for k, v in res.items() if k != "position"}   # 첫 결과에는 보유 정보를 넣지 않음
        asks.insert(0, dict(sym=sym, name=res["name"], first=first))
        ASKS.write_text(json.dumps(asks[:12], ensure_ascii=False, indent=1))
    print(f"{res['name']} ({sym}) {res['price']:,.2f} {res['currency']} → 결론 {res['final']}  {res['tally']}")
    for a in res["analysts"]: print(f"  {a['who']} [{a['role']}] {a['vote']} — {a['stat']}")
    if "position" in res:
        p = res["position"]
        print(f"  보유 {p['qty']:g}주 · 평단 {p['avg']:,.2f} · 손익 {p['pnl']:+,.2f} ({p['pnl_pct']:+.1%}) · 방어선 {p['defense']:,.2f} ({p['defense_why']})"
              f" · 60거래일 안 방어선 닿을 확률 {p['p_touch_def']:.0%}, " + (f"평단 아래 {p['p_below_avg']:.0%}" if p['p_below_avg'] is not None else f"평단 회복 {p['p_recover']:.0%}") + f" → {p['stance']}")
