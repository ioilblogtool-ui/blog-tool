// 아파트 보유세 계산기: 개정 종합부동산세법(제22153호) 표와 손으로 푼 사례, 빌드된 화면을 확인한다.
//   npm run build && node scripts/check-apartment-holding-tax.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { AHT_DEFAULT_INPUT, AHT_PRESETS, AHT_YEAR_CONFIGS } from "../src/data/apartmentHoldingTax.ts";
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
// 2026년(제21224호) 표: 50억 초과 94억 이하는 6,400만 + 초과분 2%
assert.deepEqual(atBounds(config(2026).comprehensiveTaxBracketsGeneral), [150, 360, 960, 2_650, 6_400, 15_200]);
assert.deepEqual(atBounds(config(2026).comprehensiveTaxBracketsMultiHome), [150, 360, 960, 3_560, 11_060, 28_660]);
assert.equal(Math.round(calculateProgressiveTax(60 * EOK, config(2026).comprehensiveTaxBracketsGeneral)), 84_000_000);
assert.deepEqual(atBounds(config(2027).comprehensiveTaxBracketsGeneral), upToTwo);
assert.deepEqual(atBounds(config(2027).comprehensiveTaxBracketsMultiHome), singleRate);
assert.deepEqual(atBounds(config(2028).comprehensiveTaxBracketsGeneral), singleRate);
assert.deepEqual(atBounds(config(2028).comprehensiveTaxBracketsMultiHome), singleRate);
// 94억 초과 구간: 100억이면 경계 세액 + 6억 x 3.5% 또는 5%
assert.equal(Math.round(calculateProgressiveTax(100 * EOK, config(2027).comprehensiveTaxBracketsGeneral)), 220_700_000);
assert.equal(Math.round(calculateProgressiveTax(100 * EOK, config(2028).comprehensiveTaxBracketsGeneral)), 318_400_000);

// 2~5의 기대값은 재산세 중복분(종부세법 제9조제3항)을 뺀 금액이다. 단독명의이고 9억 초과이면
// 중복분 = 종부세 과세표준 x 재산세 비율 x 0.4% (1세대 1주택 45%, 그 밖 60%)
// 2. 1세대 1주택
const elder = { age: 70, holdingYears: 15, residenceYears: 15 };
// 20억 거주: (20-14)x70% = 4.2억 -> 234만 - 중복분 75.6만 = 158.4만, 80% 공제 -> 31.68만
assert.equal(tax(2027, { ...elder, officialPrice: 20 * EOK }), 316_800);
assert.equal(Math.round(calc(2027, { ...elder, officialPrice: 20 * EOK }).ruralSpecialTax), 63_360);
// 20억 비거주(거주 3년): (20-12)x70% = 5.6억 -> 332만 - 100.8만 = 231.2만. 2027년 40+25%, 2028년 40%만 공제
const away = { ...elder, officialPrice: 20 * EOK, isResident: false, residenceYears: 3 };
assert.deepEqual([tax(2027, away), tax(2028, away)], [809_200, 1_387_200]);
// 50억 거주: 36억x70% = 25.2억 -> 3,130만 / 3,800만, 중복분 453.6만. 공제는 800만 / 600만 한도
const luxury = { ...elder, officialPrice: 50 * EOK };
assert.deepEqual([tax(2027, luxury), tax(2028, luxury)], [18_764_000, 27_464_000]);
assert.equal(calc(2027, luxury).creditAmountCapped, true);
// 비거주 공제는 12억이지만 납세의무는 14억 초과부터. 15억: 2.1억 -> 105만 - 37.8만
const plain = { age: 50, holdingYears: 0, residenceYears: 0, isResident: false };
assert.deepEqual([13, 14, 15].map((eok) => tax(2027, { ...plain, officialPrice: eok * EOK })), [0, 0, 672_000]);
assert.equal(calc(2027, { ...plain }).comprehensiveEntryPrice, 14 * EOK);
// 거주기간은 보유기간을 넘을 수 없다
assert.equal(calc(2028, { holdingYears: 4, residenceYears: 20 }).holdingCredit.rate, 0);
// 2027년 거주기간·보유기간 공제 중 큰 쪽
assert.deepEqual([[15, 0], [15, 5], [15, 10], [10, 5]].map(([holdingYears, residenceYears]) =>
  calc(2027, { holdingYears, residenceYears }).holdingCredit.rate), [25, 25, 40, 20]);

