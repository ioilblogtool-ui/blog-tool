// 직종별 연금 비교: 법의 산식으로 계산한 금액과 화면 표시를 확인한다.
//   npm run build && node scripts/check-pension-by-job-comparison.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { estimateMonthlyPension, estimateTotalContribution } from "../public/scripts/national-pension-core.js";
import {
  CIVIL_SELF_RATE, MILITARY_SELF_RATE, civilAccrualRate, civilPension, militaryPension, paybackYears, redistributionFactor, selfContribution,
} from "../public/scripts/pension-by-job-core.js";

const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 0.01, `${label}: ${actual} (기대 ${expected})`);
const national = (monthlyIncome, years) => estimateMonthlyPension({ monthlyIncome, startYear: 2026, years });

// 설계 문서의 손 검산 값(만 원)
for (const [income, years, civil, military, np] of [
  [300, 10, 57, null, 33.29], [300, 20, 114, 114, 66.59], [300, 30, 171, 171, 99.88], [500, 20, 183.4, 190, 88.09],
]) {
  near(civilPension(income, years), civil, `공무원 ${income}/${years}`);
  if (military === null) assert.equal(militaryPension(income, years), null, `군인 ${years}년은 일시금`);
  else near(militaryPension(income, years), military, `군인 ${income}/${years}`);
  near(national(income, years), np, `국민 ${income}/${years}`);
}

// 경계값
assert.equal(civilPension(300, 9), null);
assert.equal(militaryPension(300, 19), null);
near(militaryPension(300, 40), 188.1, "군인 62.7% 상한");
assert.equal(civilPension(595, 40), civilPension(595, 36));
near(civilAccrualRate(2034), 1.704, "2034년 지급률");
assert.equal(civilAccrualRate(2035), 1.7);
assert.deepEqual([100, 300, 500, 595, 952].map(redistributionFactor), [3, 1.5, 1.125, 1, 0.8125]);

// 납입 총액과 회수 기간 (월 300만 원, 20년)
const totals = {
  civil: selfContribution(300, 20, CIVIL_SELF_RATE),
  military: selfContribution(300, 20, MILITARY_SELF_RATE),
  national: estimateTotalContribution({ monthlyIncome: 300, startYear: 2026, years: 20 }),
};
near(totals.civil, 6480, "공무원 납입");
near(totals.military, 5040, "군인 납입");
near(totals.national, 4428, "국민연금 납입");
assert.deepEqual(
  [paybackYears(totals.civil, 114), paybackYears(totals.military, 114), paybackYears(totals.national, national(300, 20))],
  [4.7, 3.7, 5.5],
);

const html = readFileSync("dist/reports/pension-by-job-comparison-2026/index.html", "utf8");
for (const text of ["월 약 114만 원", "월 약 67만 원", "14.25만 원", "5,040만 원", "4,428만 원", "183만 원", "190만 원", "88만 원", "5.294%"]) {
  assert.ok(html.includes(text), `화면에 없음: ${text}`);
}
for (const stale of ["4.5%", "42%", "2025년 개혁", "2025년 추가", "단순 소득대체율", "120만 원", "60만 원", "3,240만 원", "2026년 5월", "NaN"]) {
  assert.ok(!html.includes(stale), `옛 내용이 남음: ${stale}`);
}
console.log("직종별 연금 비교: 산식·경계값·납입 총액·화면 표시 통과");
