import assert from "node:assert/strict";
import { SOCIAL_INSURANCE_RULES as rules } from "../src/data/socialInsuranceRules.ts";
import { MW27_COUNTRIES, MW27_CURRENT } from "../src/data/minimumWage2027.ts";
import { calculateMinimumWagePay, compareCountries, monthlyPaidHours, weeklyHolidayHours } from "../public/scripts/minimum-wage-2027-core.js";

const pay = (hoursPerDay, daysPerWeek, includeWeeklyHoliday = true) =>
  calculateMinimumWagePay({ hourly: MW27_CURRENT.hourly, hoursPerDay, daysPerWeek, includeWeeklyHoliday }, rules);

// 고시 월 환산액과 2027년 요율 수기 계산
const full = pay(8, 5);
assert.equal(full.hours, 209);
assert.equal(full.gross, 2_236_300);
assert.deepEqual([full.pension, full.health, full.longTermCare, full.employment], [111_800, 80_390, 11_170, 20_120]);
assert.equal(full.tax, 33_110);
assert.equal(full.net, 1_979_710);

// 주휴시간: 15시간 경계, 비례, 40시간 상한
assert.equal(weeklyHolidayHours(14.5), 0);
assert.equal(weeklyHolidayHours(15), 3);
assert.ok(Math.abs(weeklyHolidayHours(24) - 4.8) < 1e-9);
assert.equal(weeklyHolidayHours(52), 8);
assert.equal(monthlyPaidHours(40, false), 174);
assert.equal(pay(4, 5).gross, 1_112_800);
assert.equal(pay(8, 3).gross, 1_337_500);

// 주 15시간 미만은 세후를 내지 않는다
assert.equal(pay(4, 3).gross, 556_400);
assert.equal(pay(4, 3).net, null);
assert.equal(pay(3, 5).net, 746_260);
assert.equal(pay(2, 2).gross, 181_900);
assert.equal(pay(2, 2).net, null);

const { byUsd, byBigmac } = compareCountries(MW27_COUNTRIES);
assert.deepEqual(byUsd.map((c) => c.country), ["영국", "독일", "프랑스", "일본", "미국", "한국"]);
assert.deepEqual(byBigmac.map((c) => c.country), ["일본", "영국", "독일", "프랑스", "한국", "미국"]);
console.log("2027 최저임금: 월 환산·주휴 비례·공제·국가 비교 통과");
