// 부동산 양도소득세 계산식. 화면, 사례 카드, 검사 스크립트가 함께 쓴다.
// 근거: 소득세법 제55조·제89조·제95조·제103조·제104조,
//       개정 소득세법(법률 제22151호, 2026-12-22 공포)과 부칙 제11조·제13조·제14조

/** 고를 수 있는 양도 연도. 2026은 5월 10일 이후 양도, 2029는 2029년 이후를 뜻한다. */
export const SALE_YEARS = [2026, 2027, 2028, 2029];

/** 소득세법 제55조 제1항 세율 */
export const TAX_BRACKETS = [
  { limit: 14_000_000, rate: 0.06, cumDed: 0 },
  { limit: 50_000_000, rate: 0.15, cumDed: 1_260_000 },
  { limit: 88_000_000, rate: 0.24, cumDed: 5_760_000 },
  { limit: 150_000_000, rate: 0.35, cumDed: 15_440_000 },
  { limit: 300_000_000, rate: 0.38, cumDed: 19_940_000 },
  { limit: 500_000_000, rate: 0.4, cumDed: 25_940_000 },
  { limit: 1_000_000_000, rate: 0.42, cumDed: 35_940_000 },
  { limit: Infinity, rate: 0.45, cumDed: 65_940_000 },
];

const EXEMPT_LIMIT = 1_200_000_000;
const BASIC_DEDUCTION = 2_500_000;
const LONG_RESIDENCE_DEDUCTION = 25_000_000;
const LONG_RESIDENCE_PRICE_LIMIT = 3_000_000_000;

// 조정대상지역 다주택 중과 가산세율 [2주택, 3주택 이상]
const SURCHARGE = { 2026: [0.2, 0.3], 2027: [0.05, 0.1], 2028: [0.1, 0.15], 2029: [0.2, 0.3] };

const percent = (rate) => Math.round(rate * 100);
const capped = (years, perYear, max) => Math.min(years * perYear, max) / 100;

/** 조정대상지역 다주택 중과 가산세율. 완화 세율은 2년 이상 보유한 주택에만 적용한다고 본다. */
export function surchargeRate({ houseCount, saleYear, holdingMonths, fileIn2027 = false }) {
  const relieved = holdingMonths >= 24 && (saleYear !== 2026 || fileIn2027);
  const year = !relieved ? 2026 : saleYear === 2026 ? 2027 : saleYear;
  return SURCHARGE[year][houseCount === "three_plus" ? 1 : 0];
}

/** 1세대 1주택(2년 이상 거주) 장기공제율 */
export function oneHouseDeductionRate(saleYear, holdYears, residenceYears) {
  if (saleYear <= 2027) return capped(holdYears, 4, 40) + capped(residenceYears, 4, 40);
  if (saleYear === 2028) return capped(holdYears, 2, 20) + capped(residenceYears, 6, 60);
  return capped(residenceYears, 8, 80);
}

/** 그 밖의 주택 장기공제율 (거주 2년 미만 1주택, 중과되지 않는 다주택) */
export function otherHouseDeductionRate(saleYear, holdYears, residenceYears) {
  if (saleYear <= 2027) return capped(holdYears, 2, 30);
  const residence = residenceYears >= 2 ? capped(residenceYears, 2, 30) : 0;
  return saleYear === 2028 ? Math.max(capped(holdYears, 1, 15), residence) : residence;
}

function progressiveTax(base, add) {
  const { rate, cumDed } = TAX_BRACKETS.find(({ limit }) => base <= limit);
  return { rate, tax: base * (rate + add) - cumDed };
}

