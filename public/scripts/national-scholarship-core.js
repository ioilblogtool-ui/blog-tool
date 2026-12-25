// 국가장학금 계산식 (DOM 없음). 경곗값·금액: 한국장학재단 2026년 지원구간 안내(tuition04_09_07)
export const INCOME_CAPS = [1_948_421, 3_247_369, 4_546_317, 5_845_264, 6_494_738, 8_443_159, 9_742_107, 12_989_476, 19_484_214];
const FULL = Infinity; // 등록금 전액
// [이 구간까지, I유형, 다자녀 첫째·둘째, 다자녀 셋째 이상]
export const AMOUNTS = [
  { max: 3, label: "1~3구간", NONE: 6_000_000, SECOND: 6_100_000, THIRD_OR_MORE: FULL },
  { max: 6, label: "4~6구간", NONE: 4_400_000, SECOND: 5_050_000, THIRD_OR_MORE: FULL },
  { max: 8, label: "7~8구간", NONE: 3_600_000, SECOND: 4_650_000, THIRD_OR_MORE: FULL },
  { max: 9, label: "9구간", NONE: 1_000_000, SECOND: 1_350_000, THIRD_OR_MORE: 2_000_000 },
  { max: 10, label: "10구간", NONE: 0, SECOND: 0, THIRD_OR_MORE: 0 },
];

export function findIncomeBracket(monthlyIncome) {
  const index = INCOME_CAPS.findIndex((cap) => monthlyIncome <= cap);
  return index === -1 ? 10 : index + 1;
}

export function calcNationalScholarship({ householdMonthlyIncome, multiChildStatus, annualTuition }) {
  const bracket = findIncomeBracket(householdMonthlyIncome);
  const row = AMOUNTS.find((item) => bracket <= item.max);
  const annualAmount = Math.min(row[multiChildStatus] ?? row.NONE, annualTuition);
  const tuitionCoverageRatio = annualTuition > 0 ? Math.round((annualAmount / annualTuition) * 100) : 0;
  return { bracket, annualAmount, tuitionCoverageRatio };
}
