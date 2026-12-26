// 달러 가격: Coin Metrics 일별 기준가(UTC 마감). 연초가는 전년도 마지막 날 가격이다.
// 환율: 미국 연준 원·달러 고시환율(FRED DEXKOUS)의 그 해 마지막 값
// 2026년부터의 값은 monthlyPrices.ts(자동 생성)에서 온다. 해가 바뀌면 KEY_EVENTS 에 한 줄을 더한다.
import { countWord } from "./metalPrice.ts";
import { COIN_PRICES, PRICES_FETCHED_AT } from "./monthlyPrices.ts";

type RawYear = {
  year: number;
  end: number;
  usdKrw: number;
  high: number;
  highDate: string;
  highlight?: boolean;
  keyEvent: string;
};

const START_2011 = { price: 0.3, usdKrw: 1130.6 };
const dateLabel = (date: string) => { const [y, m, d] = date.split("-").map(Number); return `${y}년 ${m}월 ${d}일`; };
const monthLabel = (date: string) => dateLabel(date).replace(/ \d+일$/, "");
export const BTC_REPORT_AS_OF = dateLabel(COIN_PRICES.asOf);
// 이더리움, 자산 10년 비교 리포트용. 다른 자산과 같은 날로 맞춘 값이라 자동으로 바꾸지 않는다.
export const BTC_AS_OF = "2026년 12월 24일";
const KEY_EVENTS: Record<number, string> = {
  2026: "ETF 자금 이탈, 양자컴퓨터 보안 우려로 12월 초 4만 달러대까지 급락",
};

const RAW_YEARS: RawYear[] = [
  { year: 2011, end: 4.7143, usdKrw: 1158.5, high: 29.03, highDate: "6월 8일", keyEvent: "거래소 마운트곡스 해킹, 최고가 뒤 90% 넘게 하락" },
  { year: 2012, end: 13.5456, usdKrw: 1063.24, high: 13.76, highDate: "12월 13일", highlight: true, keyEvent: "1차 반감기(11월 28일)" },
  { year: 2013, end: 729.56, usdKrw: 1055.25, high: 1134.93, highDate: "12월 4일", keyEvent: "키프로스 금융위기, 중국 수요 급증, 첫 1,000달러 돌파" },
  { year: 2014, end: 320.66, usdKrw: 1090.89, high: 914.46, highDate: "1월 6일", keyEvent: "마운트곡스 파산" },
  { year: 2015, end: 429.68, usdKrw: 1169.26, high: 464.62, highDate: "12월 15일", keyEvent: "1월 176달러까지 내려간 뒤 회복" },
  { year: 2016, end: 968.97, usdKrw: 1203.73, high: 979.96, highDate: "12월 28일", highlight: true, keyEvent: "2차 반감기(7월 9일)" },
  { year: 2017, end: 13921.48, usdKrw: 1067.42, high: 19640.51, highDate: "12월 16일", keyEvent: "코인 공개(ICO) 열풍, 미국 선물 상장" },
  { year: 2018, end: 3687.2, usdKrw: 1112.85, high: 17103.59, highDate: "1월 6일", keyEvent: "거품 붕괴, 각국 규제 강화" },
  { year: 2019, end: 7167.4, usdKrw: 1155.46, high: 12863.46, highDate: "6월 26일", keyEvent: "페이스북 리브라 발표 뒤 반등" },
  { year: 2020, end: 29022.67, usdKrw: 1086.11, high: 29022.67, highDate: "12월 31일", highlight: true, keyEvent: "코로나 급락 뒤 회복, 3차 반감기(5월 11일)" },
  { year: 2021, end: 46355.12, usdKrw: 1188.59, high: 67541.76, highDate: "11월 8일", keyEvent: "코인베이스 상장, 엘살바도르 법정화폐 채택" },
  { year: 2022, end: 16524.22, usdKrw: 1260.18, high: 47560.01, highDate: "1월 1일", keyEvent: "금리 급등, 루나 붕괴와 FTX 파산" },
  { year: 2023, end: 42217.16, usdKrw: 1290.97, high: 44205.05, highDate: "12월 8일", keyEvent: "미국 현물 ETF 승인 기대" },
  { year: 2024, end: 93389.73, usdKrw: 1477.86, high: 106115.91, highDate: "12월 17일", highlight: true, keyEvent: "미국 현물 ETF 승인(1월), 4차 반감기(4월 20일), 첫 10만 달러 돌파" },
  { year: 2025, end: 87516.98, usdKrw: 1444.55, high: 124824.45, highDate: "10월 6일", keyEvent: "10월 역대 최고가 뒤 하락 전환" },
  { year: 2026, end: 49214.6, usdKrw: 1341.06, high: 97043.99, highDate: "1월 14일", keyEvent: "ETF 자금 이탈, 양자컴퓨터 보안 우려로 12월 초 4만 달러대까지 급락" },
];