export function capitalGainsTax(input) {
  const {
    propertyType, houseCount, saleYear, sellPrice, acquirePrice, holdingMonths,
    adjustedZone = false, surchargeExcluded = false, fileIn2027 = false, nonBusinessLand = false, expenses = 0,
  } = input;
  const isHouse = propertyType === "house";
  const isOneHouse = isHouse && houseCount === "one";
  const holdYears = Math.floor(holdingMonths / 12);
  const residenceYears = isHouse ? Math.min(Math.floor(input.residenceYears || 0), holdYears) : 0;

  const gain = sellPrice - acquirePrice - expenses;
  const zero = {
    status: "loss", gain, taxableGain: 0, deductionRate: 0, deduction: 0, deductionCapped: false, basicDeduction: 0,
    taxBase: 0, surcharge: 0, tax: 0, localTax: 0, total: 0, effectiveRate: 0, rateLabel: "",
  };
  if (gain <= 0) return { ...zero, rateLabel: "양도차익 없음" };

  // 1. 1세대 1주택 비과세
  const exempt = isOneHouse && holdingMonths >= 24 && (!adjustedZone || residenceYears >= 2);
  if (exempt && sellPrice <= EXEMPT_LIMIT) return { ...zero, status: "exempt", rateLabel: "비과세" };
  const taxableGain = exempt ? (gain * (sellPrice - EXEMPT_LIMIT)) / sellPrice : gain;

  // 2. 가산세율
  const isNonBusinessLand = propertyType === "land" && nonBusinessLand;
  const isSurcharged = isHouse && !isOneHouse && adjustedZone && !surchargeExcluded;
  let surcharge = 0;
  if (isSurcharged) surcharge = surchargeRate({ houseCount, saleYear, holdingMonths, fileIn2027 });
  else if (isNonBusinessLand) surcharge = saleYear >= 2028 ? 0.2 : 0.1;

  // 3. 장기보유특별공제 (2028년부터 주택은 장기거주 소득공제, 그 밖의 부동산은 장기보유 소득공제)
  let deductionRate = 0;
  if (holdYears >= 3 && !isSurcharged && !(isNonBusinessLand && saleYear >= 2028)) {
    if (isOneHouse && residenceYears >= 2) deductionRate = oneHouseDeductionRate(saleYear, holdYears, residenceYears);
    else if (isHouse) deductionRate = otherHouseDeductionRate(saleYear, holdYears, residenceYears);
    else deductionRate = capped(holdYears, 2, 30);
  }
  const deductionLimit = isHouse && saleYear >= 2028 ? (saleYear === 2028 ? 2_000_000_000 : 1_000_000_000) : Infinity;
  const fullDeduction = Math.floor(taxableGain * deductionRate);
  const deduction = Math.min(fullDeduction, deductionLimit);

  // 4. 기본공제
  const basicDeduction =
    saleYear >= 2027 && isOneHouse && residenceYears >= 10 && sellPrice <= LONG_RESIDENCE_PRICE_LIMIT
      ? LONG_RESIDENCE_DEDUCTION
      : BASIC_DEDUCTION;
  const taxBase = Math.max(Math.floor(taxableGain - deduction - basicDeduction), 0);

  // 5. 세율. 2년 미만 보유는 단기세율과 누진세율 가운데 세액이 큰 쪽을 적용한다.
  const progressive = progressiveTax(taxBase, surcharge);
  const shortRate = holdingMonths < 12 ? (isHouse ? 0.7 : 0.5) : holdingMonths < 24 ? (isHouse ? 0.6 : 0.4) : 0;
  const useShort = shortRate > 0 && taxBase * shortRate >= progressive.tax;
  const tax = Math.floor((useShort ? taxBase * shortRate : progressive.tax) + 1e-6);
  const localTax = Math.floor(tax / 10);
  const total = tax + localTax;
  const rateLabel = useShort
    ? `단기 ${percent(shortRate)}%`
    : `기본 ${percent(progressive.rate)}%${surcharge ? ` + 중과 ${percent(surcharge)}%p` : ""}`;

  return {
    status: exempt ? "partial" : "taxed",
    gain, taxableGain, deductionRate, deduction, deductionCapped: fullDeduction > deductionLimit, basicDeduction,
    taxBase, surcharge, tax, localTax, total, effectiveRate: (total / gain) * 100, rateLabel,
  };
}

/** 12억 3,456만 원 형식 */
export function formatEok(won) {
  const man = Math.round(won / 10_000);
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  const parts = [];
  if (eok) parts.push(`${eok.toLocaleString("ko-KR")}억`);
  if (rest || !eok) parts.push(`${rest.toLocaleString("ko-KR")}만`);
  return `${parts.join(" ")} 원`;
}
