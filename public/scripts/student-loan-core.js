// 취업 후 상환 학자금대출 계산식 (DOM 없음)
// 근거: 취업 후 학자금 상환 특별법 §18, 한국장학재단 의무상환 안내(tuition05_01_03)
export const REPAYMENT_RATE = { UNDERGRAD: 0.2, GRAD: 0.25 };
export const MIN_ANNUAL_REPAY = 360_000; // 의무상환액이 생기면 최소 연 36만원

/** 근로소득공제 (소득세법 §47) */
export function earnedIncomeDeduction(gross) {
  if (gross <= 5_000_000) return gross * 0.7;
  if (gross <= 15_000_000) return 3_500_000 + (gross - 5_000_000) * 0.4;
  if (gross <= 45_000_000) return 7_500_000 + (gross - 15_000_000) * 0.15;
  if (gross <= 100_000_000) return 12_000_000 + (gross - 45_000_000) * 0.05;
  return Math.min(14_750_000 + (gross - 100_000_000) * 0.02, 20_000_000);
}

/** 총급여와 상환기준소득에서 각각 근로소득공제를 뺀 차액에 상환율을 곱한다. */
export function mandatoryRepayment(gross, threshold, courseType) {
  if (gross <= threshold) return 0;
  const over = gross - earnedIncomeDeduction(gross) - (threshold - earnedIncomeDeduction(threshold));
  return Math.max(over * REPAYMENT_RATE[courseType], MIN_ANNUAL_REPAY);
}

/** 해마다 이자를 먼저 갚고 남는 돈으로 원금을 갚을 때 걸리는 기간. 이자도 못 갚으면 null */
export function payoff(balance, annualRate, annualRepay, maxYears = 60) {
  if (annualRepay <= 0) return null;
  let principal = balance;
  let interestPaid = 0;
  for (let year = 0; year < maxYears; year += 1) {
    const interest = principal * (annualRate / 100);
    if (principal + interest <= annualRepay) return { years: year + (principal + interest) / annualRepay, interestPaid: interestPaid + interest };
    if (interest >= annualRepay) return null;
    interestPaid += interest;
    principal -= annualRepay - interest;
  }
  return null;
}

export function calcLoanRepayment(input, threshold) {
  const graceInterest = input.principal * (input.interestRate / 100) * input.graceYears;
  const balanceAfterGrace = input.principal + graceInterest;
  const annualMandatoryRepay = mandatoryRepayment(input.expectedAnnualIncome, threshold, input.courseType);
  const r = input.interestRate / 1200;
  const n = input.repayYears * 12;
  const monthlyEqualPayment = r > 0 ? (balanceAfterGrace * r) / (1 - (1 + r) ** -n) : balanceAfterGrace / n;
  return {
    graceInterest, balanceAfterGrace, annualMandatoryRepay,
    monthlyMandatoryRepay: annualMandatoryRepay / 12,
    payoff: payoff(balanceAfterGrace, input.interestRate, annualMandatoryRepay),
    monthlyEqualPayment, totalEqualPaid: monthlyEqualPayment * n, totalEqualInterest: monthlyEqualPayment * n - balanceAfterGrace,
  };
}
