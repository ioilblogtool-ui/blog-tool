// 아파트 보유세 계산기: 개정 종합부동산세법(제22153호) 표와 손으로 푼 사례, 빌드된 화면을 확인한다.
//   npm run build && node scripts/check-apartment-holding-tax.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { AHT_DEFAULT_INPUT, AHT_YEAR_CONFIGS } from "../src/data/apartmentHoldingTax.ts";
import { calculateHoldingTax, calculateProgressiveTax, compareSpouseJoint } from "../public/scripts/apartment-holding-tax-core.js";

const EOK = 100_000_000;
const config = (year) => AHT_YEAR_CONFIGS.find((item) => item.year === year);
const calc = (year, input) => calculateHoldingTax({ ...AHT_DEFAULT_INPUT, ...input }, config(year));
/** 부동소수점 오차만 없애고 원 단위로 비교 */
const tax = (year, input) => Math.round(calc(year, input).comprehensiveAfterCredit);

assert.deepEqual(AHT_YEAR_CONFIGS.map((item) => item.year), [2026, 2027, 2028]);
assert.deepEqual(AHT_YEAR_CONFIGS.map((item) => item.comprehensiveTaxFairMarketRatio), [60, 70, 70]);

// 1. 제9조제1항 표에 적힌 구간 경계 세액(만원)
const bounds = [3, 6, 12, 25, 50, 94];
const atBounds = (brackets) => bounds.map((eok) => Math.round(calculateProgressiveTax(eok * EOK, brackets) / 10_000));
const upToTwo = [150, 360, 1_140, 3_090, 8_090, 19_970];
const singleRate = [150, 360, 1_140, 3_740, 11_240, 28_840];
assert.deepEqual(atBounds(config(2027).comprehensiveTaxBracketsGeneral), upToTwo);
assert.deepEqual(atBounds(config(2027).comprehensiveTaxBracketsMultiHome), singleRate);
assert.deepEqual(atBounds(config(2028).comprehensiveTaxBracketsGeneral), singleRate);
assert.deepEqual(atBounds(config(2028).comprehensiveTaxBracketsMultiHome), singleRate);
// 94억 초과 구간: 100억이면 경계 세액 + 6억 x 3.5% 또는 5%
assert.equal(Math.round(calculateProgressiveTax(100 * EOK, config(2027).comprehensiveTaxBracketsGeneral)), 220_700_000);
assert.equal(Math.round(calculateProgressiveTax(100 * EOK, config(2028).comprehensiveTaxBracketsGeneral)), 318_400_000);

// 2. 1세대 1주택
const elder = { age: 70, holdingYears: 15, residenceYears: 15 };
// 20억 거주: (20-14)x70% = 4.2억 -> 150만 + 1.2억x0.7% = 234만, 80% 공제 -> 46.8만
assert.equal(tax(2027, { ...elder, officialPrice: 20 * EOK }), 468_000);
assert.equal(Math.round(calc(2027, { ...elder, officialPrice: 20 * EOK }).ruralSpecialTax), 93_600);
// 20억 비거주(거주 3년): (20-12)x70% = 5.6억 -> 332만. 2027년 40+25%, 2028년 40%만 공제
const away = { ...elder, officialPrice: 20 * EOK, isResident: false, residenceYears: 3 };
assert.deepEqual([tax(2027, away), tax(2028, away)], [1_162_000, 1_992_000]);
// 50억 거주: 36억x70% = 25.2억 -> 3,130만 / 3,800만. 공제는 800만 / 600만 한도
const luxury = { ...elder, officialPrice: 50 * EOK };
assert.deepEqual([tax(2027, luxury), tax(2028, luxury)], [23_300_000, 32_000_000]);
assert.equal(calc(2027, luxury).creditAmountCapped, true);
// 비거주 공제는 12억이지만 납세의무는 14억 초과부터
const plain = { age: 50, holdingYears: 0, residenceYears: 0, isResident: false };
assert.deepEqual([13, 14, 15].map((eok) => tax(2027, { ...plain, officialPrice: eok * EOK })), [0, 0, 1_050_000]);
assert.equal(calc(2027, { ...plain }).comprehensiveEntryPrice, 14 * EOK);
// 거주기간은 보유기간을 넘을 수 없다
assert.equal(calc(2028, { holdingYears: 4, residenceYears: 20 }).holdingCredit.rate, 0);
// 2027년 거주기간·보유기간 공제 중 큰 쪽
assert.deepEqual([[15, 0], [15, 5], [15, 10], [10, 5]].map(([holdingYears, residenceYears]) =>
  calc(2027, { holdingYears, residenceYears }).holdingCredit.rate), [25, 25, 40, 20]);

