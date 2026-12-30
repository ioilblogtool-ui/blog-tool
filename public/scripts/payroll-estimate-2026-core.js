// 연봉 실수령·퇴직금·성과급 공용 계산 모듈 (DOM 없음)
// - 브라우저: /scripts/salary.js, retirement.js, bonus-after-tax-calculator.js 가 import
// - 빌드 시: src/pages/tools/salary.astro, retirement.astro, bonus-after-tax-calculator.astro 가 예시표 생성에 import
// 요율은 src/data/employeeTaxInsuranceRates2026.ts (INSURANCE_RATES_2026),
// 퇴직소득 공제표는 src/data/retirementLumpSumInterimSettlementTaxCalculator.ts 와 같은 값 — 변경 시 함께 수정.

export const PAYROLL_2026 = {
  mealNonTaxableMonthly: 200_000,
  pensionRate: 0.0475,
  pensionMinBase: 410_000,
  pensionMaxBase: 6_590_000,
  healthRate: 0.03595,
  healthMonthlyMax: 4_591_740, // 근로자 몫 월 상한 (전체 9,183,480원의 절반)
  longTermCareOnHealth: 0.1314,
  employmentRate: 0.009,
  personalDeduction: 1_500_000, // 본인·부양가족 1명당 기본공제 (소득세법 §50)
  childTaxCredit: { first: 250_000, second: 300_000, subsequent: 400_000 }, // 8세 이상 자녀 (소득세법 §59의2)
  localTaxRate: 0.1,
};

// 2027년: 국민연금 5%, 장기요양 0.9994%(건강보험료의 약 13.90%). 건강보험은 동결.
// 고용보험 1.0%는 2026-12-29 국무회의 의결(2027-01-01 시행 예정), 국민연금 상·하한은 2027년 6월까지의 값이다.
// 건강보험 상·하한은 보건복지부고시 제2026-280호(전체 월 9,431,580원·20,160원의 절반).
// 원본은 src/data/socialInsuranceRules.ts. 같은 값인지 scripts/check-payroll-year.mjs 로 확인한다.
export const PAYROLL_2027 = {
  ...PAYROLL_2026,
  pensionRate: 0.05,
  healthMonthlyMin: 10_080,
  healthMonthlyMax: 4_715_790,
  longTermCareOnHealth: 9_994 / 71_900,
  employmentRate: 0.01,
};

const PAYROLL_BY_YEAR = { 2026: PAYROLL_2026, 2027: PAYROLL_2027 };

export function payrollRates(year = "2026") {
  const rates = PAYROLL_BY_YEAR[year];
  if (!rates) throw new RangeError(`지원하지 않는 요율 연도: ${year}`);
  return rates;
}

// 종합소득세 기본세율 (소득세법 §55)
export const INCOME_TAX_BRACKETS = [
  { limit: 14_000_000, rate: 0.06, cumDed: 0 },
  { limit: 50_000_000, rate: 0.15, cumDed: 1_260_000 },
  { limit: 88_000_000, rate: 0.24, cumDed: 5_760_000 },
  { limit: 150_000_000, rate: 0.35, cumDed: 15_440_000 },
  { limit: 300_000_000, rate: 0.38, cumDed: 19_940_000 },
  { limit: 500_000_000, rate: 0.4, cumDed: 25_940_000 },
  { limit: 1_000_000_000, rate: 0.42, cumDed: 35_940_000 },
  { limit: Infinity, rate: 0.45, cumDed: 65_940_000 },
];

// 퇴직소득 근속연수공제 (소득세법 §48)
export const SERVICE_YEAR_DEDUCTION_TIERS = [
  { maxYears: 5, base: 0, perYear: 1_000_000, fromYear: 0 },
  { maxYears: 10, base: 5_000_000, perYear: 2_000_000, fromYear: 5 },
  { maxYears: 20, base: 15_000_000, perYear: 2_500_000, fromYear: 10 },
  { maxYears: Infinity, base: 40_000_000, perYear: 3_000_000, fromYear: 20 },
];

