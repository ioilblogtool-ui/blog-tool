// 경비원 월급 계산 (DOM 없음). 경비 계산기와 60대 일자리 계산기·비교 리포트가 함께 쓴다.
// 근거: 근로기준법 제50조·제55조·제56조·제63조. 감시적 근로자로 승인받아도 야간 가산은 지급한다.
import { PAYROLL_2027, salaryNetFromInsurance } from "./payroll-estimate-2026-core.js";

const WEEKS_PER_MONTH = 4.345;
const NIGHT_WINDOW = 8; // 22시~06시
const PREMIUM = 0.5;

export const MAX_BREAK_HOURS = 12; // 승인 기준이 휴게시간을 근로시간보다 길지 않게 하므로 24시간 근무의 절반까지만 받는다

export const GUARD_PATTERNS = {
  ALTERNATE_DAY: { shiftsPerWeek: 3.5, stayHours: 24, nightShiftShare: 1 },
  THREE_SHIFT: { shiftsPerWeek: 5, stayHours: 8, nightShiftShare: 1 / 3 },
  DAILY: { shiftsPerWeek: 5, stayHours: 8, nightShiftShare: 0 },
};

export const GUARD_DEFAULTS = {
  pattern: "ALTERNATE_DAY",
  hourlyWage: 10_700, // 2027년 최저임금. src/data/minimumWage2027.ts 와 같은 값
  breakHours: 8,
  nightBreakHours: 4,
  approved: true,
  deduct: true,
  ageBand: "60to64",
};

const clamp = (value, max) => Math.min(max, Math.max(0, value));
const floor10 = (value) => Math.floor(Math.round(value) / 10) * 10;

/** 휴게시간을 허용 범위로 맞춘다. 휴게시간 입력은 격일제에만 쓴다. */
export function normalizeBreaks({ pattern, breakHours, nightBreakHours }) {
  if (pattern !== "ALTERNATE_DAY") return { breakHours: 0, nightBreakHours: 0 };
  const total = clamp(breakHours, MAX_BREAK_HOURS);
  return { breakHours: total, nightBreakHours: clamp(nightBreakHours, Math.min(total, NIGHT_WINDOW)) };
}

/** 근로자 부담 보험료와 세금. 국민연금은 만 60세 미만만, 고용보험은 만 65세 이후 새로 취업한 경우 제외 */
export function guardDeductions(gross, ageBand) {
  const P = PAYROLL_2027;
  const pension = ageBand === "under60" && gross > 0 ? floor10(Math.min(P.pensionMaxBase, Math.max(P.pensionMinBase, gross)) * P.pensionRate) : 0;
  const health = floor10(gross * P.healthRate);
  const longTermCare = floor10(health * P.longTermCareOnHealth);
  const employment = ageBand === "65plus" ? 0 : floor10(gross * P.employmentRate);
  return salaryNetFromInsurance(gross, gross, { pension, health, longTermCare, employment });
}

export function calcGuardPay(input) {
  const { pattern, hourlyWage, approved, deduct, ageBand } = { ...GUARD_DEFAULTS, ...input };
  const { shiftsPerWeek, stayHours, nightShiftShare } = GUARD_PATTERNS[pattern];
  const { breakHours, nightBreakHours } = normalizeBreaks({ ...GUARD_DEFAULTS, ...input, pattern });

  const shiftHours = stayHours - breakHours;
  const weeklyHours = shiftHours * shiftsPerWeek;
  const weeklyRegular = Math.min(40, Math.min(8, shiftHours) * shiftsPerWeek);
  const monthlyHours = weeklyHours * WEEKS_PER_MONTH;
  const nightHours = (NIGHT_WINDOW - nightBreakHours) * nightShiftShare * shiftsPerWeek * WEEKS_PER_MONTH;

  const basePay = hourlyWage * monthlyHours;
  const nightPremium = hourlyWage * PREMIUM * nightHours;
  // 승인을 받으면 근로시간·휴일 규정이 빠져 연장 가산과 주휴수당이 없다
  const overtimePremium = approved ? 0 : hourlyWage * PREMIUM * (weeklyHours - weeklyRegular) * WEEKS_PER_MONTH;
  const weeklyHolidayPay = approved || weeklyRegular < 15 ? 0 : hourlyWage * (weeklyRegular / 40) * 8 * WEEKS_PER_MONTH;
  const grossPay = basePay + nightPremium + overtimePremium + weeklyHolidayPay;
  const detail = guardDeductions(grossPay, ageBand);
  const deductions = deduct ? detail.deductions : 0;
  return {
    breakHours, nightBreakHours, shiftHours, weeklyHours, monthlyHours, nightHours,
    basePay, nightPremium, overtimePremium, weeklyHolidayPay, grossPay,
    insurance: deduct ? detail.insuranceTotal : 0,
    tax: deduct ? detail.incomeTax + detail.localTax : 0,
    deductions,
    netPay: grossPay - deductions,
  };
}