// 3. 1세대 1주택이 아닌 개인: 4억 + 5억 x 거주주택 비중
const two = { homeCountType: "two", isOneHouseholdOneHome: false, officialPrice: 20 * EOK };
// 거주 주택 5억: 공제 5.25억, 14.75억x70% = 10.325억 -> 360만 + 4.325억x1.3% = 922.25만
for (const year of [2027, 2028]) assert.equal(tax(year, { ...two, residentHomePrice: 5 * EOK }), 9_222_500);
assert.equal(calc(2027, { ...two, isResident: false, residentHomePrice: 5 * EOK }).deduction, 4 * EOK);
assert.equal(tax(2027, { ...two, officialPrice: 9 * EOK, isResident: false }), 0);
// 40억 비거주: 25.2억. 2027년에만 주택 수로 세율이 갈린다
const forty = { ...two, officialPrice: 40 * EOK, isResident: false };
const forthree = { ...forty, homeCountType: "threePlus" };
assert.deepEqual([tax(2027, forty), tax(2027, forthree)], [31_300_000, 38_000_000]);
assert.deepEqual([tax(2028, forty), tax(2028, forthree)], [38_000_000, 38_000_000]);

// 4. 부부 공동명의 1주택
const joint = { ...elder, ownershipType: "spouseJoint", ownershipShareRate: 50 };
// 40억: 각자 (20-9)x70% = 7.7억 -> 581만. 한 사람이면 18.2억 -> 2,070만 - 800만. 농특세 20% 포함
assert.equal(tax(2027, { ...joint, officialPrice: 40 * EOK }), 5_810_000);
const compare = (eok, extra = {}) => {
  const result = compareSpouseJoint({ ...AHT_DEFAULT_INPUT, ...joint, ...extra, officialPrice: eok * EOK }, config(2027));
  return [Math.round(result.separate), Math.round(result.single)];
};
assert.deepEqual(compare(40), [13_944_000, 15_240_000]);
// 25억: 각자 2.45억 -> 122.5만씩. 한 사람이면 7.7억 -> 581만의 20%
assert.deepEqual(compare(25), [2_940_000, 1_394_400]);
assert.equal(calc(2027, { ...joint, isResident: false }).deduction, 6 * EOK);
assert.equal(compareSpouseJoint({ ...AHT_DEFAULT_INPUT, ...joint }, config(2026)), null);

// 5. 2026년은 거주 여부와 관계없이 종전 기준: 18억 -> 3.6억 -> 192만의 20%
for (const isResident of [true, false]) assert.equal(tax(2026, { ...elder, officialPrice: 18 * EOK, isResident }), 384_000);

// 6. 빌드된 화면
const page = "dist/tools/apartment-holding-tax/index.html";
assert.ok(existsSync(page), "먼저 npm run build 를 실행하세요");
const html = readFileSync(page, "utf8");
for (const text of ["2027년</option>", "2028년</option>", 'data-aht="isResident"', 'data-aht="residenceYears"', 'data-aht="residentHomePrice"', "70%로 가정"]) {
  assert.ok(html.includes(text), `화면에 없음: ${text}`);
}
assert.ok(existsSync("dist/scripts/apartment-holding-tax-core.js"));

console.log("아파트 보유세 계산기 검사 통과");