// 퇴직소득 환산급여공제
export const CONVERTED_INCOME_DEDUCTION_TIERS = [
  { maxIncome: 8_000_000, base: 0, rate: 1.0, fromIncome: 0 },
  { maxIncome: 70_000_000, base: 8_000_000, rate: 0.6, fromIncome: 8_000_000 },
  { maxIncome: 100_000_000, base: 45_200_000, rate: 0.55, fromIncome: 70_000_000 },
  { maxIncome: 300_000_000, base: 61_700_000, rate: 0.45, fromIncome: 100_000_000 },
  { maxIncome: Infinity, base: 151_700_000, rate: 0.35, fromIncome: 300_000_000 },
];

const floor10 = (v) => Math.floor(Math.round(v) / 10) * 10; // 부동소수 오차(339,999.99…) 보정 후 10원 미만 절사

function progressiveTax(base) {
  const b = INCOME_TAX_BRACKETS.find((x) => base <= x.limit);
  return Math.max(0, base * b.rate - b.cumDed);
}

// 근로소득공제 (한도 2,000만원)
export function earnedIncomeDeduction(totalPay) {
  let d;
  if (totalPay <= 5_000_000) d = totalPay * 0.7;
  else if (totalPay <= 15_000_000) d = 3_500_000 + (totalPay - 5_000_000) * 0.4;
  else if (totalPay <= 45_000_000) d = 7_500_000 + (totalPay - 15_000_000) * 0.15;
  else if (totalPay <= 100_000_000) d = 12_000_000 + (totalPay - 45_000_000) * 0.05;
  else d = 14_750_000 + (totalPay - 100_000_000) * 0.02;
  return Math.min(20_000_000, d);
}

// 근로소득세액공제 (총급여 구간별 한도)
export function earnedIncomeTaxCredit(calculatedTax, totalPay) {
  const credit = calculatedTax <= 1_300_000 ? calculatedTax * 0.55 : 715_000 + (calculatedTax - 1_300_000) * 0.3;
  let limit;
  if (totalPay <= 33_000_000) limit = 740_000;
  else if (totalPay <= 70_000_000) limit = Math.max(660_000, 740_000 - (totalPay - 33_000_000) * 0.008);
  else if (totalPay <= 120_000_000) limit = Math.max(500_000, 660_000 - (totalPay - 70_000_000) * 0.5);
  else limit = Math.max(200_000, 500_000 - (totalPay - 120_000_000) * 0.5);
  return Math.min(credit, limit);
}

/** 자녀세액공제 (1명 25만원, 2명 55만원, 3명부터 1명당 40만원 추가) */
export function childTaxCredit(children) {
  const { first, second, subsequent } = PAYROLL_2026.childTaxCredit;
  return (children >= 1 ? first : 0) + (children >= 2 ? second : 0) + Math.max(0, children - 2) * subsequent;
}

/**
 * 연간 결정 근로소득세 (근로소득공제 → 본인·부양가족 기본공제·4대보험 소득공제 → 기본세율 → 근로소득·자녀세액공제)
 * dependents: 본인을 뺀 기본공제 대상 수, children: 그중 자녀세액공제 대상 수
 */
export function annualDeterminedIncomeTax(totalPay, annualInsurance, { dependents = 0, children = 0 } = {}) {
  const earnedIncome = totalPay - earnedIncomeDeduction(totalPay);
  const taxBase = Math.max(0, earnedIncome - PAYROLL_2026.personalDeduction * (1 + dependents) - annualInsurance);
  const calculatedTax = progressiveTax(taxBase);
  return Math.max(0, calculatedTax - earnedIncomeTaxCredit(calculatedTax, totalPay) - childTaxCredit(children));
}

function annualInsurance(totalPay, P) {
  const monthly = totalPay / 12;
  const pension = monthly > 0 ? Math.min(P.pensionMaxBase, Math.max(P.pensionMinBase, monthly)) * P.pensionRate * 12 : 0;
  const health = Math.min(P.healthMonthlyMax * 12, totalPay * P.healthRate);
  const longTermCare = health * P.longTermCareOnHealth;
  const employment = totalPay * P.employmentRate;
  return { pension, health, longTermCare, employment, total: pension + health + longTermCare + employment };
}

