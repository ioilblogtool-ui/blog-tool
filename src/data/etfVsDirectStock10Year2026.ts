/**
 * 2016년 마지막 거래일에 산 것과 2026년 12월 24일 종가를 비교한다. 출처와 계산 방법: docs/plan/202612/etf-vs-direct-stock-10year-2026-loop.md
 * 갱신할 때는 END_DATE, 각 행의 yearEnds 마지막 값과 total·afterTax·mdd, usEtfRows, holdings 를 함께 고친다.
 */
export const START_DATE = "2016-12-29";
export const END_DATE = "2026-12-24";
const START_LABEL = "2016년 12월 29일";
const END_LABEL = "2026년 12월 24일";
export const INVESTMENT = 10_000_000;
export const YEARS = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

export interface PriceDrop {
  rate: number;
  peakDate: string;
  peakPrice: number;
  lowDate: string;
  lowPrice: number;
}

export interface AssetRow {
  id: string;
  name: string;
  code: string;
  kind: "ETF" | "개별주";
  /** 연말 종가. 2016년이 산 가격, 2026년은 END_DATE 종가 */
  yearEnds: number[];
  /** 세전 배당을 배당락일 종가로 다시 샀을 때의 배수 */
  total: number;
  /** 배당에서 15.4%를 떼고, 개별주는 팔 때 0.20%를 뗀 배수 */
  afterTax: number;
  drop: PriceDrop;
}

export const assetRows: AssetRow[] = [
  {
    id: "kodex200", name: "KODEX 200", code: "069500", kind: "ETF",
    yearEnds: [26325, 32780, 26580, 29780, 39500, 39870, 29595, 36170, 32060, 60895, 81495],
    total: 3.7792, afterTax: 3.6654,
    drop: { rate: -50.7, peakDate: "2026-06-22", peakPrice: 148355, lowDate: "2026-11-25", lowPrice: 73140 },
  },
  {
    id: "tiger200", name: "TIGER 200", code: "102110", kind: "ETF",
    yearEnds: [26340, 32855, 26580, 29820, 39525, 39925, 29635, 36295, 32090, 60930, 81340],
    total: 3.8439, afterTax: 3.717,
    drop: { rate: -50.8, peakDate: "2026-06-22", peakPrice: 148165, lowDate: "2026-11-25", lowPrice: 72945 },
  },
  {
    id: "skhynix", name: "SK하이닉스", code: "000660", kind: "개별주",
    yearEnds: [44700, 76500, 60500, 94100, 118500, 131000, 75000, 141500, 173900, 651000, 1178000],
    total: 29.9715, afterTax: 29.3278,
    drop: { rate: -64.7, peakDate: "2026-06-22", peakPrice: 2919000, lowDate: "2026-11-25", lowPrice: 1030000 },
  },
  {
    id: "samsung", name: "삼성전자", code: "005930", kind: "개별주",
    yearEnds: [36040, 50960, 38700, 55800, 81000, 78300, 55300, 78500, 53200, 119900, 183700],
    total: 6.5336, afterTax: 6.2768,
    drop: { rate: -52.9, peakDate: "2026-06-18", peakPrice: 362500, lowDate: "2026-11-25", lowPrice: 170700 },
  },
  {
    id: "hyundai", name: "현대차", code: "005380", kind: "개별주",
    yearEnds: [146000, 156000, 118500, 120500, 192000, 209000, 151000, 203500, 212000, 296500, 326500],
    total: 3.1108, afterTax: 2.952,
    drop: { rate: -67, peakDate: "2026-06-01", peakPrice: 750000, lowDate: "2026-11-23", lowPrice: 247500 },
  },
  {
    id: "naver", name: "NAVER", code: "035420", kind: "개별주",
    yearEnds: [155000, 174000, 122000, 186500, 292500, 378500, 177500, 224000, 198900, 242500, 158500],
    total: 1.0586, afterTax: 1.0509,
    drop: { rate: -67.5, peakDate: "2021-09-06", peakPrice: 454000, lowDate: "2026-12-16", lowPrice: 147700 },
  },
];