// 3. 1세대 1주택이 아닌 개인: 4억 + 5억 x 거주주택 비중
const two = { homeCountType: "two", isOneHouseholdOneHome: false, officialPrice: 20 * EOK };
// 거주 주택 5억: 공제 5.25억, 14.75억x70% = 10.325억 -> 360만 + 4.325억x1.3% = 922.25만, 중복분 247.8만
for (const year of [2027, 2028]) assert.equal(tax(year, { ...two, residentHomePrice: 5 * EOK }), 6_744_500);
assert.equal(calc(2027, { ...two, isResident: false, residentHomePrice: 5 * EOK }).deduction, 4 * EOK);
assert.equal(tax(2027, { ...two, officialPrice: 9 * EOK, isResident: false }), 0);
// 40억 비거주: 25.2억, 중복분 604.8만. 2027년에만 주택 수로 세율이 갈린다
const forty = { ...two, officialPrice: 40 * EOK, isResident: false };
const forthree = { ...forty, homeCountType: "threePlus" };
assert.deepEqual([tax(2027, forty), tax(2027, forthree)], [25_252_000, 31_952_000]);
assert.deepEqual([tax(2028, forty), tax(2028, forthree)], [31_952_000, 31_952_000]);

// 4. 부부 공동명의 1주택
const joint = { ...elder, ownershipType: "spouseJoint", ownershipShareRate: 50 };
// 40억 재산세: 전체 18억x0.4%-63만 = 657만, 절반 328.5만. 지분 20억의 표준세액은 9억x0.4%-63만 = 297만
// 각자 (20-9)x70% = 7.7억 -> 581만 - 328.5만x138.6만/297만(=153.3만) = 427.7만
// 한 사람이면 18.2억 -> 2,070만 - 327.6만 - 한도 800만 = 942.4만. 농특세 20% 포함
assert.equal(tax(2027, { ...joint, officialPrice: 40 * EOK }), 4_277_000);
const compare = (eok, year = 2027) => {
  const result = compareSpouseJoint({ ...AHT_DEFAULT_INPUT, ...joint, officialPrice: eok * EOK }, config(year));
  return [Math.round(result.separate), Math.round(result.single)];
};
assert.deepEqual(compare(40), [10_264_800, 11_308_800]);
// 25억: 각자 2.45억 -> 122.5만 - 193.5만x44.1만/162만 = 69.825만씩. 한 사람이면 7.7억 -> (581만-138.6만)의 20%
assert.deepEqual(compare(25), [1_675_800, 1_061_760]);
assert.equal(calc(2027, { ...joint, isResident: false }).deduction, 6 * EOK);
assert.equal(compareSpouseJoint({ ...AHT_DEFAULT_INPUT }, config(2026)), null);
// 2026년 40억: 각자 9억 공제, 세액공제 없음. (20-9)x60% = 6.6억 -> 420만 - 328.5만x118.8만/297만 = 288.6만
const joint2026 = calc(2026, { ...joint, officialPrice: 40 * EOK });
assert.deepEqual([joint2026.deduction, joint2026.totalCreditRate], [9 * EOK, 0]);
assert.equal(Math.round(joint2026.comprehensiveAfterCredit), 2_886_000);
// 한 사람이면 (40-12)x60% = 16.8억 -> 1,584만 - 302.4만 = 1,281.6만의 20%
assert.deepEqual(compare(40, 2026), [6_926_400, 3_075_840]);
// 지분 7.5억은 9억 이하라 각자 내면 종부세가 없다
assert.equal(calc(2026, { ...joint, officialPrice: 15 * EOK }).isComprehensiveTaxTarget, false);

// 5. 2026년은 거주 여부와 관계없이 종전 기준: 18억 -> 3.6억 -> (192만 - 64.8만)의 20%
for (const isResident of [true, false]) assert.equal(tax(2026, { ...elder, officialPrice: 18 * EOK, isResident }), 254_400);

// 6. 재산세(세 연도 공통). 시행령 제109조: 1세대 1주택은 6억 초과면 9억을 넘어도 45%
for (const year of [2026, 2027, 2028]) {
  const property = (input) => Math.round(calc(year, input).propertyTax);
  // 12억: 5.4억x0.4% - 63만 = 153만
  assert.equal(property({ officialPrice: 12 * EOK }), 1_530_000);
  // 3억 43%, 6억 44%, 9억 45%: 특례세율은 9억까지
  assert.deepEqual([3, 6, 9].map((eok) => property({ officialPrice: eok * EOK })), [99_000, 348_000, 787_500]);
  // 1세대 1주택이 아니면 60%: 7.2억x0.4% - 63만
  assert.equal(property({ officialPrice: 12 * EOK, homeCountType: "two", isOneHouseholdOneHome: false }), 2_250_000);
  // 공동명의(지방세법 제113조제3항): 15억 전체 6.75억x0.4% - 63만 = 207만의 절반
  assert.equal(property({ ...joint, officialPrice: 15 * EOK }), 1_035_000);
}

