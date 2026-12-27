// 첫해 분유·기저귀값과 0세·1세 지원금. 첫해 비용 리포트와 2016 vs 2026 비교 리포트가 함께 쓴다.
// 분유 가격은 formulaPrices2026.ts, 사용량은 분유·기저귀 계산기 값을 그대로 가져온다.
import { MONTHLY_USAGE_RANGES as DIAPER_USAGE } from "./diaperCost.ts";
import { MONTHLY_USAGE_RANGES as FORMULA_USAGE, YEAR_GRAMS } from "./formulaCost.ts";
import { FORMULA_PRICE_DATE, FORMULA_PRODUCTS, costOf } from "./formulaPrices2026.ts";

export const PRICE_DATE = FORMULA_PRICE_DATE;

/** 다나와 대표 상품 카드의 4단계(대형) 가격. 2026-12-27 확인 */
export const DIAPERS = {
  bosomi: { name: "보솜이 액션핏 팬티형", packPrice: 33_070, count: 120 },
  huggiesBand: { name: "하기스 매직컴포트 밴드형", packPrice: 42_600, count: 116 },
  huggiesPants: { name: "하기스 매직컴포트 팬티형", packPrice: 46_850, count: 92 },
} as const;
export type DiaperId = keyof typeof DIAPERS;
export const diaperUnit = (id: DiaperId) => Math.round(DIAPERS[id].packPrice / DIAPERS[id].count);

const usageAt = <T extends { monthStart: number; monthEnd: number }>(rows: T[], age: number) =>
  rows.find((row) => age >= row.monthStart && age <= row.monthEnd)!;

/** 태어나서 돌까지(0~11개월) 쓰는 기저귀. 한 달은 30일 */
export const YEAR_DIAPERS = Array.from({ length: 12 }, (_, age) => usageAt(DIAPER_USAGE, age).dailyCount * 30)
  .reduce((sum, count) => sum + count, 0);
const diaperCost = (id: DiaperId, count: number) => Math.round((count * DIAPERS[id].packPrice) / DIAPERS[id].count);
export const diaperYear = (id: DiaperId) => diaperCost(id, YEAR_DIAPERS);

export const formula = (id: string) => FORMULA_PRODUCTS.find((product) => product.id === id)!;
export const formulaYear = (id: string) => costOf(formula(id), YEAR_GRAMS);
/** 3캔 묶음을 한 캔 값으로 나눈 가격 */
export const formulaCan = (id: string) => Math.round(formula(id).packPrice / 3);

/** 돌 이후에는 계산기의 마지막 구간(하루 70g, 5.5장)을 그대로 쓴다 */
export const formulaMonthAfterFirst = (id: string) => costOf(formula(id), usageAt(FORMULA_USAGE, 12).dailyGrams * 30);
export const diaperMonthAfterFirst = (id: DiaperId) => diaperCost(id, usageAt(DIAPER_USAGE, 12).dailyCount * 30);

/** 수유패드·저장팩 등. 모유수유 vs 분유 비용 계산기와 같은 값 */
export const BREAST_SUPPLIES_MONTHLY = 18_000;

/** 2026년 첫째, 수도권, 가정에서 돌보는 경우 */
export const SUPPORT_2026 = {
  parentPayAge0: 1_000_000,
  parentPayAge1: 500_000,
  childAllowance: 100_000,
  firstMeeting: 2_000_000,
  daycareAge0: 584_000,
  daycareAge1: 515_000,
};
export const SUPPORT_FIRST_YEAR =
  (SUPPORT_2026.parentPayAge0 + SUPPORT_2026.childAllowance) * 12 + SUPPORT_2026.firstMeeting;

export const man = (value: number) => `${Math.round(value / 10_000).toLocaleString("ko-KR")}만원`;
export const man1 = (value: number) => `${Number((value / 10_000).toFixed(1))}만원`;
