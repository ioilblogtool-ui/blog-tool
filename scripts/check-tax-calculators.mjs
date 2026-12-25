// 세금 계산기 4개(자녀 증여세·국내주식 양도세·9월 재산세·미국 배당세)의 계산식을 손계산 값과 대조한다.
//   npm run build && node scripts/check-tax-calculators.mjs
import { readFileSync } from "node:fs";
import { calcChildGiftTax, isBirthEligible, isMarriageEligible } from "../public/scripts/gift-tax-child-core.js";
import { calcStockTax } from "../public/scripts/domestic-stock-tax-core.js";
import { calcSeptember } from "../public/scripts/property-tax-september-core.js";
import { calcUsDividend, incomeTax } from "../public/scripts/us-dividend-tax-core.js";

const errors = [];
const eq = (name, actual, expected) => {
  if (!(Math.abs(actual - expected) <= 1)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};

// 자녀 증여세
const gift = (o) => calcChildGiftTax({ age: 30, ...o });
eq("성년 5억", gift({ giftAmount: 5e8 }).calculatedTax, 80_000_000);
eq("성년 5억 기한 내 신고", gift({ giftAmount: 5e8 }).finalTax, 77_600_000);
eq("과거 1억 + 이번 1억", gift({ giftAmount: 1e8, priorGift: 1e8 }).calculatedTax, 15_000_000);
eq("혼인 1.5억", gift({ giftAmount: 1.5e8, eligible: true }).calculatedTax, 0);
eq("혼인공제 다 쓴 뒤 1천만", gift({ giftAmount: 1e7, priorGift: 1.5e8, eligible: true, usedDeduction: 1e8 }).calculatedTax, 1_000_000);
eq("미성년 2천만", gift({ age: 5, giftAmount: 2e7 }).calculatedTax, 0);
const day = new Date(2026, 11, 25);
if (isBirthEligible("2027-03-01", day)) errors.push("출생 전인데 출산공제 적용");
if (!isBirthEligible("2025-01-10", day) || isBirthEligible("2024-12-25", day)) errors.push("출산공제 2년 요건");
if (!isMarriageEligible("2028-06-01", day) || isMarriageEligible("2029-01-01", day)) errors.push("혼인공제 전후 2년 요건");

// 국내주식 양도세
const lot = (o) => ({ tradeType: "unlisted", averageBuyPrice: 0, sellPrice: 0, quantity: 1, buyFee: 0, sellFee: 0, extraCost: 0, holdingPeriod: "over1y", ...o });
const national = (...lots) => calcStockTax(lots.map(lot)).nationalTax;
eq("대주주 과표 4.472억", national({ tradeType: "listed", isMajorShareholder: true, sellPrice: 449_700_000 }), 96_800_000);
eq("소액주주 비상장 과표 4억", national({ sellPrice: 402_500_000 }), 80_000_000);
eq("소액주주 1년 미만도 20%", national({ sellPrice: 102_500_000, holdingPeriod: "under1y" }), 20_000_000);
eq("소액주주 중소기업 10%", national({ sellPrice: 102_500_000, isSmallBiz: true }), 10_000_000);
eq("대주주 1년 미만 30%", national({ sellPrice: 102_500_000, isMajorShareholder: true, holdingPeriod: "under1y" }), 30_000_000);
eq("중소기업 대주주 1년 미만은 누진", national({ sellPrice: 102_500_000, isMajorShareholder: true, isSmallBiz: true, holdingPeriod: "under1y" }), 20_000_000);
eq("세율 섞임", national({ sellPrice: 102_500_000, isMajorShareholder: true, holdingPeriod: "under1y" }, { sellPrice: 1e8 }), 50_000_000);
eq("다른 세율 손실 통산", national({ sellPrice: 102_500_000 }, { averageBuyPrice: 5e7, isSmallBiz: true }), 10_000_000);
const small = calcStockTax([lot({ tradeType: "listed", sellPrice: 1_200_000 })]);
eq("비과세 세후 이익", small.afterTaxProfit, 1_200_000);
eq("비과세 세액", small.totalTax, 0);

// 9월 재산세
const sept = (o) => calcSeptember({
  mode: "house", julyHousingAmount: 250_000, julyInputBasis: "totalPayment", paidAllInJuly: false, includeLandTax: false,
  landTaxType: "aggregate", landTaxBase: 1e8, housingPublicPrice: 6e8, fairMarketValueRatio: null, useSingleHomeSpecialRate: true,
  includeUrbanTax: true, localEducationTax: null, regionalResourceFacilityTax: 0, manualHousingTax: 0, manualLandTax: 0, taxCreditAmount: 0, ...o,
});
eq("1주택 6억 본세 절반", sept({}).septemberHousingTax, 174_000);
eq("1주택 6억 도시지역분", sept({}).urbanTax, 184_800);
eq("1주택 6억 합계", sept({}).septemberTotal, 174_000 + 184_800 + 34_800);
eq("1주택 3억 비율", sept({ housingPublicPrice: 3e8 }).ratio, 43);
eq("1주택 10억은 45%·일반세율", sept({ housingPublicPrice: 1e9 }).annualHousingTax, 1_170_000);
eq("다주택 6억", sept({ useSingleHomeSpecialRate: false }).annualHousingTax, 810_000);
eq("7월 총 납부액은 그대로", sept({ mode: "july" }).septemberTotal, 250_000);
eq("7월 본세에는 교육세", sept({ mode: "july", julyInputBasis: "baseTax" }).septemberTotal, 300_000);
eq("종합합산 1억", sept({ mode: "land", includeUrbanTax: false }).septemberTotal, 300_000);

// 미국 배당세
eq("소득세 5천만", incomeTax(5e7), 6_240_000);
eq("소득세 구간 연결", incomeTax(1e9 + 1), incomeTax(1e9));
const us = (o) => calcUsDividend({ rate: 1000, dividendUsd: 10_000, ...o });
eq("소수점 배당", us({ dividendUsd: 12.34 }).grossKrw, 12_340);
eq("2천만원 이하", us({ annualFinancial: 2e7 }).extraTaxKrw, 0);
eq("금융소득 3천만·다른 소득 5천만", us({ annualFinancial: 3e7, otherTaxBase: 5e7 }).extraTaxKrw, (2_400_000 - 1_430_000) * 1.1);
if (!us({ dividendUsd: 30_000, annualFinancial: 5e6 }).isComprehensive) errors.push("배당만 2천만원을 넘는데 종합과세가 아님");

const page = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
if (!page("property-tax-september-payment-calculator-2026").includes("393,600원")) errors.push("재산세 예시표에 6억원 393,600원이 없음");
if (!page("gift-tax-child-calculator").includes("8,000만원")) errors.push("자녀 증여세 예시표에 5억원 8,000만원이 없음");
if (!page("us-dividend-tax-calculator").includes("1,400만원 이하")) errors.push("미국 배당세 세율표가 현행 구간이 아님");

if (errors.length) {
  console.error(`세금 계산기 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("세금 계산기 4개 계산식 검사 통과");
