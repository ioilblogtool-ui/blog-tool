// 적립식 투자 계산식 (DOM 없음). 화면과 scripts/check-investment-calculators.mjs 가 함께 쓴다.

/** 연 수익률을 그해 12개월로 나눈다. 12번 곱하면 정확히 연 수익률이 된다. */
export const monthlyFromAnnual = (annual) => Math.pow(1 + Math.max(annual, -0.999999), 1 / 12) - 1;

/** 그해 적용할 연 수익률. 배당 재투자를 켜면 가격 수익률에 배당 수익률을 더한다. */
export const annualReturnFor = (asset, year, useDividend) =>
  (asset.yearlyReturns[year] ?? 0) + (useDividend ? asset.dividendYields?.[year] ?? 0 : 0);

/** 환율까지 반영한 원화 기준 연 수익률. fxRates 는 연말 환율이라 전년 말 대비 변화를 곱한다. */
export function wonReturnFor(asset, year, useFx, useDividend, fxRates) {
  const own = annualReturnFor(asset, year, useDividend);
  if (!useFx || asset.currency !== "USD") return own;
  if (!fxRates[year] || !fxRates[year - 1]) throw new Error(`환율 없음: ${year}`);
  return (1 + own) * (fxRates[year] / fxRates[year - 1]) - 1;
}

/** 매월 초 같은 금액을 넣어 finalValue 가 됐을 때의 연 수익률(%). 돈이 들어간 시점을 반영한다. */
export function annualizedDcaReturn(monthlyAmount, months, finalValue) {
  if (!(monthlyAmount > 0) || !(months > 0) || !(finalValue > 0)) return 0;
  const futureValue = (rate) => {
    let value = 0;
    for (let i = 0; i < months; i += 1) value = (value + monthlyAmount) * (1 + rate);
    return value;
  };
  let low = -0.99;
  let high = 1;
  while (futureValue(high) < finalValue && high < 100) high *= 2;
  for (let i = 0; i < 100; i += 1) {
    const mid = (low + high) / 2;
    if (futureValue(mid) < finalValue) low = mid;
    else high = mid;
  }
  return (Math.pow(1 + (low + high) / 2, 12) - 1) * 100;
}

export function calcDca(asset, monthlyAmount, startYear, periods, useFx, useDividend, fxRates = {}) {
  const endYear = startYear + periods - 1;
  const effectiveStart = Math.max(startYear, asset.availableFrom);
  const totalMonths = (endYear - effectiveStart + 1) * 12;

  if (totalMonths <= 0) {
    return { finalValue: 0, principal: 0, profit: 0, profitRate: 0, annualReturn: 0, yearlyValues: [], effectiveStartYear: effectiveStart, effectiveMonths: 0 };
  }

  let value = 0;
  const yearlyValues = [];
  for (let year = effectiveStart; year <= endYear; year += 1) {
    const monthlyRate = monthlyFromAnnual(wonReturnFor(asset, year, useFx, useDividend, fxRates));
    for (let month = 0; month < 12; month += 1) value = (value + monthlyAmount) * (1 + monthlyRate);
    yearlyValues.push({ year, value: Math.round(value) });
  }

  const principal = monthlyAmount * totalMonths;
  const profit = value - principal;
  return {
    finalValue: Math.round(value),
    principal: Math.round(principal),
    profit: Math.round(profit),
    profitRate: Math.round((profit / principal) * 1000) / 10,
    annualReturn: Math.round(annualizedDcaReturn(monthlyAmount, totalMonths, value) * 10) / 10,
    yearlyValues,
    effectiveStartYear: effectiveStart,
    effectiveMonths: totalMonths,
  };
}
