// 파이어 계산식 (DOM 없음). 화면과 scripts/check-investment-calculators.mjs 가 함께 쓴다.
// 금액은 모두 원, 비율은 0.07 같은 소수다.

/** 연 비율을 월 비율로 바꾼다. 12번 곱하면 정확히 연 비율이 된다. */
export const monthlyRateFromAnnual = (annual) => Math.pow(1 + annual, 1 / 12) - 1;

const monthsToRetire = (input) => Math.max((input.targetRetireAge - input.currentAge) * 12, 12);
export const LONGEVITY_AGE = 95;
const needBeforePension = (input) => Math.max(input.monthlyExpense - input.monthlyPassiveIncome, 0);
const needAfterPension = (input) => Math.max(needBeforePension(input) - input.monthlyPension, 0);
/** 그 나이에 자산에서 꺼내야 하는 월 생활비(오늘 돈). 연금은 받기 시작하는 나이부터 뺀다. */
export const monthlyNeedAt = (input, age) => (age >= input.pensionStartAge ? needAfterPension(input) : needBeforePension(input));
/** 그 나이에 은퇴할 때 필요한 자산(오늘 돈). 연금 받기 전까지 비는 연금만큼을 따로 더한다. */
export const targetAssetAt = (input, age) => {
  const base = input.withdrawalRate > 0 ? (needAfterPension(input) * 12) / input.withdrawalRate : 0;
  return base + (needBeforePension(input) - needAfterPension(input)) * 12 * Math.max(input.pensionStartAge - age, 0);
};

/** 입력칸 글자를 만원 단위 정수로 읽는다. 칸의 단위는 언제나 만원이다. */
export const parseManwon = (raw) => Math.max(0, parseInt(String(raw ?? "").replace(/[^\d]/g, ""), 10) || 0);
/** 입력 중인 글자에 쉼표만 붙인다. 빈칸은 그대로 둔다. */
export const formatManwonText = (raw) => {
  const digits = String(raw ?? "").replace(/[^\d]/g, "");
  return digits ? Number(digits).toLocaleString("ko-KR") : "";
};
/** 원 단위 값을 만원 칸에 넣을 글자로 바꾼다. */
export const wonToManwonText = (won) => Math.round((Number(won) || 0) / 10000).toLocaleString("ko-KR");

const nowAsYear = () => new Date().getFullYear() + new Date().getMonth() / 12;

export function simulateProjection(input, overrideMonthlyInvestment, baseYear = nowAsYear()) {
  const monthlyRate = monthlyRateFromAnnual(input.annualReturnRate);
  const monthlyInflation = monthlyRateFromAnnual(input.inflationRate);
  const monthlyInvestment = overrideMonthlyInvestment === undefined ? input.monthlyInvestment : overrideMonthlyInvestment;
  const targetMonths = monthsToRetire(input);
  const horizon = Math.max((80 - input.currentAge) * 12, 12);
  const maxMonths = Math.max(horizon, targetMonths);

  let projectedAsset = input.currentNetWorth;
  let priceLevel = 1;
  let targetAsset = targetAssetAt(input, input.currentAge);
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
    priceLevel *= 1 + monthlyInflation;
    targetAsset = targetAssetAt(input, input.currentAge + month / 12) * priceLevel;
    if (month === targetMonths) {
      targetAtDesired = targetAsset;
      projectedAtDesired = projectedAsset;
    }
    if (!achieved && month <= horizon && projectedAsset >= targetAsset) achieved = { month, projectedAsset, targetAsset };
    if (month % 12 === 0 && month <= horizon) projections.push(point(month));
  }

  return {
    targetToday: targetAssetAt(input, input.targetRetireAge),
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

export const SPENDING_CUTS = [0, 0.1, 0.2];
/** 생활비를 줄이고 그만큼을 투자금에 더하면 몇 살에 닿는지. 은퇴한 뒤에도 줄인 생활비로 산다고 본다. */
export function spendingCutRows(input) {
  const rows = SPENDING_CUTS.map((cut) => {
    const saved = input.monthlyExpense * cut;
    const next = { ...input, monthlyExpense: input.monthlyExpense - saved, monthlyInvestment: input.monthlyInvestment + saved };
    return { cut, monthlyExpense: next.monthlyExpense, monthlyInvestment: next.monthlyInvestment, retireAge: simulateProjection(next).expectedRetireAge };
  });
  const now = rows[0].retireAge;
  return rows.map((row) => ({ ...row, yearsSooner: now === null || row.retireAge === null ? null : now - row.retireAge }));
}

/** 은퇴 뒤 자산이 버티는 기간. 생활비·부수입·연금은 은퇴 시점까지의 물가를 먼저 반영하고 이후에도 물가만큼 는다. 연금은 받기 시작하는 나이부터 들어온다. */
export function simulateRetirementDepletion(input, result) {
  const monthlyRate = monthlyRateFromAnnual(input.annualReturnRate);
  const monthlyInflation = monthlyRateFromAnnual(input.inflationRate);
  const maxMonths = Math.max((LONGEVITY_AGE - input.targetRetireAge) * 12, 12);
  let asset = Math.max(result.projectedAtDesired, 0);
  let priceLevel = Math.pow(1 + monthlyInflation, monthsToRetire(input));
  let monthlyNeed = monthlyNeedAt(input, input.targetRetireAge) * priceLevel;
  const startMonthlyNeed = monthlyNeed;
  let depletedAge = asset <= 0 && monthlyNeed > 0 ? input.targetRetireAge : null;
  const points = [{ age: input.targetRetireAge, asset: Math.round(asset), annualNeed: Math.round(monthlyNeed * 12) }];

  for (let month = 1; month <= maxMonths && depletedAge === null; month += 1) {
    asset = asset * (1 + monthlyRate) - monthlyNeed;
    priceLevel *= 1 + monthlyInflation;
    monthlyNeed = monthlyNeedAt(input, input.targetRetireAge + month / 12) * priceLevel;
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
