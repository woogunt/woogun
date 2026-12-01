"""직원 7명의 매일 추천 (단타 4명: 5거래일 보유 / 장투 3명: 60거래일 보유).

모든 규칙은 종가로 신호를 보고 '다음 날 종가'에 산다고 가정해 86종목 일별 주가로 검증한다.
같은 종목에서 보유 기간 안에 다시 뜬 신호는 세지 않는다. 생존 편향 있음(후보를 오늘 기준으로 고름).
"""
import json, pathlib
import numpy as np, pandas as pd
from universe import STOCKS, market_of

HERE = pathlib.Path(__file__).parent

def rsi(df, n):
    d = df.diff(); up = d.clip(lower=0).ewm(alpha=1/n, adjust=False).mean(); dn = (-d.clip(upper=0)).ewm(alpha=1/n, adjust=False).mean()
    return 100 - 100 / (1 + up / dn)

def indicators(st):
    I = dict(px=st)
    I["rsi2"], I["rsi14"] = rsi(st, 2), rsi(st, 14)
    for n in (20, 50, 200): I[f"ma{n}"] = st.rolling(n).mean()
    sd = st.rolling(20).std(); I["bb_lo"] = I["ma20"] - 2 * sd; I["pctb"] = (st - I["bb_lo"]) / (4 * sd)
    ema12, ema26 = st.ewm(span=12, adjust=False).mean(), st.ewm(span=26, adjust=False).mean()
    I["macd"] = ema12 - ema26; I["macd_sig"] = I["macd"].ewm(span=9, adjust=False).mean()
    I["hi52"] = st.rolling(252).max(); I["lo52"] = st.rolling(252).min()
    I["mom"] = st.shift(21) / st.shift(252) - 1; I["mom_pct"] = I["mom"].rank(axis=1, pct=True)
    I["down3"] = (st.diff() < 0) & (st.diff().shift(1) < 0) & (st.diff().shift(2) < 0)
    I["r5"] = st / st.shift(5) - 1
    return I

COST = {"단타": 0.003, "장투": 0.003}   # 왕복 매매 비용 가정(수수료·세금·환전 일부). 단타는 이보다 나아야 의미 있음

# (이름, 스타일, 보유일, 규칙 설명, 신호 함수, 오늘 순위 점수: 낮을수록 먼저)
# 규칙은 여러 후보를 시험해 고른 것이라 과거에 맞춘 효과(과적합)가 섞여 있을 수 있다. MACD 골든크로스, 골든크로스, 200일선 돌파는 평소보다 나을 게 없어 뺐다.
STAFF = [
    ("호길", "단타", 5, "RSI(2) 5 미만 눌림목 + 200일선 위 + 12개월 상승 상위 30%",
     lambda I: (I["rsi2"] < 5) & (I["px"] > I["ma200"]) & (I["mom_pct"] > 0.7), lambda I: I["rsi2"]),
    ("대길", "단타", 5, "5일 동안 10% 넘게 급락 + 200일선 위",
     lambda I: (I["r5"] < -0.10) & (I["px"] > I["ma200"]), lambda I: I["r5"]),
    ("도윤", "단타", 5, "3일 연속 하락 + RSI(14) 35 미만 + 12개월 상승 상위 30%",
     lambda I: I["down3"] & (I["rsi14"] < 35) & (I["mom_pct"] > 0.7), lambda I: I["rsi14"]),
    ("하린", "단타", 5, "RSI(14) 25 미만 + 12개월 상승 상위 30% (깊은 과매도)",
     lambda I: (I["rsi14"] < 25) & (I["mom_pct"] > 0.7), lambda I: I["rsi14"]),
    ("호성", "장투", 60, "52주 저점보다 50% 이상 오른 종목의 숨 고르기 (200일선 위, RSI14 50 미만)",
     lambda I: (I["px"] > 1.5 * I["lo52"]) & (I["px"] > I["ma200"]) & (I["rsi14"] < 50), lambda I: I["rsi14"]),
    ("성호", "장투", 60, "52주 고점 5% 이내 + 200일선이 오르는 중",
     lambda I: (I["px"] >= 0.95 * I["hi52"]) & (I["ma200"] > I["ma200"].shift(20)), lambda I: -(I["px"] / I["hi52"])),
    ("미나", "장투", 60, "강한 종목(12개월 상위 30%)의 눌림 (200일선 위, RSI14 40 미만)",
     lambda I: (I["mom_pct"] > 0.7) & (I["rsi14"] < 40) & (I["px"] > I["ma200"]), lambda I: I["rsi14"]),
]

def backtest(I, sig, H):
    st = I["px"]; fwd = st.shift(-H - 1) / st.shift(-1) - 1
    valid = I["ma200"].notna() & fwd.notna()
    m = (sig.fillna(False) & valid)
    m = m & ~(m.shift(1).rolling(H, min_periods=1).max().fillna(0).astype(bool))
    v = fwd[m].stack().dropna(); b = fwd[valid].stack().dropna()
    yrs = (st.index[-1] - st.index[0]).days / 365.25
    return dict(n=int(len(v)), per_year=round(len(v) / yrs, 1), avg=float(v.mean()), base=float(b.mean()),
                win=float((v > 0).mean()), base_win=float((b > 0).mean()), worst=float(v.quantile(0.05)))

def run():
    px = pd.read_csv(HERE / "data" / "prices.csv", index_col=0, parse_dates=True)
    st = px[list(STOCKS)].ffill(limit=5); st = st[st.index >= "2016-01-01"]
    I = indicators(st); last = st.index[-1]; out = []
    for name, style, H, rule, f, score in STAFF:
        sig = f(I); stats = backtest(I, sig, H)
        today = sig.loc[last].fillna(False); sc = score(I).loc[last]
        cand = sc[today[today].index].sort_values().index[:3]
        picks = [dict(sym=s, name=STOCKS[s], market=market_of(s), price=float(st.at[last, s]),
                      rsi14=float(I["rsi14"].at[last, s]), rsi2=float(I["rsi2"].at[last, s]),
                      gap200=float(st.at[last, s] / I["ma200"].at[last, s] - 1), mom=float(I["mom"].at[last, s])) for s in cand]
        edge = stats["avg"] - stats["base"]; net = stats["avg"] - COST[style]
        out.append(dict(name=name, style=style, hold=H, rule=rule, stats=stats, edge=edge, net=net,
                        trusted=bool(edge > COST[style] and stats["win"] > stats["base_win"] and stats["n"] >= 100), picks=picks))
    return dict(asof=str(last.date()), staff=out)

if __name__ == "__main__":
    R = run()
    print("기준일", R["asof"])
    for s in R["staff"]:
        t = s["stats"]
        print(f"{s['name']} [{s['style']} {s['hold']}일] {s['rule']}\n   과거 {t['n']}번(연 {t['per_year']}번) 평균 {t['avg']:+.2%} (평소 {t['base']:+.2%}, 차이 {s['edge']:+.2%}) "
              f"오른 비율 {t['win']:.0%} (평소 {t['base_win']:.0%}) 나쁜 5% {t['worst']:+.1%} 비용 뺀 평균 {s['net']:+.2%} {'✓' if s['trusted'] else '✗'}"
              f"\n   오늘 추천: {[p['name'] for p in s['picks']] or '없음'}")
