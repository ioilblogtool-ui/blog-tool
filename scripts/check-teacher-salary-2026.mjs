import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TEACHER_MONTHLY_BASE_2026 as base, TEACHER_PAY_STEPS, estimateTeacherMonthlyNet } from "../src/data/teacherPayTable2026.ts";
import { TEACHER_STEPS, TOTAL_COMP, TEACHER_QUICK_ANSWERS } from "../src/data/teacherSalary2026.ts";
import { TSC_STEPS } from "../src/data/teacherSalaryCalculator.ts";

// 인사혁신처 2026년 봉급표(별표 11) 표본과 전체 합계
assert.equal(base.length, 40);
for (const [step, won] of [[1, 2_041_500], [3, 2_166_000], [9, 2_495_600], [12, 2_585_900], [19, 3_361_200], [20, 3_481_000], [29, 4_682_100], [38, 5_952_500], [40, 6_205_700]]) {
  assert.equal(base[step - 1], won, `${step}호봉`);
}
assert.ok(base.every((won, i) => i === 0 || won > base[i - 1]), "호봉이 오르면 봉급도 올라야 한다");

// 리포트와 계산기는 같은 표를 쓴다
assert.equal(TSC_STEPS, TEACHER_PAY_STEPS);
assert.deepEqual(TEACHER_STEPS.map((row) => row.monthlyBase), [...base]);

// 9호봉 담임: 과세 2,945,600 + 비과세 식대 160,000
// 연금 265,100 + 건강 105,890 + 장기요양 13,910 + 소득세 68,350 + 지방소득세 6,830
assert.equal(estimateTeacherMonthlyNet(2_945_600, 160_000), 2_645_520);
assert.equal(TEACHER_QUICK_ANSWERS[0].monthlyNet, 2_645_520);
assert.deepEqual([TOTAL_COMP[1].estimatedMin, TOTAL_COMP[1].estimatedMax], [49_287_840, 53_487_840]);

// 2027년 의결 내용: 249.56만 × 1.039 = 259.3만, 336.12만 × 1.039 = 349.2만, 468.21만 × 1.039 = 486.5만
for (const path of ["reports/teacher-salary-2026", "tools/teacher-salary-calculator"]) {
  const html = readFileSync(`dist/${path}/index.html`, "utf8");
  for (const text of ["약 259.3만 원", "약 349.2만 원", "약 486.5만 원", "공포 전", "cntId=4396"]) assert.ok(html.includes(text), `${path} 2027년 안내: ${text} 없음`);
}
console.log("교사 봉급표 2026: 공식 표·공용 사용·세후 추정 통과");
