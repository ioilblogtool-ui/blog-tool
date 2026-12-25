/**
 * 중도상환수수료와 이자 절감액 계산. 페이지 예시표와 브라우저 계산기가 같이 쓴다.
 * 수수료 = 갚는 금액 × 수수료율 × 남은 부과 기간 ÷ 부과 기간
 * 부과 기간은 대출 기간과 3년 가운데 짧은 쪽이다.
 */
export const MAX_FEE_MONTHS = 36;

// 앞으로 count개월 동안 낼 이자. months는 상환이 끝날 때까지 남은 개월 수
export function interestFor(principal, annualRate, months, repayment, count = months) {
  if (principal <= 0 || months <= 0) return 0;
  const monthlyRate = annualRate / 12;
  const steps = Math.min(Math.round(count), Math.round(months));
  if (repayment === "bullet") return principal * monthlyRate * steps;
  const annuity = monthlyRate === 0 ? principal / months : (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -months);
  let balance = principal;
  let total = 0;
  for (let i = 0; i < steps; i += 1) {
    const interest = balance * monthlyRate;
    total += interest;
    balance -= repayment === "equalPrincipal" ? principal / months : annuity - interest;
  }
  return total;
}

export function calculatePrepayment({ amount, feeRate, termMonths, elapsedMonths, annualRate, repayment }) {
  const feePeriod = Math.min(Math.max(1, termMonths), MAX_FEE_MONTHS);
  const feeRemaining = Math.max(0, feePeriod - elapsedMonths);
  const loanRemaining = Math.max(0, termMonths - elapsedMonths);
  const fee = amount * feeRate * (feeRemaining / feePeriod);
  const interestSaved = interestFor(amount, annualRate, loanRemaining, repayment);
  const monthlyInterest = loanRemaining > 0 ? (amount * annualRate) / 12 : 0;
  return {
    feePeriod,
    feeRemaining,
    loanRemaining,
    fee,
    interestSaved,
    netSavings: interestSaved - fee,
    monthlyInterest,
    // 수수료가 없어질 때까지 갚지 않고 기다리면 그동안 내는 이자
    waitInterest: interestFor(amount, annualRate, loanRemaining, repayment, feeRemaining),
    breakEvenMonths: monthlyInterest > 0 ? fee / monthlyInterest : 0,
  };
}