/** 미국 S&P500 ETF 셋이 모두 상장돼 있던 첫날(2021년 4월 9일)부터 비교한다. 세금은 매매차익과 분배금에 15.4% */
export const US_START_LABEL = "2021년 4월 9일";
export const usEtfRows = [
  { id: "tiger-sp500", name: "TIGER 미국S&P500", code: "360750", listed: "2020-08-07", fee: 0.0068, startPrice: 11590, endPrice: 24500, total: 2.2576, afterTax: 2.0582, drop: -20.0 },
  { id: "ace-sp500", name: "ACE 미국S&P500", code: "360200", listed: "2020-08-07", fee: 0.0047, startPrice: 11685, endPrice: 24765, total: 2.2644, afterTax: 2.0637, drop: -20.0 },
  { id: "kodex-sp500", name: "KODEX 미국S&P500", code: "379800", listed: "2021-04-09", fee: 0.0062, startPrice: 10085, endPrice: 22210, total: 2.2783, afterTax: 2.0813, drop: -20.5 },
  { id: "kodex200", name: "KODEX 200", code: "069500", listed: "2002-10-14", fee: 0.15, startPrice: 43050, endPrice: 81495, total: 2.1257, afterTax: 2.0882, drop: -50.7 },
];

/** KODEX 200 구성 비중(FunETF, 2026년 12월 28일 확인) */
export const holdings = { samsung: 31.5, skhynix: 23.8 };

export const priceMultiple = (row: AssetRow, from = 0) => row.yearEnds[row.yearEnds.length - 1] / row.yearEnds[from];
export const formatTimes = (value: number) => `${value.toFixed(2)}배`;
export const formatRate = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
export const formatWon = (value: number) => `${value.toLocaleString("ko-KR")}원`;
export const formatManwon = (value: number) => {
  const man = Math.round(value / 10000);
  const eok = Math.floor(man / 10000);
  const rest = man % 10000;
  return [eok ? `${eok}억` : "", rest ? `${rest.toLocaleString("ko-KR")}만` : ""].filter(Boolean).join(" ") + "원";
};
export const formatDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return `${year}년 ${month}월 ${day}일`;
};
const heldYears = (Date.parse(END_DATE) - Date.parse(START_DATE)) / 86_400_000 / 365.25;
export const yearlyRate = (multiple: number) => (multiple ** (1 / heldYears) - 1) * 100;

const find = (id: string) => assetRows.find((row) => row.id === id)!;
const etf = find("kodex200");
const samsung = find("samsung");
const hynix = find("skhynix");
const hyundai = find("hyundai");
const naver = find("naver");
const topTwo = (holdings.samsung + holdings.skhynix).toFixed(1);
const money = (multiple: number) => formatManwon(INVESTMENT * multiple);
const stocks = assetRows.filter((row) => row.kind === "개별주");
export const winners = stocks.filter((row) => row.total > etf.total);
export const losers = stocks.filter((row) => row.total <= etf.total);

