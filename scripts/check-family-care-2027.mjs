// 2027년 경기 아이키움지원금과 서울 손주돌봄수당 계산 검사. 사례는 docs/design/202701 의 설계 문서에 있다.   npm run build && node scripts/check-family-care-2027.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { careIncomeLimit } from "../public/scripts/care-support-core.js";
import { familyCareResult, gyeonggiApplyWindow, isMonth, monthLabel, toMonth } from "../public/scripts/family-care-core.js";

const page = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const html = page("tools/family-care-allowance-calculator");
const config = JSON.parse(html.match(/id="fcac-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
const month = (text) => toMonth(...text.split("-").map(Number));

const base = { region: "gyeonggi", city: "파주", birth: "2024-06", apply: "2027-01", childCount: 1, hours: 30, hasCareGap: true, isDualIncome: true, fee: 270000 };
const run = (input) => {
  const s = { ...base, ...input };
  return familyCareResult({ ...s, birth: month(s.birth), apply: month(s.apply) }, config.rules[s.region],
    (year) => careIncomeLimit(config.incomeThreshold, { year, householdSize: 3, insuranceType: "employee" }));
};
const pay = (input) => { const r = run(input); return [r.level, r.monthly, r.months, r.total]; };

assert.deepEqual(pay({}), ["likely", 200000, 11, 2200000]); // A
assert.deepEqual([run({}).first, run({}).last].map(monthLabel), ["2027년 2월", "2027년 12월"]);
assert.deepEqual(pay({ city: "수원", childCount: 2 }), ["likely", 300000, 10, 3000000]); // B
assert.equal(run({ city: "수원" }).area, "later");
assert.deepEqual([run({ city: "성남" }).level, run({ city: "성남" }).total], ["blocked", 0]); // C
const seoul = { region: "seoul", city: "", birth: "2025-03", apply: "2027-02", hours: 40 };
assert.deepEqual(pay(seoul), ["likely", 300000, 13, 3900000]); // D
assert.equal(run({ ...seoul, hours: 30 }).level, "partial"); // E
assert.deepEqual([run({ birth: "2023-03" }).total, run({ birth: "2023-02" }).total, run({ birth: "2023-02" }).noMonthsReason], [200000, 0, "old"]); // F
assert.deepEqual(pay({ birth: "2025-01", apply: "2026-12" }), ["likely", 200000, 12, 2400000]); // G
assert.deepEqual([run({ apply: "2027-12" }).area, run({ apply: "2026-10" }).area], ["future", "past"]); // H
assert.deepEqual([run({ fee: 400000 }).level, run({ fee: 420000 }).income, run({ fee: 320000, isDualIncome: false }).income], ["check", "over", "over"]); // I
assert.deepEqual(pay({ region: "etc", city: "", birth: "2025-03", apply: "2027-03", hours: 40 }), ["likely", 300000, 12, 3600000]); // J
assert.deepEqual(pay({ city: "부천" }), ["likely", 200000, 6, 1200000]); // K
assert.deepEqual([run({ birth: "2026-06" }).months, run({ birth: "2026-06" }).noMonthsReason], [0, "young"]); // L
assert.deepEqual(pay({ ...seoul, apply: "2027-03" }), ["likely", 300000, 12, 3600000]); // M
assert.deepEqual([run({ birth: "2025-01", apply: "2026-12", fee: 300000 }).incomeLimit, run({ birth: "2025-01", apply: "2026-12", fee: 300000 }).level], [290169, "check"]); // N
assert.equal(run({ city: "" }).level, "check");

// 월 칸을 비우거나(0) 13 을 넣으면 계산하지 않는다. 그대로 계산하면 소득기준표에 없는 해가 된다
assert.deepEqual([0, 1, 12, 13, 2.5, NaN].map(isMonth), [false, true, true, false, false, false]);
assert.match(readFileSync(new URL("../public/scripts/family-care-allowance-calculator.js", import.meta.url), "utf8"), /!isMonth\(state\.childBirthMonth\) \|\| !isMonth\(state\.applyMonth\)/);

// 경기 31개 시·군: 참여 19곳, 미참여 12곳
const cities = Object.entries(config.rules.gyeonggi.cityOpen);
assert.deepEqual([cities.length, cities.filter(([, open]) => open).length], [31, 19]);
for (const [city] of cities) assert.ok(html.includes(`value="${city}"`), `시·군 선택지에 ${city} 없음`);

// 예시를 눌렀을 때의 결과
const preset = (id) => {
  const s = config.presets.find((item) => item.id === id).input;
  return familyCareResult({ ...s, birth: toMonth(s.childBirthYear, s.childBirthMonth), apply: toMonth(s.applyYear, s.applyMonth), hours: s.monthlyCareHours,
    hasCareGap: s.careGapReason !== "none", isDualIncome: s.careGapReason === "dual_income", fee: s.healthInsuranceFee }, config.rules[s.region],
  (year) => careIncomeLimit(config.incomeThreshold, { year, householdSize: s.householdSize, insuranceType: "employee" }));
};
assert.deepEqual([preset("seoul-dual-income").months, preset("seoul-dual-income").total], [13, 3900000]);
assert.deepEqual([preset("gyeonggi-multi-child").level, preset("gyeonggi-multi-child").total], ["likely", 3300000]);
assert.equal(preset("seoul-not-eligible-age").level, "partial");

// 경기도 리포트
const report = page("reports/gyeonggi-family-care-allowance-2026");
const data = JSON.parse(report.match(/id="gfca-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
const plan = (birth, city, day = 1, m = 1) => {
  const r = gyeonggiApplyWindow({ birth: month(birth), open: data.cityOpen[city], today: { year: 2027, month: m, day }, minAge: data.minAge, maxAge: data.maxAge });
  return r.reason ?? [monthLabel(r.apply), monthLabel(r.first), monthLabel(r.last), r.months * data.monthlyAmount];
};
assert.deepEqual(plan("2024-06", "파주"), ["2027년 1월", "2027년 2월", "2027년 12월", 2200000]); // R1
assert.deepEqual(plan("2025-08", "수원"), ["2027년 7월", "2027년 8월", "2027년 12월", 1000000]); // R2
assert.deepEqual(plan("2023-03", "파주"), ["2027년 1월", "2027년 2월", "2027년 2월", 200000]); // R3
assert.equal(plan("2023-03", "파주", 16), "old");
assert.equal(plan("2023-04", "부천"), "old"); // R4
assert.deepEqual(plan("2025-12"), ["2027년 11월", "2027년 12월", "2027년 12월", 200000]); // R5
assert.equal(data.cityOpen["성남"], null); // R6
assert.equal(plan("2026-03", "파주"), "young"); // R7
assert.equal(plan("2024-06", "파주", 16, 11), "closed"); // R8

// 공고의 월별 신청 가능 출생월 표 12줄 (신청 달, 출생 달 범위)
const official = ["2026-12 2023-2 2025-1", "2027-1 2023-3 2025-2", "2027-2 2023-4 2025-3", "2027-3 2023-5 2025-4", "2027-4 2023-6 2025-5", "2027-5 2023-7 2025-6",
  "2027-6 2023-8 2025-7", "2027-7 2023-9 2025-8", "2027-8 2023-10 2025-9", "2027-9 2023-11 2025-10", "2027-10 2023-12 2025-11", "2027-11 2024-1 2025-12"];
const text = report.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
for (const row of official) {
  const [apply, from, to] = row.split(" ").map((m) => monthLabel(month(m)));
  assert.ok(text.includes(`${apply} ${monthLabel(month(row.split(" ")[0]) + 1)} ${from}생 ~ ${to}생`), `월별 표에 없음: ${row}`);
}
for (const [city] of cities) assert.ok(text.includes(city), `리포트에 ${city} 없음`);
for (const old of ["2026.07", "현재 접수", "월 30만원"]) assert.ok(!report.includes(old), `옛 문구 "${old}"`);
console.log("OK");
