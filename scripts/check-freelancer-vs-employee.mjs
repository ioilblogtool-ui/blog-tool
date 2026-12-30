// 정규직 vs 프리랜서 계산기 검사
//   npm run build && node scripts/check-freelancer-vs-employee.mjs
// 설계 6절 사례는 처음에 별도 스크립트와 손 계산으로 구한 값이다.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { breakEvenMonths, breakEvenRate, calcEmployee, calcFreelancer, FREELANCER_2027, project, verdict } from "../public/scripts/freelancer-vs-employee-core.js";
import { FVE_DEFAULTS, FVE_FAQ, FVE_INTRO, FVE_META } from "../src/data/freelancerVsEmployee.ts";
import { HEALTH_INSURANCE_RULES_BY_YEAR } from "../src/data/healthInsurancePremiumCalculator.ts";
import { SOCIAL_INSURANCE_RULES } from "../src/data/socialInsuranceRules.ts";

const near = (won, expectedMan, label) => assert.ok(Math.abs(won / 1e4 - expectedMan) <= 1, `${label}: ${won / 1e4} ≠ ${expectedMan}`);

// 1. 설계 사례: 연봉, 단가, 개월, 경비 → 정규직, 프리랜서, 본전 단가, 본전 개월
for (const [name, salary, rate, months, cost, emp, free, evenRate, evenMonths] of [
  ["A", 7200, 1000, 10, 0, 6502, 6848, 949, 9.49],
  ["B", 7200, 1000, 10, 600, 6502, 6443, 1009, 10.09],
  ["C", 7200, 1000, 12, 600, 6502, 7707, 841, 10.09],
  ["D", 5000, 650, 10, 600, 4660, 4194, 722, 11.11],
  ["E", 10000, 1200, 10, 600, 8680, 7707, 1372, 11.44],
]) {
  const e = calcEmployee({ salary: salary * 1e4 });
  const input = { rate: rate * 1e4, months, cost: cost * 1e4 };
  const f = calcFreelancer(input);
  near(e.total, emp, `${name} 정규직`);
  near(f.total, free, `${name} 프리랜서`);
  near(breakEvenRate(e.total, input), evenRate, `${name} 본전 단가`);
  assert.ok(Math.abs(breakEvenMonths(e.total, input) - evenMonths) < 0.01, `${name} 본전 개월`);
  assert.ok(Math.abs(e.gross - e.insurance - e.tax - e.cash) < 1, `${name} 정규직 표의 합`);
  assert.ok(Math.abs(f.revenue - f.cost - f.insurance - f.tax - f.total) < 1, `${name} 프리랜서 표의 합`);
}
near(calcFreelancer({ rate: 1e7, months: 10, cost: 6e6 }).settlement, 1176, "5월에 더 낼 세금");

// 2. 요율이 저장소의 원본 규칙과 같다. 새 고시나 법이 반영되면 여기서 걸린다.
const jan = (list) => list.find((r) => r.from <= "2027-01" && (r.to == null || "2027-01" <= r.to));
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} ≠ ${b}`);
const total = jan(SOCIAL_INSURANCE_RULES.pensionRates).total;
close(FREELANCER_2027.pensionRate, total.num / total.den);
const health = HEALTH_INSURANCE_RULES_BY_YEAR[2027];
close(FREELANCER_2027.healthRate, health.healthRate.value);
assert.equal(FREELANCER_2027.propertyPointPrice, health.regionalPointPrice.value);
assert.equal(FREELANCER_2027.healthMonthlyMax, health.employeeLimits.value.upper / 2);
assert.equal(FREELANCER_2027.healthMonthlyMin, health.employeeLimits.value.lower);

// 3. 경계값
const zero = calcFreelancer({ rate: 0, months: 10, cost: 6e6 });
assert.deepEqual([zero.insurance, zero.tax, zero.total], [0, 0, -6e6]);
assert.equal(calcFreelancer({ rate: 1e6, months: 1, cost: 5e6 }).tax, 0, "경비가 매출보다 크면 세금 없음");
// 매출 200만원: 과세표준이 0이라 먼저 뗀 2.2%(4만4천원)를 모두 돌려받는다
assert.ok(Math.abs(calcFreelancer({ rate: 1e6, months: 2 }).settlement + 44_000) < 1, "소득이 적으면 돌려받는다");
assert.equal(calcFreelancer({ rate: 1e8, months: 12 }).health, FREELANCER_2027.healthMonthlyMax * 12);
assert.equal(breakEvenRate(5e7, { months: 0 }), null);
assert.equal(breakEvenMonths(5e8, { rate: 1e7 }), null);
let last = -Infinity;
for (let rate = 1e5; rate <= 1e8; rate += 1e5) {
  const { total: now } = calcFreelancer({ rate, months: 10, cost: 6e6 });
  assert.ok(now >= last, `단가가 오르면 합계도 는다: ${rate}`);
  last = now;
}
for (const salary of [0, 1e6, 3e7, 1e9]) assert.ok(Number.isFinite(calcEmployee({ salary, bonus: 1e7, years: 1 }).total), `연봉 ${salary}`);
assert.equal(verdict(-65e4, 6508e4), "same");
assert.equal(verdict(1199e4, 6508e4), "freelancer");
assert.equal(verdict(-470e4, 4664e4), "employee");

// 4. 누적: 인상률 0이면 해마다 같은 금액의 합
const flat = project({ salary: 72e6 }, { rate: 1e7, months: 10, cost: 6e6 }, { years: 5, salaryGrowth: 0, rateGrowth: 0 });
near(flat.employee, (calcEmployee({ salary: 72e6, years: 5 }).total * 5) / 1e4, "5년 정규직");
near(flat.freelancer, (calcFreelancer({ rate: 1e7, months: 10, cost: 6e6 }).total * 5) / 1e4, "5년 프리랜서");

// 5. 빌드된 화면
const file = `dist/tools/${FVE_META.slug}/index.html`;
if (existsSync(file)) {
  const html = readFileSync(file, "utf8");
  assert.ok(html.includes("1,009만원"), "본문에 본전 단가가 있음");
  assert.ok(html.includes(`id="fveSalary"`) && html.includes(`value="${FVE_DEFAULTS.salary}"`));
  assert.ok(!/NaN|undefined만/.test(html), "잘못된 숫자 없음");
  assert.ok([...FVE_INTRO, ...FVE_FAQ.map((x) => x.answer)].every((s) => !s.includes("NaN")));
}
console.log("정규직 vs 프리랜서 계산기 검사 통과");
