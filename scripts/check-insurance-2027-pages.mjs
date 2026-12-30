// 2027년 4대보험 안내 두 페이지의 금액과 문구 검사.   npm run build && node scripts/check-insurance-2027-pages.mjs
// 기대 금액은 설계 문서(docs/design/202612/four-insurance-calculator-loop-design.md)의 손계산 값이다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const calculator = html("tools/four-insurance-calculator");
const report = html("reports/employee-tax-insurance-rates-2027");
// 계산기 설정 JSON에는 화면에 나오지 않는 규칙 메모가 있어 화면 글자만 본다
const text = (page) => page.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

const rows = [
  "300만원 140,000원 100,660원 13,990원 28,000원 282,650원 272,080원 + 10,570원",
  "400만원 190,000원 136,610원 18,980원 38,000원 383,590원 369,260원 + 14,330원",
  "500만원 240,000원 172,560원 23,980원 48,000원 484,540원 466,430원 + 18,110원",
  "700만원 329,500원 244,460원 33,970원 68,000원 675,930원 650,805원 + 25,125원",
];
for (const [name, page] of [["계산기", calculator], ["요율표", report]]) {
  const body = text(page);
  const compact = body.replace(/\s/g, "");
  for (const row of rows) assert.ok(compact.includes(row.replace(/\s/g, "")), `${name}: 예시표에 없음 — ${row}`);
  assert.ok(body.includes("9,431,580원"), `${name}: 2027년 건강보험료 상한 없음`);
  for (const old of ["정부안", "입법예고", "공포 전", "공포되지"]) assert.ok(!body.includes(old), `${name}: 옛 설명 "${old}"이 남아 있음`);
  // 국민연금 2027년 7월 이후 상·하한은 실제로 고시 전이라 그 문장만 예외
  const stale = body.split(/(?<=\.)\s/).filter((line) => /고시 전|확인 대기/.test(line) && !/7월/.test(line));
  assert.deepEqual(stale, [], `${name}: 상·하한이 고시 전이라는 옛 설명이 남아 있음`);
}
assert.ok(text(report).includes("월 282,650원으로, 2026년보다 10,570원"), "요율표: 첫 화면 금액이 다름");

// 고용보험 1.0% 옵션은 HTML과 되돌리기 기본값이 모두 켜져 있어야 한다
assert.match(calculator, /<input id="ficEmploymentScenario"[^>]*\schecked/);
const config = JSON.parse(calculator.match(/id="ficConfig"[^>]*>([\s\S]*?)<\/script>/)[1]);
assert.equal(config.defaults.employmentScenario, true);

// 화면 스크립트가 띄우는 안내에도 옛 설명이 없어야 한다
for (const file of ["four-insurance-calculator.js", "four-insurance-core.js"]) {
  const source = readFileSync(new URL(`../public/scripts/${file}`, import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(source.replace(/\/\*[\s\S]*?\*\//g, ""), /["`][^"`\n]*(정부안|고시 전|고시되지 않아)/, `${file}: 옛 설명이 남아 있음`);
}
console.log("2027년 4대보험 안내 검사 통과");