// 앞서 누른 대표 케이스의 주택 수·명의·지분이 남지 않게 모두 정해 둔다
for (const preset of AHT_PRESETS) {
  for (const key of ["homeCountType", "ownershipType", "ownershipShareRate"]) assert.ok(key in preset.input, `${preset.id}: ${key}`);
}

// 7. 세부담상한. 재산세(지방세법 부칙 제19230호 제15조): 2024년 전에 과세된 집은 2028년까지 전년도의 105·110·130%
//    종부세(종부세법 제10조, 시행령 제5조): 재산세 + 종부세가 전년도의 150%를 넘는 만큼 종부세에서 뺀다
const capped = (previousYearPropertyTax, previousYearComprehensiveTax, input = {}, year = 2026) => {
  const result = calc(year, { ...plain, officialPrice: 20 * EOK, applyTaxBurdenCap: true, previousYearPropertyTax, previousYearComprehensiveTax, ...input });
  return [result.propertyTax, result.comprehensiveTax, result.totalHoldingTax].map(Math.round);
};
// 20억, 상한 없음: 재산세 9억x0.4%-63만 = 297만, 종부세 4.8억 -> 276만 - 중복분 86.4만 = 189.6만. 지방교육세 59.4만, 농특세 37.92만
const uncapped = [2_970_000, 1_896_000, 5_839_200];
assert.deepEqual(capped(null, null), uncapped);
assert.deepEqual(capped(2_000_000, 1_000_000, { applyTaxBurdenCap: false }), uncapped);
assert.deepEqual(capped(2_970_000, 1_896_000), uncapped);
// 전년 200만 + 200만: 재산세 260만(130%), 중복분 260만x86.4/297 = 75.6364만 -> 종부세 200.3636만. 합계는 상한 600만 이하
assert.deepEqual(capped(2_000_000, 2_000_000), [2_600_000, 2_003_636, 5_524_364]);
// 전년 200만 + 100만: 합계 상한 450만 -> 종부세 190만. 지방교육세 52만, 농특세 38만
assert.deepEqual(capped(2_000_000, 1_000_000), [2_600_000, 1_900_000, 5_400_000]);
// 2024년 이후 처음 과세된 집: 재산세 297만 그대로, 종부세만 450만 - 297만 = 153만
assert.deepEqual(capped(2_000_000, 1_000_000, { taxedBefore2024: false }), [2_970_000, 1_530_000, 5_400_000]);
// 합계 상한이 재산세보다 작아도 재산세는 줄지 않고 종부세만 0원
assert.deepEqual(capped(900_000, null, { taxedBefore2024: false }), [2_970_000, 0, 3_564_000]);
// 처음 종부세를 내는 해: 전년 250만 + 0 -> 합계 상한 375만 - 297만 = 78만
assert.deepEqual(capped(2_500_000, null), [2_970_000, 780_000, 4_500_000]);
// 공시가격별 비율: 3억 9만x105%, 5억 20만x110%, 9억 60만x130%
assert.deepEqual([[3, 90_000], [5, 200_000], [9, 600_000]].map(([eok, previous]) => capped(previous, null, { officialPrice: eok * EOK })[0]), [94_500, 220_000, 780_000]);
assert.equal(capped(2_000_000, null, {}, 2028)[0], 2_600_000);
// 공동명의(본인 몫 기준): 40억 재산세 328.5만 -> 260만, 중복분 260만x118.8/297 = 104만 -> 316만, 합계 상한 450만 -> 190만
assert.deepEqual(capped(2_000_000, 1_000_000, { ...joint, officialPrice: 40 * EOK }), [2_600_000, 1_900_000, 5_400_000]);
// 공제 전후 모두 상한에 걸리면(합계 상한 300만) 세액공제로 더 줄어드는 금액은 없다
assert.equal(calc(2026, { ...elder, officialPrice: 20 * EOK, applyTaxBurdenCap: true, previousYearPropertyTax: 2_000_000 }).creditSavingAmount, 0);

// 8. 빌드된 화면
const page = "dist/tools/apartment-holding-tax/index.html";
assert.ok(existsSync(page), "먼저 npm run build 를 실행하세요");
const html = readFileSync(page, "utf8");
for (const text of ["2027년</option>", "2028년</option>", 'data-aht="isResident"', 'data-aht="residenceYears"', 'data-aht="residentHomePrice"', "70%로 가정", "재산세 중복분", 'data-aht="previousYearPropertyTax"', 'data-aht="previousYearComprehensiveTax"', 'data-aht="taxedBefore2024"']) {
  assert.ok(html.includes(text), `화면에 없음: ${text}`);
}
assert.ok(existsSync("dist/scripts/apartment-holding-tax-core.js"));

console.log("아파트 보유세 계산기 검사 통과");
