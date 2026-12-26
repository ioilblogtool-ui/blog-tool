// 미국 상장 ETF 분배금 세율(15%)이 매매차익 세율(22%)과 다시 섞이지 않는지 빌드 결과로 확인한다.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];

const monthly = read("tools/monthly-dividend-etf-calculator");
const buttons = [...monthly.matchAll(/<button[^>]*data-etf-id=[^>]*>/g)].map(([tag]) => tag);
assert.ok(buttons.length > 0, "월배당 계산기: ETF 버튼이 없음");
for (const tag of buttons) {
  assert.equal(attr(tag, "data-tax"), attr(tag, "data-market") === "us" ? "15" : "15.4", `세율 오류: ${attr(tag, "data-etf-id")}`);
}
assert.ok(monthly.includes(`${buttons.length}개 ETF 프리셋`), "월배당 계산기: 안내한 ETF 개수가 실제와 다름");

const bonus = read("tools/bonus-etf-investment-calculator");
const taxes = [...bonus.matchAll(/<option[^>]*data-tax="([^"]*)"/g)].map(([, tax]) => tax);
assert.equal(taxes.filter((tax) => tax === "15").length, buttons.filter((tag) => attr(tag, "data-market") === "us").length);
assert.ok(taxes.every((tax) => tax === "15" || tax === "15.4"), "성과급 ETF 계산기: 세율 오류");

const guide = read("reports/covered-call-etf-guide-2026");
for (const [name, html] of Object.entries({ monthly, bonus, guide })) {
  assert.doesNotMatch(html, /실질 세율|미국[^<.]{0,12}22%|배당소득에 22%/, `${name}: 분배금에 22%를 적용한 문구가 남음`);
}
console.log(`미국 ETF 분배금 세율 검사 통과: ETF ${buttons.length}개`);
