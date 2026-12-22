// 2026년 경찰·소방 급여 계산. 일반 공무원 계산에 위험근무수당을 더한다.
import { publicServantPay } from "./public-servant-pay-2026-core.js";

export { MEAL_ALLOWANCE, longevityAddon, longevityPercent, publicServantMonthlyNet } from "./public-servant-pay-2026-core.js";
export const DANGER_ALLOWANCE = 80_000; // 위험근무수당

/** @param {{ base: number, support: number, years: number, extra?: number }} input extra는 가족수당·교대수당 같은 월 추가액 */
export function policeFirePay({ extra = 0, ...input }) {
  return publicServantPay({ ...input, extra: extra + DANGER_ALLOWANCE });
}
