// 교사 월급 세후 추정 (DOM 없음)
// - 브라우저: teacher-salary-calculator.js
// - 빌드·검사: src/data/teacherPayTable2026.ts
import { PAYROLL_2026, annualDeterminedIncomeTax } from "./payroll-estimate-2026-core.js?v=20261225";

/** 공무원연금 기여금: 기준소득월액의 9% (공무원연금법 제67조) */
export const PUBLIC_PENSION_RATE = 0.09;

const floor10 = (value) => Math.floor(Math.round(value) / 10) * 10;

/**
 * 교사 월 세후 추정. 본인 1인, 소득세는 연간 결정세액 ÷ 12.
 * 정규 교사는 공무원연금 9%를 내고 고용보험은 내지 않는다. 기준소득월액은 이번 달 과세 급여로 근사한다.
 * 기간제교사(fixedTerm)는 국민연금(기준소득월액 상·하한 적용)과 고용보험을 낸다.
 * @param {number} taxableMonthly
 * @param {number} [nonTaxableMonthly]
 * @param {{ fixedTerm?: boolean }} [options]
 */
export function estimateTeacherMonthlyNet(taxableMonthly, nonTaxableMonthly = 0, { fixedTerm = false } = {}) {
  const P = PAYROLL_2026;
  const pension = fixedTerm
    ? floor10(Math.min(P.pensionMaxBase, Math.max(P.pensionMinBase, taxableMonthly)) * P.pensionRate)
    : floor10(taxableMonthly * PUBLIC_PENSION_RATE);
  const health = floor10(taxableMonthly * P.healthRate);
  const longTermCare = floor10(health * P.longTermCareOnHealth);
  const employment = fixedTerm ? floor10(taxableMonthly * P.employmentRate) : 0;
  const insurance = pension + health + longTermCare + employment;
  const incomeTax = floor10(annualDeterminedIncomeTax(taxableMonthly * 12, insurance * 12) / 12);
  const localTax = floor10(incomeTax * P.localTaxRate);
  return taxableMonthly + nonTaxableMonthly - insurance - incomeTax - localTax;
}

/** 입력 조건에 따른 수당 목록. taxable이 false면 비과세(식사대·연구보조비 각 월 20만원 한도 안) */
export function teacherAllowanceItems(input, allowances) {
  // 교원연구비: 보직교사는 경력과 관계없이 5년 이상과 같은 금액
  const junior = input.careerUnder5 && !input.position;
  const researchGroup = input.position ? "보직교사" : input.careerUnder5 ? "경력 5년 미만" : "경력 5년 이상";
  return [
    { name: "교직수당", amount: allowances.dutyAllowance, condition: "전 교사 공통", applied: true, taxable: true },
    { name: "정액급식비", amount: allowances.mealAllowance, condition: "전 공무원 공통", applied: true, taxable: false },
    {
      name: "교원연구비",
      amount: junior ? allowances.researchAllowanceJunior : allowances.researchAllowanceSenior,
      condition: `${researchGroup} · 국립학교 기준(참고)`,
      applied: true,
      taxable: false,
    },
    { name: "담임수당", amount: allowances.classTeacherAllowance, condition: "담임교사 배정 시", applied: input.classTeacher, taxable: true },
    { name: "보직수당", amount: allowances.positionAllowance, condition: "교무·연구·학생부장 등", applied: input.position, taxable: true },
    { name: "특수교사 수당", amount: allowances.specialEducationAllowance, condition: "특수학교·특수학급 배치 시", applied: input.specialEducation, taxable: true },
  ];
}

/** 월·연 세전과 세후. 명절휴가비는 12개월로 고르게 나눠 연 세후에 반영한다. */
export function calculateTeacherPay(input, monthlyBase, allowances) {
  const allowanceItems = teacherAllowanceItems(input, allowances);
  const sum = (taxable) => allowanceItems.reduce((total, item) => total + (item.applied && item.taxable === taxable ? item.amount : 0), 0);
  const nonTaxable = sum(false);
  const allowanceSum = sum(true) + nonTaxable;
  const taxable = monthlyBase + sum(true);
  const holidayBonus = monthlyBase * allowances.holidayBonusRate * 2;
  const options = { fixedTerm: Boolean(input.fixedTerm) };
  return {
    allowanceItems,
    allowanceSum,
    monthlyNet: estimateTeacherMonthlyNet(taxable, nonTaxable, options),
    annualGross: Math.round((monthlyBase + allowanceSum) * 12 + holidayBonus),
    annualNet: Math.round(estimateTeacherMonthlyNet(taxable + holidayBonus / 12, nonTaxable, options) * 12),
  };
}
