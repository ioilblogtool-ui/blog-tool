// 생계급여·교육급여·재산 기준·실업급여 계산기의 2027년 기준: 고시 금액과 화면 표시를 확인한다.
//   npm run build && node scripts/check-2027-welfare-calculators.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calcDailyBenefit, dailyAverageWageFromMonthly, dailyFloor, rulesFor } from "../public/scripts/unemployment-benefit-core.js";

const page = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
const json = (html, id) => JSON.parse(html.match(new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1]);

// 보건복지부 고시 제2026-157호 (1~6인)
const live = page("livelihood-benefit-income-recognition");
assert.deepEqual(json(live, "lbirc-data").thresholds.map((row) => row.livelihood), [875_533, 1_433_806, 1_829_789, 2_217_563, 2_580_166, 2_921_344]);
assert.equal(json(page("basic-livelihood-recipient-asset-standard"), "blas-data").thresholds[3].livelihood, 2_217_563);
// 교육부 고시 제2026-21호 (1~6인, 초·중·고)
const edu = page("education-benefit-eligibility-calculator-2026");
const eduData = json(edu, "ebe-data");
assert.deepEqual(eduData.thresholds.map((row) => row.educationThreshold), [1_368_021, 2_240_323, 2_859_046, 3_464_943, 4_031_510, 4_564_601]);
assert.deepEqual(eduData.supportAmounts.map((row) => row.annualActivitySupport), [513_000, 714_000, 945_000]);
assert.ok(edu.includes("1,227,000원") && edu.includes("3월 1일부터"));
for (const stale of ["502,000", "699,000", "860,000", "3,247,369", "NaN"]) assert.ok(!edu.includes(stale), `옛 값이 남음: ${stale}`);
for (const html of [live, edu]) assert.match(html, /<title>[^<]*2027/);

// 실업급여: 퇴사일로 연도를 가르고, 하한액이 상한액보다 높으면 하한액을 준다
const daily = (monthly, date, hours = 8) => calcDailyBenefit(dailyAverageWageFromMonthly(monthly), hours, rulesFor(date));
assert.deepEqual([4, 6, 8].map((hours) => dailyFloor(hours, rulesFor("2027-01-01"))), [34_240, 51_360, 68_480]);
assert.equal(dailyFloor(8), 66_048);
assert.equal(daily(6e6, "2026-12-31").dailyBenefit, 68_100);
assert.equal(daily(2e6, "2026-12-31").dailyBenefit, 66_048);
for (const monthly of [2e6, 35e5]) assert.equal(daily(monthly, "2027-01-01").dailyBenefit, 68_480);
// 상한: 10,700 × 8 × 1.374 = 117,614.4, 그 60% = 70,568.64 → 70,568. 근무시간이 짧아도 같다
assert.equal(Math.floor((10_700 * 8 * 1_374 * 6) / 10_000), 70_568);
for (const hours of [4, 6, 8]) assert.equal(daily(6e6, "2027-01-01", hours).dailyBenefit, 70_568);
// 하한과 상한 사이: 월 360만원이면 3,600,000 × 3 ÷ 92 × 60% = 70,434.8
assert.equal(Math.round(daily(36e5, "2027-01-01").dailyBenefit), 70_435);
assert.equal(daily(36e5, "2027-01-01").limitType, "standard");
assert.equal(daily(361e4, "2027-01-01").limitType, "cap");
const ub = page("unemployment-benefit-calculator");
assert.match(ub, /<title>[^<]*2027/);
assert.ok(ub.includes("68,480원") && ub.includes("70,568원") && ub.includes("국무회의"));
assert.ok(!ub.includes("입법예고"));
console.log("2027 생계급여·교육급여·재산 기준·실업급여: 고시 금액과 화면 표시 통과");
