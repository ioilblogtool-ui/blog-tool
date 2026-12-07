// 실업급여(구직급여) 공용 계산 모듈 (DOM 없음)
// - 브라우저: /scripts/unemployment-benefit-calculator.js 가 import
// - 빌드 시: src/pages/tools/unemployment-benefit-calculator.astro 가 예시표 생성에 import
// 상수는 src/data/unemploymentBenefitCalculator.ts (UNEMPLOYMENT_BENEFIT_2026) 와 같은 값 — 변경 시 함께 수정.

export const UB_2026 = {
  dailyCap: 68_100, // 1일 상한액
  minimumWage: 10_320, // 2026년 최저시급
  floorRate: 0.8, // 하한 = 최저임금 × 80% × 1일 소정근로시간
  standardWorkHours: 8,
  wageReplacementRate: 0.6,
};

// 소정급여일수 (고용보험법 별표1) — 가입기간: 1년 미만, 1~3년, 3~5년, 5~10년, 10년 이상
export const UB_BENEFIT_DAYS = {
  under50: [120, 150, 180, 210, 240],
  over50OrDisabled: [120, 180, 210, 240, 270],
};

/** 1일 하한액: 최저임금 × 80% × 1일 소정근로시간(최대 8시간) */
export function dailyFloor(dailyWorkHours = UB_2026.standardWorkHours) {
  const hours = Math.min(UB_2026.standardWorkHours, Math.max(1, Number(dailyWorkHours) || UB_2026.standardWorkHours));
  return UB_2026.minimumWage * UB_2026.floorRate * hours;
}

/** 1일 구직급여액: 평균임금 60%, 상·하한 적용 */
export function calcDailyBenefit(dailyAverageWage, dailyWorkHours = UB_2026.standardWorkHours) {
  const floor = dailyFloor(dailyWorkHours);
  const base = Math.max(0, dailyAverageWage) * UB_2026.wageReplacementRate;
  const dailyBenefit = Math.min(UB_2026.dailyCap, Math.max(floor, base));
  const limitType = base < floor ? "floor" : base > UB_2026.dailyCap ? "cap" : "standard";
  return { baseDailyBenefit: base, dailyBenefit, limitType, floor };
}

/** 월급(세전, 최근 3개월 동일) → 1일 평균임금 (3개월 총일수 92일 가정) */
export function dailyAverageWageFromMonthly(monthlyWage, totalDays = 92) {
  return (monthlyWage * 3) / totalDays;
}
