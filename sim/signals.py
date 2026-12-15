"""오늘의 시장 정보 + 매수·매도 신호를 sim/signals.json으로 저장.

- 시장판: 지수·환율·금리·원자재 현재가와 전일 대비
- 지수 ETF: 200일 평균선 위/아래 (추세)
- 개별 종목: 12개월(최근 1개월 제외) 수익률 순위 + 200일선 필터
"""
import json, time, pathlib, datetime as dt
import pandas as pd, numpy as np
from fetch import fetch
from universe import INDEXES, ETFS, STOCKS, market_of

HERE = pathlib.Path(__file__).parent
BOARD = [  # (심볼, 이름, 단위 표시)
    ("^KS11", "코스피", ""), ("^KQ11", "코스닥", ""), ("^IXIC", "나스닥", ""), ("^GSPC", "S&P500", ""),
    ("^DJI", "다우", ""), ("^SOX", "필라델피아 반도체", ""), ("KRW=X", "원/달러 환율", "원"),
    ("JPYKRW=X", "원/100엔", "원"), ("^TNX", "미국 10년 금리", "%"), ("^VIX", "VIX 공포지수", ""),
    ("GC=F", "금 (온스)", "$"), ("CL=F", "WTI 유가", "$"), ("BTC-USD", "비트코인", "$"),
]
# 26세 공격형, 매달 50만원 = ISA 30만원(지수 ETF) + 일반 계좌 20만원(미국 SCHD 적립, 2026-12부터 개별 종목 대신)
ISA = [("133690.KS", "TIGER 미국나스닥100", 10), ("360750.KS", "TIGER 미국S&P500", 10),
       ("069500.KS", "KODEX 200", 7), ("229200.KS", "KODEX 코스닥150", 3)]
PICK_BUDGET, PICK_N = 20, 5
DCA_SYM, DCA_WON = "SCHD", 200000   # 일반 계좌 매달 적립
EXIT_RANK, WARN_DROP = 30, 0.15   # 월중 매도: 순위 30위 밖 (86종목 기준) / 주의: 200일선 아래 또는 매수 후 고점 대비 -15%

def oversold_scan(px):
    """과매도 추천 (oversold.py 백테스트 근거).
    추천: RSI14 < 25 이면서 12개월 상승률 상위 30%  → 과거 20거래일 뒤 평균 +6.4% (평소 +2.2%), 오른 비율 65%, 8년간 135번
    관심: RSI14 < 30 이면서 12개월 상승률 플러스      → 과거 20거래일 뒤 평균 +3.0% (평소 +2.2%), 오른 비율 59%
    12개월 하락 중인 종목의 과매도는 평소보다 나을 게 없어서 뺀다."""
    st = px[list(STOCKS)]
    d = st.diff(); up = d.clip(lower=0).ewm(alpha=1/14, adjust=False).mean(); dn = (-d.clip(upper=0)).ewm(alpha=1/14, adjust=False).mean()
    rsi = (100 - 100 / (1 + up / dn)).iloc[-1]
    mom = (st.iloc[-22] / st.iloc[-252] - 1)
    pct = mom.rank(pct=True)
    ma200 = st.rolling(200).mean().iloc[-1]
    rows = []
    for sym in STOCKS:
        r, m = rsi.get(sym), mom.get(sym)
        if pd.isna(r) or pd.isna(m): continue
        grade = "추천" if (r < 25 and pct[sym] > .7) else "관심" if (r < 30 and m > 0) else None
        if grade:
            last = st[sym].dropna()
            rows.append(dict(sym=sym, name=STOCKS[sym], market=market_of(sym), grade=grade, rsi=float(r), mom=float(m),
                             mom_pct=float(pct[sym]), gap200=float(last.iloc[-1] / ma200[sym] - 1), r5=float(last.iloc[-1] / last.iloc[-6] - 1)))
    rows.sort(key=lambda x: (x["grade"] != "추천", x["rsi"]))
    near = sorted(((sym, float(rsi[sym])) for sym in STOCKS if not pd.isna(rsi.get(sym)) and mom.get(sym, -1) > 0 and sym not in {r["sym"] for r in rows}), key=lambda x: x[1])[:3]
    return dict(list=rows, near=[dict(sym=a, name=STOCKS[a], rsi=b) for a, b in near])

def ask_updates():
    """물어본 종목(asks.json)을 애널리스트 5명이 다시 분석: 첫 결과와 최신 결과를 함께 담는다."""
    import analysts
    rows = []; holds = analysts.load_holds()
    for a in analysts.load():
        try: latest = analysts.analyze(a["sym"], a["name"], hold=holds.get(a["sym"]))
        except Exception as e: latest = dict(error=str(e))
        rows.append(dict(sym=a["sym"], name=a["name"], first=a["first"], latest=latest))
    return rows