/**
 * 성과급 세후 추정 (연말정산 기준 증분 방식)
 * 연봉만 받았을 때와 연봉+성과급을 받았을 때의 연간 결정세액·보험료 차이를 성과급 몫으로 본다.
 * year: 요율 연도("2026"·"2027"). 국민연금은 기준소득월액 상한(월 659만원) 안에서 늘어나는 연간 보험료(다음 해 기준소득월액 반영분)로 근사한다.
 */
export function estimateBonusNet({ annualSalary, bonus, nonTaxable = 0, year = "2026" }) {
  const P = payrollRates(year);
  const baseTaxable = Math.max(0, annualSalary - Math.min(P.mealNonTaxableMonthly * 12, annualSalary));
  const taxableBonus = Math.max(0, bonus - nonTaxable);
  const before = annualInsurance(baseTaxable, P);
  const after = annualInsurance(baseTaxable + taxableBonus, P);
  const taxBefore = annualDeterminedIncomeTax(baseTaxable, before.total);
  const taxAfter = annualDeterminedIncomeTax(baseTaxable + taxableBonus, after.total);
  const incomeTax = floor10(Math.max(0, taxAfter - taxBefore));
  const localTax = floor10(incomeTax * P.localTaxRate);
  const pension = floor10(after.pension - before.pension);
  const health = floor10(after.health - before.health);
  const longTermCare = floor10(after.longTermCare - before.longTermCare);
  const employment = floor10(after.employment - before.employment);
  const totalDeduction = incomeTax + localTax + pension + health + longTermCare + employment;
  return {
    taxableBonus,
    incomeTax,
    localTax,
    pension,
    health,
    longTermCare,
    employment,
    totalDeduction,
    net: bonus - totalDeduction,
    netRate: bonus > 0 ? ((bonus - totalDeduction) / bonus) * 100 : 0,
    effectiveTaxRate: taxableBonus > 0 ? (incomeTax / taxableBonus) * 100 : 0,
  };
}

// 연봉 실수령액 계산기의 2027년 결과(four-insurance-core.js)와 같은 단수 처리: 기준소득월액 천원 미만, 국민연금 원 미만, 나머지 10원 미만 버림
function monthlyInsurance2027(taxableMonthly) {
  const basis = Math.round(taxableMonthly);
  const P = PAYROLL_2027;
  const pensionBase = basis > 0 ? Math.min(P.pensionMaxBase, Math.max(P.pensionMinBase, Math.floor(basis / 1_000) * 1_000)) : 0;
  const cut10 = (amount, num, den) => Math.floor((amount * num) / (den * 10)) * 10;
  const health = basis > 0 ? Math.min(P.healthMonthlyMax, Math.max(P.healthMonthlyMin, cut10(basis, 3_595, 100_000))) : 0;
  return {
    pension: Math.floor((pensionBase * 5) / 100),
    health,
    longTermCare: cut10(health, 9_994, 71_900),
    employment: cut10(basis, 10, 1_000),
  };
}

/**
 * 연봉 → 월 실수령 추정 (연말정산 결정세액 ÷ 12 방식). 기본값은 1인 가구, 월 식대 비과세 20만원
 * 국세청 간이세액표와는 월별 원천징수액이 다를 수 있으나 연간 부담 기준으로는 가깝다.
 */
export function estimateSalaryNet(annualSalary, { mealNonTaxable = true, dependents = 0, children = 0, year = "2026" } = {}) {
  const P = payrollRates(year);
  const monthlyGross = Math.max(0, annualSalary) / 12;
  const nonTaxable = mealNonTaxable ? Math.min(P.mealNonTaxableMonthly, monthlyGross) : 0;
  const taxableMonthly = monthlyGross - nonTaxable;
  if (P !== PAYROLL_2026) return salaryNetFromInsurance(monthlyGross, taxableMonthly, monthlyInsurance2027(taxableMonthly), { dependents, children });

  const pensionBase = taxableMonthly > 0 ? Math.min(P.pensionMaxBase, Math.max(P.pensionMinBase, taxableMonthly)) : 0;
  const pension = floor10(pensionBase * P.pensionRate);
  const health = Math.min(P.healthMonthlyMax, floor10(taxableMonthly * P.healthRate));
  const longTermCare = floor10(health * P.longTermCareOnHealth);
  const employment = floor10(taxableMonthly * P.employmentRate);

  return salaryNetFromInsurance(monthlyGross, taxableMonthly, { pension, health, longTermCare, employment }, { dependents, children });
}