export type BtcYearRow = RawYear & {
  startPrice: number;
  endPrice: number;
  startKrw: number;
  endKrw: number;
  returnPct: number;
  isPartial: boolean;
};

const round1 = (value: number) => Math.round(value * 10) / 10;

const toRows = (rows: RawYear[], partialYear: number | null): BtcYearRow[] => rows.map((row, i) => {
  const start = i ? { price: rows[i - 1].end, usdKrw: rows[i - 1].usdKrw } : START_2011;
  return {
    ...row,
    startPrice: start.price,
    endPrice: row.end,
    startKrw: start.price * start.usdKrw,
    endKrw: row.end * row.usdKrw,
    returnPct: round1((row.end / start.price - 1) * 100),
    isPartial: row.year === partialYear,
  };
});

export const BTC_YEARS = toRows(RAW_YEARS, 2026);
const isYearEnd = COIN_PRICES.asOf.endsWith("-12-31");
/** 연도별 리포트가 쓰는 줄. 2025년까지는 확정값, 그 뒤는 자동 갱신 값 */
export const BTC_REPORT_YEARS = toRows([
  ...RAW_YEARS.filter((row) => row.year < COIN_PRICES.years[0].year),
  ...COIN_PRICES.years.map((row) => ({ ...row, highDate: dateLabel(row.highDate).slice(6), keyEvent: KEY_EVENTS[row.year] ?? "주요 사건은 해가 지난 뒤 정리합니다" })),
], isYearEnd ? null : COIN_PRICES.years[COIN_PRICES.years.length - 1].year);

// 2026년 6월 기준으로 쓴 다른 리포트(비트마인, ETF 자금 흐름)용. 같은 시점의 이더리움 가격과 비교해야 한다
export const BTC_PRICE_JUNE_2026 = 58525;

