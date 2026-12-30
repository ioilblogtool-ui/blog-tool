// 일반직 9급·8급·7급 봉급표와 수당: 공식 표본, 계산 결과, 화면 표시를 확인한다.
//   npm run build && node scripts/check-public-servant-salary.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PSS_ENTRY_NET_MAN, PSS_GRADES } from "../src/data/publicServantSalary2026.ts";
import { SERVANT_ENTRY_BASE_2026 } from "../src/data/publicPay2027.ts";
import { childAllowance, longevityAddon, publicServantPay } from "../public/scripts/public-servant-pay-2026-core.js";

// 인사혁신처 2026년 봉급표(별표 3) 표본: [호봉, 봉급]
const samples = {
  9: [[1, 2_133_000], [2, 2_147_600], [10, 2_542_700], [20, 3_257_000], [31, 3_731_100]],
  8: [[1, 2_162_100], [10, 2_813_000], [31, 4_074_600]],
  7: [[1, 2_317_100], [10, 3_133_300], [31, 4_496_500]],
};
assert.deepEqual(PSS_GRADES.map((g) => [g.id, g.jobGradeSupport, g.hobong.length]), [["9", 175_000, 31], ["8", 175_000, 31], ["7", 180_000, 31]]);
for (const { id, hobong } of PSS_GRADES) {
  for (const [step, won] of samples[id]) assert.equal(hobong[step - 1].monthlyBase, won, `${id}급 ${step}호봉`);
  assert.ok(hobong.every((row, i) => i === 0 || row.monthlyBase > hobong[i - 1].monthlyBase), `${id}급: 호봉이 오르면 봉급도 올라야 한다`);
}

assert.deepEqual([0, 1, 2, 3, 4].map(childAllowance), [0, 50_000, 130_000, 250_000, 370_000]);
assert.deepEqual([0, 4, 5, 10, 15, 20, 25].map(longevityAddon), [30_000, 30_000, 50_000, 60_000, 80_000, 110_000, 130_000]);
// 9급 1호봉: 213.3만 + 17.5만 + 16만 + 3만, 연봉은 명절휴가비 120%와 정근수당 20%를 더한다
const rookie = publicServantPay({ base: 2_133_000, support: 175_000, years: 0 });
assert.deepEqual([rookie.monthlyGross, rookie.annualGross], [2_498_000, 32_962_200]);
assert.equal(String(Math.round(rookie.monthlyNet / 10_000)), PSS_ENTRY_NET_MAN);

const page = (path) => readFileSync(`dist/${path}/index.html`, "utf8");
const report = page("reports/public-servant-salary-2026");
const calculator = page("tools/public-servant-salary-calculator");
for (const { id, hobong } of PSS_GRADES) {
  for (const { monthlyBase } of hobong) assert.ok(report.includes(monthlyBase.toLocaleString("ko-KR")), `${id}급 ${monthlyBase} 없음`);
}
for (const html of [report, calculator, page("tools/police-firefighter-salary-calculator")]) {
  for (const stale of ["13.5만", "206만", "3,480,000", "1인당 월 2만", "1인당 2만", "선형 보간"]) assert.ok(!html.includes(stale), `옛 값이 남음: ${stale}`);
}
assert.ok(readFileSync("src/data/tools.ts", "utf8").includes(`"9급 1호봉 실수령", value: "약 ${PSS_ENTRY_NET_MAN}만"`), "도구 목록의 실수령액이 계산과 다름");
// 2027년 의결 내용: 213.3만 × 1.059 = 225.9만, 216.21만 × 1.059 = 229만, 231.71만 × 1.059 = 245.4만
for (const { id, hobong } of PSS_GRADES) assert.equal(SERVANT_ENTRY_BASE_2026[id], hobong[0].monthlyBase, `${id}급 1호봉이 봉급표와 다름`);
for (const html of [report, calculator]) {
  for (const text of ["약 225.9만 원", "약 229만 원", "약 245.4만 원", "연 3,601만 원", "공포 전", "cntId=4396"]) assert.ok(html.includes(text), `2027년 안내: ${text} 없음`);
}
console.log("일반직 봉급표 2026: 공식 표·수당·화면 표시 통과");
