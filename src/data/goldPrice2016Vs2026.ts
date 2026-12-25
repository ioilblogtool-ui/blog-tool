export interface GoldYearPoint {
  year: number;
  priceUsdOz: number;
  usdKrw: number;
  note: string;
}

export interface GoldMonthPoint {
  month: number;
  priceUsdOz: number;
  usdKrw: number;
}

export interface GoldFaqItem {
  question: string;
  answer: string;
}

const TROY_OUNCE_GRAM = 31.1034768;
const DON_GRAM = 3.75;

export const goldPrice2016Vs2026 = {
  meta: {
    slug: "gold-price-2016-vs-2026",
    title: "금값 10년 비교 2026 | 금 1돈 가격·수익률 한눈에 비교",
    description:
      "금 1돈 원재료 가격은 2016년 11월 약 17만 원에서 2026년 11월 약 62만 원으로 올랐습니다. 연도별 상승률과 2026년 월별 금값, 살 때와 팔 때 가격 차이를 비교표로 제공합니다.",
    updatedAt: "2026-12-25",
    methodology:
      "10년 비교는 세계은행이 발표하는 월평균 국제 금값에 같은 달 평균 원달러 환율을 곱해 1돈(3.75g)으로 바꾼 값입니다. 환율은 유럽중앙은행의 유로 기준 환율로 계산했습니다.",
    caution:
      "부가세와 세공비가 빠진 원재료 가격이라 금은방에서 살 때 내는 돈보다 낮습니다. 과거 가격을 비교하는 글이며 투자를 권하지 않습니다.",
  },
  constants: {
    troyOunceGram: TROY_OUNCE_GRAM,
    donGram: DON_GRAM,
  },
  sourceLinks: [
    {
      label: "세계은행 원자재 가격(Pink Sheet)",
      href: "https://www.worldbank.org/en/research/commodity-markets",
      description: "월평균·연평균 국제 금값의 출처입니다. 2026년 12월호에 11월 평균까지 실려 있습니다.",
    },
    {
      label: "유럽중앙은행 기준 환율",
      href: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
      description: "유로당 원화 환율을 유로당 달러 환율로 나눠 원달러 월평균을 계산했습니다.",
    },
    {
      label: "12월 24일 금은방·한국거래소 시세(톱스타뉴스)",
      href: "https://www.topstarnews.net/news/articleView.html?idxno=16308727",
      description: "순금 1돈을 살 때와 팔 때 가격, 한국거래소 금시장 1g 가격을 확인한 기사입니다.",
    },
  ],
  baseCompare: {
    startLabel: "2016년 11월",
    endLabel: "2026년 11월",
    startUsdOz: 1238,
    endUsdOz: 3821,
    startUsdKrw: 1163.7,
    endUsdKrw: 1340.2,
  },
  // 하루 시세. 월평균과 섞어 상승률을 계산하지 않는다.
  current: {
    dateLabel: "2026년 12월 24일",
    retailBuyDon: 690_000,
    retailSellDon: 608_000,
    krxPerGram: 157_540,
  },
  // 연평균. 2026년은 1~11월 평균.
  yearPoints: [
    { year: 2016, priceUsdOz: 1249, usdKrw: 1161.1, note: "비교 기준" },
    { year: 2017, priceUsdOz: 1258, usdKrw: 1130.4, note: "달러 금값은 제자리, 환율이 내려 원화로는 하락" },
    { year: 2018, priceUsdOz: 1269, usdKrw: 1100.4, note: "환율이 더 내려 원화로는 2년 연속 하락" },
    { year: 2019, priceUsdOz: 1393, usdKrw: 1165.7, note: "금값과 환율이 함께 상승" },
    { year: 2020, priceUsdOz: 1770, usdKrw: 1179.9, note: "코로나19 확산기에 큰 폭 상승" },
    { year: 2021, priceUsdOz: 1800, usdKrw: 1144.6, note: "달러 금값은 소폭 상승, 원화로는 소폭 하락" },
    { year: 2022, priceUsdOz: 1801, usdKrw: 1291.8, note: "달러 금값은 그대로, 환율이 올라 원화로는 상승" },
    { year: 2023, priceUsdOz: 1943, usdKrw: 1306.7, note: "완만한 상승" },
    { year: 2024, priceUsdOz: 2388, usdKrw: 1363.8, note: "상승 폭 확대" },
    { year: 2025, priceUsdOz: 3442, usdKrw: 1422.1, note: "10년 중 가장 크게 오른 해" },
    { year: 2026, priceUsdOz: 4445, usdKrw: 1438.8, note: "1~11월 평균. 2월을 정점으로 하락" },
  ] satisfies GoldYearPoint[],
  previousMonth: { priceUsdOz: 4309, usdKrw: 1466.8 },
  monthPoints: [
    { month: 1, priceUsdOz: 4753, usdKrw: 1457.1 },
    { month: 2, priceUsdOz: 5020, usdKrw: 1448.2 },
    { month: 3, priceUsdOz: 4856, usdKrw: 1490.8 },
    { month: 4, priceUsdOz: 4721, usdKrw: 1481.3 },
    { month: 5, priceUsdOz: 4587, usdKrw: 1490.8 },
    { month: 6, priceUsdOz: 4228, usdKrw: 1530.1 },
    { month: 7, priceUsdOz: 4073, usdKrw: 1490.8 },
    { month: 8, priceUsdOz: 4411, usdKrw: 1402.9 },
    { month: 9, priceUsdOz: 4319, usdKrw: 1358.4 },
    { month: 10, priceUsdOz: 4105, usdKrw: 1336.5 },
    { month: 11, priceUsdOz: 3821, usdKrw: 1340.2 },
  ] satisfies GoldMonthPoint[],
  investmentCases: [
    { label: "100만원", amount: 1_000_000 },
    { label: "500만원", amount: 5_000_000 },
    { label: "1000만원", amount: 10_000_000 },
    { label: "1억원", amount: 100_000_000 },
  ],
  ctaLinks: [
    {
      href: "/reports/bitcoin-gold-sp500-10year-comparison-2026/",
      label: "비트코인·금·S&P500 10년 수익률 비교",
      description: "금만 보면 아쉬울 때, 같은 10년 동안 비트코인과 미국 주식은 얼마나 달랐는지 비교합니다.",
    },
    {
      href: "/reports/seoul-housing-2016-vs-2026/",
      label: "서울 집값 2016 vs 2026",
      description: "금값 상승을 서울 집값 변화와 함께 보면 한국인의 체감 자산 격차가 더 선명해집니다.",
    },
    {
      href: "/reports/salary-asset-2016-vs-2026/",
      label: "평균 연봉·자산 2016 vs 2026",
      description: "금값은 올랐는데 월급과 자산은 얼마나 따라왔는지 같이 확인할 수 있습니다.",
    },
    {
      href: "/reports/etf-vs-direct-stock-10year-2026/",
      label: "ETF vs 직접투자 10년 비교",
      description: "실물 금 대신 ETF형 자산을 고민한다면 10년 투자 방식 차이를 이어서 볼 수 있습니다.",
    },
    {
      href: "/tools/dca-investment-calculator/",
      label: "적립식 투자 계산기",
      description: "한 번에 금을 산 경우가 아니라 매달 나눠 샀다면 결과가 어떻게 달라지는지 계산합니다.",
    },
  ],
  faq: [
    {
      question: "10년 전 금 1돈은 얼마였나요?",
      answer:
        "2016년 11월 평균 국제 금값과 환율로 계산하면 1돈에 약 17만 원입니다. 10년 뒤인 2026년 11월 평균은 약 62만 원으로 약 3.6배입니다. 부가세와 세공비를 뺀 원재료 가격입니다.",
    },
    {
      question: "지금 금 1돈은 얼마인가요?",
      answer:
        "2026년 12월 24일 순금 1돈은 살 때 69만 원, 팔 때 60만 8천 원으로 보도됐습니다. 한국거래소 금시장 가격은 1g에 15만 7,540원으로, 1돈으로 바꾸면 약 59만 원입니다. 시세는 매일 바뀌므로 거래 전에 다시 확인하세요.",
    },
    {
      question: "금을 사서 바로 팔면 얼마나 손해인가요?",
      answer:
        "12월 24일 가격으로 1돈을 69만 원에 사서 60만 8천 원에 팔면 8만 2천 원, 약 11.9%를 잃습니다. 살 때 가격에는 부가세가 들어 있지만 팔 때는 돌려받지 못하기 때문입니다. 본전을 찾으려면 팔 때 가격이 약 13.5% 올라야 합니다.",
    },
    {
      question: "금값은 매년 올랐나요?",
      answer:
        "아닙니다. 원화로 바꾼 연평균 금값은 2017년, 2018년, 2021년에 전년보다 내렸습니다. 2026년에도 월평균 기준으로 2월에 약 88만 원까지 올랐다가 11월에는 약 62만 원으로 내려왔습니다.",
    },
    {
      question: "금은방 가격이 국제 금값보다 비싼 이유는 무엇인가요?",
      answer:
        "국제 금값을 1돈으로 바꾼 가격에는 부가세 10%와 판매 마진이 들어 있지 않습니다. 반지나 목걸이처럼 가공한 제품은 세공비도 더 붙습니다.",
    },
  ] satisfies GoldFaqItem[],
};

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

export function formatUsd(value: number): string {
  return `$${value.toLocaleString("en-US", { maximumFractionDigits: 1 })}`;
}

export function formatPercent(value: number, signed = false): string {
  const sign = signed && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

export function calcCagr(start: number, end: number, years: number): number {
  return (end / start) ** (1 / years) - 1;
}

export function calcGoldMetrics(priceUsdOz: number, usdKrw: number) {
  const krwPerOz = priceUsdOz * usdKrw;
  const krwPerGram = krwPerOz / TROY_OUNCE_GRAM;
  const krwPerDon = krwPerGram * DON_GRAM;
  return {
    krwPerOz,
    krwPerGram,
    krwPerDon,
  };
}

export function calcChangeRate(start: number, end: number): number {
  return ((end / start) - 1) * 100;
}
