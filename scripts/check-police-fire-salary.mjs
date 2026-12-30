// 경찰·소방 봉급표: 공식 표본, 세 화면의 같은 표 사용, 화면 표시 금액을 확인한다.
//   npm run build && node scripts/check-police-fire-salary.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { POLICE_FIRE_BASE_2026 as base } from "../src/data/policeFirePayTable2026.ts";
import { POLICE_RANKS } from "../src/data/policeSalary2026.ts";
import { FIRE_RANKS } from "../src/data/firefighterSalary2026.ts";
import { PF_RANKS } from "../src/data/policeFirefighterSalaryCalculator.ts";
import { estimateTeacherMonthlyNet } from "../src/data/teacherPayTable2026.ts";
import { longevityPercent, policeFirePay, publicServantMonthlyNet } from "../public/scripts/police-fire-pay-2026-core.js";

// 인사혁신처 2026년 봉급표(별표 10): 계급별 호봉 수와 [호봉, 금액] 표본
assert.deepEqual(base.map((row) => row.length), [31, 31, 31, 31, 32, 30, 28, 27, 25, 23]);
const samples = [[[1, 2_133_000], [10, 2_680_900], [31, 3_869_200]], [[7, 2_628_900]], [[20, 4_111_700]], [[10, 3_490_700]], [[32, 5_372_500]], [[30, 5_846_900]], [[28, 6_436_100]], [[27, 7_169_800]], [[25, 7_729_500]], [[23, 8_250_400]]];
samples.forEach((row, rank) => row.forEach(([step, won]) => assert.equal(base[rank][step - 1], won, `계급 ${rank} ${step}호봉`)));
base.forEach((row, rank) => {
  assert.ok(row.every((won, i) => i === 0 || won > row[i - 1]), "호봉이 오르면 봉급도 올라야 한다");
  assert.ok(rank === 0 || base[rank - 1].every((won, i) => row[i] === undefined || row[i] > won), "계급이 높으면 봉급도 높아야 한다");
  for (const ranks of [POLICE_RANKS, FIRE_RANKS, PF_RANKS]) assert.deepEqual(ranks[rank].steps.map((s) => s.monthlyBase), [...row]);
});

assert.equal(publicServantMonthlyNet(2_945_600, 160_000), estimateTeacherMonthlyNet(2_945_600, 160_000), "교사 계산과 같은 세후 식");
assert.deepEqual([0, 1, 2, 4, 5, 6, 9, 10, 30].map(longevityPercent), [10, 10, 20, 20, 25, 30, 45, 50, 50]);
// 순경 1호봉: 213.3만 + 17.5만 + 16만 + 8만 + 3만, 연봉은 명절휴가비 120%와 정근수당 20%를 더한다
const rookie = policeFirePay({ base: 2_133_000, support: 175_000, years: 0 });
assert.deepEqual([rookie.monthlyGross, rookie.monthlyNet, rookie.annualGross], [2_578_000, 2_226_650, 33_922_200]);

const page = (path) => readFileSync(`dist/${path}/index.html`, "utf8");
const police = page("reports/police-salary-2026");
const fire = page("reports/firefighter-salary-2026");
const calculator = page("tools/police-firefighter-salary-calculator");
for (const [name, html] of [["경찰", police], ["소방", fire]]) {
  for (const row of base) for (const won of row) assert.ok(html.includes(won.toLocaleString("ko-KR")), `${name}: ${won} 없음`);
}
for (const html of [police, fire, calculator]) {
  for (const stale of ["2,160,000", "증가 패턴", "13만 5천원", "차관급"]) assert.ok(!html.includes(stale), `옛 값이 남음: ${stale}`);
}
// 2027년 의결 내용: 213.3만 × 1.059 = 225.9만, 221.53만 × 1.059 = 234.6만, 247.21만 × 1.059 = 261.8만
for (const html of [police, fire, calculator]) {
  for (const text of ["225.9만 원", "234.6만 원", "261.8만 원", "월 9만 원", "공포 전", "cntId=4396"]) assert.ok(html.includes(text), `2027년 안내: ${text} 없음`);
}
console.log("경찰·소방 봉급표 2026: 공식 표·공용 사용·화면 표시 통과");
