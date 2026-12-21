// 건강보험료 계산기의 2027 장기요양 이론값 검증. 기대값은 설계 문서의 손계산 값
import assert from "node:assert/strict";
import { calculateEmployee, calculateComparison } from "../public/scripts/health-insurance-premium-core.js";
import { HEALTH_INSURANCE_RULES_BY_YEAR as rules, HEALTH_INSURANCE_DEFAULT_INPUT as defaults } from "../src/data/healthInsurancePremiumCalculator.ts";

const theory = (monthlyWage, year) => calculateEmployee({ ...defaults.employee, monthlyWage }, rules[year]).theoretical.employee;
for (const [wage, health, care26, care27, total26, total27] of [
  [3_000_000, 107_850, 14_172, 14_991, 122_022, 122_841],
  [4_000_000, 143_800, 18_896, 19_988, 162_696, 163_788],
  [5_000_000, 179_750, 23_620, 24_985, 203_370, 204_735],
  [7_000_000, 251_650, 33_068, 34_979, 284_718, 286_629],
]) {
  const before = theory(wage, 2026), after = theory(wage, 2027);
  assert.deepEqual([after.health, before.care, after.care, before.monthlyTotal, after.monthlyTotal].map((a) => Math.round(a.value)),
    [health, care26, care27, total26, total27]);
}
assert.equal(Math.round(theory(3_000_000, 2027).annualTotal.value), 1_474_092);

const raise = structuredClone(defaults);
Object.assign(raise.employee, { incomeMode: "annualSalary", annualSalary: 55_000_000 });
Object.assign(raise.comparison, { previousBasis: "custom", previousAnnualSalary: 50_000_000 });
const effects = calculateComparison(raise, rules).theoretical;
assert.equal(Math.round(effects.previous.monthlyTotal.value), 169_475);
assert.equal(Math.round(effects.current.monthlyTotal.value), 187_674);
for (const [key, expected] of [["rulesEffect", 1_137.5], ["wageEffect", 17_061.25], ["totalEffect", 18_198.75]])
  assert.ok(Math.abs(effects[key].monthlyTotal.value - expected) < 1e-6, key);

// 2027 상하한과 단수처리는 확인 전이라 고지액을 내지 않는다
assert.equal(calculateEmployee(defaults.employee, rules[2027]).employee.monthlyTotal.value, null);
const upper = rules[2026].employeeLimits.value;
assert.ok(calculateEmployee({ ...defaults.employee, monthlyWage: 200_000_000 }, rules[2027]).theoretical.rawCombinedHealth > upper.upper);
assert.ok(calculateEmployee({ ...defaults.employee, monthlyWage: 200_000 }, rules[2027]).theoretical.rawCombinedHealth < upper.lower);
console.log("2027 장기요양 이론값 검증 통과");
