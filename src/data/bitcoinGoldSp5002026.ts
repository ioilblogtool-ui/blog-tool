// 2016년 말 → 2026년 12월 24일, 원화 기준. 비트코인 가격과 환율은 비트코인 연도별 리포트와 같은 값을 쓴다.
import { BTC_AS_OF, BTC_YEARS } from "./bitcoinAnnualReturn.ts";

export type AssetId = "BTC" | "GOLD" | "SP500" | "NASDAQ100" | "KOSPI";
export type CompareMode = "growth" | "drawdown" | "recovery" | "real";

const btcOf = (year: number) => BTC_YEARS.find((row) => row.year === year)!;
const FX_START = btcOf(2016).usdKrw;
const FX_END = btcOf(2026).usdKrw;
const YEARS = 9.98;
const CPI = { start: 96.34, end: 120.4 }; // 소비자물가지수(2020=100) 2016년 12월, 2026년 11월
const CPI_MULTIPLE = CPI.end / CPI.start;
const OUNCE_GRAM = 31.1034768;

type RawAsset = {
  id: AssetId;
  label: string;
  color: string;
  start: number; // 현지 통화
  end: number;
  won: boolean; // 원화로 거래되는 자산
  // 아래 값은 원화로 바꾼 하루 마감 가격으로 계산
  mdd: number;
  mddFrom: string;
  mddTo: string;
  recoveredAt: string | null;
  recoveryMonths: number; // 고점부터 회복까지. 회복 전이면 지금까지 지난 달
  fromPeak: number;
  volatility: number; // 월간 수익률의 연환산 표준편차
};

const RAW: RawAsset[] = [
  { id: "BTC", label: "비트코인", color: "#f47230", start: btcOf(2016).endPrice, end: btcOf(2026).endPrice, won: false, mdd: -83.1, mddFrom: "2017년 12월", mddTo: "2018년 12월", recoveredAt: "2020년 11월", recoveryMonths: 35, fromPeak: -62.5, volatility: 73.6 },
  { id: "GOLD", label: "금", color: "#f2a600", start: 1150, end: 3646.7, won: false, mdd: -38.6, mddFrom: "2026년 3월", mddTo: "2026년 11월", recoveredAt: null, recoveryMonths: 9, fromPeak: -36.3, volatility: 14.8 },
  { id: "SP500", label: "S&P500", color: "#257de0", start: 2238.83, end: 7430.93, won: false, mdd: -29.9, mddFrom: "2020년 2월", mddTo: "2020년 3월", recoveredAt: "2020년 8월", recoveryMonths: 6, fromPeak: -14.2, volatility: 14.4 },
  { id: "NASDAQ100", label: "나스닥100", color: "#00b894", start: 4863.62, end: 28003.51, won: false, mdd: -31.2, mddFrom: "2021년 12월", mddTo: "2022년 12월", recoveredAt: "2023년 6월", recoveryMonths: 18, fromPeak: -19.9, volatility: 18.4 },
  { id: "KOSPI", label: "코스피", color: "#ee7fac", start: 2026.46, end: 5246.43, won: true, mdd: -48.5, mddFrom: "2026년 6월", mddTo: "2026년 11월", recoveredAt: null, recoveryMonths: 6, fromPeak: -42.4, volatility: 27.1 },
];

export type AssetSnapshot = RawAsset & {
  displayStart: string;
  displayEnd: string;
  multiple: number;
  totalReturn: number;
  cagr: number;
  realReturn: number;
};

export function formatKoreanWon(value: number) {
  const safe = Math.round(Number(value) || 0);
  if (safe < 100_000) return `${safe.toLocaleString("ko-KR")}원`;
  const man = Math.round(safe / 10_000);
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  return eok ? `${eok.toLocaleString("ko-KR")}억${rest ? ` ${rest.toLocaleString("ko-KR")}만` : ""} 원` : `${man.toLocaleString("ko-KR")}만 원`;
}
export const formatSignedPercent = (value: number) =>
  `${value > 0 ? "+" : ""}${value.toLocaleString("ko-KR", { maximumFractionDigits: Math.abs(value) >= 100 ? 0 : 1 })}%`;
export const formatRecoveryLabel = (asset: RawAsset) =>
  asset.recoveredAt ? `${asset.recoveryMonths}개월` : `${asset.recoveryMonths}개월째 회복 전`;

const display = (asset: RawAsset, price: number, fx: number) => {
  if (asset.id === "BTC") return formatKoreanWon(price * fx);
  if (asset.id === "GOLD") return `1g ${(Math.round((price * fx) / OUNCE_GRAM / 100) * 100).toLocaleString("ko-KR")}원`;
  return Math.round(price).toLocaleString("ko-KR");
};

