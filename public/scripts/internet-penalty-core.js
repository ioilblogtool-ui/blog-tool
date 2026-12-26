// 인터넷·TV 약정 할인반환금 (DOM 없음).
// 통신 3사는 그동안 실제로 받은 할인 합계를 기준으로 삼는다. 초반(SK브로드밴드·LG유플러스 8개월, KT 6개월)에는 전액,
// 이후에는 남은 약정기간에 비례해 줄어든다: 누적 할인 × 남은 기간 ÷ (약정기간 − 초반 기간).
export const DEFAULT_GRACE_MONTHS = 8;

export function discountReturnRate({ contractMonths, usedMonths, graceMonths = DEFAULT_GRACE_MONTHS }) {
  const remaining = Math.max(0, contractMonths - usedMonths);
  if (remaining === 0 || !(contractMonths > 0)) return 0;
  if (usedMonths <= graceMonths) return 1;
  return Math.min(1, remaining / (contractMonths - graceMonths));
}

/** 지금까지 받은 할인 중 돌려줘야 하는 금액 */
export const discountReturn = (monthlyDiscount, input) => Math.round(monthlyDiscount * input.usedMonths * discountReturnRate(input));

/** 약정을 다 채우면 면제받은 설치비도 돌려주지 않는다. */
export const installFeeReturn = (input) => (input.usedMonths >= input.contractMonths ? 0 : input.installFeeReturn);
