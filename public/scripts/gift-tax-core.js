// 증여세 공용 계산 모듈 (DOM 없음)
// - 브라우저: /scripts/gift-tax-calculator.js 가 import
// - 빌드 시: src/pages/tools/gift-tax-calculator.astro 가 사례표 생성에 import
// 세율·공제는 src/data/giftTaxCalculator.ts (GTC_TAX_BRACKETS, GTC_RELATIONS) 와 같은 값 — 변경 시 함께 수정.

// 상속세 및 증여세법 §26 증여세 세율
export const GIFT_TAX_BRACKETS = [
  { limit: 100_000_000, rate: 0.1, deduction: 0 },
  { limit: 500_000_000, rate: 0.2, deduction: 10_000_000 },
  { limit: 1_000_000_000, rate: 0.3, deduction: 60_000_000 },
  { limit: 3_000_000_000, rate: 0.4, deduction: 160_000_000 },
  { limit: Infinity, rate: 0.5, deduction: 460_000_000 },
];

export const SELF_REPORT_CREDIT_RATE = 0.03; // 신고세액공제
export const MIN_TAX_BASE = 500_000; // 과세표준 50만원 미만은 과세하지 않음 (§55②)

export function progressiveGiftTax(taxBase) {
  if (taxBase < MIN_TAX_BASE) return { tax: 0, rate: 0, bracketIndex: -1 };
  const i = GIFT_TAX_BRACKETS.findIndex((b) => taxBase <= b.limit);
  const b = GIFT_TAX_BRACKETS[i];
  return { tax: Math.max(0, taxBase * b.rate - b.deduction), rate: b.rate, bracketIndex: i };
}

/**
 * 10년 합산과세(§47②) 반영 증여세.
 * 같은 증여자(직계존속은 그 배우자 포함)에게 10년 안에 받은 증여액을 이번 증여에 합산해 과세표준을 만들고,
 * 이전 증여분에 대해 계산된 산출세액(기납부세액)을 빼서 이번에 낼 세액을 구한다.
 * extraDeduction 은 deduction 에 들어 있는 혼인·출산 공제로, 이번 증여에만 쓴다(이전 증여의 세금은 기본 공제로 계산).
 */
export function calcGiftTax({ giftAmount, priorGiftAmount = 0, deduction, extraDeduction = 0, selfReport = true }) {
  const gift = Math.max(0, giftAmount);
  const prior = Math.max(0, priorGiftAmount);
  const basicDeduction = deduction - extraDeduction;
  const usedDeduction = Math.min(prior, basicDeduction);
  const remainingDeduction = Math.max(0, deduction - usedDeduction);
  const currentDeduction = Math.min(gift, remainingDeduction);

  const priorBase = Math.max(0, prior - basicDeduction);
  const totalBase = priorBase + gift - currentDeduction; // 합산 과세표준
  const total = progressiveGiftTax(totalBase);
  const priorTax = progressiveGiftTax(priorBase).tax; // 기납부세액공제
  const calculatedTax = Math.max(0, total.tax - priorTax);
  const discount = selfReport ? Math.floor(calculatedTax * SELF_REPORT_CREDIT_RATE) : 0;
  const finalTax = Math.max(0, calculatedTax - discount);

  return {
    usedDeduction,
    remainingDeduction,
    currentDeduction,
    totalBase,
    priorBase,
    taxBase: totalBase,
    rate: total.rate,
    bracketIndex: total.bracketIndex,
    totalTax: total.tax,
    priorTax,
    calculatedTax,
    discount,
    finalTax,
    effectiveRate: gift > 0 ? finalTax / gift : 0,
  };
}
