// 2026 최저임금 계산식 (DOM 없음). 화면과 scripts/check-pay-family-calculators.mjs 가 함께 쓴다.
import { estimateSalaryNet } from "./payroll-estimate-2026-core.js";
import { monthlyPaidHours, weeklyHolidayHours } from "./minimum-wage-2027-core.js";

export const MINIMUM_WAGE_2026 = 10_320;
/** 월 소정근로 60시간 미만이면 국민연금·건강보험 직장가입 대상에서 원칙적으로 빠진다. */
const SHORT_TIME_MONTHLY_HOURS = 60;
const WEEKS_PER_MONTH = 365 / 7 / 12;

export function calculateMinimumWage2026(state) {
  const isHolidayEligible = state.weeklyHours >= 15;
  const holidayHours = weeklyHolidayHours(state.weeklyHours);
  const weeklyHolidayPayWeek = holidayHours * state.hourlyWage;
  // 고시 방식대로 월 환산 시간을 시간 단위로 반올림한다(주 40시간 = 209시간).
  const paidHours = monthlyPaidHours(state.weeklyHours, state.includeHoliday);
  const baseHours = monthlyPaidHours(state.weeklyHours, false);
  const monthlyGross = Math.round(paidHours * state.hourlyWage);
  const monthlyHolidayPay = Math.round((monthlyPaidHours(state.weeklyHours, true) - baseHours) * state.hourlyWage);
  const weeklyGross = state.weeklyHours * state.hourlyWage + (state.includeHoliday ? weeklyHolidayPayWeek : 0);

  const isShortTime = state.weeklyHours * WEEKS_PER_MONTH < SHORT_TIME_MONTHLY_HOURS;
  const estimate = estimateSalaryNet(monthlyGross * 12, { mealNonTaxable: false });
  const nationalPension = isShortTime ? 0 : estimate.pension;
  const healthInsurance = isShortTime ? 0 : estimate.health;
  const longTermCare = isShortTime ? 0 : estimate.longTermCare;
  const { employment: employmentInsurance, incomeTax, localTax } = estimate;

  let totalDeduction = nationalPension + healthInsurance + longTermCare + employmentInsurance + incomeTax + localTax;
  if (state.deductionMode === "none") totalDeduction = 0;
  else if (state.deductionMode === "custom") totalDeduction = monthlyGross * state.customRate;

  // 수습 감액(1년 이상 계약, 3개월 이내)을 고르면 최저임금의 90%를 기준으로 본다.
  const requiredHourly = MINIMUM_WAGE_2026 * (state.isTrainee ? 0.9 : 1);
  const monthlyNet = Math.max(0, monthlyGross - totalDeduction);
  return {
    isHolidayEligible,
    isShortTime,
    weeklyHolidayPayWeek,
    monthlyHolidayPay,
    paidHours,
    effectiveHourly: state.weeklyHours > 0 ? weeklyGross / state.weeklyHours : state.hourlyWage,
    dailyGross: state.dailyHours * state.hourlyWage,
    weeklyGross,
    monthlyGross,
    annualGross: monthlyGross * 12,
    nationalPension,
    healthInsurance,
    longTermCare,
    employmentInsurance,
    incomeTax,
    localTax,
    totalDeduction,
    monthlyNet,
    annualNet: monthlyNet * 12,
    isCompliant: state.hourlyWage >= requiredHourly - 0.001,
    monthlyDeficit: Math.max(0, requiredHourly - state.hourlyWage) * paidHours,
  };
}
