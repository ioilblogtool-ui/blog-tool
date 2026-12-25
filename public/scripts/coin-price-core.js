// 코인 단가 입력과 코인 세금·적립 계산식 (DOM 없음).
// 도지코인처럼 단가가 소수인 코인이 있어 소수점을 버리지 않는다.

/** "1,234.5원" → 1234.5. 숫자가 없으면 null. */
export function parsePrice(raw) {
  const text = String(raw ?? "").replace(/[^\d.]/g, "");
  if (!/\d/.test(text)) return null;
  const [integer, ...rest] = text.split(".");
  const n = Number(rest.length ? `${integer || 0}.${rest.join("")}` : integer);
  return Number.isFinite(n) ? n : null;
}

/** 입력 중인 글자에 쉼표만 붙인다. "0." 이나 "250.50" 처럼 쓰는 중인 소수점은 그대로 둔다. */
export function formatPriceText(raw) {
  const text = String(raw ?? "").replace(/[^\d.]/g, "");
  if (!text) return "";
  const dot = text.indexOf(".");
  const integer = dot === -1 ? text : text.slice(0, dot);
  const head = Number(integer || 0).toLocaleString("ko-KR");
  return dot === -1 ? head : `${head}.${text.slice(dot + 1).replace(/\./g, "").slice(0, 8)}`;
}

/** 단가 표시. 100원 미만은 소수점까지 보여준다. */
export function formatPrice(value) {
  if (!Number.isFinite(value)) return "-";
  const digits = value >= 100 ? 0 : value >= 1 ? 2 : 6;
  return `${value.toLocaleString("ko-KR", { maximumFractionDigits: digits })}원`;
}

export function calcCoinDca({ monthlyAmount, months: rawMonths, currentPrice, startPrice }) {
  const effectiveStart = startPrice ?? currentPrice;
  const months = Math.max(1, Math.round(rawMonths));
  let totalCoins = 0;
  const monthlyData = [];
  for (let i = 0; i < months; i += 1) {
    const t = months === 1 ? 0 : i / (months - 1);
    const price = effectiveStart + (currentPrice - effectiveStart) * t;
    const coinsThisMonth = monthlyAmount / price;
    totalCoins += coinsThisMonth;
    const totalInvested = monthlyAmount * (i + 1);
    monthlyData.push({ month: i + 1, price, coinsThisMonth, totalCoins, totalInvested, avgBuyPrice: totalInvested / totalCoins });
  }
  const totalInvested = monthlyAmount * months;
  const currentValue = totalCoins * currentPrice;
  const profitLoss = currentValue - totalInvested;
  return {
    totalInvested,
    totalCoins,
    avgBuyPrice: totalInvested / totalCoins,
    currentValue,
    profitLoss,
    returnRate: totalInvested > 0 ? (profitLoss / totalInvested) * 100 : 0,
    monthlyData,
    simpleMode: startPrice === null || startPrice === undefined || startPrice === currentPrice,
  };
}

/** 가상자산 양도 세금. rules.taxStartYear 전에 판 것은 과세하지 않는다. */
export function calcCoinTax(input, rules) {
  const buyAmount = input.averageBuyPrice * input.quantity;
  const sellAmount = input.sellPrice * input.quantity;
  const buyFee = buyAmount * input.buyFeeRate;
  const sellFee = sellAmount * input.sellFeeRate;
  const totalFee = buyFee + sellFee;
  const capitalGain = sellAmount - buyAmount - totalFee - input.extraCost;
  const beforeTaxation = input.taxYear < rules.taxStartYear;
  const taxableIncome = beforeTaxation ? 0 : Math.max(0, capitalGain - rules.basicDeduction);
  const appliedTaxRate = input.taxMode === "incomeTaxOnly" ? rules.incomeTaxRate : rules.effectiveTaxRate;
  const estimatedTax = taxableIncome * appliedTaxRate;
  return {
    buyAmount, sellAmount, buyFee, sellFee, totalFee, capitalGain, taxableIncome, estimatedTax, appliedTaxRate, beforeTaxation,
    afterTaxProfit: capitalGain - estimatedTax,
    netReceipt: sellAmount - sellFee - estimatedTax,
    isTaxFree: taxableIncome <= 0,
  };
}
