// 미국주식 배당 세금 계산식 (DOM 없음)
// 근거: 소득세법 §55(세율)·§57(외국납부세액공제)·§62(금융소득 종합과세 비교 과세), 한미 조세조약 배당 15%
export const US_WITHHOLDING = 0.15;
export const DOMESTIC_WITHHOLDING = 0.14;
export const COMPREHENSIVE_THRESHOLD = 20_000_000;
export const LOCAL_RATE = 0.1;
export const INCOME_BRACKETS = [
  { limit: 14_000_000, rate: 0.06, deduction: 0 },
  { limit: 50_000_000, rate: 0.15, deduction: 1_260_000 },
  { limit: 88_000_000, rate: 0.24, deduction: 5_760_000 },
  { limit: 150_000_000, rate: 0.35, deduction: 15_440_000 },
  { limit: 300_000_000, rate: 0.38, deduction: 19_940_000 },
  { limit: 500_000_000, rate: 0.4, deduction: 25_940_000 },
  { limit: 1_000_000_000, rate: 0.42, deduction: 35_940_000 },
  { limit: Infinity, rate: 0.45, deduction: 65_940_000 },
];

export function incomeTax(base) {
  const b = INCOME_BRACKETS.find((item) => base <= item.limit);
  return Math.max(0, base * b.rate - b.deduction);
}

// 금융소득 financial, 그 외 소득의 과세표준 other 일 때 소득세 산출세액(14% 원천징수분 포함)
function taxWithFinancial(financial, other) {
  const separate = incomeTax(other) + financial * DOMESTIC_WITHHOLDING;
  if (financial <= COMPREHENSIVE_THRESHOLD) return separate;
  const over = financial - COMPREHENSIVE_THRESHOLD;
  return Math.max(incomeTax(other + over) + COMPREHENSIVE_THRESHOLD * DOMESTIC_WITHHOLDING, separate);
}

/** 추가 세금 = 이 배당이 있을 때와 없을 때 종합소득세 차이 − 외국납부세액공제, 지방소득세 10% 포함 */
export function calcUsDividend({ dividendUsd, rate, annualFinancial = 0, otherTaxBase = 0 }) {
  const grossKrw = Math.max(0, dividendUsd) * rate;
  const usTaxKrw = grossKrw * US_WITHHOLDING;
  const financial = Math.max(annualFinancial, grossKrw); // 연간 합계는 이번 배당보다 작을 수 없다
  const isComprehensive = financial > COMPREHENSIVE_THRESHOLD;
  let domesticTax = 0;
  let foreignCredit = 0;
  if (isComprehensive) {
    const withDividend = taxWithFinancial(financial, otherTaxBase);
    domesticTax = withDividend - taxWithFinancial(financial - grossKrw, otherTaxBase);
    foreignCredit = Math.min(usTaxKrw, (withDividend * grossKrw) / (financial + otherTaxBase));
  }
  const extraTaxKrw = Math.max(0, domesticTax - foreignCredit) * (1 + LOCAL_RATE);
  return {
    grossKrw, usTaxKrw, financial, isComprehensive, domesticTax, foreignCredit, extraTaxKrw,
    afterUsTaxKrw: grossKrw - usTaxKrw, netKrw: grossKrw - usTaxKrw - extraTaxKrw,
  };
}