def live_book():
    """이번 달 첫 거래일부터 오늘까지 규칙을 그대로 따라가 현재 보유 종목과 월중 신호를 계산한다.
    (intramonth.py 백테스트에서 기본보다 나았던 규칙: 순위 20위 밖이면 매도하고, 조건을 맞는 다음 종목으로 교체)"""
    from intramonth import qualified, ranks, st, ma
    last = st.index[-1]
    month = st.index[(st.index.year == last.year) & (st.index.month == last.month)]
    d0 = month[0]
    hold = {s: dict(since=str(d0.date()), entry=float(st.at[d0, s]), peak=float(st.at[d0, s])) for s in qualified(d0, set())[:PICK_N]}
    sold, events = set(), []
    for t in month[1:]:
        rk = ranks(t)
        for s in hold: hold[s]["peak"] = max(hold[s]["peak"], float(st.at[t, s]))
        for s in [s for s in hold if rk.get(s, 999) > EXIT_RANK]:
            events.append(dict(date=str(t.date()), kind="sell", sym=s, name=STOCKS[s], why=f"순위 {rk.get(s, '-')}위로 {EXIT_RANK}위 밖"))
            del hold[s]; sold.add(s)
        for s in qualified(t, set(hold) | sold)[:PICK_N - len(hold)]:
            events.append(dict(date=str(t.date()), kind="buy", sym=s, name=STOCKS[s], why=f"빈자리 대체, 순위 {rk.get(s, '-')}위"))
            hold[s] = dict(since=str(t.date()), entry=float(st.at[t, s]), peak=float(st.at[t, s]))
    rk = ranks(last); rows = []
    for s, h in hold.items():
        p = float(st.at[last, s]); m = float(ma.at[last, s])
        warn = []
        if p < m: warn.append("200일선 아래")
        if p < h["peak"] * (1 - WARN_DROP): warn.append(f"고점 대비 {p / h['peak'] - 1:.0%}")
        rows.append(dict(sym=s, name=STOCKS[s], market=market_of(s), since=h["since"], chg=p / h["entry"] - 1, rank=rk.get(s), warn=warn))
    return dict(month_start=str(d0.date()), asof=str(last.date()), hold=rows, events=events,
                today=[e for e in events if e["date"] == str(last.date())])


DCA_DAY = 15   # 매달 15일(미국 날짜)에 한 번에 매수. 한국 시각으로는 15일 밤 개장 ~ 16일 새벽

def us_buy_day(y, m, day=DCA_DAY):
    """그달 day일 또는 그 뒤 첫 미국 거래일. 15일 무렵 휴장: 1월 마틴 루서 킹 데이·2월 대통령의 날(셋째 월요일)."""
    d = dt.date(y, m, day)
    while True:
        third_mon = d.weekday() == 0 and 15 <= d.day <= 21 and m in (1, 2)
        if d.weekday() < 5 and not third_mon: return d
        d += dt.timedelta(days=1)

