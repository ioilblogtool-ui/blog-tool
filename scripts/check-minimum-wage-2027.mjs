import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SOCIAL_INSURANCE_RULES as rules } from "../src/data/socialInsuranceRules.ts";
import { MW27_COUNTRIES, MW27_CURRENT, MW27_YEARS } from "../src/data/minimumWage2027.ts";
import { calculateMinimumWagePay, compareCountries, monthlyPaidHours, weeklyHolidayHours } from "../public/scripts/minimum-wage-2027-core.js";

const pay = (hoursPerDay, daysPerWeek, includeWeeklyHoliday = true) =>
  calculateMinimumWagePay({ hourly: MW27_CURRENT.hourly, hoursPerDay, daysPerWeek, includeWeeklyHoliday }, rules);

// 고시 월 환산액과 2027년 요율 수기 계산
const full = pay(8, 5);
assert.equal(full.hours, 209);
assert.equal(full.gross, 2_236_300);
assert.deepEqual([full.pension, full.health, full.longTermCare, full.employment], [111_800, 80_390, 11_170, 22_360]);
// 연 총급여 26,835,600 − 근로소득공제 9,275,340 − 본인 1,500,000 − 보험료 2,708,640 = 13,351,620 → 세액 801,097 × 45% ÷ 12 = 30,040, 지방세 3,000
assert.equal(full.tax, 33_040);
assert.equal(full.net, 1_977_540);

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
assert.equal(pay(3, 5).net, 745_470);
assert.equal(pay(2, 2).gross, 181_900);
assert.equal(pay(2, 2).net, null);

// 2026년: 합치기 전 2026 계산기와 같은 값
const pay2026 = (hourly, hoursPerDay = 8, daysPerWeek = 5) => calculateMinimumWagePay({ hourly, hoursPerDay, daysPerWeek, includeWeeklyHoliday: true, year: "2026" }, rules);
const old = pay2026(MW27_YEARS["2026"].hourly);
assert.equal(old.gross, 2_156_880);
assert.deepEqual([old.pension, old.health, old.longTermCare, old.employment, old.tax], [102_450, 77_540, 10_180, 19_410, 31_510]);
assert.equal(old.net, 1_915_790);
assert.equal(pay2026(10_320, 5).net, 1_197_970);
assert.equal(pay2026(10_320, 8, 2).net, 767_990);
assert.ok(Math.abs(pay2026(40_000).pension - 313_020) <= 5, "국민연금 상한");
assert.ok(pay2026(25_000).tax > 300_000, "시급 25,000원에 소득세가 거의 없음");
let previous = 0;
for (let hourly = 10_320; hourly <= 40_000; hourly += 100) {
  const { net } = pay2026(hourly);
  assert.ok(net >= previous, `시급 ${hourly}원에서 실수령이 줄어듦`);
  previous = net;
}

// 화면에 적은 요율과 계산에 쓰는 요율이 같다
for (const [year, label] of Object.entries(MW27_YEARS)) {
  const { num, den } = rules.pensionRates.find((rule) => rule.id === `np-rate-${year}`).employee;
  assert.equal(label.pension, `${Number(((num / den) * 100).toFixed(3))}%`);
  assert.equal(label.care, rules.longTermCare.find((rule) => rule.id === `ltc-${year}`).displayedLinkedRatio);
  const employment = rules.employment.find((rule) => rule.from === `${year}-01`).employee;
  assert.equal(label.employment, `${((employment.num / employment.den) * 100).toFixed(1)}%`);
}
const html = readFileSync("dist/tools/minimum-wage-2027/index.html", "utf8");
for (const text of ['id="y2026"', 'data-mw27-year="2026"', "1,915,790원", "1,977,540원", "+61,750원", "고용보험 1.0%"]) assert.ok(html.includes(text), `화면에 ${text} 없음`);

const { byUsd, byBigmac } = compareCountries(MW27_COUNTRIES);
assert.deepEqual(byUsd.map((c) => c.country), ["영국", "독일", "프랑스", "일본", "미국", "한국"]);
assert.deepEqual(byBigmac.map((c) => c.country), ["일본", "영국", "독일", "프랑스", "한국", "미국"]);
console.log("2027 최저임금: 월 환산·주휴 비례·공제·국가 비교 통과");
