// 청년 적금, 배우자 주식 증여, 학자금 상환 계산식을 기준값·손계산과 대조한다.
//   npm run build && node scripts/check-savings-gift-loan.mjs
import { readFileSync } from "node:fs";
import { compareSavings, leapMonthlyContribution } from "../public/scripts/youth-savings-core.js";
import { calcSpouseStockGift } from "../public/scripts/spouse-stock-gift-core.js";
import { earnedIncomeDeduction, mandatoryRepayment, payoff } from "../public/scripts/student-loan-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
const config = (slug, id) => JSON.parse(page(slug).match(new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1]);

// 청년도약계좌: 금융위원회 2025년 확대 기준 월 최대 기여금
const tiers = config("youth-savings-maturity-calculator", "ysm-config").leapIncomeTiers;
[33_000, 29_000, 25_200, 21_000, 0].forEach((max, i) => eq(`도약계좌 ${tiers[i].label}`, leapMonthlyContribution(700_000, tiers[i]), max));
const savings = {
  monthlyContribution: 500_000, selectedProducts: ["future", "leap", "regular"], youthFutureType: "general", futureBaseRate: 5, futureBonusRate: 3,
  leapAnnualRate: 5, regularAnnualRate: 3.5, regularMonths: 36, includeTax: true, policyTaxFree: true,
};
const { results, best } = compareSavings(savings, tiers[1]);
const by = Object.fromEntries(results.map((row) => [row.productId, row]));
eq("미래적금 기여금", by.future.governmentContribution, 1_080_000);
eq("미래적금 만기", by.future.maturityAmount, 18_000_000 + 1_080_000 + 2_220_000);
eq("미래적금과 같은 조건 일반 적금 차이", by.future.gainVsRegular, 3_300_000 - 971_250 * 0.846);
eq("일반 적금의 환산 금리는 자기 금리", by.regular.equivalentRate, 3.5, 1e-9);
if (best.productId !== "future") errors.push("만기가 긴 상품이 금액만으로 1위가 됨");

// 배우자 주식 증여
const stock = {
  stockKind: "foreign_stock", giftValue: 3e8, priorSpouseGiftAmount: 0, donorOriginalCost: 1e8, expectedSalePrice: 3.2e8, holdingPeriod: "over_1y",
  foreignStockBasicDeduction: 2_500_000, capitalGainTaxRate: 0.22, applySelfReportCredit: true,
};
eq("3억 증여 1년 뒤 매도 절세", calcSpouseStockGift(stock).estimatedSaving, 44_000_000);
eq("1년 이내 매도는 절세 없음", calcSpouseStockGift({ ...stock, holdingPeriod: "under_1y" }).estimatedSaving, 0);
eq("과거 8억 + 이번 5억", calcSpouseStockGift({ ...stock, priorSpouseGiftAmount: 8e8, giftValue: 5e8 }).gift.finalTax, 120_000_000 * 0.97);
const short = calcSpouseStockGift({ ...stock, giftValue: 8e8, expectedSalePrice: 8.2e8, holdingPeriod: "under_1y" });
eq("1년 이내: 증여세를 필요경비로", short.giftedSale.gain, 690_000_000);
if (calcSpouseStockGift({ ...stock, stockKind: "domestic_stock" }).comparable) errors.push("국내주식에 해외주식 절세액이 나옴");

// 학자금
eq("근로소득공제 3,600만", earnedIncomeDeduction(36_000_000), 10_650_000);
eq("근로소득공제 1.2억", earnedIncomeDeduction(120_000_000), 15_150_000);
eq("연봉 3,600만 의무상환", mandatoryRepayment(36_000_000, 30_370_000, "UNDERGRAD"), 957_100);
eq("대학원 25%", mandatoryRepayment(36_000_000, 30_370_000, "GRAD"), 1_196_375);
eq("최소 36만원", mandatoryRepayment(31_000_000, 30_370_000, "UNDERGRAD"), 360_000);
eq("기준소득 이하", mandatoryRepayment(30_370_000, 30_370_000, "UNDERGRAD"), 0);
eq("무이자 완제 기간", payoff(10_000_000, 0, 1_000_000).years, 10, 1e-9);
if (payoff(20_000_000, 1.7, 340_000) !== null) errors.push("이자만 겨우 갚는데 완제 기간이 나옴");

if (/초과분의 20%인 약 113만/.test(page("student-loan-repayment-calculator-2026"))) errors.push("학자금: 옛 계산 예시가 남음");
if (errors.length) {
  console.error(`저축·증여·학자금 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("청년 적금·배우자 주식 증여·학자금 상환 계산식 검사 통과");