const snapshots: AssetSnapshot[] = RAW.map((asset) => {
  const multiple = (asset.end / asset.start) * (asset.won ? 1 : FX_END / FX_START);
  return {
    ...asset,
    displayStart: display(asset, asset.start, FX_START),
    displayEnd: display(asset, asset.end, FX_END),
    multiple,
    totalReturn: (multiple - 1) * 100,
    cagr: (multiple ** (1 / YEARS) - 1) * 100,
    realReturn: (multiple / CPI_MULTIPLE - 1) * 100,
  };
});
const by = (id: AssetId) => snapshots.find((asset) => asset.id === id)!;
const [btc, gold, sp, ndx, kospi] = (["BTC", "GOLD", "SP500", "NASDAQ100", "KOSPI"] as const).map(by);
const result = (asset: AssetSnapshot) => formatKoreanWon(asset.multiple * 1_000_000);

export type GrowthPoint = { year: number } & Record<AssetId, number>;

// 각 해 마지막 날의 원화 가치. 2016년 말 = 100
const growthSeries: GrowthPoint[] = [
  { year: 2016, BTC: 100, GOLD: 100, SP500: 100, NASDAQ100: 100, KOSPI: 100 },
  { year: 2017, BTC: 1274, GOLD: 100.7, SP500: 105.9, NASDAQ100: 116.6, KOSPI: 121.8 },
  { year: 2018, BTC: 351.8, GOLD: 102.8, SP500: 103.5, NASDAQ100: 120.3, KOSPI: 100.7 },
  { year: 2019, BTC: 710, GOLD: 126.8, SP500: 138.5, NASDAQ100: 172.4, KOSPI: 108.4 },
  { year: 2020, BTC: 2702.5, GOLD: 148.7, SP500: 151.4, NASDAQ100: 239.1, KOSPI: 141.8 },
  { year: 2021, BTC: 4723.8, GOLD: 157, SP500: 210.2, NASDAQ100: 331.3, KOSPI: 146.9 },
  { year: 2022, BTC: 1785.3, GOLD: 166.2, SP500: 179.5, NASDAQ100: 235.5, KOSPI: 110.4 },
  { year: 2023, BTC: 4672.7, GOLD: 193.2, SP500: 228.5, NASDAQ100: 371, KOSPI: 131 },
  { year: 2024, BTC: 11832.9, GOLD: 282, SP500: 322.5, NASDAQ100: 530.4, KOSPI: 118.4 },
  { year: 2025, BTC: 10838.9, GOLD: 453, SP500: 366.9, NASDAQ100: 623, KOSPI: 208 },
  { year: 2026, BTC: 5658.5, GOLD: 353.3, SP500: 369.8, NASDAQ100: 641.5, KOSPI: 258.9 },
];

// 원화 월간 수익률 119개월의 상관계수
const correlationMatrix: ({ label: string } & Record<AssetId, number>)[] = [
  { label: "비트코인", BTC: 1, GOLD: 0.05, SP500: 0.29, NASDAQ100: 0.29, KOSPI: 0.1 },
  { label: "금", BTC: 0.05, GOLD: 1, SP500: 0.07, NASDAQ100: 0.07, KOSPI: 0.13 },
  { label: "S&P500", BTC: 0.29, GOLD: 0.07, SP500: 1, NASDAQ100: 0.91, KOSPI: 0.49 },
  { label: "나스닥100", BTC: 0.29, GOLD: 0.07, SP500: 0.91, NASDAQ100: 1, KOSPI: 0.55 },
  { label: "코스피", BTC: 0.1, GOLD: 0.13, SP500: 0.49, NASDAQ100: 0.55, KOSPI: 1 },
];

// 매년 마지막 날 처음 비중으로 되돌린 경우. 거래 비용과 세금은 뺐다
const mixes: { label: string; weights: [AssetId, number][]; multiple: number; mdd: number }[] = [
  { label: "비트코인 10%", weights: [["SP500", 45], ["GOLD", 25], ["NASDAQ100", 20], ["BTC", 10]], multiple: 11.61, mdd: -28.5 },
  { label: "비트코인 20%", weights: [["SP500", 40], ["GOLD", 20], ["NASDAQ100", 20], ["BTC", 20]], multiple: 21.36, mdd: -37.8 },
  { label: "비트코인 40%", weights: [["BTC", 40], ["NASDAQ100", 30], ["SP500", 20], ["GOLD", 10]], multiple: 45.85, mdd: -50 },
];

