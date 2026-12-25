// 자녀장려금 산정식 (DOM 없음)
// 근거: 조세특례제한법 §100의29, 시행령 별표 11의2 산정표(2024. 2. 29. 개정)
export const MAX_PER_CHILD = 1_000_000;
export const MIN_PER_CHILD = 500_000;
export const INCOME_LIMIT = 70_000_000;
export const FLAT_CEILING = { single: 21_000_000, dual: 25_000_000 }; // 홑벌이, 맞벌이
const TABLE_STEP = 500_000;

/** 산정표는 50만원 단위 구간의 아래쪽 금액으로 계산하고 1,000원 단위로 올린다. */
export function perChildAmount(totalIncome, household = "single") {
  if (totalIncome <= 0 || totalIncome >= INCOME_LIMIT) return 0;
  const flat = FLAT_CEILING[household] || FLAT_CEILING.single;
  const from = Math.floor(totalIncome / TABLE_STEP) * TABLE_STEP;
  if (from <= flat) return MAX_PER_CHILD;
  const amount = MAX_PER_CHILD - ((from - flat) * (MAX_PER_CHILD - MIN_PER_CHILD)) / (INCOME_LIMIT - flat);
  return Math.max(MIN_PER_CHILD, Math.ceil(amount / 1_000 - 1e-9) * 1_000);
}
