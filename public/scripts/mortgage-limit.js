// 수도권 규제지역에서 집을 살 때 주택담보대출 한도 (단위: 만원). 소득에 따른 DSR 한도는 넣지 않는다.
// 금융위원회 2025-10-15 발표: 규제지역 LTV 40%(생애최초 70%), 15억 이하 6억 / 25억 이하 4억 / 25억 초과 2억
const BANDS = [
  { upTo: 150000, cap: 60000 },
  { upTo: 250000, cap: 40000 },
  { upTo: Infinity, cap: 20000 },
];
const ltvOf = (firstHome) => (firstHome ? 0.7 : 0.4);

export function loanLimit(price, firstHome = false) {
  return Math.min(price * ltvOf(firstHome), BANDS.find((band) => price <= band.upTo).cap);
}

/** 가진 돈과 대출로 살 수 있는 가장 비싼 집값. 15억·25억을 넘는 순간 대출이 줄어 필요한 돈이 한 번에 늘어난다 */
export function maxPrice(cash, firstHome = false) {
  let best = 0;
  let from = 0;
  for (const { upTo, cap } of BANDS) {
    const price = Math.min(cash / (1 - ltvOf(firstHome)), cash + cap, upTo);
    if (price > from) best = price;
    from = upTo;
  }
  return Math.floor(best + 1e-6); // 소수 오차로 1만원이 모자라지 않게
}

/** 원리금 균등 상환 월 납입액 */
export function monthlyPayment(loan, ratePercent, years = 30) {
  const rate = ratePercent / 1200;
  const count = years * 12;
  return rate ? (loan * rate) / (1 - (1 + rate) ** -count) : loan / count;
}
