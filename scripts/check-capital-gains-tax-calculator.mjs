// 양도소득세 계산기: 법령 공제표, 손으로 푼 사례, 구간 합산 방식의 독립 계산, 화면 표시를 확인한다.
//   npm run build && node scripts/check-capital-gains-tax-calculator.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CGT_DEFAULTS, CGT_SIMULATION_CASES } from "../src/data/capitalGainsTaxCalculator.ts";
import {
  SALE_YEARS, capitalGainsTax, formatEok, oneHouseDeductionRate, otherHouseDeductionRate, surchargeRate,
} from "../public/scripts/capital-gains-tax-core.js";

const percent = (rate) => Math.round(rate * 100);
const calc = (input) => capitalGainsTax({ ...CGT_DEFAULTS, ...input });

// 1. 개정 소득세법 제95조 표 1·표 2 (3년, 10년, 15년 표본)
assert.deepEqual([[3, 2], [3, 3], [10, 10]].map(([h, r]) => percent(oneHouseDeductionRate(2027, h, r))), [20, 24, 80]);
assert.deepEqual([[3, 2], [3, 3], [10, 10], [10, 2]].map(([h, r]) => percent(oneHouseDeductionRate(2028, h, r))), [18, 24, 80, 32]);
assert.deepEqual([[3, 2], [10, 9], [20, 20]].map(([h, r]) => percent(oneHouseDeductionRate(2029, h, r))), [16, 72, 80]);
assert.deepEqual([[3, 0], [15, 0], [20, 0]].map(([h, r]) => percent(otherHouseDeductionRate(2027, h, r))), [6, 30, 30]);
assert.deepEqual([[3, 0], [3, 2], [15, 0], [15, 15]].map(([h, r]) => percent(otherHouseDeductionRate(2028, h, r))), [3, 4, 15, 30]);
assert.deepEqual([[15, 1], [15, 2], [15, 15]].map(([h, r]) => percent(otherHouseDeductionRate(2029, h, r))), [0, 4, 30]);

// 2. 제104조 제7항·제8항과 부칙 제14조 제2항의 중과 가산세율
const add = (houseCount, saleYear, extra = {}) => percent(surchargeRate({ houseCount, saleYear, holdingMonths: 60, ...extra }));
assert.deepEqual(SALE_YEARS.map((year) => add("two", year)), [20, 5, 10, 20]);
assert.deepEqual(SALE_YEARS.map((year) => add("three_plus", year)), [30, 10, 15, 30]);
assert.deepEqual([add("two", 2026, { fileIn2027: true }), add("three_plus", 2026, { fileIn2027: true })], [5, 10]);
assert.equal(add("two", 2027, { holdingMonths: 23 }), 20, "2년 미만 보유는 완화하지 않는다");

// 3. 손으로 푼 사례
const twoHouses = { houseCount: "two", adjustedZone: true, residenceYears: 0 };
// 차익 2.9억 - 250만 = 2억 8,750만. x38% - 1,994만 = 8,931만, 중과 5%p 1,437.5만
assert.equal(calc({ ...twoHouses, saleYear: 2027 }).total, 114_053_500);
assert.equal(calc({ ...twoHouses, saleYear: 2026 }).total, 161_491_000);
// 1주택 15억: 차익 9.8억의 20%, 공제 48%, 과세표준 9,942만
assert.equal(calc({ adjustedZone: true, sellPrice: 15e8, acquirePrice: 5e8, expenses: 2e7, holdingMonths: 96, residenceYears: 4 }).total, 21_292_700);
// 10년 거주 1주택 기본공제: 2027년부터, 30억 원까지
const longStay = { sellPrice: 30e8, acquirePrice: 10e8, holdingMonths: 120, residenceYears: 10 };
assert.deepEqual([2026, 2027].map((saleYear) => calc({ ...longStay, saleYear }).basicDeduction), [2_500_000, 25_000_000]);
assert.equal(calc({ ...longStay, saleYear: 2027, sellPrice: 30e8 + 1 }).basicDeduction, 2_500_000);
// 공제액 한도
const huge = { sellPrice: 100e8, acquirePrice: 10e8, expenses: 0, holdingMonths: 120, residenceYears: 10 };
assert.deepEqual([2027, 2028, 2029].map((saleYear) => calc({ ...huge, saleYear }).deduction), [6_336_000_000, 2_000_000_000, 1_000_000_000]);
// 비사업용 토지: 2028년부터 +20%p, 공제 없음
const land = { propertyType: "land", nonBusinessLand: true, holdingMonths: 120 };
assert.deepEqual([2027, 2028].map((saleYear) => calc({ ...land, saleYear })).map((r) => [percent(r.surcharge), percent(r.deductionRate)]), [[10, 20], [20, 0]]);
// 숨은 입력이 다른 유형의 계산에 섞이지 않는다
assert.equal(calc({ adjustedZone: false, houseCount: "two", surchargeExcluded: true, fileIn2027: true }).surcharge, 0);
assert.equal(calc({ propertyType: "commercial", houseCount: "three_plus", adjustedZone: true, nonBusinessLand: true }).surcharge, 0);

