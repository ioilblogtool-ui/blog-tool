// 산후도우미 비용 계산기의 지역별 150% 초과 지원 검사. 실제 스크립트의 함수를 꺼내 계산한다.   npm run build && node scripts/check-postnatal-cost.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../dist/tools/postnatal-care-cost/index.html");
const configText = html.match(/id="postnatalCareConfig"[^>]*>([\s\S]*?)<\/script>/)[1];

// 화면 요소는 모두 없는 것으로 두고, 이벤트 연결 앞까지만 실행한다
const [source, events] = read("../public/scripts/postnatal-care-cost.js").replaceAll("\r\n", "\n").split("\n// 지역마다 묻는 내용이");
assert.ok(events, "이벤트 연결 앞의 주석을 찾지 못함");
const document = { getElementById: (id) => (id === "postnatalCareConfig" ? { textContent: configText } : null) };
const { calculate } = new Function("document", `${source}\nreturn { calculate };`)(document);

const run = (input) => calculate({ region: "seoul", birthType: "single", childOrder: "first", staff: "base", incomeType: "ra", overIncomeOk: false,
  useVoucher: true, servicePeriod: "standard", careTimeType: "day", localSubsidy: 0, privateExtraCost: 0, ...input });
const money = (input) => { const r = run(input); return [r.totalPrice, r.governmentSubsidy, r.finalUserPayment]; };

const supported = [1_464_000, 764_000, 700_000];
const blocked = [1_464_000, 0, 1_464_000];
assert.deepEqual(money({}), supported);

// 경기: 10월 1일 신청분부터 출산 순위·태아 수와 관계없이 지원 없음. 9월 30일까지 신청했으면 표 금액
assert.deepEqual(money({ region: "gyeonggi" }), blocked);
assert.deepEqual(money({ region: "gyeonggi", overIncomeOk: true }), supported);
for (const input of [{ childOrder: "second" }, { childOrder: "third_plus" }, { birthType: "twin" }, { birthType: "triplet_plus" }]) {
  assert.equal(run({ region: "gyeonggi", ...input }).governmentSubsidy, 0);
}
assert.equal(run({ region: "gyeonggi", localSubsidy: 200_000 }).finalUserPayment, 1_264_000);

// 인천: 단태아 첫째만 예외지원 사유를 물어본다
assert.deepEqual(money({ region: "incheon" }), blocked);
assert.deepEqual(money({ region: "incheon", overIncomeOk: true }), supported);
assert.equal(run({ region: "incheon", childOrder: "second" }).governmentSubsidy, 1_193_000);
assert.equal(run({ region: "incheon", birthType: "twin" }).governmentSubsidy, 1_605_000);

// 150% 이하와 자격확인은 어느 지역이든 표 그대로다
for (const region of ["seoul", "gyeonggi", "incheon", "busan", "daegu", "daejeon", "gwangju", "local"]) {
  assert.equal(run({ region, incomeType: "tonghap" }).governmentSubsidy, 1_002_000);
  assert.equal(run({ region, incomeType: "unknown" }).governmentSubsidy, 1_002_000);
  assert.equal(run({ region, incomeType: "ga" }).governmentSubsidy, 1_165_000);
}
// 바우처 미적용이면 지역 안내가 아니라 미적용으로 나온다
assert.deepEqual([run({ region: "gyeonggi", useVoucher: false }).blockedRule, run({ useVoucher: false }).governmentSubsidy], [null, 0]);

for (const old of ["구리시처럼 2026년 10월부터", "주간·종일·통합형"]) assert.ok(!html.includes(old), `옛 문구 "${old}"`);
const title = html.match(/<title>([^<]*)/)[1];
const description = html.match(/name="description" content="([^"]*)/)[1];
assert.ok(title.length <= 50 && title.includes("2026"), `제목 ${title.length}자`);
assert.ok(description.length >= 80 && description.length <= 120, `설명 ${description.length}자`);
console.log("OK");
