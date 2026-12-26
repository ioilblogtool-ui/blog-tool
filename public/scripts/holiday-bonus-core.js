// 명절 상여 세후 계산식 (DOM 없음). 화면, 빌드 시 기본값, scripts/check-bonus-net-calculators.mjs 가 함께 쓴다.
// taxYear: 보험료율 연도("2026"·"2027"). 연봉만 받을 때와 상여까지 받을 때의 연간 세금·보험료 차이를 상여 몫으로 본다. 1인 가구, 월 식대 20만원 비과세.
import { estimateBonusNet } from "./payroll-estimate-2026-core.js";

export function calcHolidayBonus(input) {
  const bonus = Math.max(0, input.bonusGrossAmount);
  const added = estimateBonusNet({ annualSalary: Math.max(0, input.annualSalary), bonus, year: input.taxYear });
  const incomeTax = added.incomeTax;
  const localIncomeTax = input.includeLocalIncomeTax ? added.localTax : 0;
  const employmentInsurance = added.employment;
  // 국민연금은 월급이 이미 상한(월 659만원)이면 상여가 있어도 늘지 않는다.
  const immediate = { nationalPension: added.pension, healthInsurance: added.health, longTermCareInsurance: added.longTermCare };
  const active = input.pensionHealthReflection === "immediate" ? immediate : { nationalPension: 0, healthInsurance: 0, longTermCareInsurance: 0 };
  const sum = (items) => items.nationalPension + items.healthInsurance + items.longTermCareInsurance;
  const totalDeduction = incomeTax + localIncomeTax + employmentInsurance + sum(active);
  const netAmount = Math.max(bonus - totalDeduction, 0);
  const scenarioTaxOnly = Math.max(bonus - incomeTax - localIncomeTax, 0);
  const scenarioTaxPlusEmployment = Math.max(scenarioTaxOnly - employmentInsurance, 0);
  return {
    incomeTax,
    localIncomeTax,
    ...active,
    employmentInsurance,
    totalDeduction,
    netAmount,
    netRate: bonus > 0 ? (netAmount / bonus) * 100 : 0,
    scenarioTaxOnly,
    scenarioTaxPlusEmployment,
    scenarioAllImmediate: Math.max(scenarioTaxPlusEmployment - sum(immediate), 0),
  };
}
