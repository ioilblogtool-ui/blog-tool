// 기초생활보장 소득인정액 계산식 (DOM 없음)
// 근거: 보건복지부 「2026년 국민기초생활보장사업안내」, 국민기초생활 보장법 시행령 §5의2·§5의4
// 생계급여·주거급여·재산 기준·부모님 복지 진단 계산기가 함께 쓴다.
export const LIVELIHOOD_REGIONS = {
  metro: { label: "서울", basic: 99_000_000, housingCap: 172_000_000 },
  gyeonggi: { label: "경기", basic: 80_000_000, housingCap: 151_000_000 },
  city: { label: "광역시·세종·창원", basic: 77_000_000, housingCap: 146_000_000 },
  rural: { label: "그 외 지역", basic: 53_000_000, housingCap: 112_000_000 },
};
export const HOUSING_RATE = 0.0104; // 주거용재산 월 1.04% (한도액까지)
export const GENERAL_RATE = 0.0417; // 일반재산 월 4.17%
export const FINANCIAL_RATE = 0.0626; // 금융재산 월 6.26%
export const LIVING_RESERVE = 5_000_000; // 금융재산 생활준비금
export const WORK_DEDUCTION_RATE = 0.3; // 근로·사업소득 공제. 상한은 없다.

/** 주거용 한도 초과분은 일반재산으로 넘기고, 기본재산액과 부채를 주거용 → 일반 → 금융 순서로 뺀다. */
export function assetIncome({ region, housingAsset = 0, generalAsset = 0, financialAsset = 0, debt = 0 }) {
  const area = LIVELIHOOD_REGIONS[region] || LIVELIHOOD_REGIONS.metro;
  const overCap = Math.max(housingAsset - area.housingCap, 0);
  let left = area.basic + debt;
  const take = (value) => {
    const used = Math.min(value, left);
    left -= used;
    return value - used;
  };
  const recognizedHousing = take(housingAsset - overCap);
  const recognizedGeneral = take(generalAsset + overCap);
  const recognizedFinancial = take(Math.max(financialAsset - LIVING_RESERVE, 0));
  const housingMonthlyIncome = recognizedHousing * HOUSING_RATE;
  const generalMonthlyIncome = recognizedGeneral * GENERAL_RATE;
  const financialMonthlyIncome = recognizedFinancial * FINANCIAL_RATE;
  return {
    totalAsset: housingAsset + generalAsset + financialAsset,
    basicAssetDeduction: area.basic,
    assetAfterDeduction: recognizedHousing + recognizedGeneral + recognizedFinancial,
    recognizedHousing, recognizedGeneral, recognizedFinancial,
    housingMonthlyIncome, generalMonthlyIncome, financialMonthlyIncome,
    assetMonthlyIncome: housingMonthlyIncome + generalMonthlyIncome + financialMonthlyIncome,
  };
}
