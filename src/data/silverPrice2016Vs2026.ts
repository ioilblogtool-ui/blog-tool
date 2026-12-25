export interface SilverYearPoint {
  year: number;
  priceUsdOz: number;
  usdKrw: number;
  note: string;
}

export interface SilverMonthPoint {
  month: number;
  priceUsdOz: number;
  usdKrw: number;
}

export interface SilverFaqItem {
  question: string;
  answer: string;
}

const TROY_OUNCE_GRAM = 31.1034768;
const DON_GRAM = 3.75;
const KILOGRAM_GRAM = 1000;

export const silverPrice2016Vs2026 = {
  meta: {
    slug: "silver-price-2016-vs-2026",
    title: "은값 10년 비교 2026 | 은 1돈·1kg 가격 한눈에 비교",
    description:
      "은 1kg 원재료 가격은 2016년 11월 약 65만 원에서 2026년 11월 약 204만 원으로 올랐습니다. 연도별 상승률과 2026년 월별 은값, 은 1돈 살 때와 팔 때 가격을 비교표로 제공합니다.",
    updatedAt: "2026-12-25",
    methodology:
      "10년 비교는 세계은행이 발표하는 월평균 국제 은값에 같은 달 평균 원달러 환율을 곱해 1돈(3.75g)과 1kg으로 바꾼 값입니다. 환율은 유럽중앙은행의 유로 기준 환율로 계산했습니다.",
    caution:
      "부가세와 제조비가 빠진 원재료 가격이라 실버바를 살 때 내는 돈과 다릅니다. 과거 가격을 비교하는 글이며 투자를 권하지 않습니다.",
  },
  constants: {
    troyOunceGram: TROY_OUNCE_GRAM,
    donGram: DON_GRAM,
    kilogramGram: KILOGRAM_GRAM,
  },
  sourceLinks: [
    {
      label: "세계은행 원자재 가격(Pink Sheet)",
      href: "https://www.worldbank.org/en/research/commodity-markets",
      description: "월평균·연평균 국제 은값의 출처입니다. 2026년 12월 2일 갱신된 월별 표에서 11월 평균까지 확인했습니다.",
    },
    {
      label: "유럽중앙은행 기준 환율",
      href: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
      description: "유로당 원화 환율을 유로당 달러 환율로 나눠 원달러 월평균을 계산했습니다.",
    },
    {
      label: "12월 24일 한국금거래소 은 시세(톱스타뉴스)",
      href: "https://www.topstarnews.net/news/articleView.html?idxno=16308727",
      description: "은 1돈을 살 때와 팔 때 가격을 확인한 기사입니다.",
    },
  ],
  baseCompare: {
    startLabel: "2016년 11월",
    endLabel: "2026년 11월",
    startUsdOz: 17.4,
    endUsdOz: 47.4,
    startUsdKrw: 1163.7,
    endUsdKrw: 1340.2,
  },
  // 하루 시세. 월평균과 섞어 상승률을 계산하지 않는다.
  current: {
    dateLabel: "2026년 12월 24일",
    retailBuyDon: 7_630,
    retailSellDon: 6_520,
  },
  // 연평균. 2026년은 1~11월 평균. 환율은 금값 리포트와 같은 값을 쓴다.
  yearPoints: [
    { year: 2016, priceUsdOz: 17.1, usdKrw: 1161.1, note: "비교 기준" },
    { year: 2017, priceUsdOz: 17.1, usdKrw: 1130.4, note: "달러 은값은 그대로, 환율이 내려 원화로는 하락" },
    { year: 2018, priceUsdOz: 15.7, usdKrw: 1100.4, note: "은값과 환율이 함께 하락" },
    { year: 2019, priceUsdOz: 16.2, usdKrw: 1165.7, note: "소폭 반등" },
    { year: 2020, priceUsdOz: 20.5, usdKrw: 1179.9, note: "코로나19 확산기에 큰 폭 상승" },
    { year: 2021, priceUsdOz: 25.2, usdKrw: 1144.6, note: "달러 은값이 오르며 상승세 지속" },
    { year: 2022, priceUsdOz: 21.8, usdKrw: 1291.8, note: "달러 은값은 하락, 환율이 올라 원화 하락 폭은 작음" },
    { year: 2023, priceUsdOz: 23.4, usdKrw: 1306.7, note: "완만한 상승" },
    { year: 2024, priceUsdOz: 28.3, usdKrw: 1363.8, note: "상승 폭 확대" },
    { year: 2025, priceUsdOz: 39.8, usdKrw: 1422.1, note: "하반기에 빠르게 상승" },
    { year: 2026, priceUsdOz: 69.6, usdKrw: 1438.8, note: "1~11월 평균. 1월을 정점으로 하락" },
  ] satisfies SilverYearPoint[],
  previousMonth: { priceUsdOz: 62.3, usdKrw: 1466.8 },
  monthPoints: [
    { month: 1, priceUsdOz: 92.1, usdKrw: 1457.1 },
    { month: 2, priceUsdOz: 81.9, usdKrw: 1448.2 },
    { month: 3, priceUsdOz: 77.9, usdKrw: 1490.8 },
    { month: 4, priceUsdOz: 75.9, usdKrw: 1481.3 },
    { month: 5, priceUsdOz: 78, usdKrw: 1490.8 },
    { month: 6, priceUsdOz: 66.7, usdKrw: 1530.1 },
    { month: 7, priceUsdOz: 58.8, usdKrw: 1490.8 },
    { month: 8, priceUsdOz: 65.4, usdKrw: 1402.9 },
    { month: 9, priceUsdOz: 64.6, usdKrw: 1358.4 },
    { month: 10, priceUsdOz: 57, usdKrw: 1336.5 },
    { month: 11, priceUsdOz: 47.4, usdKrw: 1340.2 },
  ] satisfies SilverMonthPoint[],
  investmentCases: [
    { label: "100만원", amount: 1_000_000 },
    { label: "500만원", amount: 5_000_000 },
    { label: "1000만원", amount: 10_000_000 },
    { label: "1억원", amount: 100_000_000 },
  ],
  ctaLinks: [
    {
      href: "/reports/gold-price-2016-vs-2026/",
      label: "금값 10년 비교 2026",
      description: "같은 10년 동안 금 1돈은 얼마나 올랐는지 연도별·월별 가격으로 비교합니다.",
    },
    {
      href: "/reports/bitcoin-gold-sp500-10year-comparison-2026/",
      label: "비트코인·금·S&P500 10년 수익률 비교",
      description: "귀금속만 보는 대신 비트코인과 미국 주식까지 함께 놓고 10년 성과를 비교합니다.",
    },
    {
      href: "/reports/salary-asset-2016-vs-2026/",
      label: "평균 연봉·자산 2016 vs 2026",
      description: "은값이 오르는 동안 월급과 자산은 얼마나 늘었는지 확인할 수 있습니다.",
    },
    {
      href: "/reports/seoul-housing-2016-vs-2026/",
      label: "서울 집값 2016 vs 2026",
      description: "귀금속 상승률과 한국인이 가장 크게 체감하는 부동산 가격 변화를 함께 비교합니다.",
    },
    {
      href: "/tools/dca-investment-calculator/",
      label: "적립식 투자 계산기",
      description: "은을 한 번에 사는 대신 매달 나눠 샀을 때 결과가 어떻게 달라지는지 계산해 볼 수 있습니다.",
    },
  ],
  faq: [
    {
      question: "10년 전 은 1kg은 얼마였나요?",
      answer:
        "2016년 11월 평균 국제 은값과 환율로 계산하면 1kg에 약 65만 원입니다. 10년 뒤인 2026년 11월 평균은 약 204만 원으로 약 3.1배입니다. 부가세와 제조비를 뺀 원재료 가격입니다.",
    },
    {
      question: "지금 은 1돈은 얼마인가요?",
      answer:
        "2026년 12월 24일 한국금거래소 은 1돈은 살 때 7,630원, 팔 때 6,520원으로 보도됐습니다. 시세는 하루에도 여러 번 바뀌므로 거래 전에 다시 확인하세요.",
    },
    {
      question: "은을 사서 바로 팔면 얼마나 손해인가요?",
      answer:
        "12월 24일 가격으로 1돈을 7,630원에 사서 6,520원에 팔면 1,110원, 약 14.5%를 잃습니다. 본전을 찾으려면 팔 때 가격이 약 17.0% 올라야 합니다. 실버바는 제품마다 제조비가 달라 차이가 더 날 수 있습니다.",
    },
    {
      question: "은값이 금값보다 더 많이 올랐나요?",
      answer:
        "2016년 11월과 2026년 11월을 비교하면 아닙니다. 원화 기준으로 은은 약 3.1배, 금은 약 3.6배가 됐습니다. 다만 은값이 가장 높았던 2026년 1월에 비교하면 은이 더 많이 오른 것으로 나옵니다. 은은 가격이 크게 움직여 비교하는 달에 따라 답이 달라집니다.",
    },
    {
      question: "은값은 매년 올랐나요?",
      answer:
        "아닙니다. 원화로 바꾼 연평균 은값은 2017년, 2018년, 2022년에 전년보다 내렸습니다. 2026년에도 1kg 월평균이 1월에 약 431만 원까지 올랐다가 11월에는 약 204만 원으로 내려왔습니다.",
    },
    {
      question: "은 투자는 금 투자와 무엇이 다른가요?",
      answer:
        "은은 태양광 패널과 전자부품 같은 산업용으로 많이 쓰여 경기의 영향을 더 받습니다. 가격 변동도 큽니다. 2026년 최고 달에서 11월까지 금은 약 30% 내렸고 은은 약 53% 내렸습니다.",
    },
  ] satisfies SilverFaqItem[],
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
  return `$${value.toLocaleString("en-US", { maximumFractionDigits: 3 })}`;
}

export function formatPercent(value: number, signed = false): string {
  const sign = signed && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

export function calcCagr(start: number, end: number, years: number): number {
  return (end / start) ** (1 / years) - 1;
}

export function calcSilverMetrics(priceUsdOz: number, usdKrw: number) {
  const krwPerOz = priceUsdOz * usdKrw;
  const krwPerGram = krwPerOz / TROY_OUNCE_GRAM;
  const krwPerDon = krwPerGram * DON_GRAM;
  const krwPerKg = krwPerGram * KILOGRAM_GRAM;
  return {
    krwPerOz,
    krwPerGram,
    krwPerDon,
    krwPerKg,
  };
}

export function calcChangeRate(start: number, end: number): number {
  return (end / start - 1) * 100;
}
