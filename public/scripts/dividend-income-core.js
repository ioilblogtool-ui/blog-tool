// 배당 월수입 계산식 (DOM 없음). 화면과 scripts/check-investment-calculators.mjs 가 함께 쓴다.
export const FREQ_CONFIG = {
  monthly: { label: "월배당", paymentsPerYear: 12 },
  quarterly: { label: "분기배당", paymentsPerYear: 4 },
  semiannual: { label: "반기배당", paymentsPerYear: 2 },
  annual: { label: "연배당", paymentsPerYear: 1 },
};

/** 세율(%)을 0~99.9 로 자른 뒤 비율로 바꾼다. */
export const taxRatio = (percent) => Math.min(99.9, Math.max(0, Number(percent) || 0)) / 100;

export function calculateDividendIncome(s) {
  const yield_ = Math.max(0.001, s.annualDividendYield) / 100;
  const taxRate = taxRatio(s.taxRate);

  let effectivePrincipal;
  let requiredPrincipal = null;

  if (s.mode === "targetIncome") {
    const grossTargetMonthly = s.targetMonthlyIncome / (1 - taxRate);
    requiredPrincipal = (grossTargetMonthly * 12) / yield_;
    effectivePrincipal = requiredPrincipal;
  } else {
    effectivePrincipal = s.principal;
  }

  const grossAnnual = effectivePrincipal * yield_;
  const taxAmount = grossAnnual * taxRate;
  const netAnnual = grossAnnual - taxAmount;

  const freqResults = Object.entries(FREQ_CONFIG).map(([key, cfg]) => ({
    key,
    label: cfg.label,
    paymentsPerYear: cfg.paymentsPerYear,
    grossPerPayment: grossAnnual / cfg.paymentsPerYear,
    netPerPayment: netAnnual / cfg.paymentsPerYear,
  }));

  const snapshots = simulateDividend(effectivePrincipal, s, yield_, taxRate);
  const midYear = Math.min(10, s.simulationYears);
  const endYear = s.simulationYears;
  const last = snapshots[snapshots.length - 1];

  return {
    effectivePrincipal,
    requiredPrincipal,
    grossAnnual,
    taxAmount,
    netAnnual,
    netMonthly: netAnnual / 12,
    freqResults,
    snapshots,
    snapMid: snapshots[midYear] || last,
    snapEnd: snapshots[endYear] || last,
    midYear,
    endYear,
  };
}

function simulateDividend(initialPrincipal, s, annualYield, taxRate) {
  const monthlyPriceGrowth = s.priceGrowthRate / 100 / 12;
  const monthlyDivGrowth = s.dividendGrowthRate / 100 / 12;

  let principal = initialPrincipal;
  let monthlyYield = annualYield / 12;
  let cumulativeNet = 0;
  const point = (year) => ({
    year,
    principal,
    monthlyNetDividend: principal * monthlyYield * (1 - taxRate),
    cumulativeNet,
  });

  const snapshots = [point(0)];
  for (let m = 1; m <= s.simulationYears * 12; m += 1) {
    const netDiv = principal * monthlyYield * (1 - taxRate);
    cumulativeNet += netDiv;
    principal = principal * (1 + monthlyPriceGrowth) + s.monthlyContribution;
    if (s.reinvestEnabled) principal += netDiv;
    monthlyYield *= 1 + monthlyDivGrowth;
    if (m % 12 === 0) snapshots.push(point(m / 12));
  }
  return snapshots;
}
