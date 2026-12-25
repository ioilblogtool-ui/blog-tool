// 국내주식 양도소득세 계산식 (DOM 없음). 소득세법 §104①11, 시행령 §167의2(양도차손 통산)
export const BASIC_DEDUCTION = 2_500_000;
export const MAJOR_THRESHOLD = 5_000_000_000;
export const MAJOR_BRACKET = 300_000_000;
export const MAJOR_PROGRESSIVE_DEDUCTION = 15_000_000;
export const LOCAL_TAX_RATE = 0.1;

export const RATE_GROUPS = {
  majorProgressive: { label: "대주주 20%·25%", tax: (base) => (base <= MAJOR_BRACKET ? base * 0.2 : base * 0.25 - MAJOR_PROGRESSIVE_DEDUCTION) },
  majorShort: { label: "대주주 1년 미만 30%", tax: (base) => base * 0.3 },
  minor: { label: "대주주 외 20%", tax: (base) => base * 0.2 },
  minorSmallBiz: { label: "대주주 외 중소기업 10%", tax: (base) => base * 0.1 },
};

export function describeLot(lot) {
  const buyAmount = lot.averageBuyPrice * lot.quantity;
  const sellAmount = lot.sellPrice * lot.quantity;
  const autoMajor = lot.tradeType === "listed" && Math.max(buyAmount, sellAmount) >= MAJOR_THRESHOLD;
  const isMajor = lot.isMajorShareholder || autoMajor;
  let group = "minor";
  if (isMajor) group = lot.holdingPeriod === "under1y" && !lot.isSmallBiz ? "majorShort" : "majorProgressive";
  else if (lot.isSmallBiz) group = "minorSmallBiz";
  return {
    ...lot, buyAmount, sellAmount, autoMajor, isMajor, group,
    capitalGain: sellAmount - buyAmount - lot.buyFee - lot.sellFee - lot.extraCost,
    isTaxable: lot.tradeType !== "listed" || isMajor,
  };
}

// 과세 대상 손실은 같은 세율 이익에서 먼저 빼고, 남으면 다른 세율 이익에 비례해 뺀다.
// 기본공제 250만원은 입력한 순서(먼저 판 종목)대로 뺀다.
export function calcStockTax(lots, { includeLocal = true } = {}) {
  const rows = lots.map(describeLot);
  const taxableRows = rows.filter((row) => row.isTaxable);
  const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);
  const nets = new Map();
  for (const row of taxableRows) nets.set(row.group, (nets.get(row.group) || 0) + row.capitalGain);

  const gains = [...nets].filter(([, net]) => net > 0);
  const gainSum = sum(gains, ([, net]) => net);
  const lossLeft = -sum([...nets].filter(([, net]) => net < 0), ([, net]) => net);
  let deductionLeft = BASIC_DEDUCTION;
  const groups = gains.map(([group, net]) => {
    const afterLoss = Math.max(0, net - (lossLeft * net) / gainSum);
    const deduction = Math.min(afterLoss, deductionLeft);
    deductionLeft -= deduction;
    const base = afterLoss - deduction;
    return { group, label: RATE_GROUPS[group].label, base, tax: RATE_GROUPS[group].tax(base) };
  });

  const nationalTax = sum(groups, (g) => g.tax);
  const localTax = includeLocal ? nationalTax * LOCAL_TAX_RATE : 0;
  const totalTax = nationalTax + localTax;
  const totalGain = sum(rows, (row) => row.capitalGain);
  return {
    rows, taxableRows, groups, nationalTax, localTax, totalTax, totalGain,
    profitTotal: sum(taxableRows, (row) => Math.max(0, row.capitalGain)),
    lossTotal: sum(taxableRows, (row) => Math.min(0, row.capitalGain)),
    netGain: sum(taxableRows, (row) => row.capitalGain),
    deduction: BASIC_DEDUCTION - deductionLeft,
    taxableIncome: sum(groups, (g) => g.base),
    afterTaxProfit: totalGain - totalTax,
    netReceipt: sum(rows, (row) => row.sellAmount - row.sellFee) - totalTax,
    isTaxable: taxableRows.length > 0,
  };
}
