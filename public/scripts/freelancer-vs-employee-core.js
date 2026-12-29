// 정규직 vs 프리랜서 계산 모듈 (DOM 없음, 2027년 기준)
// - 브라우저: /scripts/freelancer-vs-employee-calculator.js
// - 빌드 시: src/data/freelancerVsEmployee.ts 가 예시 금액과 본전 단가표를 만들 때 쓴다
// 설계: docs/design/202612/freelancer-vs-employee-calculator-design.md
// 정규직 급여·세율은 payroll-estimate-2026-core.js 를 그대로 쓴다. 세율을 여기에 복사하지 않는다.
import {
  INCOME_TAX_BRACKETS,
  PAYROLL_2027,
  estimateBonusNet,
  estimateRetirementPay,
  estimateSalaryNet,
} from "./payroll-estimate-2026-core.js?v=20261225";

const YEAR = "2027";

export const FREELANCER_2027 = {
  // 지역가입자는 직장인 본인 부담의 두 배를 혼자 낸다 (국민연금 10%, 건강보험 7.19%)
  pensionRate: PAYROLL_2027.pensionRate * 2,
  healthRate: PAYROLL_2027.healthRate * 2,
  longTermCareOnHealth: PAYROLL_2027.longTermCareOnHealth,
  // 국민건강보험법 시행령 제44조제2항
  propertyPointPrice: 211.5,
  // 지역가입자 월 보험료 상·하한. 보건복지부고시 제2025-222호(2026년). 2027년 고시가 나오면 바꾼다.
  healthMonthlyMax: 4_591_740,
  healthMonthlyMin: 20_160,
  // 원천징수 2% + 지방소득세 (소득세법 제129조제1항제3호, 2027-01-01 지급분부터)
  withholdingRate: 0.022,
};

export const LIMITS = { maxMonthlyRate: 100_000_000, maxMonths: 12 };

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function progressiveTax(base) {
  const b = INCOME_TAX_BRACKETS.find((x) => base <= x.limit);
  return Math.max(0, base * b.rate - b.cumDed);
}

function employeeCash(salary, bonus) {
  const pay = estimateSalaryNet(salary, { year: YEAR });
  const extra = bonus > 0 ? estimateBonusNet({ annualSalary: salary, bonus, year: YEAR }) : null;
  const extraTax = extra ? extra.incomeTax + extra.localTax : 0;
  return {
    insurance: pay.insuranceTotal * 12 + (extra ? extra.totalDeduction - extraTax : 0),
    tax: (pay.incomeTax + pay.localTax) * 12 + extraTax,
    cash: pay.monthlyNet * 12 + (extra ? extra.net : 0),
  };
}

/** 정규직 1년. 성과급은 퇴직금 계산에서 뺀다(회사마다 포함 여부가 다름). */
export function calcEmployee({ salary, bonus = 0, welfare = 0, years = 5 }) {
  const pay = employeeCash(salary, bonus);
  const retirement = estimateRetirementPay({ annualSalary: salary, years, includeBonus: false }).net / years;
  return { gross: salary + bonus, ...pay, retirement, welfare, total: pay.cash + retirement + welfare };
}

/** 프리랜서 1년. 같은 소득이 계속된다고 보고 그해 소득으로 보험료를 매긴다. */
export function calcFreelancer({ rate, months, cost = 0, propertyPoints = 0, withholdingRate = FREELANCER_2027.withholdingRate }) {
  const R = FREELANCER_2027;
  const revenue = rate * months;
  const withheld = revenue * withholdingRate;
  if (revenue <= 0) {
    return { revenue: 0, cost, income: 0, pension: 0, health: 0, longTermCare: 0, insurance: 0, taxBase: 0, incomeTax: 0, localTax: 0, tax: 0, withheld: 0, settlement: 0, total: 0 - cost };
  }
  const income = Math.max(0, revenue - cost);
  const monthly = income / 12;
  const pensionBase = clamp(Math.floor(monthly / 1_000) * 1_000, PAYROLL_2027.pensionMinBase, PAYROLL_2027.pensionMaxBase);
  const pension = pensionBase * R.pensionRate * 12;
  const health = clamp(monthly * R.healthRate + propertyPoints * R.propertyPointPrice, R.healthMonthlyMin, R.healthMonthlyMax) * 12;
  const longTermCare = health * R.longTermCareOnHealth;
  // 지역가입자 건강보험·장기요양보험료는 필요경비 (소득세법 시행령 제55조제1항제11호의3), 국민연금은 소득공제
  const taxBase = Math.max(0, income - health - longTermCare - pension - PAYROLL_2027.personalDeduction);
  const incomeTax = progressiveTax(taxBase);
  const localTax = incomeTax * PAYROLL_2027.localTaxRate;
  const insurance = pension + health + longTermCare;
  const tax = incomeTax + localTax;
  return { revenue, cost, income, pension, health, longTermCare, insurance, taxBase, incomeTax, localTax, tax, withheld, settlement: tax - withheld, total: revenue - cost - insurance - tax };
}

// 늘어나기만 하는 함수가 target 이 되는 지점. 범위 안에 없으면 null
function solve(fn, target, max) {
  if (fn(max) < target) return null;
  let lo = 0;
  let hi = max;
  for (let i = 0; i < 60; i += 1) {
    const mid = (lo + hi) / 2;
    if (fn(mid) < target) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** 정규직과 같아지는 월 단가. 1억원을 넘거나 일하는 달이 없으면 null */
export function breakEvenRate(target, freelancer) {
  if (freelancer.months <= 0) return null;
  return solve((rate) => calcFreelancer({ ...freelancer, rate }).total, target, LIMITS.maxMonthlyRate);
}

/** 정규직과 같아지는 1년 중 일하는 개월 수. 12개월로도 모자라면 null */
export function breakEvenMonths(target, freelancer) {
  return solve((months) => calcFreelancer({ ...freelancer, months }).total, target, LIMITS.maxMonths);
}

/** n년 누적. 연봉·성과급과 단가는 해마다 오르고, 경비·복지·세율은 그대로 둔다. 퇴직금은 마지막 해에 한 번. */
export function project(employee, freelancer, { years, salaryGrowth, rateGrowth }) {
  let employeeSum = 0;
  let freelancerSum = 0;
  for (let i = 0; i < years; i += 1) {
    const up = (1 + salaryGrowth) ** i;
    employeeSum += employeeCash(employee.salary * up, (employee.bonus ?? 0) * up).cash + (employee.welfare ?? 0);
    freelancerSum += calcFreelancer({ ...freelancer, rate: freelancer.rate * (1 + rateGrowth) ** i }).total;
  }
  const lastSalary = employee.salary * (1 + salaryGrowth) ** (years - 1);
  employeeSum += estimateRetirementPay({ annualSalary: lastSalary, years, includeBonus: false }).net;
  return { years, employee: employeeSum, freelancer: freelancerSum, diff: freelancerSum - employeeSum };
}

/** 차이가 정규직 합계의 3% 이내면 거의 같다고 본다 */
export function verdict(diff, base) {
  if (Math.abs(diff) <= Math.abs(base) * 0.03) return "same";
  return diff > 0 ? "freelancer" : "employee";
}
