import { buildMetalSeries, manWon, roundTrip, toWon, yearlyAnswer } from "./metalPrice.ts";
import { PRICES_FETCHED_AT } from "./monthlyPrices.ts";

export interface GoldFaqItem {
  question: string;
  answer: string;
}

const TROY_OUNCE_GRAM = 31.1034768;
const DON_GRAM = 3.75;

// 끝난 해의 설명. 진행 중인 해는 자동으로 쓴다. 해가 끝나면 여기에 한 줄을 더한다.
const YEAR_NOTES: Record<number, string> = {
  2017: "달러 금값은 제자리, 환율이 내려 원화로는 하락",
  2018: "환율이 더 내려 원화로는 2년 연속 하락",
  2019: "금값과 환율이 함께 상승",
  2020: "코로나19 확산기에 큰 폭 상승",
  2021: "달러 금값은 소폭 상승, 원화로는 소폭 하락",
  2022: "달러 금값은 그대로, 환율이 올라 원화로는 상승",
  2023: "완만한 상승",
  2024: "상승 폭 확대",
  2025: "10년 중 가장 크게 오른 해",
};

const series = buildMetalSeries("gold", YEAR_NOTES);
const { baseCompare: base, start, end, multiple } = series;
const [startWon, endWon] = [manWon(toWon(start, DON_GRAM)), manWon(toWon(end, DON_GRAM))];

// 하루 시세. 공식 자료가 없어 자동으로 바뀌지 않는다. 기사에서 확인해 날짜, 가격, 기사 주소를 함께 고친다.
// 월평균과 섞어 상승률을 계산하지 않는다.
const current = {
  dateLabel: "2026년 12월 24일",
  retailBuyDon: 690_000,
  retailSellDon: 608_000,
  krxPerGram: 157_540,
  articleHref: "https://www.topstarnews.net/news/articleView.html?idxno=16308727",
  articleLabel: "톱스타뉴스",
};
const trade = roundTrip(current);
const won = (value: number) => `${Math.round(value).toLocaleString("ko-KR")}원`;

export const goldPrice2016Vs2026 = {
  series,
  meta: {
    slug: "gold-price-2016-vs-2026",
    title: `금값 10년 비교 ${series.endYear} | 금 1돈 가격·수익률 한눈에 비교`,
    description:
      `금 1돈 원재료 가격은 ${base.startLabel} ${startWon}에서 ${base.endLabel} ${endWon}으로 ${endWon === startWon ? "비슷합니다" : multiple > 1 ? "올랐습니다" : "내렸습니다"}. 연도별 상승률과 최근 12개월 금값, 살 때와 팔 때 가격 차이를 비교표로 제공합니다.`,
    updatedAt: PRICES_FETCHED_AT,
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
      description: `월평균 국제 금값의 출처입니다. 월별 표에서 ${base.endLabel} 평균까지 확인했습니다.`,
    },
    {
      label: "유럽중앙은행 기준 환율",
      href: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
      description: "유로당 원화 환율을 유로당 달러 환율로 나눠 원달러 월평균을 계산했습니다.",
    },
    {
      label: `${current.dateLabel} 금은방·한국거래소 시세(${current.articleLabel})`,
      href: current.articleHref,
      description: "순금 1돈을 살 때와 팔 때 가격, 한국거래소 금시장 1g 가격을 확인한 기사입니다.",
    },
  ],
  baseCompare: base,
  current,
  yearPoints: series.yearPoints,
  previousMonth: series.previousMonth,
  monthPoints: series.monthPoints,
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
        `${base.startLabel} 평균 국제 금값과 환율로 계산하면 1돈에 ${startWon}입니다. 10년 뒤인 ${base.endLabel} 평균은 ${endWon}으로 약 ${multiple.toFixed(1)}배입니다. 부가세와 세공비를 뺀 원재료 가격입니다.`,
    },
    {
      question: "지금 금 1돈은 얼마인가요?",
      answer:
        `${current.dateLabel} 순금 1돈은 살 때 ${won(current.retailBuyDon)}, 팔 때 ${won(current.retailSellDon)}으로 보도됐습니다. 한국거래소 금시장 가격은 1g에 ${won(current.krxPerGram)}으로, 1돈으로 바꾸면 ${manWon(current.krxPerGram * DON_GRAM)}입니다. 시세는 매일 바뀌므로 거래 전에 다시 확인하세요.`,
    },
    {
      question: "금을 사서 바로 팔면 얼마나 손해인가요?",
      answer:
        `${current.dateLabel} 가격으로 1돈을 ${won(current.retailBuyDon)}에 사서 ${won(current.retailSellDon)}에 팔면 ${won(trade.loss)}, 약 ${trade.lossRate.toFixed(1)}%를 잃습니다. 살 때 가격에는 부가세가 들어 있지만 팔 때는 돌려받지 못하기 때문입니다. 본전을 찾으려면 팔 때 가격이 약 ${trade.breakEvenRate.toFixed(1)}% 올라야 합니다.`,
    },
    {
      question: "금값은 매년 올랐나요?",
      answer:
        yearlyAnswer(series, "금값", DON_GRAM, "1돈"),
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
