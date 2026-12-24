// ISA 세금 계산식. ISA 절세 시뮬레이터, ETF 분배금 계산기, 검사 스크립트가 함께 쓴다.
// 근거: 조세특례제한법 제91조의18 (비과세 한도는 계약 해지일 기준 순이익 전체에 한 번 적용)

/** 비과세 한도 초과분 세율 (지방소득세 포함) */
export const ISA_EXCESS_RATE = 0.099;

/** ISA 최소 계약기간 (년) */
export const ISA_MIN_YEARS = 3;

/** 계약기간 전체 순이익에 대한 ISA 세금 */
export function isaTax(profit, taxFreeLimit, excessRate = ISA_EXCESS_RATE) {
  const taxFree = Math.min(Math.max(0, profit), taxFreeLimit);
  const taxable = Math.max(0, profit - taxFreeLimit);
  return { taxFree, taxable, tax: taxable * excessRate };
}

/**
 * 매년 초에 납입하고 그해부터 수익이 생긴다고 가정해 ISA와 일반 계좌를 비교한다.
 * 납입은 총 납입한도에서 멈추며, 두 계좌에 같은 금액을 넣는다.
 * 일반 계좌는 매년 그해 수익에 세금을 내고, ISA는 해지할 때 한 번 낸다.
 * normalTaxRate 가 0이면 원래 비과세인 수익(국내주식 매매차익)이므로 ISA에서도 과세하지 않는다.
 */
export function simulateIsa({ annual, ratePercent, years, taxFreeLimit, excessRate, normalTaxRate, totalMax }) {
  const r = ratePercent / 100;
  let principal = 0;
  let isaFund = 0;
  let normalFund = 0;
  let normalTax = 0;

  for (let y = 1; y <= years; y++) {
    const deposit = Math.min(annual, totalMax - principal);
    principal += deposit;
    isaFund = (isaFund + deposit) * (1 + r);
    const normalReturn = (normalFund + deposit) * r;
    const yearTax = normalReturn * normalTaxRate;
    normalTax += yearTax;
    normalFund += deposit + normalReturn - yearTax;
  }

  const isaProfit = isaFund - principal;
  const isa = normalTaxRate > 0
    ? isaTax(isaProfit, taxFreeLimit, excessRate)
    : { taxFree: isaProfit, taxable: 0, tax: 0 };

  return {
    principal,
    isaProfit,
    taxFreeAmount: isa.taxFree,
    taxableProfit: isa.taxable,
    isaTax: isa.tax,
    isaFinal: isaFund - isa.tax,
    normalProfit: normalFund - principal + normalTax, // 세전
    normalTax,
    normalFinal: normalFund,
    taxSaved: normalTax - isa.tax,
  };
}

/** 분배금을 최소 계약기간 동안 똑같이 받는다고 보고 ISA 세금을 연평균으로 나눈다. */
export function isaDistributionYearlyTax(annualIncome, taxFreeLimit, years = ISA_MIN_YEARS) {
  return isaTax(annualIncome * years, taxFreeLimit).tax / years;
}
