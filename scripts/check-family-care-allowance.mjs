// 가족돌봄수당 계산기의 연도·가입 유형별 소득기준 검사.   npm run build && node scripts/check-family-care-allowance.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { careIncomeLimit } from "../public/scripts/care-support-core.js";

const html = readFileSync(new URL("../dist/tools/family-care-allowance-calculator/index.html", import.meta.url), "utf8");
const config = JSON.parse(html.match(/id="fcac-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
const limit = (year, householdSize, insuranceType) => careIncomeLimit(config.incomeThreshold, { year, householdSize, insuranceType });

assert.equal(limit(2027, 3, "employee"), 314028);
assert.equal(limit(2027, 3, "local"), 260569);
assert.equal(limit(2027, 3, "mixed"), 321680);
assert.equal(limit(2026, 3, "employee"), 290169);
assert.equal(limit(2027, 7, "employee"), 565548);
assert.equal(limit(2027, 1, "mixed"), 148783);
assert.equal(limit(2027, 12, "employee"), 750881);
assert.equal(limit(2027, 0, "employee"), 148783);
assert.equal(limit(2027, 3.5, "employee"), 314028);
assert.equal(limit(2027, NaN, "employee"), 148783);

// "경계 사례" 예시는 2027년 3인 직장 기준을 조금 넘어야 한다
const borderline = config.presets.find((preset) => preset.id === "etc-borderline").input;
assert.ok(borderline.healthInsuranceFee > limit(borderline.applyYear, borderline.householdSize, "employee"));
console.log("OK");
