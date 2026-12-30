import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SOCIAL_INSURANCE_RULES as rules } from "../src/data/socialInsuranceRules.ts";
import { calculatePeriod } from "../public/scripts/four-insurance-core.js";
import { estimateSalaryForYear, salaryYearFromUrl } from "../public/scripts/salary-year-core.js";
import { estimateBonusNet, estimateRetirementPay } from "../public/scripts/payroll-estimate-2026-core.js";

for (const [annual, expected] of [[30e6, 2241700], [50e6, 3553747], [53e6, 3744277], [150e6, 9181810]]) {
  assert.equal(Math.round(estimateSalaryForYear(annual, "2026", rules).monthlyNet), expected);
}
assert.equal(estimateBonusNet({ annualSalary: 50e6, bonus: 3e6 }).net, 2286340);
assert.equal(Math.round(estimateRetirementPay({ annualSalary: 50e6, years: 5, bonus: 3e6 }).net), 21720333);
assert.equal(salaryYearFromUrl(new URLSearchParams("utm_source=test"), "2027"), "2027");
assert.equal(salaryYearFromUrl(new URLSearchParams("ib=0&r2=3000000"), "2027"), "2026");
assert.equal(salaryYearFromUrl(new URLSearchParams("year=2027&sal=50000000"), "2026"), "2027");

for (const [basis, pension] of [[409999, 20500], [410000, 20500], [410999, 20500], [411000, 20550], [6589999, 329450], [6590000, 329500], [6591000, 329500]]) {
  const estimate = estimateSalaryForYear((basis + 200000) * 12, "2027", rules);
  assert.equal(estimate.pension, pension);
}
// 과세 월급 50,000원: 국민연금 하한 41만원 × 5%, 건강보험 하한 10,080원, 장기요양 13.90%, 고용보험 1.0%
{
  const { pension, health, longTermCare, employment } = estimateSalaryForYear(3e6, "2027", rules);
  assert.deepEqual([pension, health, longTermCare, employment], [20_500, 10_080, 1_400, 500]);
}
assert.equal(estimateSalaryForYear(2.4e6, "2027", rules), null);
// 과세 월급 2억원: 건강보험은 상한 4,715,790원
assert.equal(estimateSalaryForYear(200_200_000 * 12, "2027", rules).health, 4_715_790);

for (const grossPayWon of [2500000, 4166667, 12500000]) {
  const insurance = calculatePeriod({
    month: "2027-01",
    grossPayWon,
    nonTaxablePayWon: 200000,
    basisMode: "simple_estimate",
    applicability: { pension: "applies", health: "applies", employment: "applies" },
  }, rules);
  const estimate = estimateSalaryForYear(grossPayWon * 12, "2027", rules);
  assert.deepEqual([estimate.pension, estimate.health, estimate.longTermCare], insurance.items.slice(0, 3).map((item) => item.employeeWon));
  assert.equal(estimate.employment, Math.floor((grossPayWon - 200000) * 10 / 10000) * 10);
  assert.equal(estimate.insuranceTotal - estimate.employment, insurance.verifiedSubtotalWon);
}
// 연봉이 오르면 월 실수령도 올라야 한다 (구간별 세율을 월급 전체에 곱하던 오류 방지).
for (const year of ["2026", "2027"]) {
  let previous = 0;
  for (let annual = 10e6; annual <= 500e6; annual += 100_000) {
    const { monthlyNet } = estimateSalaryForYear(annual, year, rules);
    assert.ok(monthlyNet > previous, `${year}년 연봉 ${annual}원에서 실수령이 줄어듦`);
    previous = monthlyNet;
  }
}

// 이직 계산기는 연봉 실수령액 계산기와 같은 계산식을 써야 한다.
const negotiation = readFileSync(new URL("../public/scripts/negotiation.js", import.meta.url), "utf8");
assert.match(negotiation, /import \{ estimateSalaryForYear \} from "\.\/salary-year-core\.js/);
assert.doesNotMatch(negotiation, /0\.03545|0\.045/);

// 성과급 계산기 3종은 공용 식으로 한 사람씩 계산한다 (부부 합산액에 한 번에 세금을 매기던 오류 방지).
for (const slug of ["samsung-bonus", "sk-hynix-bonus", "hyundai-bonus"]) {
  const source = readFileSync(new URL(`../public/scripts/${slug}.js`, import.meta.url), "utf8");
  assert.match(source, /import \{ estimateSalaryNet \} from "\.\/payroll-estimate-2026-core\.js/, slug);
  assert.doesNotMatch(source, /0\.03545|estimateSalaryNet\([^)]*totals/, slug);
  assert.match(source, /sumMonthlyNet\(\[[^\]]*self, [^\]]*spouse\], "totalComp"\)/, slug);
}

console.log("Salary years, legacy links, pension boundaries, insurance comparison, and 2026 payroll regression passed.");
