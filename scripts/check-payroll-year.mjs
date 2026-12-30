// 보험료율 적용 연도(2026·2027) 계산과 화면 연결을 확인한다.
//   npm run build && node scripts/check-payroll-year.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { SOCIAL_INSURANCE_RULES as rules } from "../src/data/socialInsuranceRules.ts";
import { estimateSalaryForYear } from "../public/scripts/salary-year-core.js";
import { estimateBonusNet, estimateSalaryNet, PAYROLL_2026, PAYROLL_2027, payrollRates } from "../public/scripts/payroll-estimate-2026-core.js";
import { fromGross } from "../public/scripts/doctor-salary-core.js";
import { estimateEarnedTakeHome } from "../public/scripts/income-estimate.js";
import { defaultPayrollYear, payrollYearFromParams } from "../public/scripts/payroll-year.js";
import { BAT_INSURANCE_CONFIGS } from "../src/data/bonusAfterTaxCalculator.ts";

// 1. 요율이 원본 규칙과 같다. 고용보험도 2027년은 의결된 1.0%로 같아야 한다.
const at = (list, month) => list.find((rule) => rule.from <= month && (rule.to == null || month <= rule.to));
const ratio = ({ num, den }) => num / den;
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} ≠ ${b}`);
for (const [month, P] of [["2026-12", PAYROLL_2026], ["2027-01", PAYROLL_2027]]) {
  close(P.pensionRate, ratio(at(rules.pensionRates, month).employee));
  close(P.healthRate, ratio(at(rules.health, month).employee));
  assert.equal(P.pensionMinBase, at(rules.pensionBasis, month).lowerWon);
  assert.equal(P.pensionMaxBase, at(rules.pensionBasis, month).upperWon);
}
close(PAYROLL_2027.longTermCareOnHealth, ratio(at(rules.longTermCare, "2027-01").linkedRatio));
for (const [month, P] of [["2026-12", PAYROLL_2026], ["2027-01", PAYROLL_2027]]) {
  close(P.employmentRate, ratio(at(rules.employment, month).employee));
  assert.equal(P.healthMonthlyMax, at(rules.health, month).upperPremiumWon / 2);
}
assert.equal(PAYROLL_2027.employmentRate, 0.01);
assert.equal(PAYROLL_2027.healthMonthlyMin, at(rules.health, "2027-01").lowerPremiumWon / 2);
for (const c of BAT_INSURANCE_CONFIGS) {
  const P = payrollRates(String(c.year));
  assert.deepEqual([c.nationalPensionEmployeeRate, c.healthInsuranceEmployeeRate, c.longTermCareRateOnHealthInsurance, c.employmentInsuranceEmployeeRate].map((v) => v.toFixed(2)),
    [P.pensionRate, P.healthRate, P.longTermCareOnHealth, P.employmentRate].map((v) => (v * 100).toFixed(2)));
}
assert.throws(() => payrollRates("2028"), RangeError);

// 2. 두 연도 모두 연봉 실수령액 계산기와 원 단위까지 같다. 연도를 안 주면 2026년이다.
for (let annual = 7e6; annual <= 1_200e6; annual += 137_000) {
  for (const year of ["2026", "2027"]) assert.deepEqual(estimateSalaryNet(annual, { year }), estimateSalaryForYear(annual, year, rules), `${year} ${annual}`);
  assert.deepEqual(estimateSalaryNet(annual), estimateSalaryNet(annual, { year: "2026" }));
}
// 건강보험료 하한과 상한에 걸리는 연봉도 두 계산이 같다
for (const annual of [3e6, 5e6, 1_570e6, 1_580e6, 3_000e6]) assert.deepEqual(estimateSalaryNet(annual, { year: "2027" }), estimateSalaryForYear(annual, "2027", rules), `2027 ${annual}`);
// 2026년 고정값: 연도 기능을 넣기 전 결과
assert.equal(estimateBonusNet({ annualSalary: 50e6, bonus: 3e6 }).net, 2286340);
assert.equal(Math.round(estimateSalaryNet(50e6).monthlyNet), 3553747);

// 3. 연봉과 성과급을 합친 연간 실수령은 2027년이 적고, 성과급이 늘면 세후도 는다.
// 성과급 몫만 보면 2027년이 조금 많을 수 있다: 보험료 공제가 늘어 높은 세율 구간의 소득이 줄기 때문이다.
for (const annualSalary of [24e6, 50e6, 80e6, 120e6, 300e6]) {
  let previous = 0;
  const [salary2026, salary2027] = ["2026", "2027"].map((year) => estimateSalaryNet(annualSalary, { year }).monthlyNet * 12);
  for (let bonus = 1e6; bonus <= 200e6; bonus += 1e6) {
    const [a, b] = ["2026", "2027"].map((year) => estimateBonusNet({ annualSalary, bonus, year }).net);
    assert.ok(salary2027 + b < salary2026 + a && b > previous, `연봉 ${annualSalary} 성과급 ${bonus}: 2026 ${a}, 2027 ${b}`);
    previous = b;
  }
}
assert.ok(estimateEarnedTakeHome(60e6, { year: "2027" }) < estimateEarnedTakeHome(60e6));

// 4. 연도 고르기: 주소의 year → 예전 공유 링크는 2026 → 올해(한국 시간)
const pick = (query, fallback) => payrollYearFromParams(new URLSearchParams(query), ["salary"], fallback);
assert.equal(pick("year=2027&salary=1", "2026"), "2027");
assert.equal(pick("year=2026", "2027"), "2026");
assert.equal(pick("salary=1", "2027"), "2026");
assert.equal(pick("utm_source=x", "2027"), "2027");
assert.equal(pick("year=1999", "2027"), "2027");
assert.equal(defaultPayrollYear(new Date("2026-12-31T14:59:59Z")), "2026");
assert.equal(defaultPayrollYear(new Date("2026-12-31T15:00:00Z")), "2027");

// 5. 화면: 선택 상자와 연결
const withField = ["lg-bonus", "posco-bonus-calculator", "bonus-after-tax-calculator", "overtime-pay-calculator", "couple-monthly-cashflow-calculator", "household-income", "couple-salary-rank-calculator", "kbo-salary-calculator", "company-bonus-capacity-score-calculator", "bonus-etf-investment-calculator", "pharmacist-salary-calculator", "nurse-salary-calculator"];
for (const slug of withField) {
  const path = `dist/tools/${slug}/index.html`;
  assert.ok(existsSync(path), `${path} 없음. 먼저 npm run build 를 실행하세요.`);
  assert.equal(readFileSync(path, "utf8").split('id="payrollYear"').length, 2, `${slug}: 연도 선택은 하나`);
  const script = readFileSync(`public/scripts/${slug}.js`, "utf8");
  assert.match(script, /initPayrollYear\(/, slug);
  // 주소에만 넣고 계산에 넘기지 않는 실수를 막는다
  const calls = [...script.matchAll(/(?:calcOvertimePay|estimateBonusNet|estimateSalaryNet|estimateCoupleTakeHome(?:Shared)?)\((?!myAnnual, spouseAnnual\) \{)[\s\S]*?\)[;.]/g)].map(([call]) => call);
  const passed = calls.filter((call) => /year: payrollYear\.value/.test(call));
  assert.ok(passed.length > 0 && calls.every((call) => passed.includes(call) || /^estimateCoupleTakeHome\(mySalary/.test(call)), `${slug}: 연도를 넘기지 않는 계산이 있음\n${calls.join("\n")}`);
}
// 의사 계산기는 계산 모듈을 거쳐 연도를 넘긴다
assert.match(readFileSync("public/scripts/doctor-salary-calculator.js", "utf8"), /children: state\.children, year: payrollYear\.value \}\);/);
assert.equal(readFileSync("dist/tools/doctor-salary-calculator/index.html", "utf8").split('id="payrollYear"').length, 2);
assert.equal(fromGross(20_000, { year: "2027" }).monthlyNet, estimateSalaryNet(200e6, { year: "2027" }).monthlyNet);
// 성과급 세후 예시표는 2027년 요율
assert.ok(readFileSync("dist/tools/bonus-after-tax-calculator/index.html", "utf8").includes(`${Math.round(estimateBonusNet({ annualSalary: 90e6, bonus: 30e6, year: "2027" }).net / 1e4).toLocaleString("ko-KR")}만원`));
for (const slug of ["samsung-bonus", "sk-hynix-bonus", "hyundai-bonus"]) {
  assert.match(readFileSync(`public/scripts/${slug}.js`, "utf8"), /estimateSalaryNet\(person\[key\], \{ year: payrollYear\(\) \}\)/, slug);
}
// 성과급 세후 계산기로 넘기는 링크에는 연도가 있어야 한다 (없으면 예전 링크로 보고 2026년으로 계산)
for (const slug of ["lg-bonus", "posco-bonus-calculator", "samsung-bonus", "sk-hynix-bonus", "hyundai-bonus", "bonus-simulator", "doosan-enerbility-bonus-calculator", "hanwha-bonus-calculator"]) {
  assert.match(readFileSync(`public/scripts/${slug}.js`, "utf8"), /bonus-after-tax-calculator\/\?bonus=[^`]*&year=/, slug);
}

console.log("보험료율 적용 연도 검사 통과 (2026 결과 유지, 2027은 연봉 실수령액 계산기와 같음)");
