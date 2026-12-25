// 경비원 월급: 휴게시간·야간수당·승인 여부·나이별 공제와 화면 표시를 확인한다.
//   npm run build && node scripts/check-security-guard-pay.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calcGuardPay, guardDeductions, normalizeBreaks } from "../public/scripts/security-guard-pay-core.js";
import { calcJobExample as sharedExample } from "../public/scripts/senior-job-shared.js";
import { SJSC_JOB_PROFILES, calcJobExample } from "../src/data/seniorJobSalaryCalculator2026.ts";

// 설계 문서의 손 계산: [기본급, 야간, 연장 가산, 주휴, 세전]
const cases = {
  A: [{}, [2_511_062, 313_883, 0, 0, 2_824_945]],
  B: [{ approved: false }, [2_511_062, 313_883, 627_766, 251_106, 3_703_817]],
  C: [{ breakHours: 12, nightBreakHours: 8 }, [1_883_297, 0, 0, 0, 1_883_297]],
  D: [{ pattern: "THREE_SHIFT", approved: false }, [1_793_616, 298_936, 0, 358_723, 2_451_275]],
  E: [{ pattern: "DAILY" }, [1_793_616, 0, 0, 0, 1_793_616]],
};
for (const [name, [input, expected]] of Object.entries(cases)) {
  const r = calcGuardPay(input);
  assert.deepEqual([r.basePay, r.nightPremium, r.overtimePremium, r.weeklyHolidayPay, r.grossPay].map(Math.round), expected, name);
  assert.ok(Math.abs(r.grossPay - r.deductions - r.netPay) < 1e-6, name);
}
// 승인을 받아도 야간수당은 같다
assert.equal(calcGuardPay({ approved: true }).nightPremium, calcGuardPay({ approved: false }).nightPremium);
assert.deepEqual(normalizeBreaks({ pattern: "ALTERNATE_DAY", breakHours: 20, nightBreakHours: 20 }), { breakHours: 12, nightBreakHours: 8 });
assert.deepEqual(normalizeBreaks({ pattern: "ALTERNATE_DAY", breakHours: 3, nightBreakHours: 5 }), { breakHours: 3, nightBreakHours: 3 });

const insurance = (ageBand) => { const d = guardDeductions(calcGuardPay({}).grossPay, ageBand); return [d.pension, d.health, d.longTermCare, d.employment]; };
assert.deepEqual(insurance("under60"), [134_180, 101_550, 13_340, 25_420]);
assert.deepEqual(insurance("60to64"), [0, 101_550, 13_340, 25_420]);
assert.deepEqual(insurance("65plus"), [0, 101_550, 13_340, 0]);
assert.equal(calcGuardPay({ hourlyWage: 0 }).netPay, 0);

for (const job of SJSC_JOB_PROFILES) assert.deepEqual(calcJobExample(job), sharedExample(job), job.jobName);

const page = (path) => readFileSync(`dist/${path}/index.html`, "utf8");
const guard = page("tools/security-guard-salary-calculator-2026");
for (const text of ["2,824,945원", "313,883원", "2,587,085원", "2,928,965원"]) assert.ok(guard.includes(text), `없음: ${text}`);
for (const html of [guard, page("tools/senior-job-salary-calculator-2026"), page("reports/senior-job-comparison-2026")]) {
  for (const stale of ["360시간", "3,715,200", "야간수당 면제", "면제될 수", "9.3%", "NaN"]) assert.ok(!html.includes(stale), `옛 값이 남음: ${stale}`);
}
assert.ok(page("reports/senior-job-comparison-2026").includes("2,824,945원"));
console.log("경비원 월급: 야간수당·휴게시간·공제·화면 표시 통과");
