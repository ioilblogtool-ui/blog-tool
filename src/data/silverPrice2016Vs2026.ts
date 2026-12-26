import { buildMetalSeries, manWon, roundTrip, toWon, yearlyAnswer } from "./metalPrice.ts";
import { PRICES_FETCHED_AT } from "./monthlyPrices.ts";
import { goldPrice2016Vs2026 } from "./goldPrice2016Vs2026.ts";

export interface SilverFaqItem {
  question: string;
  answer: string;
}

const TROY_OUNCE_GRAM = 31.1034768;
const DON_GRAM = 3.75;
const KILOGRAM_GRAM = 1000;

// 끝난 해의 설명. 진행 중인 해는 자동으로 쓴다. 해가 끝나면 여기에 한 줄을 더한다.
const YEAR_NOTES: Record<number, string> = {
  2017: "달러 은값은 그대로, 환율이 내려 원화로는 하락",
  2018: "은값과 환율이 함께 하락",
  2019: "소폭 반등",
  2020: "코로나19 확산기에 큰 폭 상승",
  2021: "달러 은값이 오르며 상승세 지속",
  2022: "달러 은값은 하락, 환율이 올라 원화 하락 폭은 작음",
  2023: "완만한 상승",
  2024: "상승 폭 확대",
  2025: "하반기에 빠르게 상승",
};

const series = buildMetalSeries("silver", YEAR_NOTES);
const { baseCompare: base, start, end, multiple } = series;
const [startWon, endWon] = [manWon(toWon(start, KILOGRAM_GRAM)), manWon(toWon(end, KILOGRAM_GRAM))];

// 하루 시세. 공식 자료가 없어 자동으로 바뀌지 않는다. 기사에서 확인해 날짜, 가격, 기사 주소를 함께 고친다.
// 월평균과 섞어 상승률을 계산하지 않는다.
const current = {
  dateLabel: "2026년 12월 24일",
  retailBuyDon: 7_630,
  retailSellDon: 6_520,
  articleHref: "https://www.topstarnews.net/news/articleView.html?idxno=16308727",
  articleLabel: "톱스타뉴스",
};
const trade = roundTrip(current);
const won = (value: number) => `${Math.round(value).toLocaleString("ko-KR")}원`;

// 금과 비교하는 문장. 은이 가장 높던 달에는 순위가 바뀔 수 있다
const gold = goldPrice2016Vs2026.series;
const silverAhead = multiple > gold.multiple;
const goldAtPeak = gold.monthPoints.find((point) => point.label === series.peak.label)!;
const silverAheadAtPeak = toWon(series.peak, 1) / toWon(start, 1) > toWon(goldAtPeak, 1) / toWon(gold.start, 1);
const lead = (ahead: boolean) => (ahead ? "은이 더 많이" : "금이 더 많이");
const compareAnswer = `${base.startLabel}과 ${base.endLabel}을 비교하면 ${silverAhead ? "그렇습니다" : "아닙니다"}. 원화 기준으로 은은 약 ${multiple.toFixed(1)}배, 금은 약 ${gold.multiple.toFixed(1)}배가 됐습니다.${
  silverAhead === silverAheadAtPeak ? "" : ` 다만 은값이 가장 높았던 ${series.peak.label}에 비교하면 ${lead(silverAheadAtPeak)} 오른 것으로 나옵니다.`
} 은은 가격이 크게 움직여 비교하는 달에 따라 답이 달라집니다.`;
const dropText = (name: string, item: typeof series) =>
  item.isPeakNow ? `${name}은 ${item.end.label}이 가장 높습니다` : `${name}은 약 ${Math.round(item.dropFromPeak)}% 내렸습니다`;

export const silverPrice2016Vs2026 = {
  series,
  meta: {
    slug: "silver-price-2016-vs-2026",
    title: `은값 10년 비교 ${series.endYear} | 은 1돈·1kg 가격 한눈에 비교`,
    description:
      `은 1kg 원재료 가격은 ${base.startLabel} ${startWon}에서 ${base.endLabel} ${endWon}으로 ${endWon === startWon ? "비슷합니다" : multiple > 1 ? "올랐습니다" : "내렸습니다"}. 연도별 상승률과 최근 12개월 은값, 은 1돈 살 때와 팔 때 가격을 비교표로 제공합니다.`,
    updatedAt: PRICES_FETCHED_AT,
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
      description: `월평균 국제 은값의 출처입니다. 월별 표에서 ${base.endLabel} 평균까지 확인했습니다.`,
    },
    {
      label: "유럽중앙은행 기준 환율",
      href: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html",
      description: "유로당 원화 환율을 유로당 달러 환율로 나눠 원달러 월평균을 계산했습니다.",
    },
    {
      label: `${current.dateLabel} 한국금거래소 은 시세(${current.articleLabel})`,
      href: current.articleHref,
      description: "은 1돈을 살 때와 팔 때 가격을 확인한 기사입니다.",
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
      href: "/reports/gold-price-2016-vs-2026/",
      label: "금값 10년 비교",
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
        `${base.startLabel} 평균 국제 은값과 환율로 계산하면 1kg에 ${startWon}입니다. 10년 뒤인 ${base.endLabel} 평균은 ${endWon}으로 약 ${multiple.toFixed(1)}배입니다. 부가세와 제조비를 뺀 원재료 가격입니다.`,
    },
    {
      question: "지금 은 1돈은 얼마인가요?",
      answer:
        `${current.dateLabel} 한국금거래소 은 1돈은 살 때 ${won(current.retailBuyDon)}, 팔 때 ${won(current.retailSellDon)}으로 보도됐습니다. 시세는 하루에도 여러 번 바뀌므로 거래 전에 다시 확인하세요.`,
    },
    {
      question: "은을 사서 바로 팔면 얼마나 손해인가요?",
      answer:
        `${current.dateLabel} 가격으로 1돈을 ${won(current.retailBuyDon)}에 사서 ${won(current.retailSellDon)}에 팔면 ${won(trade.loss)}, 약 ${trade.lossRate.toFixed(1)}%를 잃습니다. 본전을 찾으려면 팔 때 가격이 약 ${trade.breakEvenRate.toFixed(1)}% 올라야 합니다. 실버바는 제품마다 제조비가 달라 차이가 더 날 수 있습니다.`,
    },
    {
      question: "은값이 금값보다 더 많이 올랐나요?",
      answer:
        compareAnswer,
    },
    {
      question: "은값은 매년 올랐나요?",
      answer:
        yearlyAnswer(series, "은값", KILOGRAM_GRAM, "1kg"),
    },
    {
      question: "은 투자는 금 투자와 무엇이 다른가요?",
      answer:
        `은은 태양광 패널과 전자부품 같은 산업용으로 많이 쓰여 경기의 영향을 더 받습니다. 가격 변동도 큽니다. 최근 12개월 중 가장 높았던 달과 ${base.endLabel}을 비교하면 ${dropText("금", gold)}. ${dropText("은", series)}.`,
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
