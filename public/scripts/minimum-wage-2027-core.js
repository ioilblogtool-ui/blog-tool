// 2026·2027 최저임금 계산 모듈 (DOM 없음) — 브라우저와 빌드, scripts/check-minimum-wage-2027.mjs 가 함께 쓴다.
import { estimateSalaryForYear } from "./salary-year-core.js?v=20261207";

const MEAL_NON_TAXABLE = 200_000;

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
 * 주 15시간 미만은 4대보험 가입 여부가 사람마다 달라 세후를 내지 않는다(공제 항목 null).
 */
export function calculateMinimumWagePay({ hourly, hoursPerDay, daysPerWeek, includeWeeklyHoliday, year = "2027" }, insuranceRules) {
  const weeklyHours = hoursPerDay * daysPerWeek;
  const hours = monthlyPaidHours(weeklyHours, includeWeeklyHoliday);
  const gross = Math.round(hourly * hours);
  const estimate = gross > 0 && weeklyHours >= 15 ? estimateSalaryForYear((gross + MEAL_NON_TAXABLE) * 12, year, insuranceRules) : null;
  if (!estimate) return { weeklyHours, hours, gross, insurance: null, tax: null, net: null, annualNet: null };
  const { pension, health, longTermCare, employment, insuranceTotal, incomeTax, localTax } = estimate;
  const tax = incomeTax + localTax;
  const net = gross - insuranceTotal - tax;
  return { weeklyHours, hours, gross, pension, health, longTermCare, employment, insurance: insuranceTotal, tax, net, annualNet: net * 12 };
}

/** 나라별 시급을 달러와 빅맥 개수로 환산해 큰 순서로 정렬 */
export function compareCountries(countries) {
  const rows = countries.map((c) => ({ ...c, usd: c.hourly / c.perDollar, bigmacs: c.hourly / c.bigmac }));
  return {
    byUsd: [...rows].sort((a, b) => b.usd - a.usd),
    byBigmac: [...rows].sort((a, b) => b.bigmacs - a.bigmacs),
  };
}