// 4. 누진공제표를 쓰지 않는 독립 계산과 전 조합 대조
const LIMITS = [[14e6, 6], [50e6, 15], [88e6, 24], [150e6, 35], [300e6, 38], [500e6, 40], [1e9, 42], [Infinity, 45]];
const bySlices = (base, extra) => {
  let tax = 0;
  let from = 0;
  for (const [to, rate] of LIMITS) {
    if (base > from) tax += ((Math.min(base, to) - from) * (rate + extra)) / 100;
    from = to;
  }
  return tax;
};
let compared = 0;
for (const saleYear of SALE_YEARS)
  for (const [propertyType, houseCount] of [["house", "one"], ["house", "two"], ["house", "three_plus"], ["land", "one"], ["commercial", "one"]])
    for (const adjustedZone of [false, true])
      for (const sellPrice of [4e8, 9e8, 12e8, 15e8, 40e8])
        for (const holdingMonths of [6, 18, 24, 36, 119, 180])
          for (const residenceYears of [0, 2, 10]) {
            const r = calc({ saleYear, propertyType, houseCount, adjustedZone, sellPrice, holdingMonths, residenceYears });
            const house = propertyType === "house";
            const short = holdingMonths < 12 ? (house ? 70 : 50) : holdingMonths < 24 ? (house ? 60 : 40) : 0;
            const expected = r.status === "exempt" ? 0 : Math.max((r.taxBase * short) / 100, bySlices(r.taxBase, percent(r.surcharge)));
            assert.ok(Math.abs(r.tax - expected) <= 1, JSON.stringify({ saleYear, propertyType, houseCount, adjustedZone, sellPrice, holdingMonths, residenceYears }));
            const heavy = house && houseCount !== "one" && adjustedZone;
            assert.equal(r.surcharge > 0, heavy, "중과는 조정대상지역 다주택에만 붙는다");
            if (heavy) assert.equal(r.deduction, 0, "중과 주택은 장기공제가 없다");
            assert.ok(r.taxBase >= 0 && r.total <= Math.max(r.gain, 0));
            compared += 1;
          }
assert.equal(compared, 3600);
assert.equal(calc({ sellPrice: 2e8 }).status, "loss");
assert.deepEqual([1e9, 114_053_500, 50_000_000].map(formatEok), ["10억 원", "1억 1,405만 원", "5,000만 원"]);

// 5. 화면
const page = (path) => readFileSync(`dist/${path}/index.html`, "utf8");
const html = page("tools/capital-gains-tax-calculator");
const script = readFileSync("public/scripts/capital-gains-tax-calculator.js", "utf8");
for (const [, id] of script.matchAll(/\$\("([\w-]+)"\)/g)) assert.ok(html.includes(`id="${id}"`), `화면에 없는 요소: ${id}`);
for (const key of ["tax", "local", "gain", "rate", "eff"]) assert.ok(html.includes(`id="cgt-result-${key}"`));
for (const { label, taxNote, input } of CGT_SIMULATION_CASES) {
  const total = calc(input).total;
  assert.equal(taxNote, total ? `세금 약 ${formatEok(total)}` : "세금 없음", label);
  assert.ok(html.includes(taxNote), label);
}
const STALE = /국회 통과 전|국회 통과가 필요|국회 통과 필요|한시 배제 중|비거주 9억|비거주\(전세·공실\) 1주택은 9억/;
for (const path of [
  "tools/capital-gains-tax-calculator", "tools/apartment-holding-tax", "reports/real-estate-tax-reform-2026",
  "reports/multi-house-tax-2026", "reports/real-estate-policy-debate-2026",
]) assert.doesNotMatch(page(path), STALE, path);

console.log(`양도소득세 계산기 확인 완료: 공제표, 중과세율, 사례 ${CGT_SIMULATION_CASES.length}개, 조합 ${compared}개`);
