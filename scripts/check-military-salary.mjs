// 군인 봉급표 2026: 공식 표본, 세후 추정, 두 화면의 표시 금액을 확인한다.
//   npm run build && node scripts/check-military-salary.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GENERAL_BASE_2026, NCO_BASE_2026, OFFICER_BASE_2026, SOLDIER_BASE_2026, SOLDIER_SERVICE_TOTALS, militaryMonthlyNet } from "../src/data/militaryPayTable2026.ts";
import { MS_OPTIONS_BY_CATEGORY, MS_PRESETS } from "../src/data/militarySalaryCalculator.ts";

// 인사혁신처 2026년도 군인의 봉급표(별표 13): [호봉 수, 1호봉, 마지막 호봉]
const table = { ...NCO_BASE_2026, ...OFFICER_BASE_2026 };
assert.deepEqual(Object.fromEntries(Object.entries(table).map(([rank, row]) => [rank, [row.length, row[0], row.at(-1)]])), {
  하사: [10, 2_133_000, 2_372_700], 중사: [22, 2_181_500, 4_140_500], 상사: [19, 2_468_000, 4_439_000], 원사: [15, 3_568_100, 5_164_100],
  준위: [27, 2_544_300, 5_692_900], 소위: [3, 2_150_400, 2_330_400], 중위: [7, 2_306_700, 2_862_700], 대위: [12, 2_805_000, 4_342_200],
  소령: [14, 3_382_700, 5_375_600], 중령: [15, 4_105_800, 6_303_800], 대령: [15, 4_671_200, 6_870_600], 준장: [13, 5_753_700, 7_547_700], 소장: [13, 6_099_000, 7_909_800],
});
assert.ok(Object.values(table).every((row) => row.every((won, i) => i === 0 || won > row[i - 1])), "호봉이 오르면 봉급도 올라야 한다");
assert.deepEqual([GENERAL_BASE_2026.중장, GENERAL_BASE_2026.대장], [9_447_300, 9_618_800]);
assert.deepEqual(SOLDIER_BASE_2026.map((row) => row.monthlyBase), [750_000, 900_000, 1_200_000, 1_500_000]);
assert.deepEqual(SOLDIER_SERVICE_TOTALS.map((row) => row.total), [20_100_000, 23_100_000, 24_600_000]);

// 설계 문서의 손계산 값: 봉급 → [군인연금, 건강보험, 장기요양, 소득세, 지방소득세, 세후]
for (const [base, expected] of [
  [2_133_000, [149_310, 76_680, 10_070, 27_390, 2_730, 1_866_820]],
  [2_150_400, [150_520, 77_300, 10_150, 27_730, 2_770, 1_881_930]],
  [2_805_000, [196_350, 100_840, 13_250, 60_470, 6_040, 2_428_050]],
  [9_618_800, [673_310, 345_790, 45_430, 1_200_180, 120_010, 7_234_080]],
]) {
  const r = militaryMonthlyNet(base);
  assert.deepEqual([r.pension, r.health, r.longTermCare, r.incomeTax, r.localTax, r.monthlyNet], expected, `봉급 ${base}`);
}

const { soldier, nco, officer } = MS_OPTIONS_BY_CATEGORY;
assert.deepEqual([soldier.length, nco.length, officer.length], [4, 66, 121]);
assert.ok(soldier.every((o) => o.monthlyNet === o.monthlyBase && !o.group), "병사는 공제가 없다");
// 예전에 공유한 주소의 id가 계속 열려야 한다
for (const id of ["하사-1", "하사-5", "하사-10", "중사-10", "상사-10", "원사-10"]) assert.ok(nco.some((o) => o.id === id), id);
for (const id of ["소위-1", "중위-3", "대위-5", "소령-5", "중령-5", "대령-5", "준장-1", "소장-1", "중장-1", "대장-1"]) assert.ok(officer.some((o) => o.id === id), id);
assert.deepEqual(officer.filter((o) => o.group === "대장·중장").map((o) => [o.label, o.annualGross]), [["중장", 113_367_600], ["대장", 115_425_600]]);
for (const p of MS_PRESETS) assert.ok(MS_OPTIONS_BY_CATEGORY[p.category].some((o) => o.id === p.rankId), p.id);

const report = readFileSync("dist/reports/military-salary-2026/index.html", "utf8");
const calculator = readFileSync("dist/tools/military-salary-calculator/index.html", "utf8");
for (const won of [...Object.values(table).flat(), ...Object.values(GENERAL_BASE_2026), 1_500_000]) assert.ok(report.includes(won.toLocaleString("ko-KR")), `리포트: ${won} 없음`);
for (const html of [report, calculator]) {
  for (const stale of ["1,250,000", "12,000,000", "125만", "군인보수법", "주거수당", "3.545", "군인 월급 계산기 2027", "보도됐습니다"]) assert.ok(!html.includes(stale), `옛 값이 남음: ${stale}`);
}
for (const html of [report, calculator]) {
  for (const text of ["월 17만 5,000원", "공포 전", "cntId=4396"]) assert.ok(html.includes(text), `2027년 안내: ${text} 없음`);
}
console.log("군인 봉급표 2026: 공식 표·세후 추정·화면 표시 통과");
