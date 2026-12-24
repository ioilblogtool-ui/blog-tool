// 청약 가점: 주택공급에 관한 규칙 별표 1(2026-11-24 시행)의 점수와 화면 표시를 확인한다.
//   npm run build && node scripts/check-apt-cheonyak-gajum.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calcGajum, dependentsScore, homelessScore, subscriptionScore } from "../public/scripts/apt-cheonyak-gajum-core.js";
import { CYG_DEFAULT_INPUT } from "../src/data/aptCheonyakGajum.ts";

const table = (count, score) => Array.from({ length: count }, (_, index) => score(index));
assert.deepEqual(table(17, (years) => homelessScore(years)), [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 32]);
assert.deepEqual(table(17, (years) => subscriptionScore(years * 12)), [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 17]);
assert.deepEqual([5, 6, 11, 12, 179, 180].map(subscriptionScore), [1, 2, 2, 3, 16, 17]);
assert.deepEqual(table(8, dependentsScore), [5, 10, 15, 20, 25, 30, 35, 35]);

// [무주택 연수, 30세 미만 미혼, 부양가족, 통장 년, 통장 개월, 배우자 점수] → [무주택, 부양, 통장, 합계]
const cases = {
  A: [[5, false, 2, 5, 0, 0], [12, 15, 7, 34]],
  B: [[5, true, 0, 0, 3, 0], [0, 5, 1, 6]],
  C: [[10, false, 3, 12, 0, 3], [22, 20, 17, 59]],
  D: [[15, false, 6, 15, 0, 3], [32, 35, 17, 84]],
  E: [[0, false, 0, 0, 6, 0], [2, 5, 2, 9]],
  F: [[7, false, 1, 14, 0, 1], [16, 10, 17, 43]],
  G: [[3, false, 1, 4, 0, 2], [8, 10, 8, 26]],
};
for (const [name, [[homelessYears, under30Single, dependentsCount, subscriptionYears, subscriptionMonths, spousePoints], expected]] of Object.entries(cases)) {
  const r = calcGajum({ homelessYears, under30Single, dependentsCount, subscriptionYears, subscriptionMonths, spousePoints });
  assert.deepEqual([r.homeless, r.dependents, r.subscription, r.total], expected, name);
}
// 새 값이 없는 옛 공유 링크
assert.equal(calcGajum({ homelessYears: 10, dependentsCount: 3, subscriptionYears: 12 }).total, 56);

const html = readFileSync("dist/tools/apt-cheonyak-gajum-calculator/index.html", "utf8");
const shown = (id) => html.match(new RegExp(`id="${id}"[^>]*>([^<]+)`))?.[1];
const initial = calcGajum(CYG_DEFAULT_INPUT);
assert.deepEqual(["cygTotalScore", "cygHomelessScore", "cygDepScore", "cygSubScore"].map(shown), [initial.total, initial.homeless, initial.dependents, initial.subscription].map(String));
const examples = html.match(/id="cygExamples"[\s\S]*?<\/table>/)?.[0] ?? "";
assert.deepEqual([...examples.matchAll(/<strong[^>]*>(\d+)점/g)].map((m) => m[1]), ["12", "42", "69"]);
for (const stale of ["세대원 전원이 주택을", "세대주 여부와 무관", "1년 미만은 2점부터 시작해 1년 단위로 1점"]) assert.ok(!html.includes(stale), `옛 문구가 남음: ${stale}`);
for (const text of ["2027-11-25부터", "배우자 통장", "추정"]) assert.ok(html.includes(text), `없음: ${text}`);
console.log("청약 가점: 점수표·사례·처음 화면 통과");
