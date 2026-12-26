// 은퇴 뒤 순생활비 계산식 (DOM 없음). 예금 대 ETF, 노후자금 고갈 계산기가 함께 쓴다.

/** 오늘 물가 기준 금액을 years 년 뒤 금액으로 바꾼다. inflation 은 0.025 같은 소수. */
export const atRetirement = (amountToday, inflation, years) => amountToday * Math.pow(1 + inflation, years);

/**
 * 은퇴 뒤 자산을 1년 단위로 돌린다. 생활비와 국민연금은 물가만큼 오르고, 기타 소득은 입력한 금액 그대로다.
 * retirementYears 가 30이면 정확히 30년치를 쓴다.
 */
export function simulateRetirement({ startingAssets, annualExpense, annualPension, annualOther, inflation, returnRate, retirementAge, retirementYears }) {
  const projection = [];
  let balance = startingAssets;
  let expense = annualExpense;
  let pension = annualPension;
  let depletionAge = null;
  let depletionYearOffset = null;
  for (let i = 0; i < retirementYears; i += 1) {
    const annualIncome = pension + annualOther;
    const netExpense = Math.max(0, expense - annualIncome);
    const investmentReturn = balance * returnRate;
    const endBalance = balance + investmentReturn - netExpense;
    projection.push({ age: retirementAge + i, yearOffset: i, startBalance: balance, annualExpense: expense, annualIncome, investmentReturn, endBalance });
    // 쓸 돈이 모자란 해를 고갈로 본다. 연금이 생활비를 넘으면 자산이 0원이어도 고갈이 아니다.
    if (depletionAge === null && netExpense > 0 && endBalance < -1) {
      depletionAge = retirementAge + i;
      depletionYearOffset = i;
    }
    balance = endBalance;
    expense *= 1 + inflation;
    pension *= 1 + inflation;
  }
  return { projection, depletionAge, depletionYearOffset };
}

/** 끝까지 모자라지 않는 가장 작은 시작 자산 */
export function requiredAssets(input) {
  const enough = (startingAssets) => simulateRetirement({ ...input, startingAssets }).depletionAge === null;
  if (enough(0)) return 0;
  let low = 0;
  let high = 1e9;
  while (!enough(high) && high < 1e14) high *= 2;
  for (let i = 0; i < 80; i += 1) {
    const mid = (low + high) / 2;
    if (enough(mid)) high = mid;
    else low = mid;
  }
  return Math.ceil(high);
}
