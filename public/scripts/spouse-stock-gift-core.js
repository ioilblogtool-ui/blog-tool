// 배우자 주식 증여 계산식 (DOM 없음). 증여세는 증여세 계산기와 같은 모듈을 쓴다.
// 근거: 상증세법 §47②·§53, 소득세법 §97의2(배우자 등 이월과세, 주식은 2025년 증여분부터 1년)
import { calcGiftTax } from "./gift-tax-core.js";

export const SPOUSE_DEDUCTION = 600_000_000;

function capitalGain(salePrice, cost, expense, basicDeduction, taxRate) {
  const gain = Math.max(0, salePrice - cost - expense);
  return { gain, tax: Math.max(0, gain - basicDeduction) * taxRate };
}

export function calcSpouseStockGift(d) {
  const gift = calcGiftTax({
    giftAmount: d.giftValue, priorGiftAmount: d.priorSpouseGiftAmount, deduction: SPOUSE_DEDUCTION, selfReport: d.applySelfReportCredit,
  });
  const base = {
    gift,
    totalDeductionUsed: Math.min(SPOUSE_DEDUCTION, d.priorSpouseGiftAmount + d.giftValue),
    remainingDeduction: Math.max(0, SPOUSE_DEDUCTION - d.priorSpouseGiftAmount - d.giftValue),
  };
  // 국내주식·ETF는 대주주 여부와 상품에 따라 과세가 달라 양도세를 비교하지 않는다
  if (d.stockKind !== "foreign_stock") return { ...base, comparable: false };

  const sale = (cost, expense = 0) => capitalGain(d.expectedSalePrice, cost, expense, d.foreignStockBasicDeduction, d.capitalGainTaxRate);
  const directSale = sale(d.donorOriginalCost);
  const byGiftValue = sale(d.giftValue);
  let giftedSale = byGiftValue;
  let giftedCostBasis = d.giftValue;
  let carriedOver = false;
  if (d.holdingPeriod === "under_1y") {
    // 이월과세: 증여자의 취득가액을 쓰고 증여세 산출세액을 필요경비로 뺀다. 세금이 더 적어지면 적용하지 않는다.
    const carried = sale(d.donorOriginalCost, gift.calculatedTax);
    if (carried.tax >= byGiftValue.tax) {
      giftedSale = carried;
      giftedCostBasis = d.donorOriginalCost;
      carriedOver = true;
    }
  }
  const totalGiftedTax = gift.finalTax + giftedSale.tax;
  return { ...base, comparable: true, directSale, giftedSale, giftedCostBasis, carriedOver, totalGiftedTax, estimatedSaving: directSale.tax - totalGiftedTax };
}
