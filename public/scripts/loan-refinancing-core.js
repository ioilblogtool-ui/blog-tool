// 대출 갈아타기 계산식 (DOM 없음). 화면 스크립트, 예시표, 검사가 함께 쓴다.

/** 월 납입금. 원금균등은 첫 달 금액 */
export function monthlyPayment(principal, annualRate, months, repayment) {
  const r = annualRate / 12;
  if (months <= 0 || principal <= 0) return 0;
  if (repayment === "bullet") return principal * r;
  if (repayment === "equalPrincipal") return principal / months + principal * r;
  if (r === 0) return principal / months;
  const factor = (1 + r) ** months;
  return (principal * r * factor) / (factor - 1);
}

export function totalInterest(principal, annualRate, months, repayment) {
  const r = annualRate / 12;
  if (months <= 0 || principal <= 0) return 0;
  if (repayment === "bullet") return principal * r * months;
  if (repayment === "equalPrincipal") return (principal * r * (months + 1)) / 2;
  return monthlyPayment(principal, annualRate, months, repayment) * months - principal;
}

function interestByMonth(principal, annualRate, months, repayment) {
  const r = annualRate / 12;
  const payment = monthlyPayment(principal, annualRate, months, repayment);
  let balance = principal;
  return (month) => {
    if (month > months) return 0;
    const interest = balance * r;
    if (repayment === "equalPrincipal") balance -= principal / months;
    else if (repayment === "annuity") balance -= payment - interest;
    return interest;
  };
}

/**
 * 줄어든 이자를 매달 더해 갈아타는 비용을 넘는 달. 만기까지 봐서 손해면 null.
 * 월 납입금 차이로 재면 기간이나 상환 방식을 바꿀 때 원금을 더 빨리 갚는 돈까지 손해로 세게 된다.
 */
export function recoveryMonths(s, cost) {
  const saving = totalInterest(s.currentBalance, s.currentAnnualRate, s.remainingMonths, s.currentRepaymentType)
    - totalInterest(s.currentBalance, s.newAnnualRate, s.newTermMonths, s.newRepaymentType);
  if (saving - cost <= 0) return null;
  if (cost <= 0) return 0;
  const current = interestByMonth(s.currentBalance, s.currentAnnualRate, s.remainingMonths, s.currentRepaymentType);
  const next = interestByMonth(s.currentBalance, s.newAnnualRate, s.newTermMonths, s.newRepaymentType);
  const last = Math.max(s.remainingMonths, s.newTermMonths);
  let sum = 0;
  for (let month = 1; month <= last; month += 1) {
    sum += current(month) - next(month);
    if (sum >= cost) return month;
  }
  return Math.ceil(last);
}

export function prepaymentFee(s) {
  const base = Math.max(s.currentBalance - s.penaltyExemptAmount, 0);
  const ratio = s.penaltyTotalMonths > 0 ? Math.min(Math.max(s.penaltyRemainingMonths, 0) / s.penaltyTotalMonths, 1) : 0;
  return base * s.prepaymentPenaltyRate * ratio;
}
