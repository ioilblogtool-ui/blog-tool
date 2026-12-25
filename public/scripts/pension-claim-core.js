// 국민연금을 언제부터 받을지 비교하는 계산식 (DOM 없음). 국민연금법 §61·§62, 부칙(지급개시연령)
export const EARLY_PER_YEAR = 0.06; // 1년 빨리 받으면 6% 감액
export const DEFER_PER_YEAR = 0.072; // 1년 늦추면 7.2% 증액
export const MAX_SHIFT = 5;

export function normalPensionAge(birthYear) {
  if (birthYear >= 1969) return 65;
  if (birthYear >= 1965) return 64;
  if (birthYear >= 1961) return 63;
  if (birthYear >= 1957) return 62;
  return birthYear >= 1953 ? 61 : 60;
}

export function claimRate(startAge, normalAge) {
  const shift = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, startAge - normalAge));
  return 1 + shift * (shift < 0 ? EARLY_PER_YEAR : DEFER_PER_YEAR);
}

/** 먼저 받기 시작한 쪽(a)의 누적액을 늦게 시작한 쪽(b)이 따라잡는 나이 */
export function crossoverAge(aStart, aMonthly, bStart, bMonthly) {
  if (!(bMonthly > aMonthly) || aMonthly <= 0) return null;
  return (bMonthly * bStart - aMonthly * aStart) / (bMonthly - aMonthly);
}

/** 국민연금은 물가를 따라 오르므로 오늘 가치로 계산하고, 할인은 물가를 넘는 수익률(realRate, %)로만 한다. */
export function cumulative(monthly, startAge, endAge, currentAge = startAge, realRate = 0) {
  let total = 0;
  for (let age = startAge; age < endAge; age += 1) {
    total += (monthly * 12 * Math.min(1, endAge - age)) / (1 + realRate / 100) ** Math.max(0, age - currentAge);
  }
  return total;
}

export function claimScenarios({ birthYear, currentAge, normalMonthly, otherMonthly = 0, healthAge, lifeAge, realRate = 0 }) {
  const normalAge = normalPensionAge(birthYear);
  const ages = Array.from({ length: MAX_SHIFT * 2 + 1 }, (_, i) => normalAge - MAX_SHIFT + i);
  const open = ages.filter((age) => age >= currentAge);
  return (open.length ? open : ages.slice(-1)).map((startAge) => {
    const rate = claimRate(startAge, normalAge);
    const national = normalMonthly * rate;
    return {
      startAge, normalAge, rate, national, total: national + otherMonthly,
      type: startAge < normalAge ? "early" : startAge > normalAge ? "delayed" : "normal",
      toHealth: cumulative(national, startAge, healthAge),
      toLife: cumulative(national, startAge, lifeAge),
      discounted: cumulative(national, startAge, healthAge, currentAge, realRate),
    };
  });
}
