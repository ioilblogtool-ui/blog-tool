// 신입 초봉 리포트: 월 실수령이 2026년 요율 계산과 같은지, 옛 금액이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-new-employee-salary.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NES_NET_ROWS, newEmployeeSalary2026 as seed } from "../src/data/newEmployeeSalary2026.ts";

// 설계 문서의 손 검산 값(만 원)
const expected = { 7000: 482, 6500: 451, 6000: 419, 5500: 387, 5000: 355, 4500: 323, 4000: 291, 3500: 259, 3296: 236 };
for (const { name, annualKrwM, monthlyNetKrwM } of seed.entries) assert.equal(monthlyNetKrwM, expected[annualKrwM], name);
assert.equal(seed.entries.length, 12);
assert.ok(seed.entries.every((entry, i) => entry.rank === i + 1 && (i === 0 || entry.annualKrwM <= seed.entries[i - 1].annualKrwM)), "순위와 연봉 순서가 다름");

const row = (annualMan) => NES_NET_ROWS.find((r) => r.annualMan === annualMan);
assert.deepEqual([row(6000).insuranceTotal, row(6000).tax, Math.round(row(6000).monthlyNet)], [466_430, 344_750, 4_188_820]);
assert.deepEqual([3000, 8000].map((a) => Math.round(row(a).monthlyNet / 10_000)), [224, 540]);

const html = readFileSync("dist/reports/new-employee-salary-2026/index.html", "utf8");
for (const { annualMan, monthlyNet } of NES_NET_ROWS) assert.ok(html.includes(`${Math.round(monthlyNet).toLocaleString("ko-KR")}원`), `표에 ${annualMan}만 원 실수령 없음`);
const tiers = [...html.matchAll(/월 실수령 약 (\d+)만원 추정/g)].map((m) => Number(m[1]));
assert.deepEqual(tiers, [482, 419, 387, 355, 323, 291, 259, 236]);
for (const stale of ["2,650만", "3.545%", "국민연금 4.5%", "공무원 준하는 연금", "준공무원 연금", "NaN"]) assert.ok(!html.includes(stale), `옛 값이 남음: ${stale}`);
assert.ok(html.includes("약 216만 원"), "9급 평달 실수령 없음");
console.log("신입 초봉: 월 실수령·9급 금액·화면 표시 통과");
