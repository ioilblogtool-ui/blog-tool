// 금·은 10년 비교 리포트가 함께 쓰는 계산. 값은 monthlyPrices.ts(자동 생성)에서 온다.
import { METAL_MONTHS } from "./monthlyPrices.ts";

export interface MetalYearPoint { year: number; priceUsdOz: number; usdKrw: number; note: string }
export interface MetalMonthPoint { year: number; month: number; label: string; priceUsdOz: number; usdKrw: number }

const TROY_OUNCE_GRAM = 31.1034768;
const COUNT_WORDS = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
export const countWord = (count: number) => COUNT_WORDS[count] ?? String(count);

/** 트로이온스당 달러 가격 → 원화. grams 는 1돈이면 3.75, 1kg 이면 1000 */
export const toWon = (point: { priceUsdOz: number; usdKrw: number }, grams: number) =>
  (point.priceUsdOz * point.usdKrw * grams) / TROY_OUNCE_GRAM;
export const manWon = (won: number) => `약 ${Math.round(won / 10_000).toLocaleString("ko-KR")}만 원`;
const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** notes: 끝난 해의 설명. 진행 중인 해와 설명이 없는 해는 가장 높은 달을 적는다 */
export function buildMetalSeries(metal: "gold" | "silver", notes: Record<number, string>, source: typeof METAL_MONTHS = METAL_MONTHS) {
  const digits = metal === "gold" ? 0 : 1;
  const all: MetalMonthPoint[] = source.map(([key, gold, silver, usdKrw]) => {
    const [year, month] = key.split("-").map(Number);
    return { year, month, label: `${year}년 ${month}월`, priceUsdOz: metal === "gold" ? gold : silver, usdKrw };
  });
  const end = all[all.length - 1];
  const start = all.find((point) => point.year === end.year - 10 && point.month === end.month)!;
  const yearPoints: MetalYearPoint[] = Array.from({ length: 11 }, (_, i) => {
    const year = end.year - 10 + i;
    const months = all.filter((point) => point.year === year);
    const top = months.reduce((a, b) => (toWon(b, 1) > toWon(a, 1) ? b : a));
    const range = months.length === 12 ? "" : months.length === 1 ? "1월 평균. " : `1~${months.length}월 평균. `;
    return {
      year,
      priceUsdOz: Number(average(months.map((point) => point.priceUsdOz)).toFixed(digits)),
      usdKrw: Number(average(months.map((point) => point.usdKrw)).toFixed(1)),
      note: i === 0 ? "비교 기준" : months.length === 12 && notes[year] ? notes[year] : `${range}${top.month}월이 가장 높음`,
    };
  });
  const monthPoints = all.slice(-12);
  const peak = monthPoints.reduce((a, b) => (toWon(b, 1) > toWon(a, 1) ? b : a));
  return {
    endYear: end.year,
    endMonths: end.month,
    baseCompare: {
      startLabel: start.label,
      endLabel: end.label,
      startUsdOz: start.priceUsdOz,
      endUsdOz: end.priceUsdOz,
      startUsdKrw: start.usdKrw,
      endUsdKrw: end.usdKrw,
    },
    start,
    end,
    multiple: toWon(end, 1) / toWon(start, 1),
    yearPoints,
    previousMonth: all[all.length - 13],
    monthPoints,
    peak,
    isPeakNow: peak === end,
    dropFromPeak: (1 - toWon(end, 1) / toWon(peak, 1)) * 100,
    /** 원화 연평균이 전년보다 내린 해. 끝나지 않은 해는 넣지 않는다 */
    downYears: yearPoints.filter((point, i) => i > 0 && (point.year < end.year || end.month === 12) && toWon(point, 1) < toWon(yearPoints[i - 1], 1)).map((point) => point.year),
  };
}

export type MetalSeries = ReturnType<typeof buildMetalSeries>;

/** "2026년은 1~11월 평균입니다." 끝난 해만 있으면 빈 문자열 */
export const partialYearNote = ({ endYear, endMonths }: MetalSeries) =>
  endMonths === 12 ? "" : ` ${endYear}년은 ${endMonths === 1 ? "1월" : `1~${endMonths}월`} 평균입니다.`;

/** 연도별 순위에 붙이는 평균 기간. 끝나지 않은 해는 "1~11월 평균" */
export const averageLabel = ({ endYear, endMonths }: MetalSeries, year: number) =>
  year < endYear || endMonths === 12 ? "연평균" : endMonths === 1 ? "1월 평균" : `1~${endMonths}월 평균`;

/** 최고 달 뒤 달러 가격과 환율이 각각 얼마나 움직였는지 */
export function sincePeak({ peak, end, isPeakNow }: MetalSeries) {
  if (isPeakNow) return "";
  const move = (from: number, to: number) => { const rate = (to / from - 1) * 100; return `${Math.abs(rate).toFixed(1)}% ${rate < 0 ? "내렸" : "올랐"}`; };
  return ` ${peak.label}부터 ${end.label}까지 달러 가격은 ${move(peak.priceUsdOz, end.priceUsdOz)}고, 환율은 ${move(peak.usdKrw, end.usdKrw)}습니다.`;
}

/** 매년 올랐는지 묻는 질문의 답 */
export const yearlyAnswer = (series: MetalSeries, name: string, grams: number, unit: string) => {
  const { downYears, peak, end, isPeakNow } = series;
  const first = downYears.length
    ? `아닙니다. 원화로 바꾼 연평균 ${name}은 ${downYears.map((year) => `${year}년`).join(", ")}에 전년보다 내렸습니다.`
    : `최근 10년 연평균으로는 해마다 올랐습니다.`;
  return isPeakNow
    ? `${first} 최근 12개월 중에는 ${end.label}이 ${unit} ${manWon(toWon(end, grams))}으로 가장 높습니다.`
    : `${first} 최근 12개월을 월평균으로 보면 ${unit} 가격이 ${peak.label}에 ${manWon(toWon(peak, grams))}까지 올랐다가 ${end.label}에는 ${manWon(toWon(end, grams))}으로 내려왔습니다.`;
};

/** 매매가 차이. 매매가는 공식 자료가 없어 기사에서 확인한 하루 값을 쓴다 */
export const roundTrip = ({ retailBuyDon: buy, retailSellDon: sell }: { retailBuyDon: number; retailSellDon: number }) => ({
  loss: buy - sell,
  lossRate: ((buy - sell) / buy) * 100,
  breakEvenRate: (buy / sell - 1) * 100,
});
