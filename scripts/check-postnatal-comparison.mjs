// 산후도우미 vs 산후조리원 비교의 금액과 선택 테스트 검사.   npm run build && node scripts/check-postnatal-comparison.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PNC_DECISION_QUESTIONS, PNC_HELPER_COSTS, PNC_HYBRID_SCENARIOS, PNC_META, PNC_RESULT_COPY, pncWon } from "../src/data/postnatalCareComparison2026.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../dist/reports/postnatal-care-comparison-2026/index.html");

// 대구 동구 보건소 2027년 표의 본인부담금
assert.deepEqual(PNC_HELPER_COSTS.map((row) => row.payment), [477000, 923000, 693000, 669000, 719000, 1138000]);
for (const row of PNC_HELPER_COSTS) assert.equal(row.price - row.subsidy, row.payment);
assert.deepEqual([pncWon(477000), pncWon(4360000), pncWon(2657000)], ["47만 7천원", "436만원", "265만 7천원"]);
assert.match(PNC_HYBRID_SCENARIOS.find((item) => item.id === "hybrid-1w-2w").cost, /265만 7천원 \(추정\)/);

// 본문에 직접 적은 금액이 계산한 값과 같아야 한다
for (const text of ["47만 7천원", "69만 3천원", "71만 9천원", "388만 3천원", "436만원", "179만원"]) assert.ok(html.includes(text), text);
for (const old of ["370만 원대", "490만 원대", "30~80만 원"]) assert.ok(!html.includes(old), `옛 문구 "${old}"`);
assert.ok(PNC_META.seoTitle.length <= 50 && PNC_META.seoTitle.includes("2026"), `제목 ${PNC_META.seoTitle.length}자`);
assert.ok(PNC_META.seoDescription.length >= 80 && PNC_META.seoDescription.length <= 120, `설명 ${PNC_META.seoDescription.length}자`);

// 답을 모두 조합해도 세 가지 추천이 다 나와야 한다
const source = read("../public/scripts/postnatal-care-comparison-2026.js").replaceAll("\r\n", "\n").match(/function calculateResult[\s\S]*?\n}\n/)[0];
const calculateResult = new Function(`${source}\nreturn calculateResult;`)();
const ids = PNC_DECISION_QUESTIONS.map((q) => q.id);
const counts = { center: 0, helper: 0, hybrid: 0 };
for (let bits = 0; bits < 2 ** ids.length; bits++) {
  const answers = Object.fromEntries(ids.map((id, i) => [id, bits & (1 << i) ? "yes" : "no"]));
  const result = calculateResult(PNC_DECISION_QUESTIONS, answers);
  counts[result]++;
  if (answers.hybrid_possible === "no") assert.notEqual(result, "hybrid");
}
assert.ok(Object.keys(PNC_RESULT_COPY).every((key) => counts[key] > 0), JSON.stringify(counts));
console.log("OK", counts);
