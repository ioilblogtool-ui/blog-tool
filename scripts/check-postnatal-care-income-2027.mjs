// 산후도우미 소득기준 계산기의 2027년 표와 0원 입력 검사.   npm run build && node scripts/check-postnatal-care-income-2027.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../dist/tools/postnatal-care-income-eligibility/index.html");
const configText = html.match(/id="pnceiConfig"[^>]*>([\s\S]*?)<\/script>/)[1];
const source = read("../public/scripts/postnatal-care-income-eligibility.js").split("\n[fields.region")[0];
const document = { getElementById: (id) => (id === "pnceiConfig" ? { textContent: configText } : null), querySelectorAll: () => [] };
const { calculate, differenceNote, restoreAmount, buildCostUrl } =
  new Function("document", `${source}\nreturn { calculate, differenceNote, restoreAmount, buildCostUrl };`)(document);

const base = { applyYear: 2027, judgeMode: "premium", region: "seoul", householdSize: 3, insuranceType: "employee", motherPremium: 180000, spousePremium: 90000,
  monthlyIncome: 0, dualIncome: true, birthType: "single", childOrder: "first", exceptionReasonKeys: [] };
const run = (input) => {
  const r = calculate({ ...base, ...input });
  return [r.inputAmount, r.compareBase, r.differenceAmount, r.status];
};
const four = { householdSize: 4, motherPremium: 370000, spousePremium: 0 };
assert.deepEqual(run({}), [225000, 314028, 89028, "likely"]);
assert.deepEqual(run(four), [370000, 374609, 4609, "borderline"]);
assert.deepEqual(run({ ...four, applyYear: 2026 }), [370000, 360410, -9590, "borderline"]);
assert.deepEqual(run({ insuranceType: "mixed", motherPremium: 200000, spousePremium: 120000 }), [320000, 321680, 1680, "borderline"]);
assert.deepEqual(run({ householdSize: 10, insuranceType: "mixed", motherPremium: 900000, spousePremium: 0 }), [900000, 881130, -18870, "borderline"]);
assert.deepEqual(run({ ...four, judgeMode: "income", monthlyIncome: 10000000 }), [10000000, 10394828, 394828, "borderline"]);

// 0원이면 대상이라고 하지 않는다
for (const input of [{ motherPremium: 0, spousePremium: 0 }, { judgeMode: "income", monthlyIncome: 0 }]) {
  const r = calculate({ ...base, ...input });
  assert.deepEqual([r.status, r.incomeTypeSuggestion, differenceNote(r)], ["empty", "unknown", "입력 후 표시"]);
}

// 주소 값은 숫자만 있을 때만 쓴다
const restored = (raw) => { const field = { value: "180,000" }; restoreAmount(field, raw); return field.value; };
assert.deepEqual(["abc", "-5", "12.5", null, "0", "250000"].map(restored), ["180,000", "180,000", "180,000", "180,000", "0", "250,000"]);
assert.match(buildCostUrl(calculate(base), { ...base, region: "gyeonggi" }), /region=gyeonggi/);

// 경기 광주시 2027년 표: 소득, 직장, 지역, 혼합
const table = [[4104063, 148783, 78389, null], [6720968, 243593, 176773, 247533], [8577137, 314028, 260569, 321680], [10394828, 374609, 327195, 390146],
  [12094529, 451683, 409593, 480371], [13693802, 516687, 479217, 565548], [15228998, 565548, 532013, 618541], [16764194, 618541, 586720, 672348],
  [18299390, 672348, 637321, 750881], [19834586, 750881, 706618, 881130]];
assert.deepEqual(JSON.parse(configText).PNCEI_THRESHOLDS_2027.map((t) => [t.medianIncome150, t.employeePremiumLimit, t.localPremiumLimit, t.mixedPremiumLimit]), table);
assert.ok(!html.includes("찾지 못"), "2027년 표를 찾지 못했다는 옛 문구");
console.log("OK");
