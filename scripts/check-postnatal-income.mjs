// 산후도우미 소득기준 계산기의 합산·판정 검사. 실제 스크립트의 함수를 꺼내 계산한다.   npm run build && node scripts/check-postnatal-income.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../dist/tools/postnatal-care-income-eligibility/index.html");
const configText = html.match(/id="pnceiConfig"[^>]*>([\s\S]*?)<\/script>/)[1];

// 화면 요소는 모두 없는 것으로 두고, 이벤트 연결 앞까지만 실행한다
const source = read("../public/scripts/postnatal-care-income-eligibility.js").split("\n[fields.region")[0];
const document = { getElementById: (id) => (id === "pnceiConfig" ? { textContent: configText } : null), querySelectorAll: () => [] };
const { calculate, premiumTotalNote, statusNote, buildCostUrl } =
  new Function("document", `${source}\nreturn { calculate, premiumTotalNote, statusNote, buildCostUrl };`)(document);

const run = (input) => {
  const state = { judgeMode: "premium", region: "seoul", householdSize: 3, insuranceType: "employee", motherPremium: 180000, spousePremium: 90000,
    monthlyIncome: 0, dualIncome: true, birthType: "single", childOrder: "first", exceptionReasonKeys: [], ...input };
  const result = calculate(state);
  return { ...result, sumNote: premiumTotalNote(state), note: statusNote(result, state), costUrl: buildCostUrl(result, state), warningText: result.warnings.join(" ") };
};
const four = { householdSize: 4, motherPremium: 300000, spousePremium: 200000 };

let r = run({});
assert.deepEqual([r.premiumTotal, r.premiumLimit, r.differenceAmount, r.status, r.sumNote], [225000, 290169, 65169, "likely", "낮은 보험료 50% 반영"]);
assert.equal(run({ dualIncome: false }).premiumTotal, 270000);

r = run({ insuranceType: "mixed", motherPremium: 200000, spousePremium: 120000 });
assert.deepEqual([r.premiumTotal, r.premiumLimit, r.differenceAmount, r.status, r.note, r.sumNote], [320000, 296127, -23873, "over", "라형 확인", "혼합은 전액 합산"]);

r = run({ ...four, region: "gyeonggi" });
assert.deepEqual([r.premiumTotal, r.differenceAmount, r.statusLabel, r.note, r.incomeTypeSuggestion], [400000, -39590, "경기 지원 여부 확인 필요", "보건소에 먼저 확인", "ra"]);
assert.match(r.warningText, /경기도는 2026년 10월 1일 신청분부터/);
assert.equal(run({ ...four, region: "gyeonggi", childOrder: "second" }).status, "region_check");
assert.equal(run({ ...four, region: "incheon" }).statusLabel, "인천 지원 여부 확인 필요");
assert.equal(run({ ...four, region: "incheon", childOrder: "second" }).status, "exception_check");
assert.equal(run({ ...four, childOrder: "second" }).status, "exception_check");
r = run({ ...four, region: "busan" });
assert.deepEqual([r.status, r.note], ["over", "보건소 확인"]);
assert.doesNotMatch(run({ region: "gyeonggi" }).warningText, /경기도는/);

// 비용 계산기로 넘길 때 지역도 함께 간다. 인천은 예외지원 사유를 체크했을 때만 ok=yes
assert.equal(run({ ...four, region: "gyeonggi" }).costUrl, "/tools/postnatal-care-cost/?region=gyeonggi&inc=ra&bt=single&co=first");
assert.match(run({ ...four, region: "incheon", exceptionReasonKeys: ["disabled"] }).costUrl, /region=incheon&.*ok=yes/);
assert.doesNotMatch(run({ ...four, region: "gyeonggi", exceptionReasonKeys: ["disabled"] }).costUrl, /ok=/);

r = run({ householdSize: 1, insuranceType: "mixed", motherPremium: 100000, spousePremium: 0 });
assert.equal(r.premiumLimit, 138780);
assert.match(r.warningText, /직장가입자 기준과 비교/);

// 1인 직장 기준 138,780원의 95%와 105% 경계
const edge = (motherPremium) => run({ householdSize: 1, motherPremium, spousePremium: 0 }).status;
assert.deepEqual([131840, 131841, 145719, 145720].map(edge), ["likely", "borderline", "borderline", "over"]);

// 월소득 모드는 보험료가 아니라 월소득을 150% 소득기준(4인 9,743,000원)과 비교한다
const income = (monthlyIncome) => run({ ...four, judgeMode: "income", monthlyIncome });
assert.deepEqual([income(8000000).status, income(11000000).status, income(8000000).compareBase], ["likely", "over", 9743000]);

// 송파구 2026년 기준표: 소득, 직장, 지역, 혼합
const table = [[3847000, 138780, 68641, null], [6299000, 229357, 164508, 232890], [8039000, 290169, 240352, 296127], [9743000, 360410, 322443, 374300],
  [11336000, 410439, 378691, 432308], [12834000, 490306, 473662, 535512], [14273000, 535512, 525833, 584741], [15712000, 584741, 579249, 634423],
  [17151000, 634423, 628429, 712921], [18590000, 712921, 697282, 838330]];
assert.deepEqual(JSON.parse(configText).PNCEI_THRESHOLDS_2026.map((t) => [t.medianIncome150, t.employeePremiumLimit, t.localPremiumLimit, t.mixedPremiumLimit]), table);

for (const old of ["시군별 확대지원", "모든 출산가정이 지원 대상이지만"]) assert.ok(!html.includes(old), `옛 문구 "${old}"`);
console.log("OK");