def dca(board_rows):
    """일반 계좌 SCHD 적립: 다음 적립일, 현재가·환율, 20만원으로 살 수 있는 수량."""
    today = dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date()   # 한국 날짜
    nxt = us_buy_day(today.year, today.month)
    if nxt < today:
        y, m = (today.year + 1, 1) if today.month == 12 else (today.year, today.month + 1)
        nxt = us_buy_day(y, m)
    out = dict(sym=DCA_SYM, won=DCA_WON, account="일반 계좌", day=DCA_DAY, next=str(nxt), today=nxt == today)
    try:
        s, meta = fetch(DCA_SYM, "5d")
        price = meta.get("regularMarketPrice") or float(s.dropna().iloc[-1])
        fx = next((b["price"] for b in board_rows if b["sym"] == "KRW=X" and b.get("price")), None)
        out.update(price=float(price))
        if fx: out.update(fx=float(fx), shares=DCA_WON / (price * fx), whole=int(DCA_WON // (price * fx)))
    except Exception as e:
        out.update(error=str(e))
    return out

def board():
    rows = []
    for sym, name, unit in BOARD:
        try:
            s, meta = fetch(sym, "5d")
            s = s.dropna()
            price = meta.get("regularMarketPrice") or float(s.iloc[-1])
            prev = float(s.iloc[-2]) if len(s) >= 2 else meta.get("chartPreviousClose")
            if meta.get("regularMarketChangePercent") is not None:   # 거래소가 준 전일 대비 값을 우선 사용
                prev = price / (1 + meta["regularMarketChangePercent"] / 100)
            if sym == "JPYKRW=X": price, prev = price * 100, prev * 100
            rows.append(dict(sym=sym, name=name, unit=unit, price=price, chg=price - prev, pct=price / prev - 1,
                             time=dt.datetime.fromtimestamp(meta.get("regularMarketTime", 0), dt.timezone.utc).isoformat()))
        except Exception as e:
            rows.append(dict(sym=sym, name=name, unit=unit, error=str(e)))
        time.sleep(0.25)
    return rows

def trend(px, sym):
    s = px[sym].dropna(); last = s.iloc[-1]; ma = s.rolling(200).mean().iloc[-1]
    hi = s.iloc[-252:].max()
    return dict(price=float(last), ma200=float(ma), gap=float(last / ma - 1), from_high=float(last / hi - 1),
                r1m=float(last / s.iloc[-22] - 1), r3m=float(last / s.iloc[-64] - 1), above=bool(last > ma))

def picks(px, top=10):
    rows = []
    for sym, name in STOCKS.items():
        s = px[sym].dropna()
        if len(s) < 260: continue
        last = s.iloc[-1]; ma = s.rolling(200).mean().iloc[-1]
        mom = s.iloc[-22] / s.iloc[-252] - 1
        rows.append(dict(sym=sym, name=name, market=market_of(sym), mom=float(mom), gap=float(last / ma - 1),
                         r1m=float(last / s.iloc[-22] - 1), above=bool(last > ma)))
    rows.sort(key=lambda r: r["mom"], reverse=True)
    for i, r in enumerate(rows): r["rank"] = i + 1
    ok = [r for r in rows if r["above"]]
    return rows[:top], [r["sym"] for r in ok[:PICK_N]], [r for r in rows if not r["above"]][:5], ok[:PICK_N]

if __name__ == "__main__":
    px = pd.read_csv(HERE / "data" / "prices.csv", index_col=0, parse_dates=True).ffill(limit=5)
    top, buy3, below, chosen = picks(px)
    idx = {sym: dict(name=name, **trend(px, sym)) for sym, name in INDEXES.items()}
    etf = {sym: dict(name=n, index=i, **trend(px, sym)) for sym, (n, i) in ETFS.items()}
    bd = board()
    out = dict(
        generated=dt.datetime.now(dt.timezone.utc).isoformat(), data_until=str(px.index[-1].date()),
        oversold=oversold_scan(px), asks=ask_updates(), recs=__import__("recommend").run(), board=bd, dca=dca(bd), indexes=idx, etfs=etf, top=top, below=below,
        isa=[dict(sym=s, name=n, man=m) for s, n, m in ISA],
        rules=dict(buy="매달 첫 거래일: ISA에서 지수 ETF 4개를 정해진 금액대로 적립. 매달 15일(미국 날짜, 휴장이면 다음 거래일): 일반 계좌에서 SCHD 20만원 한 번에 적립.",
                   index="ISA 지수 ETF와 SCHD는 팔지 않고 계속 적립."),
    )
    (HERE / "signals.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print("데이터 기준일", out["data_until"])
    for b in out["board"]:
        print(f"  {b['name']:<12} " + (f"{b['price']:>12,.2f} {b['pct']:+.2%}" if "price" in b else "실패 " + b["error"][:60]))
    for s, t in idx.items(): print(f"  {t['name']:<7} 200일선 대비 {t['gap']:+.1%}  52주 고점 대비 {t['from_high']:+.1%}  1개월 {t['r1m']:+.1%}")
    print("모멘텀 상위 10:")
    for r in top: print(f"  {r['rank']:>2}. {r['name']:<12} {r['market']:<3} 12-1개월 {r['mom']:+.0%}  200일선 {r['gap']:+.0%}  최근1개월 {r['r1m']:+.0%}")
    d = out["dca"]
    print(f"SCHD 적립: 다음 {d['next']}{' (오늘)' if d['today'] else ''} · " + (f"${d['price']:.2f} × {d.get('fx', 0):,.0f}원 → 20만원 ≈ {d.get('shares', 0):.2f}주" if "price" in d else "실패 " + d.get("error", "")))
    print("과매도:", [(o["grade"], o["name"], round(o["rsi"]), f"{o['mom']:+.0%}") for o in out["oversold"]["list"]] or "없음", "| 근접:", [(n["name"], round(n["rsi"])) for n in out["oversold"]["near"]])
    for a in out["asks"]:
        print(f"분석 회의 {a['name']}: 첫 결과 {a['first']['final']} → 최신 {a['latest'].get('final', '오류')}")
