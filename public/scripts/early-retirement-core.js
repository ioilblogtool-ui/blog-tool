// 목표 은퇴자산까지 걸리는 개월 수 (DOM 없음)
/** 저축이 0원이거나 마이너스여도 투자수익이 더 크면 목표에 닿을 수 있다. 100년 안에 못 닿으면 null */
export function monthsToTarget({ assets, saving, returnRate, target }) {
  if (assets >= target) return 0;
  const monthlyRate = (1 + returnRate / 100) ** (1 / 12) - 1;
  if (assets * monthlyRate + saving <= 0) return null; // 자산이 늘지 않는다
  let balance = assets;
  for (let month = 1; month <= 1200; month += 1) {
    balance = balance * (1 + monthlyRate) + saving;
    if (balance >= target) return month;
  }
  return null;
}