export const formatKrw = (value: number) => {
  if (value < 100_000) return `${Math.round(value).toLocaleString("ko-KR")}원`;
  const man = Math.round(value / 10_000);
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  return eok ? `${eok.toLocaleString("ko-KR")}억${rest ? ` ${rest.toLocaleString("ko-KR")}만` : ""} 원` : `${man.toLocaleString("ko-KR")}만 원`;
};
export const formatUsd = (value: number) =>
  `$${value.toLocaleString("en-US", value >= 100 ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const formatPct = (value: number) =>
  `${value > 0 ? "+" : ""}${value.toLocaleString("en-US", { maximumFractionDigits: Math.abs(value) >= 100 ? 0 : 1 })}%`;

export type HalvingCycle = {
  cycle: number;
  halvingDate: string;
  rewardBefore: string;
  rewardAfter: string;
  priceAtHalving: number;
  price1YearAfter: number;
  peakPrice: number;
  peakDate: string;
  note: string;
};

export const BTC_HALVINGS: HalvingCycle[] = [
  { cycle: 1, halvingDate: "2012년 11월 28일", rewardBefore: "50 BTC", rewardAfter: "25 BTC", priceAtHalving: 12.33, price1YearAfter: 1007.39, peakPrice: 1134.93, peakDate: "2013년 12월", note: "시장이 아주 작아 적은 자금으로도 크게 올랐습니다." },
  { cycle: 2, halvingDate: "2016년 7월 9일", rewardBefore: "25 BTC", rewardAfter: "12.5 BTC", priceAtHalving: 651.94, price1YearAfter: 2506.17, peakPrice: 19640.51, peakDate: "2017년 12월", note: "반감기 약 17개월 뒤 코인 공개(ICO) 열풍과 함께 최고가를 기록했습니다." },
  { cycle: 3, halvingDate: "2020년 5월 11일", rewardBefore: "12.5 BTC", rewardAfter: "6.25 BTC", priceAtHalving: 8591.65, price1YearAfter: 56612.1, peakPrice: 67541.76, peakDate: "2021년 11월", note: "코로나 이후 풀린 돈과 기업 매수가 겹쳤습니다." },
  { cycle: 4, halvingDate: "2024년 4월 20일", rewardBefore: "6.25 BTC", rewardAfter: "3.125 BTC", priceAtHalving: 64907.99, price1YearAfter: 85101.75, peakPrice: 124824.45, peakDate: "2025년 10월", note: `최고가까지 두 배에 못 미쳤${COIN_PRICES.years[COIN_PRICES.years.length - 1].end < 64907.99 ? "고, 지금은 반감기 날 가격보다도 낮습니다" : "습니다"}.` },
];
export const gainPct = (from: number, to: number) => round1((to / from - 1) * 100);

export type MddEvent = {
  label: string;
  period: string;
  peakPrice: number;
  troughPrice: number;
  recoveryDate: string | null;
  cause: string;
};

// 하루 마감 가격 기준. 장중 가격으로 재면 낙폭이 조금 더 크다
export const BTC_MDD_EVENTS: MddEvent[] = [
  { label: "마운트곡스 해킹", period: "2011년 6월 ~ 11월", peakPrice: 29.03, troughPrice: 2.11, recoveryDate: "2013년 2월", cause: "당시 최대 거래소 해킹으로 신뢰가 무너졌습니다." },
  { label: "2013년 봄 과열 붕괴", period: "2013년 4월 ~ 7월", peakPrice: 230.68, troughPrice: 66.34, recoveryDate: "2013년 11월", cause: "단기간 급등 뒤 매도가 몰리고 거래소가 마비됐습니다." },
  { label: "마운트곡스 파산", period: "2013년 12월 ~ 2015년 1월", peakPrice: 1134.93, troughPrice: 175.64, recoveryDate: "2017년 2월", cause: "거래소 파산과 중국 규제가 겹쳤습니다." },
  { label: "코인 공개 거품 붕괴", period: "2017년 12월 ~ 2018년 12월", peakPrice: 19640.51, troughPrice: 3185.07, recoveryDate: "2020년 11월", cause: "ICO 거품이 꺼지고 각국이 규제를 강화했습니다." },
  { label: "코로나 급락", period: "2020년 2월 ~ 3월", peakPrice: 10361.62, troughPrice: 4959.31, recoveryDate: "2020년 7월", cause: "주식을 비롯한 모든 자산을 파는 움직임에 한 달 만에 반토막 났습니다." },
  { label: "중국 채굴 금지", period: "2021년 4월 ~ 7월", peakPrice: 63445.64, troughPrice: 29766.66, recoveryDate: "2021년 10월", cause: "중국이 채굴과 거래를 단속했습니다." },
  { label: "루나·FTX 사태", period: "2021년 11월 ~ 2022년 11월", peakPrice: 67541.76, troughPrice: 15758.29, recoveryDate: "2024년 3월", cause: "금리 급등에 루나 붕괴, FTX 파산이 이어졌습니다." },
  { label: "2025년 최고가 이후", period: `2025년 10월 ~ ${monthLabel(COIN_PRICES.drawdown.lowDate)}`, peakPrice: 124824.45, troughPrice: COIN_PRICES.drawdown.low, recoveryDate: COIN_PRICES.drawdown.recovered && monthLabel(COIN_PRICES.drawdown.recovered), cause: "현물 ETF에서 자금이 빠지고 양자컴퓨터 보안 우려와 긴축이 겹쳤습니다." },
];

const byYear = (year: number) => BTC_REPORT_YEARS.find((row) => row.year === year)!;
const current = BTC_REPORT_YEARS[BTC_REPORT_YEARS.length - 1];
const fullYears = BTC_REPORT_YEARS.filter((row) => !row.isPartial);
const lastFullYear = fullYears[fullYears.length - 1].year;
const sorted = [...fullYears].sort((a, b) => a.returnPct - b.returnPct);
const downYears = fullYears.filter((row) => row.returnPct < 0);
const peak = BTC_REPORT_YEARS.reduce((a, b) => (b.high > a.high ? b : a));
const y2025 = byYear(2025);
const y2026 = byYear(2026);
const deepDrops = BTC_MDD_EVENTS.filter((event) => event.troughPrice / event.peakPrice < 0.3).length;

export const BTC_KPI = {
  currentPrice: current.endPrice,
  currentKrw: current.endKrw,
  allTimeHigh: peak.high,
  allTimeHighDate: `${peak.year}년 ${peak.highDate}`,
  fromPeakPct: round1((current.endPrice / peak.high - 1) * 100),
  bestYear: sorted.at(-1)!,
  worstYear: sorted[0],
  upCount: fullYears.length - downYears.length,
  downCount: downYears.length,
  minedSupply: COIN_PRICES.supply,
  minedPct: round1((COIN_PRICES.supply / 21_000_000) * 100),
  upbitHighKrw: 179_869_000, // 업비트 원화 최고가 (2025년 10월)
};

export const BTC_META = {
  slug: "bitcoin-annual-return-history",
  title: `비트코인 연도별 가격과 수익률 2011~${current.year}`,
  seoTitle: `비트코인 연도별 가격 2011~${current.year} | 원화 시세·수익률 한눈에`,
  seoDescription: `2011년부터 ${monthLabel(COIN_PRICES.asOf)}까지 비트코인 연도별 가격을 달러와 원화로 정리. 2012년 말 ${formatKrw(byYear(2012).endKrw)}에서 현재 약 ${formatKrw(current.endKrw)}까지, 수익률·최고가·폭락 기록과 투자금 계산기 포함.`,
  updatedAt: PRICES_FETCHED_AT,
  dataNote: `달러 가격은 Coin Metrics의 하루 마감 가격이고, 원화는 그 해 마지막 원·달러 환율로 바꾼 값입니다. 마지막 값은 ${BTC_REPORT_AS_OF} 가격입니다. 국내 거래소 가격은 해외보다 비싸거나 쌀 수 있어 원화 값과 몇 퍼센트 차이가 납니다.`,
};

export const BTC_SIMULATOR_YEARS = BTC_REPORT_YEARS.map(({ year, startPrice, startKrw }) => ({ year, startPrice, startKrw }));

const y2012 = byYear(2012);
const y2017 = byYear(2017);
const y2020 = byYear(2020);

export const BTC_FAQ = [
  {
    question: "2012년 비트코인 가격은 얼마였나요?",
    answer: `2012년 초 약 ${formatUsd(y2012.startPrice)}(${formatKrw(y2012.startKrw)})에서 시작해 연말 ${formatUsd(y2012.endPrice)}(${formatKrw(y2012.endKrw)})로 끝났습니다. 그 해 최고가는 ${y2012.highDate}의 ${formatUsd(y2012.high)}입니다. 2012년 초에 100만 원어치를 사서 ${BTC_REPORT_AS_OF}까지 가지고 있었다면 약 ${formatKrw((1_000_000 / y2012.startKrw) * current.endKrw)}입니다.`,
  },
  {
    question: "비트코인이 가장 많이 오른 해와 내린 해는 언제인가요?",
    answer: `${BTC_KPI.bestYear.year}년에 ${formatPct(BTC_KPI.bestYear.returnPct)}로 가장 많이 올랐고, ${BTC_KPI.worstYear.year}년에 ${formatPct(BTC_KPI.worstYear.returnPct)}로 가장 많이 내렸습니다. 2011년부터 ${lastFullYear}년까지 ${fullYears.length}년 중 오른 해가 ${BTC_KPI.upCount}번, 내린 해가 ${BTC_KPI.downCount}번(${downYears.map((row) => `${row.year}년`).join(", ")})입니다.`,
  },
  {
    question: "비트코인 역대 최고가는 얼마인가요?",
    answer: `하루 마감 가격으로는 ${BTC_KPI.allTimeHighDate}의 ${formatUsd(BTC_KPI.allTimeHigh)}입니다.${peak.year === 2025 ? ` 장중에는 약 12만 6천 달러까지 올랐고, 업비트 원화 최고가는 같은 달 ${formatKrw(BTC_KPI.upbitHighKrw)}입니다.` : ""} ${BTC_REPORT_AS_OF} 가격은 최고가보다 ${Math.abs(BTC_KPI.fromPeakPct)}% 낮습니다.`,
  },
  {
    question: "2026년에 비트코인은 왜 떨어졌나요?",
    answer: `연초 ${formatUsd(y2026.startPrice)}에서 ${y2026.isPartial ? BTC_REPORT_AS_OF : "연말"} ${formatUsd(y2026.endPrice)}로 ${Math.abs(y2026.returnPct)}% 내렸습니다. 언론은 미국 현물 ETF의 자금 이탈, 양자컴퓨터가 암호를 풀 수 있다는 우려, 금리 인상을 주된 이유로 꼽습니다. 2025년에도 ${Math.abs(y2025.returnPct)}% 내렸기 때문에, ${y2026.isPartial ? "이대로 끝나면 처음으로 2년 연속 하락입니다" : "처음으로 2년 연속 내렸습니다"}.`,
  },
  {
    question: "반감기가 지나면 항상 가격이 오르나요?",
    answer: `네 번 모두 1년 뒤 가격은 반감기 날보다 높았지만 상승 폭은 달랐습니다. 1차 ${formatPct(gainPct(12.33, 1007.39))}, 2차 ${formatPct(gainPct(651.94, 2506.17))}, 3차 ${formatPct(gainPct(8591.65, 56612.1))}, 4차 ${formatPct(gainPct(64907.99, 85101.75))}입니다. 사례가 네 번뿐이고 4차 이후에는 2026년에 반감기 날보다 낮은 가격까지 내려갔기 때문에 앞으로도 오른다고 볼 근거로는 부족합니다.`,
  },
  {
    question: "비트코인은 지금까지 몇 개가 채굴됐나요?",
    answer: `${BTC_REPORT_AS_OF} 기준 약 ${Math.round(BTC_KPI.minedSupply / 10_000).toLocaleString("ko-KR")}만 개로, 최대 발행량 2,100만 개의 ${BTC_KPI.minedPct}%입니다. 약 4년마다 채굴 보상이 절반으로 줄어 마지막 비트코인은 2140년쯤 나올 것으로 예상됩니다. 다음 반감기는 2028년입니다.`,
  },
];

export const BTC_INTRO = [
  `비트코인은 2011년 초 ${formatUsd(START_2011.price)}, 원화로 약 ${formatKrw(START_2011.price * START_2011.usdKrw)}이었습니다. 2017년 말 ${formatKrw(y2017.endKrw)}, 2020년 말 ${formatKrw(y2020.endKrw)}을 거쳐 2024년 말 ${formatKrw(byYear(2024).endKrw)}까지 올랐고, ${BTC_REPORT_AS_OF}에는 약 ${formatKrw(current.endKrw)}입니다. 표에서 해마다 얼마였는지 바로 찾을 수 있습니다.`,
  BTC_META.dataNote + " 연간 수익률은 전년도 마지막 날 가격과 그 해 마지막 날 가격을 비교했습니다.",
  `오른 해가 더 많지만 내릴 때는 크게 내렸습니다. 2011년부터 ${lastFullYear}년까지 ${fullYears.length}년 중 ${BTC_KPI.downCount}년이 하락이었고, 하루 마감 가격으로 고점보다 70% 넘게 떨어진 적이 ${countWord(deepDrops)} 번입니다. ${COIN_PRICES.drawdown.recovered ? "" : "2025년 10월 최고가 이후의 하락은 아직 회복되지 않았고, "}2021년 고점을 되찾는 데에는 2년 넘게 걸렸습니다.`,
  "과거 수익률은 처음 가격이 아주 낮았던 영향이 큽니다. 2013년처럼 한 해에 수십 배가 오른 기록은 시장이 작을 때 나온 값이라 지금 규모에서 되풀이된다고 기대하기 어렵습니다. 연도별 수익률은 어떤 날에 샀는지에 따라 달라지므로 투자 판단의 유일한 근거로 쓰지 마세요.",
];

export const BTC_RELATED_LINKS = [
  { label: "이더리움 연도별 수익률 2015~2026", href: "/reports/ethereum-historical-returns-2015-2026/", desc: "이더리움의 연도별 가격과 수익률" },
  { label: "비트코인·금·S&P500 10년 비교", href: "/reports/bitcoin-gold-sp500-10year-comparison-2026/", desc: "세 자산의 장기 수익률과 낙폭 비교" },
  { label: "비트코인은 누가 갖고 있나", href: "/reports/bitcoin-supply-holders-2026/", desc: "국가, 기업, 사토시의 보유량" },
];

export const BTC_SOURCE_LINKS = [
  { label: "Coin Metrics 일별 가격·발행량", url: "https://docs.coinmetrics.io/api/v4/" },
  { label: "FRED 원·달러 환율", url: "https://fred.stlouisfed.org/series/DEXKOUS" },
  { label: "FRED 코인베이스 비트코인(대조용)", url: "https://fred.stlouisfed.org/series/CBBTCUSD" },
  { label: "블록미디어 2026년 정리", url: "https://www.blockmedia.co.kr/archives/1183469" },
];
