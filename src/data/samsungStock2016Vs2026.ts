export interface SamsungStockYearPoint {
  year: number;
  /** 그해 마지막 거래일 종가. 2026년은 기준일 종가 */
  priceKrw: number;
  lowKrw: number;
  highKrw: number;
}

export interface SamsungStockEntry {
  label: string;
  date: string;
  priceKrw: number;
  /** 산 날 다음부터 2026년 3분기까지 받은 주당 배당 합계(세전) */
  dividendKrw: number;
}

export interface SamsungStockFaqItem {
  question: string;
  answer: string;
}

/**
 * 모든 가격은 50:1 액면분할을 반영한 종가. 출처와 확인 내용: docs/plan/202612/samsung-electronics-stock-2016-vs-2026-loop.md
 * 갱신할 때는 current, entries 의 배당, yearPoints 의 마지막 해와 아래 문구를 함께 고친다.
 */
const current = { date: "2026-12-24", label: "2026년 12월 24일", priceKrw: 183700 };
const peak = { date: "2026-06-18", label: "2026년 6월 18일", priceKrw: 362500 };
const latestDividend = { label: "2026년 3분기", perShareKrw: 4601 };

const entries: SamsungStockEntry[] = [
  { label: "2016년 첫 거래일(1월 4일)", date: "2016-01-04", priceKrw: 24100, dividendKrw: 20039 },
  { label: "2016년 6월 30일", date: "2016-06-30", priceKrw: 28500, dividendKrw: 20019 },
  { label: "2016년 마지막 거래일(12월 29일)", date: "2016-12-29", priceKrw: 36040, dividendKrw: 19469 },
];
const start = entries[1];

