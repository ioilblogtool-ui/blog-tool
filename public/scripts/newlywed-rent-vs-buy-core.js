// 신혼집 전세 vs 매매 순비용 계산식 (DOM 없음)
// 순비용 = 대출이자 + 묶인 내 돈의 기회비용 + 취득 비용 − 집값 상승분. 두 선택에 같은 기준을 쓴다.
export const LOAN_MONTHS = 360;
export const REGISTRATION_RATE = 0.004; // 등기비 추정

/** 취득세(지방교육세 포함)와 등기비. 6억~9억원은 (가격(억) × 2/3 − 3)% */
export function acquisitionCost(price) {
  const eok = price / 100_000_000;
  const base = eok <= 6 ? 1 : eok <= 9 ? (eok * 2) / 3 - 3 : 3;
  return price * ((base * 1.1) / 100 + REGISTRATION_RATE);
}

/** 해마다 낸 이자와 연말 잔액, 첫 달 상환액 */
export function loanSchedule(loan, annualRate, type, years) {
  const r = annualRate / 12;
  const level = r === 0 ? loan / LOAN_MONTHS : (loan * r) / (1 - (1 + r) ** -LOAN_MONTHS);
  const principalOf = (balance) => (type === "bullet" ? 0 : type === "equal-principal" ? loan / LOAN_MONTHS : level - balance * r);
  const rows = [];
  let balance = loan;
  for (let y = 1; y <= years; y += 1) {
    let interest = 0;
    for (let m = 0; m < 12; m += 1) {
      interest += balance * r;
      balance = Math.max(balance - principalOf(balance), 0);
    }
    rows.push({ interest, balance });
  }
  return { rows, firstPayment: loan * r + principalOf(loan) };
}

export function calculateRentVsBuy(s) {
  const years = Math.max(s.livingYears, 10);
  const loanRate = s.isSpecialLoan ? s.specialLoanRate : s.buyLoanRate;
  const jeonseEquity = Math.max(s.jeonseDeposit - s.jeonseLoan, 0);
  const jeonseInterestAnnual = s.jeonseLoan * s.jeonseLoanRate;
  const depositOpportunityCost = jeonseEquity * s.depositReturnRate;
  const jeonseAnnualCost = jeonseInterestAnnual + depositOpportunityCost;

  const acquisitionTax = s.includeAcquisitionTax ? acquisitionCost(s.buyPrice) : 0;
  const loan = loanSchedule(s.buyLoan, loanRate, s.loanType, years);
  const yearResults = [];
  let interestSum = 0;
  let opportunitySum = 0;
  let balance = s.buyLoan;
  loan.rows.forEach((row, index) => {
    const year = index + 1;
    // 그해 초에 집에 묶인 내 돈: 매매가에서 남은 대출을 뺀 금액 + 취득 비용
    opportunitySum += (Math.max(s.buyPrice - balance, 0) + acquisitionTax) * s.depositReturnRate;
    interestSum += row.interest;
    balance = row.balance;
    const priceGain = s.buyPrice * ((1 + s.housePriceGrowthRate) ** year - 1);
    const jeonseCumCost = jeonseAnnualCost * year;
    const buyCumCost = acquisitionTax + interestSum + opportunitySum - priceGain;
    yearResults.push({ year, jeonseCumCost, buyCumCost, diff: jeonseCumCost - buyCumCost, interestSum, opportunitySum, priceGain, balance });
  });

  const final = yearResults[s.livingYears - 1];
  const houseFinalValue = s.buyPrice + final.priceGain;
  const interestAt = (rate) =>
    loanSchedule(s.buyLoan, rate, s.loanType, s.livingYears).rows.reduce((sum, row) => sum + row.interest, 0);
  const normalInterest = interestAt(s.buyLoanRate);
  const specialInterest = interestAt(s.specialLoanRate);
  const finalDiff = final.diff;
  return {
    jeonseEquity, jeonseInterestAnnual, depositOpportunityCost, jeonseAnnualCost, acquisitionTax, loanRate,
    buyMonthlyPayment: loan.firstPayment, yearResults, final, finalDiff,
    breakevenYear: yearResults.find((row) => row.diff >= 0)?.year ?? null,
    // 1년 비용 차이가 50만원도 안 되면 어느 쪽이 유리하다고 보지 않는다
    betterOption: Math.abs(finalDiff) < 500_000 * s.livingYears ? "SAME" : finalDiff > 0 ? "BUY" : "JEONSE",
    houseFinalValue, buyFinalNetAsset: houseFinalValue - final.balance,
    normalInterest, specialInterest, specialLoanSaving: normalInterest - specialInterest,
  };
}