export const report = {
  slug: "etf-vs-direct-stock-10year-2026",
  title: "ETF vs 개별주 10년 수익률 2026 | 삼성전자·코덱스200 비교",
  heading: "ETF vs 개별주 10년 수익률 비교",
  description: `2016년 말에 산 KODEX 200은 배당까지 더해 ${etf.total.toFixed(1)}배, 삼성전자는 ${samsung.total.toFixed(1)}배, NAVER는 ${naver.total.toFixed(1)}배입니다. SK하이닉스·현대차와 미국 S&P500 ETF, 세금까지 비교했습니다.`,
  updatedAt: "2026-12-28",
  heroDescription: `2016년 말에 1,000만원씩 넣었다면 지금 얼마가 됐는지 ${END_LABEL} 종가로 비교했습니다.`,
  notice: [
    `${START_LABEL} 종가에 사서 ${END_LABEL} 종가까지 들고 있었을 때의 결과입니다. 삼성전자와 NAVER는 액면분할을 반영한 가격입니다.`,
    "배당은 배당락일 종가로 같은 종목을 바로 더 산 것으로 계산했고 매매 수수료는 넣지 않았습니다.",
    "지난 10년의 결과이며 투자 권유가 아닙니다.",
  ],
  points: [
    {
      title: `개별주 4개 중 ${winners.length}개만 ETF를 이겼습니다`,
      body: `${winners.map((row) => `${row.name} ${formatTimes(row.total)}`).join(", ")}는 KODEX 200(${formatTimes(etf.total)})보다 높았고, ${losers.map((row) => `${row.name} ${formatTimes(row.total)}`).join(", ")}는 낮았습니다.`,
    },
    {
      title: "종목에 따라 결과가 크게 갈렸습니다",
      body: `1,000만원이 SK하이닉스에서는 ${money(hynix.total)}, NAVER에서는 ${money(naver.total)}이 됐습니다.`,
    },
    {
      title: "ETF도 고점에서 절반이 됐습니다",
      body: `KODEX 200은 ${formatDate(etf.drop.peakDate)}부터 ${formatDate(etf.drop.lowDate)}까지 ${Math.abs(etf.drop.rate)}% 내렸습니다. 지금 삼성전자와 SK하이닉스가 이 ETF의 ${topTwo}%를 차지합니다.`,
    },
  ],
  taxRows: [
    { type: "국내 주식 ETF", example: "KODEX 200, TIGER 200", gain: "없음", dividend: "15.4%", trade: "없음" },
    { type: "국내 개별주", example: "삼성전자, NAVER", gain: "없음(대주주 제외)", dividend: "15.4%", trade: "0.20%" },
    { type: "국내 상장 미국 ETF", example: "TIGER 미국S&P500", gain: "15.4%", dividend: "15.4%", trade: "없음" },
  ],
  differences: [
    { topic: "종목을 고르는 일", etf: "지수를 그대로 따라가 고를 필요가 없습니다.", stock: "무엇을 사고 언제 팔지 직접 정해야 합니다." },
    { topic: "한 회사가 나빠질 때", etf: "다른 회사가 일부 메워 줍니다. 다만 비중이 큰 회사의 영향은 큽니다.", stock: `회사 하나에 결과가 달려 있습니다. NAVER는 고점보다 ${Math.abs(naver.drop.rate)}% 낮은 날도 있었습니다.` },
    { topic: "크게 오를 때", etf: "평균만큼 오릅니다.", stock: "ETF보다 훨씬 많이 오를 수 있지만 그 종목을 미리 골랐어야 합니다." },
    { topic: "들어가는 비용", etf: "해마다 보수를 냅니다. KODEX 200은 연 0.15%, TIGER 200은 연 0.05%입니다.", stock: "보수는 없고 팔 때 거래세 0.20%를 냅니다." },
  ],
  intro: [
    `이 비교에서 가장 조심해서 볼 점은 종목을 지금 골랐다는 것입니다. SK하이닉스가 ${formatTimes(hynix.total)}가 될지 2016년에 미리 알기는 어려웠습니다. 비교한 네 종목도 지금까지 남아 있는 대형주라서, 그사이 크게 줄거나 상장폐지된 회사는 빠져 있습니다.`,
    `ETF라고 덜 내린 것도 아닙니다. KODEX 200에서 삼성전자(${holdings.samsung}%)와 SK하이닉스(${holdings.skhynix}%)가 차지하는 비중이 ${topTwo}%라서, 두 회사가 내리면 ETF도 함께 내립니다. 여러 나라와 업종으로 나누고 싶다면 국내 지수 ETF 하나로는 부족할 수 있습니다.`,
    `산 시점도 결과를 바꿉니다. 2021년 말에 샀다면 주가만으로 KODEX 200은 ${formatTimes(priceMultiple(etf, 5))}, 현대차는 ${formatTimes(priceMultiple(hyundai, 5))}, NAVER는 ${formatTimes(priceMultiple(naver, 5))}입니다.`,
  ],
  faq: [
    {
      question: "10년 동안 ETF와 개별주 중 무엇이 더 올랐나요?",
      answer: `종목에 따라 다릅니다. 2016년 말부터 ${END_LABEL}까지 배당을 다시 투자했다면 KODEX 200은 ${formatTimes(etf.total)}입니다. SK하이닉스(${formatTimes(hynix.total)})와 삼성전자(${formatTimes(samsung.total)})는 더 높았고, 현대차(${formatTimes(hyundai.total)})와 NAVER(${formatTimes(naver.total)})는 낮았습니다.`,
    },
    {
      question: "KODEX 200과 TIGER 200은 수익률이 다른가요?",
      answer: `거의 같습니다. 두 ETF 모두 코스피200을 따라갑니다. 10년 동안 배당까지 더해 KODEX 200은 ${formatTimes(etf.total)}, TIGER 200은 ${formatTimes(find("tiger200").total)}였습니다. 보수는 KODEX 200이 연 0.15%, TIGER 200이 연 0.05%입니다.`,
    },
    {
      question: "ETF는 개별주보다 안전한가요?",
      answer: `한 회사가 망해서 생기는 손실은 줄지만 시장 전체가 내리면 함께 내립니다. KODEX 200도 2026년 6월 고점에서 11월까지 ${Math.abs(etf.drop.rate)}% 내렸습니다. 같은 때 삼성전자는 ${Math.abs(samsung.drop.rate)}%, SK하이닉스는 ${Math.abs(hynix.drop.rate)}% 내렸습니다.`,
    },
    {
      question: "미국 S&P500 ETF는 왜 따로 비교하나요?",
      answer: "비교한 세 상품이 2020년과 2021년에 상장해 10년 기록이 없기 때문입니다. 그래서 셋이 모두 있던 2021년 4월 9일부터 비교하고, 같은 기간의 KODEX 200을 함께 보여 줍니다.",
    },
    {
      question: "ETF와 개별주는 세금이 어떻게 다른가요?",
      answer: "국내 주식 ETF와 국내 개별주는 대주주가 아니면 매매차익에 세금이 없고 배당에 15.4%가 붙습니다. 코스피 개별주는 팔 때 0.20%를 더 냅니다. 국내에 상장된 미국 ETF는 매매차익에도 15.4%가 붙습니다.",
    },
  ],
  relatedLinks: [
    { href: "/tools/dca-investment-calculator/", label: "적립식 투자 계산기", description: "한 번에 넣지 않고 매달 나눠 샀을 때의 결과를 계산합니다." },
    { href: "/reports/samsung-electronics-stock-2016-vs-2026/", label: "삼성전자 2016년에 샀다면", description: "산 시점별 수익률과 받은 배당을 자세히 봅니다." },
    { href: "/reports/bitcoin-gold-sp500-10year-comparison-2026/", label: "비트코인·금·S&P500 10년 비교", description: "미국 S&P500의 10년 결과는 여기서 확인합니다." },
    { href: "/tools/domestic-stock-capital-gains-tax/", label: "국내주식 양도세 계산기", description: "대주주라면 내야 할 세금을 계산합니다." },
  ],
  sources: [
    { label: "Yahoo Finance 과거 시세(KODEX 200)", href: "https://finance.yahoo.com/quote/069500.KS/history/", description: "9개 종목과 ETF의 일별 종가, 배당, 액면분할" },
    { label: "금융위원회 주식시세정보", href: "https://www.data.go.kr/data/15094808/openapi.do", description: "삼성전자·SK하이닉스·현대차의 최근 1년 종가 대조" },
    { label: "FunETF KODEX 200", href: "https://www.funetf.co.kr/product/etf/view/KR7069500007", description: "총보수와 구성 비중" },
    { label: "삼성자산운용 ETF 세금 안내", href: "https://m.samsungfund.com/etf/insight/guide/view05.do", description: "ETF 매매차익, 분배금, 거래세" },
    { label: "한국세정신문 증권거래세 개정", href: "https://www.taxtimes.co.kr/mobile/article.html?no=272624", description: "2026년 코스피 증권거래세 0.05%와 농어촌특별세 0.15%" },
  ],
};
