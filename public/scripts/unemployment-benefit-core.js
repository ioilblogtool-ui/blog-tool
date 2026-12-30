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

// 2027년: 최저임금은 확정(고용노동부 고시). 상한액은 2026-12-29 국무회의에서 의결된 시행령 개정안의 계산식을 쓴다.
// 이직일 당시 최저임금 × 8시간 × 1,374/1,000 의 60% (시행령 제68조제1항 개정안, 2027-01-01 이후 퇴사자부터)
// 10,700 × 8 × 1.374 × 0.6 = 70,568.64원. 원 미만 처리 기준은 확인하지 못해 버린다. 근무시간이 짧아도 상한은 같다.
export const UB_2027 = { ...UB_2026, minimumWage: 10_700, dailyCap: 70_568 };

/** 퇴사일(마지막 근무일)이 2027년이면 2027년 기준 */
export const rulesFor = (leaveDate) => (String(leaveDate || "") >= "2027-01-01" ? UB_2027 : UB_2026);

// 소정급여일수 (고용보험법 별표1) — 가입기간: 1년 미만, 1~3년, 3~5년, 5~10년, 10년 이상
export const UB_BENEFIT_DAYS = {
  under50: [120, 150, 180, 210, 240],
  over50OrDisabled: [120, 180, 210, 240, 270],
};

/** 1일 하한액: 최저임금 × 80% × 1일 소정근로시간(최대 8시간) */
export function dailyFloor(dailyWorkHours = 8, rules = UB_2026) {
  const hours = Math.min(rules.standardWorkHours, Math.max(1, Number(dailyWorkHours) || rules.standardWorkHours));
  return Math.round(rules.minimumWage * rules.floorRate * hours);
}

/** 1일 구직급여액: 평균임금 60%, 상·하한 적용. 하한액이 상한액보다 높으면 하한액을 준다(고용보험법 제46조). */
export function calcDailyBenefit(dailyAverageWage, dailyWorkHours = 8, rules = UB_2026) {
  const floor = dailyFloor(dailyWorkHours, rules);
  const base = Math.max(0, dailyAverageWage) * rules.wageReplacementRate;
  const dailyBenefit = Math.max(floor, Math.min(rules.dailyCap, base));
  const limitType = floor >= rules.dailyCap || base < floor ? "floor" : base > rules.dailyCap ? "cap" : "standard";
  return { baseDailyBenefit: base, dailyBenefit, limitType, floor };
}

/** 월급(세전, 최근 3개월 동일) → 1일 평균임금 (3개월 총일수 92일 가정) */
export function dailyAverageWageFromMonthly(monthlyWage, totalDays = 92) {
  return (monthlyWage * 3) / totalDays;
}
