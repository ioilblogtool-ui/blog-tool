// 2026·2027 최저임금 계산 모듈 (DOM 없음) — 브라우저와 빌드, scripts/check-minimum-wage-2027.mjs 가 함께 쓴다.
import { estimateSalaryForYear } from "./salary-year-core.js?v=20261207";
import { salaryNetFromInsurance } from "./payroll-estimate-2026-core.js?v=20261207-2";

const MEAL_NON_TAXABLE = 200_000;

/** 직장 가입 기준. 고용보험 80만원은 2027년 1월 1일부터, 국민연금 220만원은 월 60시간 미만일 때만 쓴다. */
export const COVERAGE_RULES = { monthlyHours: 60, weeklyHours: 15, employmentPay: 800_000, pensionPay: 2_200_000 };

/** 한 달 평균 소정근로시간 (주휴시간 제외) */
export const monthlyWorkHours = (weeklyHours) => (weeklyHours * 365) / 7 / 12;

/**
 * 직장에서 가입하는 보험.
 * 국민연금: 국민연금법 시행령 제2조 제4호, 건강보험: 국민건강보험법 시행령 제9조 제1호,
 * 고용보험: 2026년은 고용보험법 시행령 제3조, 2027년은 고용보험법 제10조(보수 기준). 두 해 모두 3개월 이상 계속 일하면 가입한다.
 */
export function insuranceCoverage({ weeklyHours, gross, year = "2027", threeMonths = true }) {
  const longHours = monthlyWorkHours(weeklyHours) >= COVERAGE_RULES.monthlyHours;
  const meetsEmployment = year === "2026" ? longHours && weeklyHours >= COVERAGE_RULES.weeklyHours : gross >= COVERAGE_RULES.employmentPay;
  return {
    pension: longHours || gross >= COVERAGE_RULES.pensionPay,
    health: longHours,
    employment: meetsEmployment || threeMonths,
    /** 3개월 이상 일하는지에 따라 고용보험이 갈리는 조건인가 */
    needsThreeMonths: !meetsEmployment,
  };
}

/** 주휴시간: 주 15시간 이상이면 (주 소정근로시간 ÷ 40) × 8, 40시간까지만 인정 */
export function weeklyHolidayHours(weeklyHours) {
  return weeklyHours >= 15 ? (Math.min(weeklyHours, 40) / 40) * 8 : 0;
}

/** 월 환산 시간: (주 근로시간 + 주휴시간) × 365 ÷ 7 ÷ 12, 시간 단위 반올림 (주 40시간 = 209시간) */
export function monthlyPaidHours(weeklyHours, includeWeeklyHoliday) {
  const holiday = includeWeeklyHoliday ? weeklyHolidayHours(weeklyHours) : 0;
  return Math.round(((weeklyHours + holiday) * 365) / 7 / 12);
}

/**
 * 월급과 공제 추정. 최저임금 월급은 비과세 식대가 없다고 본다.
 * estimateSalaryForYear 는 월 20만원 비과세를 먼저 빼므로, 그만큼 더해서 넘기고 결과에서 다시 뺀다.
 * year 로 그해 4대보험 요율을 고른다.
 * 가입하지 않는 보험은 0원으로 두고 소득세를 다시 계산한다.
 */
export function calculateMinimumWagePay({ hourly, hoursPerDay, daysPerWeek, includeWeeklyHoliday, year = "2027", threeMonths = true }, insuranceRules) {
  const weeklyHours = hoursPerDay * daysPerWeek;
  const hours = monthlyPaidHours(weeklyHours, includeWeeklyHoliday);
  const gross = Math.round(hourly * hours);
  const covered = insuranceCoverage({ weeklyHours, gross, year, threeMonths });
  const all = gross > 0 ? estimateSalaryForYear((gross + MEAL_NON_TAXABLE) * 12, year, insuranceRules) : null;
  if (!all) return { weeklyHours, hours, gross, covered, insurance: null, tax: null, net: null, annualNet: null };
  const { pension, health, longTermCare, employment, insuranceTotal, incomeTax, localTax } = salaryNetFromInsurance(gross + MEAL_NON_TAXABLE, gross, {
    pension: covered.pension ? all.pension : 0,
    health: covered.health ? all.health : 0,
    longTermCare: covered.health ? all.longTermCare : 0,
    employment: covered.employment ? all.employment : 0,
  });
  const tax = incomeTax + localTax;
  const net = gross - insuranceTotal - tax;
  return { weeklyHours, hours, gross, covered, pension, health, longTermCare, employment, insurance: insuranceTotal, tax, net, annualNet: net * 12 };
}

/** 나라별 시급을 달러와 빅맥 개수로 환산해 큰 순서로 정렬 */
export function compareCountries(countries) {
  const rows = countries.map((c) => ({ ...c, usd: c.hourly / c.perDollar, bigmacs: c.hourly / c.bigmac }));
  return {
    byUsd: [...rows].sort((a, b) => b.usd - a.usd),
    byBigmac: [...rows].sort((a, b) => b.bigmacs - a.bigmacs),
  };
}
