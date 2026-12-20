// 차이 막대 규칙 검사. 설계: docs/design/202612/brand-design-renewal-design.md
import assert from "node:assert/strict";
import { formatManwon, gapBarHtml, gapBarState } from "../public/scripts/gap-bar.js";

const warnings = [];
console.warn = (m) => warnings.push(m);
const pick = (o) => {
  const s = gapBarState(o);
  return [s.status, s.base, s.gap, s.kind, s.valueText, s.diffText];
};
const eq = (name, options, expected, warned = 0) => {
  warnings.length = 0;
  assert.deepEqual(pick(options), expected, name);
  assert.equal(warnings.length, warned, `${name}: 경고 수`);
};

eq("증가", { value: 125e4, base: 100e4 }, ["ok", 80, 20, "gain", "125만원", "+25만원"]);
eq("감소", { value: 75e4, base: 100e4 }, ["ok", 75, 25, "loss", "75만원", "−25만원"]);
eq("동일", { value: 100e4, base: 100e4 }, ["ok", 100, 0, "none", "100만원", "차이 없음"]);
eq("기준 줄", { value: 100e4, base: 100e4, max: 200e4, isBase: true }, ["ok", 50, 0, "none", "100만원", ""]);
eq("기준 0원", { value: 50e4, base: 0 }, ["ok", 0, 100, "gain", "50만원", "+50만원"]);
eq("값 0원", { value: 0, base: 50e4 }, ["ok", 0, 100, "loss", "0원", "−50만원"]);
eq("둘 다 0원", { value: 0, base: 0 }, ["ok", 0, 0, "none", "0원", "차이 없음"]);
for (const v of [null, undefined, NaN, Infinity, "", "100"])
  eq(`누락 ${String(v)}`, { value: v, base: 100 }, ["missing", 0, 0, "none", "자료 없음", ""]);
eq("기준 누락", { value: 100e4, base: null }, ["missing", 0, 0, "none", "100만원", "기준 자료 없음"]);
eq("max 초과", { value: 300e4, base: 100e4, max: 200e4 }, ["ok", 50, 50, "gain", "300만원", "+200만원"], 1);
eq("음수", { value: -10e4, base: 100e4 }, ["negative", 0, 0, "none", "−10만원", ""], 1);

assert.equal(formatManwon(9_999), "9,999원");
assert.equal(formatManwon(99_999_999), "1억원");
assert.equal(formatManwon(123_450_000), "1억 2,345만원");
assert.ok(!gapBarHtml({ label: "a", value: null, base: 1 }).includes("gap-bar__track"), "누락이면 막대를 그리지 않는다");
assert.ok(gapBarHtml({ label: "<b>", value: 1, base: 1 }).includes("&lt;b&gt;"), "이름은 이스케이프한다");
console.log("gap-bar 규칙 통과");
