// 2026년 교원 봉급표와 세후 추정 — 교사 리포트(teacherSalary2026)와 교사 계산기(teacherSalaryCalculator)가 함께 쓴다.
// 출처: 인사혁신처 2026년 봉급표, 공무원보수규정 별표 11 (확인일 2026-12-20)
// https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/
import { PAYROLL_2026, annualDeterminedIncomeTax } from "../../public/scripts/payroll-estimate-2026-core.js";

/** 1~40호봉 월 봉급(원) */
export const TEACHER_MONTHLY_BASE_2026: readonly number[] = [
  2_041_500, 2_103_300, 2_166_000, 2_228_500, 2_291_500, // 1~5호봉
  2_354_400, 2_416_600, 2_478_600, 2_495_600, 2_516_700, // 6~10호봉
  2_538_300, 2_585_900, 2_657_500, 2_773_700, 2_889_700, // 11~15호봉
  3_006_200, 3_121_000, 3_241_500, 3_361_200, 3_481_000, // 16~20호봉
  3_600_700, 3_733_600, 3_865_300, 3_997_500, 4_129_400, // 21~25호봉
  4_261_900, 4_400_100, 4_538_000, 4_682_100, 4_826_800, // 26~30호봉
  4_971_100, 5_115_200, 5_261_600, 5_407_500, 5_553_600, // 31~35호봉
  5_699_100, 5_825_700, 5_952_500, 6_079_500, 6_205_700, // 36~40호봉
];

/** 공무원연금 기여금: 기준소득월액의 9% (인사혁신처 공무원연금 안내) */
export const PUBLIC_PENSION_RATE = 0.09;

const floor10 = (value: number) => Math.floor(Math.round(value) / 10) * 10;

/**
 * 공립 교사 월 세후 추정.
 * 공무원연금 9% + 건강보험 + 장기요양 + 소득세(본인 1인, 연간 결정세액 ÷ 12) + 지방소득세를 뺀다.
 * 기준소득월액은 전년도 소득으로 정해지지만 여기서는 이번 달 과세 급여로 근사한다. 고용보험은 내지 않는다.
 */
export function estimateTeacherMonthlyNet(taxableMonthly: number, nonTaxableMonthly = 0): number {
  const pension = floor10(taxableMonthly * PUBLIC_PENSION_RATE);
  const health = floor10(taxableMonthly * PAYROLL_2026.healthRate);
  const longTermCare = floor10(health * PAYROLL_2026.longTermCareOnHealth);
  const insurance = pension + health + longTermCare;
  const incomeTax = floor10(annualDeterminedIncomeTax(taxableMonthly * 12, insurance * 12) / 12);
  const localTax = floor10(incomeTax * PAYROLL_2026.localTaxRate);
  return taxableMonthly + nonTaxableMonthly - insurance - incomeTax - localTax;
}

export interface TeacherPayStep {
  step: number;
  monthlyBase: number;
  annualGross: number;
  /** 봉급만 받는다고 볼 때의 세후 추정. 천원 단위 반올림 */
  monthlyNetEstimate: number;
}

export const TEACHER_PAY_STEPS: TeacherPayStep[] = TEACHER_MONTHLY_BASE_2026.map((monthlyBase, index) => ({
  step: index + 1,
  monthlyBase,
  annualGross: monthlyBase * 12,
  monthlyNetEstimate: Math.round(estimateTeacherMonthlyNet(monthlyBase) / 1000) * 1000,
}));