export const bitcoinGoldSp5002026 = {
  meta: {
    slug: "bitcoin-gold-sp500-10year-comparison-2026",
    title: "비트코인 vs 금 vs S&P500 10년 수익 비교 2026 | 100만원 결과",
    description: `10년 전 100만 원을 넣었다면 지금 비트코인 ${result(btc)}, 나스닥100 ${result(ndx)}, S&P500 ${result(sp)}, 금 ${result(gold)}. 하락폭과 회복 기간, 투자금별 계산 포함.`,
    asOf: BTC_AS_OF,
    updatedAt: "2026-12-25",
    methodology: `2016년 마지막 날에 사서 ${BTC_AS_OF}까지 가지고 있었을 때를 원화로 비교합니다. 달러 자산은 살 때 환율 ${FX_START.toLocaleString("ko-KR")}원, 지금 환율 ${FX_END.toLocaleString("ko-KR")}원으로 바꿨습니다.`,
    caution: "주가지수에는 배당이 빠져 있고, 수수료와 세금도 반영하지 않았습니다. 과거 기록이며 투자를 권하지 않습니다.",
  },
  reportLead: `가장 많이 불어난 것은 비트코인(${btc.multiple.toFixed(1)}배)이지만 중간에 ${Math.abs(btc.mdd)}% 떨어졌고 이전 고점을 되찾는 데 ${btc.recoveryMonths}개월이 걸렸습니다. 나스닥100은 ${ndx.multiple.toFixed(1)}배, S&P500은 ${sp.multiple.toFixed(1)}배, 금은 ${gold.multiple.toFixed(1)}배, 코스피는 ${kospi.multiple.toFixed(1)}배입니다.`,
  heroStats: [
    { label: "비트코인", value: result(btc), note: `최고가보다 ${Math.abs(btc.fromPeak)}% 낮음` },
    { label: "나스닥100", value: result(ndx), note: `최고가보다 ${Math.abs(ndx.fromPeak)}% 낮음` },
    { label: "S&P500", value: result(sp), note: `최고가보다 ${Math.abs(sp.fromPeak)}% 낮음` },
    { label: "금", value: result(gold), note: `최고가보다 ${Math.abs(gold.fromPeak)}% 낮음` },
  ],
  snapshots,
  growthSeries,
  correlationMatrix,
  mixes: mixes.map((mix) => ({
    ...mix,
    weightLabel: mix.weights.map(([id, weight]) => `${by(id).label} ${weight}%`).join(" · "),
    resultLabel: formatKoreanWon(mix.multiple * 1_000_000),
  })),
  patternNotes: [
    { title: "비트코인은 언제 샀는지가 결과를 갈랐습니다", body: `2016년 말에 샀다면 ${btc.multiple.toFixed(1)}배지만, 2024년 말에 샀다면 지금 절반도 안 남습니다. 10년 수익률 하나로 판단하기 어려운 이유입니다.` },
    { title: "금도 크게 떨어질 때가 있습니다", body: `금은 안전하다는 인식이 있지만 ${gold.mddFrom} 최고가에서 ${gold.mddTo}까지 원화로 ${Math.abs(gold.mdd)}% 내렸습니다. 지난 10년 동안 S&P500이 겪은 가장 큰 하락(${Math.abs(sp.mdd)}%)보다 큽니다.` },
    { title: "S&P500은 하락폭이 가장 작고 회복이 가장 빨랐습니다", body: `코로나 때 ${Math.abs(sp.mdd)}% 내렸다가 ${sp.recoveryMonths}개월 만에 회복했습니다. 월별 흔들림도 다섯 자산 중 가장 작았습니다.` },
    { title: "환율이 수익을 더했습니다", body: `원·달러 환율이 10년 동안 ${((FX_END / FX_START - 1) * 100).toFixed(1)}% 올라 달러 자산의 원화 수익이 그만큼 늘었습니다. 환율이 내리면 반대로 줄어듭니다.` },
  ],
  sources: [
    { label: "Coin Metrics 비트코인 일별 가격", href: "https://docs.coinmetrics.io/api/v4/" },
    { label: "FRED S&P500", href: "https://fred.stlouisfed.org/series/SP500" },
    { label: "FRED 나스닥100", href: "https://fred.stlouisfed.org/series/NASDAQ100" },
    { label: "Yahoo Finance 금 선물", href: "https://finance.yahoo.com/quote/GC=F/history/" },
    { label: "Yahoo Finance 코스피", href: "https://finance.yahoo.com/quote/%5EKS11/history/" },
    { label: "FRED 원·달러 환율", href: "https://fred.stlouisfed.org/series/DEXKOUS" },
    { label: "2026년 11월 소비자물가동향", href: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156791854" },
  ],
  relatedLinks: [
    { label: "비트코인 연도별 가격", href: "/reports/bitcoin-annual-return-history/" },
    { label: "금값 10년 비교", href: "/reports/gold-price-2016-vs-2026/" },
    { label: "적립식 투자 계산기", href: "/tools/dca-investment-calculator/" },
  ],
  intro: [
    `10년 전에 100만 원을 넣었다면 지금 얼마일지를 다섯 자산으로 비교합니다. ${BTC_AS_OF} 기준 비트코인은 ${result(btc)}, 나스닥100은 ${result(ndx)}, S&P500은 ${result(sp)}, 금은 ${result(gold)}, 코스피는 ${result(kospi)}입니다. 모두 원화로 바꾼 값이라 환율 변화가 들어 있습니다.`,
    `최대 하락폭은 가장 비쌌던 날부터 가장 많이 떨어진 날까지의 하락률입니다. 회복 기간은 그 고점을 다시 넘을 때까지 걸린 시간이고, 금과 코스피는 2026년에 시작된 하락이 가장 커서 아직 회복하지 못했습니다. 최종 수익률이 높은 자산이라도 크게 떨어졌을 때 중간에 팔았다면 결과는 전혀 달라집니다.`,
    `물가를 뺀 수익률은 소비자물가지수로 계산했습니다. 2016년 12월부터 2026년 11월까지 물가가 약 ${((CPI_MULTIPLE - 1) * 100).toFixed(0)}% 올랐으므로, 100만 원이 125만 원이 되어야 겨우 본전입니다. 코스피의 수익률 ${formatSignedPercent(kospi.totalReturn)}도 물가를 빼면 ${formatSignedPercent(kospi.realReturn)}로 줄어듭니다. 그래프의 물가 반영 탭에서 다섯 자산을 비교할 수 있습니다.`,
    "주가지수에는 배당이 빠져 있습니다. 배당을 다시 투자했다면 S&P500은 약 4.4배, 나스닥100은 약 6.8배로 늘어납니다. 실제 상품의 수수료와 세금, 국내 거래소와 해외의 가격 차이는 반영하지 않았으므로 자산별 성격을 비교하는 참고 자료로 보고, 실제 투자 전에는 상품별 비용을 확인하세요.",
  ],
  faq: [
    { q: "10년 전에 비트코인을 100만 원어치 샀다면 지금 얼마인가요?", a: `2016년 마지막 날에 샀다면 ${BTC_AS_OF} 기준 약 ${result(btc)}입니다. 2025년 10월 최고가보다는 원화로 ${Math.abs(btc.fromPeak)}% 줄어든 금액입니다.` },
    { q: "금과 S&P500 중 10년 수익률은 어느 쪽이 높나요?", a: `S&P500이 ${formatSignedPercent(sp.totalReturn)}, 금이 ${formatSignedPercent(gold.totalReturn)}로 S&P500이 조금 높습니다. 배당까지 다시 투자했다면 차이는 더 벌어집니다. 2025년 말까지는 금이 앞섰지만 2026년에 금값이 크게 내리며 뒤집혔습니다.` },
    { q: "다섯 자산 중 가장 덜 떨어진 것은 무엇인가요?", a: `S&P500입니다. 원화 기준 최대 하락폭은 S&P500 ${sp.mdd}%, 나스닥100 ${ndx.mdd}%, 금 ${gold.mdd}%, 코스피 ${kospi.mdd}%, 비트코인 ${btc.mdd}%입니다.` },
    { q: "코스피는 10년 동안 얼마나 올랐나요?", a: `2016년 말 ${kospi.displayStart}에서 ${BTC_AS_OF} ${kospi.displayEnd}까지 ${formatSignedPercent(kospi.totalReturn)}입니다. 다섯 자산 중 가장 낮고, ${kospi.mddFrom} 최고가보다 ${Math.abs(kospi.fromPeak)}% 낮습니다.` },
    { q: "환율까지 반영한 수익률인가요?", a: `네. 비트코인, 금, S&P500, 나스닥100은 달러 가격에 원·달러 환율을 곱했습니다. 환율은 ${FX_START.toLocaleString("ko-KR")}원에서 ${FX_END.toLocaleString("ko-KR")}원으로 올랐습니다.` },
    { q: "비트코인과 주식은 같이 움직이나요?", a: "월별 수익률의 상관계수가 S&P500과 0.29로 약하게 같이 움직였습니다. 1에 가까울수록 같이, 0에 가까울수록 따로 움직인다는 뜻입니다. S&P500과 나스닥100은 0.91로 거의 함께 움직여 둘을 나눠 사도 분산 효과가 작습니다." },
  ],
  calculatorDefaults: { compareMode: "growth" as CompareMode, investmentAmount: 1_000_000 },
};
