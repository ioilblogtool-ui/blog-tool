// 근로장려금 산정 구간. 소득이 생긴 해(귀속연도)로 고른다.
// 2026: 조세특례제한법 §100의5. 2027년 3월·5월 신청분까지 쓴다.
// 2027: 정부 2026년 세제개편안(정책브리핑 2026-08-07·09-14). 2027년 9월 신청분부터. 공포 원문은 2026-12-27 현재 확인하지 못해 화면에 "예정"으로 표시한다.
export const WORK_INCENTIVE_BANDS = {
  2026: [
    { householdType: "single", incomeLimit: 22_000_000, increasingEnd: 4_000_000, flatEnd: 9_000_000, maxAmount: 1_650_000 },
    { householdType: "single-earner", incomeLimit: 32_000_000, increasingEnd: 7_000_000, flatEnd: 14_000_000, maxAmount: 2_850_000 },
    { householdType: "dual-earner", incomeLimit: 44_000_000, increasingEnd: 8_000_000, flatEnd: 17_000_000, maxAmount: 3_300_000 },
  ],
  2027: [
    { householdType: "single", incomeLimit: 26_000_000, increasingEnd: 4_000_000, flatEnd: 9_000_000, maxAmount: 1_800_000 },
    { householdType: "single-earner", incomeLimit: 37_000_000, increasingEnd: 7_000_000, flatEnd: 14_000_000, maxAmount: 3_100_000 },
    { householdType: "dual-earner", incomeLimit: 52_000_000, increasingEnd: 8_000_000, flatEnd: 18_000_000, maxAmount: 3_600_000 },
  ],
};

export function bandFor(incomeYear, householdType) {
  const bands = WORK_INCENTIVE_BANDS[incomeYear] ?? WORK_INCENTIVE_BANDS[2026];
  return bands.find((band) => band.householdType === householdType) ?? bands[0];
}

export function calculateBaseAmount(totalIncome, band) {
  if (totalIncome >= band.incomeLimit) return { baseAmount: 0, bandLabel: "소득 기준 초과" };
  if (totalIncome <= band.increasingEnd) {
    return { baseAmount: band.maxAmount * (totalIncome / band.increasingEnd), bandLabel: "점증구간" };
  }
  if (totalIncome <= band.flatEnd) return { baseAmount: band.maxAmount, bandLabel: "평탄구간(최대 지급)" };
  const ratio = (band.incomeLimit - totalIncome) / (band.incomeLimit - band.flatEnd);
  return { baseAmount: band.maxAmount * ratio, bandLabel: "점감구간" };
}
