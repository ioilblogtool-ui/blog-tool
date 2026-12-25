/**
 * income-estimate.js — 가구 실수령액 추정 공용 유틸
 *
 * household-income.js, couple-salary-rank-calculator.js 에서 공유합니다.
 * 요율과 세금 계산은 연봉 실수령 계산기와 같은 payroll-estimate-2026-core.js 를 씁니다.
 * 두 모듈이 맞는지는 scripts/check-income-estimate.mjs 로 확인합니다.
 */
import { estimateSalaryNet } from "./payroll-estimate-2026-core.js?v=20261225";

/** 공제 옵션. 본인 기본공제와 4대보험료 공제, 근로소득세액공제는 항상 반영됩니다. */
export const DEDUCTION_PRESETS = {
  NONE: { dependents: false, childTaxCredit: false }, // 본인 공제만
  SIMPLE: { dependents: true, childTaxCredit: false }, // 부양가족 1명당 150만원 소득공제
  FAMILY: { dependents: true, childTaxCredit: true }, // 부양가족을 모두 8세 이상 자녀로 보고 자녀세액공제 추가
};

/**
 * 한 사람의 연 근로소득(원)을 받아 추정 연 실수령액(원)을 반환합니다.
 * @param {number} annualAmount 연 근로소득(원)
 * @param {object} [options]
 * @param {boolean} [options.includeNonTaxable=true] 식대 비과세(월 20만원) 반영 여부
 * @param {number} [options.dependents=0] 본인을 뺀 부양가족 수
 * @param {"NONE"|"SIMPLE"|"FAMILY"} [options.deductionPreset="SIMPLE"] 공제 옵션 코드
 * @param {"2026"|"2027"} [options.year="2026"] 요율 연도
 * @returns {number} 추정 연 실수령액(원)
 */
export function estimateEarnedTakeHome(annualAmount, options = {}) {
  const { includeNonTaxable = true, dependents = 0, deductionPreset = "SIMPLE", year = "2026" } = options;
  const annual = Number(annualAmount);
  if (!(annual > 0)) return 0;

  const preset = DEDUCTION_PRESETS[deductionPreset] || DEDUCTION_PRESETS.SIMPLE;
  const people = preset.dependents ? Math.max(0, Math.floor(Number(dependents) || 0)) : 0;
  const { monthlyNet } = estimateSalaryNet(annual, {
    mealNonTaxable: includeNonTaxable,
    dependents: people,
    children: preset.childTaxCredit ? people : 0,
    year,
  });
  return Math.max(0, monthlyNet * 12);
}

/**
 * 부부의 연 실수령액을 각자 계산해 더합니다.
 * 부양가족은 한 사람만 공제할 수 있으므로 소득이 많은 쪽에 한 번만 반영합니다.
 * @param {number} myAnnual 본인 연 근로소득(원)
 * @param {number} spouseAnnual 배우자 연 근로소득(원)
 * @param {object} [options] estimateEarnedTakeHome 과 같음
 * @returns {number}
 */
export function estimateCoupleTakeHome(myAnnual, spouseAnnual, options = {}) {
  const higher = Math.max(myAnnual, spouseAnnual);
  const lower = Math.min(myAnnual, spouseAnnual);
  return estimateEarnedTakeHome(higher, options) + estimateEarnedTakeHome(lower, { ...options, dependents: 0 });
}

/**
 * 기타 소득(원)에 대한 추정 실수령액(원)을 반환합니다.
 * @param {number} otherAnnualComp 기타 연 보상(원)
 * @param {boolean} [includeNonTaxable=true]
 * @returns {number}
 */
export function estimateOtherTakeHome(otherAnnualComp, includeNonTaxable = true) {
  if (otherAnnualComp <= 0) return 0;
  return otherAnnualComp * (includeNonTaxable ? 0.96 : 0.9);
}
