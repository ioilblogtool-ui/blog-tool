// 청년월세지원 자가 점검 계산식 (DOM 없음). 기준값은 src/data/youthRentSupportCalculator.ts
export const WORK_REFLECT_RATE = 0.7; // 2026년: 근로·사업소득의 30%를 공제하고 본다
export const ORIGIN_EXEMPT_AGE = 30;

export function evaluateYouthRent(s, cfg) {
  const youthEvaluated = s.monthlyIncome * WORK_REFLECT_RATE;
  const originEvaluated = s.originMonthlyIncome * WORK_REFLECT_RATE;
  const size = Math.min(Math.max(s.originHouseholdSize || 3, 2), 6);
  const originExempt = s.age >= ORIGIN_EXEMPT_AGE || Boolean(s.isIndependent); // 원가구를 보지 않는 경우
  const checks = {
    age: s.age >= cfg.minAge && s.age <= cfg.maxAge,
    basic: s.isHomeless && s.livesSeparately && s.hasLeaseContract,
    youthIncome: youthEvaluated <= cfg.medianIncome1Person * cfg.youthIncomeRate,
    originIncome: originExempt || originEvaluated <= cfg.originMedianIncomeBySize[size] * cfg.originIncomeRate,
    youthAsset: s.youthAsset <= cfg.youthAssetLimit,
    originAsset: originExempt || s.originAsset <= cfg.originAssetLimit,
  };
  const isExcluded = s.excludedReason !== "none";
  const allMet = Object.values(checks).every(Boolean);
  const monthlyIfMet = Math.min(s.monthlyRent, cfg.monthlyCap);
  return {
    checks, isExcluded, originExempt, youthEvaluated,
    judgement: isExcluded ? "excluded" : allMet ? "likely" : "partial",
    monthlyIfMet,
    monthlyAmount: allMet && !isExcluded ? monthlyIfMet : 0,
    // 2027년 예정: 공제 없이 기준 중위소득 100%
    youthIncome2027: s.monthlyIncome <= cfg.youthIncomeLimit2027,
  };
}
