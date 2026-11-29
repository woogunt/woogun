"""과매도 신호 검증: 신호가 뜬 다음 날 종가에 샀다면 5·20·60거래일 뒤 수익이 평소보다 좋았나?
생존 편향 있음(후보를 오늘 기준으로 고름). 평소 = 같은 종목의 모든 날 평균."""
import pandas as pd, numpy as np, pathlib
from universe import STOCKS, market_of

px = pd.read_csv(pathlib.Path(__file__).parent / "data" / "prices.csv", index_col=0, parse_dates=True)
st = px[list(STOCKS)].ffill(limit=5)

def rsi(s, n=14):
    d = s.diff(); up = d.clip(lower=0).ewm(alpha=1/n, adjust=False).mean(); dn = (-d.clip(upper=0)).ewm(alpha=1/n, adjust=False).mean()
    return 100 - 100 / (1 + up / dn)

R = st.apply(rsi); ma20 = st.rolling(20).mean(); sd20 = st.rolling(20).std(); ma200 = st.rolling(200).mean()
mom = st.shift(21) / st.shift(252) - 1
fwd = {h: st.shift(-h - 1) / st.shift(-1) - 1 for h in (5, 20, 60)}   # 다음 날 종가에 사서 h일 보유

rules = {
    "RSI14<30": R < 30,
    "RSI14<30 + 200일선 위": (R < 30) & (st > ma200),
    "RSI14<30 + 12개월 상승": (R < 30) & (mom > 0),
    "볼린저 하단 이탈": st < ma20 - 2 * sd20,
    "볼린저 하단 + 200일선 위": (st < ma20 - 2 * sd20) & (st > ma200),
    "RSI14<30 + 12개월 상승 상위30%": (R < 30) & (mom.rank(axis=1, pct=True) > .7),
    "RSI14<25 + 12개월 상승 상위30%": (R < 25) & (mom.rank(axis=1, pct=True) > .7),
}
valid = ma200.notna() & fwd[60].notna()
S = lambda df: df.stack().dropna()
base = {h: S(fwd[h][valid]).mean() for h in fwd}
print(f"{'규칙':<30}{'신호수':>6}  " + "  ".join(f"{h}일 평균(평소)  상승확률" for h in fwd))
print(f"{'평소 (모든 날)':<30}{int(valid.values.sum()):>6}  " + "  ".join(f"{base[h]:6.2%}         {(S(fwd[h][valid]) > 0).mean():5.0%}" for h in fwd))
for name, sig in rules.items():
    m = sig & valid
    # 같은 종목에서 신호가 연달아 뜨면 첫날만 (10거래일 안 중복 제거)
    m = m & ~(m.shift(1).rolling(10, min_periods=1).max().fillna(0).astype(bool))
    out = [f"{name:<30}{int(m.values.sum()):>6}  "]
    for h in fwd:
        v = S(fwd[h][m])
        out.append(f"{v.mean():6.2%} ({v.mean() - base[h]:+.2%})  {(v > 0).mean():5.0%}  ")
    print("".join(out))
    for mk in ("코스피", "코스닥", "미국"):
        cols = [c for c in st.columns if market_of(c) == mk]
        v = S(fwd[20][cols][m[cols]])
        print(f"    {mk:<6} 20일 평균 {v.mean():6.2%} (평소 {S(fwd[20][cols][valid[cols]]).mean():.2%}), 상승확률 {(v > 0).mean():.0%}, n={len(v)}")
