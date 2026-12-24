// 전월세 전환·전세 vs 월세 총비용 공용 계산 모듈 (DOM 없음)
// - 브라우저: /scripts/jeonwolse-conversion.js 가 import
// - 빌드 시: src/pages/tools/jeonwolse-conversion.astro 가 예시표 생성에 import
// 법정 전환율 상한: 주택임대차보호법 시행령 §9 — 연 10%와 (한국은행 기준금리 + 연 2%) 중 낮은 값

export function calcLegalCapRate({ annualCapRate = 0.1, baseRate, plusSpreadRate = 0.02 }) {
  return Math.min(annualCapRate, baseRate + plusSpreadRate);
}

export function calcActualConversionRate(monthlyRent, gapDeposit) {
  if (gapDeposit <= 0) return 0;
  return (monthlyRent * 12) / gapDeposit;
}

/** 실제 전환율이 상한을 넘는지. 상한과 같은 값이 소수 오차로 초과가 되지 않게 1e-9를 허용한다. */
export function getRateStatus(actualRate, legalCapRate) {
  if (actualRate > legalCapRate + 1e-9) return "overCap";
  if (actualRate >= legalCapRate * 0.95) return "nearCap";
  return "withinCap";
}

/** 주소의 숫자 값. 없거나 비었거나 숫자가 아니면 fallback, 음수는 0. */
export function readNumberParam(params, key, fallback) {
  const raw = params.get(key);
  if (raw === null || raw.trim() === "") return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? Math.max(0, value) : fallback;
}

export function calcMonthlyRentFromDeposit(targetDepositGap, annualRate) {
  if (targetDepositGap <= 0 || annualRate <= 0) return 0;
  return (targetDepositGap * annualRate) / 12;
}

export function calcJeonseDepositFromMonthlyRent(wolseDeposit, monthlyRent, annualRate) {
  if (annualRate <= 0) return wolseDeposit;
  return wolseDeposit + (monthlyRent * 12) / annualRate;
}

/**
 * 보증금 자금비용: 대출로 마련한 부분은 대출이자, 자기자금 부분은 기회비용(포기한 운용수익).
 * 같은 돈에 대출이자와 기회비용을 동시에 매기지 않는다.
 * loanRatio 는 전세 보증금 중 전세대출 비율이며, 월세 보증금은 자기자금으로 본다.
 */
export function calcDepositCost(deposit, { loanRatio = 0, loanRate = 0, opportunityRate = 0, years = 1 }) {
  const ratio = Math.min(1, Math.max(0, loanRatio));
  const loanPart = deposit * ratio;
  const ownPart = deposit - loanPart;
  return {
    loanPart,
    ownPart,
    interest: loanPart * loanRate * years,
    opportunity: ownPart * opportunityRate * years,
    total: (loanPart * loanRate + ownPart * opportunityRate) * years,
  };
}

export function calcJeonseTotalCost(input) {
  const c = calcDepositCost(input.jeonseDeposit, {
    loanRatio: input.loanRatio,
    loanRate: input.loanRate,
    opportunityRate: input.opportunityRate,
    years: input.comparisonYears,
  });
  return c.total + (input.movingCost || 0) + (input.brokerFee || 0);
}

export function calcWolseTotalCost(input) {
  const years = input.comparisonYears;
  const rentCost = input.monthlyRent * 12 * years;
  const opportunityCost = input.wolseDeposit * input.opportunityRate * years;
  return rentCost + opportunityCost + (input.movingCost || 0) + (input.brokerFee || 0);
}