export const samsungStock2016Vs2026 = {
  meta: {
    slug: "samsung-electronics-stock-2016-vs-2026",
    title: "삼성전자 2016년에 샀다면 2026 | 10년 수익률 한눈에 비교",
    description:
      "2016년 6월 말 28,500원이던 삼성전자는 2026년 12월 24일 183,700원으로 약 6.45배입니다. 투자금별 평가액과 받은 배당, 연말 주가, 6월 고점 대비 하락폭까지 비교했습니다.",
    updatedAt: "2026-12-28",
    methodology:
      "삼성전자 보통주(005930)의 각 날짜 종가를 비교했습니다. 2018년 5월 50:1 액면분할 전 가격은 50으로 나눈 값입니다.",
    dividendNote:
      "배당은 2026년 3분기까지 받은 금액을 더한 세전 값이고 재투자는 넣지 않았습니다. 아직 정해지지 않은 4분기 배당은 빠져 있습니다.",
    caution:
      "과거 수익률 비교이며 투자 권유가 아닙니다. 산 날과 판 날, 세금, 수수료에 따라 실제 수익률은 달라집니다.",
  },
  sourceLinks: [
    {
      label: "삼성전자 IR 주주환원",
      href: "https://www.samsung.com/global/ir/stock-information/shareholder-return/",
      description: "2021~2025년 주당 배당금과 2026년 3분기 배당 4,601원을 확인한 회사 공식 자료입니다.",
    },
    {
      label: "금융위원회 주식시세정보",
      href: "https://www.data.go.kr/data/15094808/openapi.do",
      description: "2026년 12월 24일 종가와 6월 18일 최고 종가를 확인한 공공데이터입니다.",
    },
    {
      label: "Yahoo Finance 과거 시세",
      href: "https://finance.yahoo.com/quote/005930.KS/history/",
      description: "2016년부터의 일별 종가와 배당락, 액면분할 이력을 확인한 자료입니다. 2020년 이전과 2026년 1·2분기 배당은 이 이력을 썼습니다.",
    },
    {
      label: "재경일보 2026년 11월 27일 보도",
      href: "https://news.jkn.co.kr/post/1126459",
      description: "2026년 3분기 배당 4,601원이 분기배당과 특별배당을 합친 금액이라는 점을 확인한 기사입니다.",
    },
  ],
  current,
  peak,
  latestDividend,
  entries,
  baseCompare: {
    startLabel: start.label,
    endLabel: current.label,
    startPriceKrw: start.priceKrw,
    endPriceKrw: current.priceKrw,
    years: yearsBetween(start.date, current.date),
    stockSplit: "50:1 액면분할 반영 종가",
    dividendPerShare: start.dividendKrw,
  },
  yearPoints: [
    { year: 2016, priceKrw: 36040, lowKrw: 22520, highKrw: 36240 },
    { year: 2017, priceKrw: 50960, lowKrw: 35560, highKrw: 57220 },
    { year: 2018, priceKrw: 38700, lowKrw: 38250, highKrw: 53000 },
    { year: 2019, priceKrw: 55800, lowKrw: 37450, highKrw: 56700 },
    { year: 2020, priceKrw: 81000, lowKrw: 42500, highKrw: 81000 },
    { year: 2021, priceKrw: 78300, lowKrw: 68800, highKrw: 91000 },
    { year: 2022, priceKrw: 55300, lowKrw: 52600, highKrw: 78900 },
    { year: 2023, priceKrw: 78500, lowKrw: 55400, highKrw: 78500 },
    { year: 2024, priceKrw: 53200, lowKrw: 49900, highKrw: 87800 },
    { year: 2025, priceKrw: 119900, lowKrw: 51000, highKrw: 119900 },
    { year: 2026, priceKrw: 183700, lowKrw: 128500, highKrw: 362500 },
  ] satisfies SamsungStockYearPoint[],
  investmentCases: [
    { label: "100만원", amount: 1_000_000 },
    { label: "500만원", amount: 5_000_000 },
    { label: "1000만원", amount: 10_000_000 },
    { label: "1억원", amount: 100_000_000 },
  ],
  ctaLinks: [
    {
      href: "/reports/stock-news-chart/",
      label: "삼성전자 최근 주가와 뉴스",
      description: "이 리포트는 12월 24일 종가 기준입니다. 그 뒤의 주가와 크게 움직인 날의 뉴스는 여기서 봅니다.",
    },
    {
      href: "/reports/etf-vs-direct-stock-10year-2026/",
      label: "ETF vs 직접투자 10년 비교",
      description: "삼성전자 같은 개별주와 KODEX200·TIGER200 같은 ETF를 장기 수익률과 변동성 기준으로 비교합니다.",
    },
    {
      href: "/reports/bitcoin-gold-sp500-10year-comparison-2026/",
      label: "비트코인·금·S&P500 10년 수익률 비교",
      description: "삼성전자만이 아니라 글로벌 주식, 금, 비트코인까지 10년 투자 성과를 한 번에 비교합니다.",
    },
    {
      href: "/tools/dca-investment-calculator/",
      label: "적립식 투자 계산기",
      description: "삼성전자를 한 번에 산 경우와 매달 나눠 산 경우의 차이를 직접 시뮬레이션할 수 있습니다.",
    },
    {
      href: "/reports/gold-price-2016-vs-2026/",
      label: "금값 10년 비교 2026",
      description: "같은 10년 동안 한국인이 좋아하는 금은 얼마나 올랐는지 삼성전자와 비교해 볼 수 있습니다.",
    },
    {
      href: "/reports/salary-asset-2016-vs-2026/",
      label: "평균 연봉·자산 2016 vs 2026",
      description: "삼성전자 주가가 오른 동안 월급과 평균 자산은 얼마나 따라왔는지 함께 확인합니다.",
    },
  ],
  faq: [
    {
      question: "2016년에 삼성전자 주식을 샀다면 2026년에는 몇 배가 됐나요?",
      answer:
        "산 날에 따라 다릅니다. 2026년 12월 24일 종가 183,700원 기준으로 2016년 첫 거래일(24,100원)에 샀다면 7.62배, 6월 30일(28,500원)은 6.45배, 마지막 거래일(36,040원)은 5.10배입니다. 받은 배당까지 더하면 각각 8.45배, 7.15배, 5.64배입니다.",
    },
    {
      question: "2016년 삼성전자 주가가 140만 원대 아니었나요?",
      answer:
        "맞습니다. 2016년 6월 30일 종가는 142만 5,000원이었습니다. 2018년 5월 1주를 50주로 나누는 액면분할을 했기 때문에 지금 주가와 비교하려면 50으로 나눈 28,500원을 써야 합니다. 그때 1주를 샀다면 지금은 50주입니다.",
    },
    {
      question: "2016년에 산 삼성전자로 배당은 얼마나 받았나요?",
      answer:
        "2016년 6월 30일에 샀다면 2026년 3분기까지 지금 1주 기준으로 세전 20,019원입니다. 산 가격 28,500원의 약 70%입니다. 이 가운데 4,601원(23%)은 2026년 3분기 한 번에 나온 배당입니다.",
    },
    {
      question: "삼성전자는 매년 꾸준히 올랐나요?",
      answer:
        "아닙니다. 연말 종가로 보면 2018년, 2021년, 2022년, 2024년은 내렸습니다. 2024년 말 53,200원은 2017년 말 50,960원과 큰 차이가 없었고, 그 뒤 2년 동안 크게 올랐습니다.",
    },
    {
      question: "삼성전자는 고점에서 얼마나 내렸나요?",
      answer:
        "종가 기준 최고가는 2026년 6월 18일 362,500원입니다. 12월 24일 183,700원은 고점보다 49.3% 낮습니다. 6월 고점에 산 사람은 원금이 절반 가까이 줄어든 상태입니다.",
    },
    {
      question: "삼성전자와 ETF 중 무엇이 더 나은가요?",
      answer:
        "삼성전자는 한 회사의 실적과 반도체 경기에 수익이 크게 좌우됩니다. ETF는 여러 종목에 나눠 담아 한 회사의 영향이 작습니다. 지난 수익률만으로 앞으로의 결과를 알 수는 없으니, 큰 하락을 견딜 수 있는 금액과 기간인지 먼저 따져 보세요.",
    },
  ] satisfies SamsungStockFaqItem[],
};

/** 날짜 두 개 사이의 연수 */
export function yearsBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000 / 365.25;
}

export function formatWon(value: number): string {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

export function formatManwon(value: number): string {
  const rounded = Math.round(value / 10000);
  if (rounded >= 10000) {
    const eok = Math.floor(rounded / 10000);
    const man = rounded % 10000;
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  return `${rounded.toLocaleString("ko-KR")}만원`;
}

export function formatPercent(value: number, signed = false): string {
  const sign = signed && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

export function calcCagr(start: number, end: number, years: number): number {
  return (end / start) ** (1 / years) - 1;
}

export function calcChangeRate(start: number, end: number): number {
  return (end / start - 1) * 100;
}
