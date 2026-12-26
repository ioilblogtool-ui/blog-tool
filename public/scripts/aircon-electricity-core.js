// 주택용 전력(저압) 요금 계산식 (DOM 없음). 단가는 src/data/airconElectricityCost.ts 에서 온다.
const floor10 = (v) => Math.floor(Math.round(v * 100) / 1000) * 10;

export const tiersFor = (isSummer, rates) => (isSummer ? rates.summerTiers : rates.normalTiers);
export const tierIndex = (kwh, tiers) => tiers.findIndex((tier) => kwh <= (tier.maxKwh ?? Infinity));

/** 월 사용량(kWh)의 청구 금액. 기본요금 구간은 전력량요금과 같은 계절 구간을 쓴다. */
export function calcElectricityBill(kwh, isSummer, rates) {
  const tiers = tiersFor(isSummer, rates);
  const basic = tiers[tierIndex(kwh, tiers)].basic;
  let energy = 0;
  let from = 0;
  for (const tier of tiers) {
    const to = Math.min(kwh, tier.maxKwh ?? Infinity);
    if (to > from) energy += (to - from) * tier.rate;
    from = tier.maxKwh ?? Infinity;
    if (kwh <= from) break;
  }
  // 7~8월에 1,000kWh를 넘긴 부분은 더 비싼 단가를 쓴다.
  if (isSummer && kwh > rates.superUserFrom) {
    energy += (kwh - rates.superUserFrom) * (rates.superUserRate - tiers[tiers.length - 1].rate);
  }
  const climate = kwh * rates.climateCharge;
  const fuel = kwh * rates.fuelAdjustment;
  const subtotal = basic + energy + climate + fuel;
  const vat = Math.round(subtotal * rates.vatRate);
  const fund = floor10(subtotal * rates.fundRate);
  return { basic, energy, climate, fuel, subtotal, taxAmount: vat + fund, total: floor10(subtotal + vat + fund) };
}
