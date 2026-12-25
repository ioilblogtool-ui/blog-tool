// 청년 적금 만기 계산식 (DOM 없음). 단리 적금 기준.
export const TAX_RATE = 0.154;
export const FUTURE = { months: 36, limit: 500_000, rates: { general: 0.06, preferred: 0.12 } };
export const LEAP = { months: 60, limit: 700_000, expandedRate: 0.03 }; // 2025년 1월 납입분부터 확대 구간 3%

export const installmentInterest = (monthly, months, annualRate) => (monthly * ((months * (months + 1)) / 2) * annualRate) / 1200;

/** 청년도약계좌 월 기여금: 매칭한도까지 소득구간별 비율, 넘는 금액은 3% */
export function leapMonthlyContribution(monthly, tier) {
  if (!tier || tier.contributionRate <= 0) return 0;
  const applied = Math.min(monthly, LEAP.limit);
  const matched = Math.min(applied, tier.contributionBaseAmount);
  return matched * tier.contributionRate + (applied - matched) * LEAP.expandedRate;
}

function settle({ monthly, months, annualRate, contribution = 0, taxFree, includeTax }) {
  const principal = monthly * months;
  const grossInterest = installmentInterest(monthly, months, annualRate);
  const taxAmount = taxFree || !includeTax ? 0 : grossInterest * TAX_RATE;
  const netInterest = grossInterest - taxAmount;
  const benefit = netInterest + contribution;
  const taxedShare = 1 - (includeTax ? TAX_RATE : 0);
  const unit = installmentInterest(monthly, months, 1) * taxedShare; // 일반 적금 금리 1%p의 세후 이자
  return {
    months, appliedMonthlyContribution: monthly, principal, annualRate, netInterest, governmentContribution: contribution,
    taxSaving: taxFree ? grossInterest * TAX_RATE : 0,
    benefit, maturityAmount: principal + benefit,
    // 같은 돈을 같은 기간 넣는 일반 적금이라면 몇 %여야 같은 혜택인지
    equivalentRate: unit > 0 ? benefit / unit : 0,
  };
}

export function compareSavings(input, tier) {
  const { monthlyContribution: monthly, includeTax, policyTaxFree } = input;
  const results = [];
  const add = (productId, productName, cap, args) => {
    const applied = Math.min(monthly, cap);
    const row = settle({ monthly: applied, includeTax, ...args(applied) });
    // 일반 적금과의 차이는 같은 월 납입액·같은 기간으로 비교한다
    const regular = settle({ monthly: applied, months: row.months, annualRate: input.regularAnnualRate, includeTax, taxFree: false });
    results.push({ productId, productName, cappedAmount: Math.max(monthly - cap, 0), ...row, gainVsRegular: row.benefit - regular.benefit });
  };
  if (input.selectedProducts.includes("future")) {
    const preferred = input.youthFutureType === "preferred";
    add("future", preferred ? "청년미래적금 우대형" : "청년미래적금 일반형", FUTURE.limit, (applied) => ({
      months: FUTURE.months, annualRate: input.futureBaseRate + input.futureBonusRate, taxFree: policyTaxFree,
      contribution: applied * FUTURE.months * FUTURE.rates[preferred ? "preferred" : "general"],
    }));
  }
  if (input.selectedProducts.includes("leap")) {
    add("leap", "청년도약계좌", LEAP.limit, (applied) => ({
      months: LEAP.months, annualRate: input.leapAnnualRate, taxFree: policyTaxFree,
      contribution: leapMonthlyContribution(applied, tier) * LEAP.months,
    }));
  }
  if (input.selectedProducts.includes("regular")) {
    add("regular", "일반 적금", Infinity, () => ({ months: input.regularMonths, annualRate: input.regularAnnualRate, taxFree: false }));
  }
  const best = results.reduce((a, b) => (!a || b.equivalentRate > a.equivalentRate ? b : a), null);
  return { results, best };
}
