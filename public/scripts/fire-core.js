// 파이어 계산식 (DOM 없음). 화면과 scripts/check-investment-calculators.mjs 가 함께 쓴다.
// 금액은 모두 원, 비율은 0.07 같은 소수다.

/** 연 비율을 월 비율로 바꾼다. 12번 곱하면 정확히 연 비율이 된다. */
export const monthlyRateFromAnnual = (annual) => Math.pow(1 + annual, 1 / 12) - 1;

const monthsToRetire = (input) => Math.max((input.targetRetireAge - input.currentAge) * 12, 12);
const netMonthlyNeed = (input) => Math.max(input.monthlyExpense - input.monthlyPassiveIncome - input.monthlyPension, 0);

/** 입력칸 글자를 만원 단위 정수로 읽는다. 칸의 단위는 언제나 만원이다. */
export const parseManwon = (raw) => Math.max(0, parseInt(String(raw ?? "").replace(/[^\d]/g, ""), 10) || 0);
/** 입력 중인 글자에 쉼표만 붙인다. 빈칸은 그대로 둔다. */
export const formatManwonText = (raw) => {
  const digits = String(raw ?? "").replace(/[^\d]/g, "");
  return digits ? Number(digits).toLocaleString("ko-KR") : "";
};
/** 원 단위 값을 만원 칸에 넣을 글자로 바꾼다. */
export const wonToManwonText = (won) => Math.round((Number(won) || 0) / 10000).toLocaleString("ko-KR");

export function baseMetrics(input) {
  const netAnnualExpense = netMonthlyNeed(input) * 12;
  return {
    annualExpense: input.monthlyExpense * 12,
    netAnnualExpense,
    targetFireAsset: input.withdrawalRate > 0 ? netAnnualExpense / input.withdrawalRate : 0,
  };
}

export function simulateProjection(input, overrideMonthlyInvestment, baseYear = new Date().getFullYear()) {
  const metrics = baseMetrics(input);
  const monthlyRate = monthlyRateFromAnnual(input.annualReturnRate);
  const monthlyInflation = monthlyRateFromAnnual(input.inflationRate);
  const monthlyInvestment = overrideMonthlyInvestment === undefined ? input.monthlyInvestment : overrideMonthlyInvestment;
  const targetMonths = monthsToRetire(input);
  const horizon = Math.max((80 - input.currentAge) * 12, 12);
  const maxMonths = Math.max(horizon, targetMonths);

  let projectedAsset = input.currentNetWorth;
  let targetAsset = metrics.targetFireAsset;
  let achieved = projectedAsset >= targetAsset ? { month: 0, projectedAsset, targetAsset } : null;
  let targetAtDesired = targetAsset;
  let projectedAtDesired = projectedAsset;
  const point = (month) => ({
    age: input.currentAge + month / 12,
    year: baseYear + month / 12,
    projectedAsset: Math.round(projectedAsset),
    targetAsset: Math.round(targetAsset),
  });
  const projections = [point(0)];

  for (let month = 1; month <= maxMonths; month += 1) {
    projectedAsset = projectedAsset * (1 + monthlyRate) + monthlyInvestment;
    targetAsset *= 1 + monthlyInflation;
    if (month === targetMonths) {
      targetAtDesired = targetAsset;
      projectedAtDesired = projectedAsset;
    }
    if (!achieved && month <= horizon && projectedAsset >= targetAsset) achieved = { month, projectedAsset, targetAsset };
    if (month % 12 === 0 && month <= horizon) projections.push(point(month));
  }

  return {
    ...metrics,
    projections,
    expectedRetireAge: achieved ? input.currentAge + achieved.month / 12 : null,
    expectedRetireYear: achieved ? baseYear + achieved.month / 12 : null,
    shortageAmount: Math.max(targetAtDesired - projectedAtDesired, 0),
    projectedAtDesired,
    targetAtDesired,
    assetAtExpected: achieved ? achieved.projectedAsset : projectedAtDesired,
    targetAtExpected: achieved ? achieved.targetAsset : targetAtDesired,
  };
}

/** 은퇴 뒤 자산이 버티는 기간. 생활비·부수입·연금은 은퇴 시점까지의 물가를 먼저 반영하고 이후에도 물가만큼 는다. */
export function simulateRetirementDepletion(input, result) {
  const monthlyRate = monthlyRateFromAnnual(input.annualReturnRate);
  const monthlyInflation = monthlyRateFromAnnual(input.inflationRate);
  const maxMonths = Math.max((80 - input.targetRetireAge) * 12, 12);
  let asset = Math.max(result.projectedAtDesired, 0);
  let monthlyNeed = netMonthlyNeed(input) * Math.pow(1 + monthlyInflation, monthsToRetire(input));
  const startMonthlyNeed = monthlyNeed;
  let depletedAge = asset <= 0 && monthlyNeed > 0 ? input.targetRetireAge : null;
  const points = [{ age: input.targetRetireAge, asset: Math.round(asset), annualNeed: Math.round(monthlyNeed * 12) }];

  for (let month = 1; month <= maxMonths && depletedAge === null; month += 1) {
    asset = asset * (1 + monthlyRate) - monthlyNeed;
    monthlyNeed *= 1 + monthlyInflation;
    if (asset < 0) {
      asset = 0;
      depletedAge = input.targetRetireAge + month / 12;
    }
    if (month % 12 === 0 || depletedAge !== null) {
      points.push({ age: input.targetRetireAge + month / 12, asset: Math.round(asset), annualNeed: Math.round(monthlyNeed * 12) });
    }
  }
  return { points, depletedAge, startMonthlyNeed };
}
