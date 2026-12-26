// 건강보험료 계산기의 퇴직 비교 검증. 기대값은 설계 문서의 손계산 값
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculateTransition } from "../public/scripts/health-insurance-premium-core.js";
import { HEALTH_INSURANCE_RULES_BY_YEAR as rules } from "../src/data/healthInsurancePremiumCalculator.ts";

const run = (year, beforeMonthlyWage, afterRegionalTotal, continuationTotal = null) =>
  calculateTransition({ beforeMonthlyWage, afterRegionalTotal, showContinuation: continuationTotal !== null, continuationTotal }, rules[year]);

for (const [year, wage, after, before, difference] of [
  [2027, 4_000_000, 200_000, 163_788, 36_212],
  [2026, 4_000_000, 200_000, 162_696, 37_304],
  [2027, 3_000_000, 100_000, 122_841, -22_841],
]) {
  const { theory } = run(year, wage, after);
  assert.equal(Math.round(theory.before.monthlyTotal.value), before);
  assert.equal(theory.difference.value, difference);
  assert.equal(theory.continuationDifference, null);
}
assert.equal(Math.round(run(2027, 4_000_000, 200_000).theory.before.annualTotal.value), 1_965_456);

// 같은 금액이면 소수 오차 없이 정확히 0 ("변화 없음")
assert.ok(Object.is(run(2027, 3_000_000, 100_000, 122_841).theory.continuationDifference.value, 0));

// 금액이 없으면 무엇을 해야 하는지 알려 주는 사유가 나온다
const noRegional = run(2027, 4_000_000, null).theory;
assert.equal(Math.round(noRegional.before.monthlyTotal.value), 163_788);
assert.deepEqual([noRegional.difference.value, noRegional.difference.reason], [null, "확인한 월 합계를 입력해 주세요"]);
const noWage = run(2027, 0, 200_000).theory;
assert.deepEqual([noWage.before.monthlyTotal.reason, noWage.difference.reason], Array(2).fill("무보수·자격 조건을 공단에서 확인하세요"));

// 고지액은 단수처리 기준을 확인하기 전까지 내지 않는다
assert.equal(run(2027, 4_000_000, 200_000).difference.value, null);
// 화면은 비어 있는 고지액이 아니라 이론값 항목을 읽어야 한다
const view = readFileSync(new URL("../public/scripts/health-insurance-premium-calculator.js", import.meta.url), "utf8");
for (const key of ["before.monthlyTotal", "before.annualTotal", "difference", "continuationDifference"]) assert.ok(view.includes(`transition.theory.${key})`), key);
assert.ok(!/transition\.(before\.employee|difference|continuationDifference)\b/.test(view));

console.log("건강보험료 퇴직 비교: 이론값·차이·사유 통과");