export function salaryNetFromInsurance(monthlyGross, taxableMonthly, { pension, health, longTermCare, employment }, family = {}) {
  const P = PAYROLL_2026;
  const totalPay = taxableMonthly * 12;
  const annualIncomeTax = annualDeterminedIncomeTax(totalPay, (pension + health + longTermCare + employment) * 12, family);
  const incomeTax = floor10(annualIncomeTax / 12);
  const localTax = floor10(incomeTax * P.localTaxRate);

  const insuranceTotal = pension + health + longTermCare + employment;
  const deductions = insuranceTotal + incomeTax + localTax;
  const monthlyNet = monthlyGross - deductions;
  return {
    monthlyGross,
    monthlyNet,
    netRate: monthlyGross > 0 ? (monthlyNet / monthlyGross) * 100 : 0,
    pension,
    health,
    longTermCare,
    employment,
    incomeTax,
    localTax,
    insuranceTotal,
    deductions,
  };
}

function serviceYearDeduction(years) {
  const t = SERVICE_YEAR_DEDUCTION_TIERS.find((x) => years <= x.maxYears);
  return t.base + t.perYear * (years - t.fromYear);
}

function convertedIncomeDeduction(income) {
  const t = CONVERTED_INCOME_DEDUCTION_TIERS.find((x) => income <= x.maxIncome);
  return t.base + t.rate * (income - t.fromIncome);
}

/** 퇴직소득세 (근속연수공제 → 환산급여 → 환산급여공제 → 기본세율 → 연분연승). 1년 미만 끝수는 1년으로 본다. */
export function calcRetirementIncomeTax(retirementPay, rawYears) {
  const years = Math.max(1, Math.ceil(rawYears - 1e-9));
  const serviceDeduction = serviceYearDeduction(years);
  const convertedIncome = (Math.max(0, retirementPay - serviceDeduction) * 12) / years;
  const convertedDeduction = Math.min(convertedIncome, convertedIncomeDeduction(convertedIncome));
  const taxBase = Math.max(0, convertedIncome - convertedDeduction);
  const convertedTax = progressiveTax(taxBase);
  const incomeTax = floor10((convertedTax * years) / 12);
  const localTax = floor10(incomeTax * PAYROLL_2026.localTaxRate);
  return {
    years,
    serviceDeduction,
    convertedIncome,
    convertedDeduction,
    taxBase,
    convertedTax,
    incomeTax,
    localTax,
    totalTax: incomeTax + localTax,
  };
}

/**
 * 퇴직금 추정: 1개월분 평균임금 × 근속연수.
 * 평균임금(월) ≈ 연봉/12 + 연간 상여/12(포함 시) + 연차수당/12  (퇴직 전 3개월 임금 + 상여·연차수당 3/12 반영 방식의 근사)
 */
export function estimateRetirementPay({ annualSalary, years, bonus = 0, leavePay = 0, includeBonus = true }) {
  const avgMonthlyWage = annualSalary / 12 + (includeBonus ? bonus / 12 : 0) + leavePay / 12;
  const gross = Math.max(0, avgMonthlyWage * Math.max(0, years));
  const tax = years >= 1 ? calcRetirementIncomeTax(gross, years) : null;
  const totalTax = tax ? tax.totalTax : 0;
  return {
    avgMonthlyWage,
    gross,
    tax,
    totalTax,
    net: gross - totalTax,
    effectiveTaxRate: gross > 0 ? (totalTax / gross) * 100 : 0,
    eligible: years >= 1,
  };
}
