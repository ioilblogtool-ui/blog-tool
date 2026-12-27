// 국민연금 추납 계산식 (DOM 없음)
// 보험료율: 국민연금법 부칙 제4조(연도별 요율), 제92조 제3항(납부 기한이 속하는 달의 요율),
// 부칙 제3조(12월에 신청하고 같은 달에 내면 그해 요율, 법률 제21146호)
export const CURRENT_YEAR = 2027;
export const PREMIUM_RATES = { 2026: 0.095, 2027: 0.1 };
export const LIMITS = { minMonthlyIncome: 410_000, maxMonthlyIncome: 6_590_000 }; // 2026년 7월~2027년 6월
export const MIN_ENROLLMENT_MONTHS = 120;
export const MAX_BACKPAY_MONTHS = 119;

export function getPensionStartAge(birthYear) {
  if (birthYear <= 1952) return 60;
  if (birthYear <= 1956) return 61;
  if (birthYear <= 1960) return 62;
  if (birthYear <= 1964) return 63;
  if (birthYear <= 1968) return 64;
  return 65;
}

export function calcNationalPensionBackPayment(input) {
  const baseIncome = Math.min(Math.max(input.monthlyIncome, LIMITS.minMonthlyIncome), LIMITS.maxMonthlyIncome);
  const monthlyPremium = Math.round(baseIncome * (PREMIUM_RATES[input.payYear] ?? PREMIUM_RATES[CURRENT_YEAR]));
  const totalBackPayment = monthlyPremium * input.missingMonths;
  const recognizedYears = input.missingMonths / 12;

  const currentAge = CURRENT_YEAR - input.birthYear;
  const pensionStartAge = getPensionStartAge(input.birthYear);

  const breakEvenMonths = input.expectedMonthlyPensionIncrease > 0
    ? Math.ceil(totalBackPayment / input.expectedMonthlyPensionIncrease)
    : 0;
  const breakEvenYears = breakEvenMonths / 12;
  const ageAtBreakEven = pensionStartAge + breakEvenYears;

  const principalPerMonth = input.installmentMonths > 0 ? totalBackPayment / input.installmentMonths : 0;
  const installmentMonthlyRate = input.installmentAnnualRate / 100 / 12;
  const installmentTotalInterest = input.installmentMonths > 0
    ? Math.round(principalPerMonth * installmentMonthlyRate * (input.installmentMonths * (input.installmentMonths + 1)) / 2)
    : 0;
  const installmentTotalWithInterest = totalBackPayment + installmentTotalInterest;
  const installmentMonthlyPayment = input.installmentMonths > 0
    ? Math.ceil(installmentTotalWithInterest / input.installmentMonths)
    : totalBackPayment;

  const totalEnrolledMonthsAfter = input.existingEnrolledMonths + input.missingMonths;
  const minEnrollmentMet = totalEnrolledMonthsAfter >= MIN_ENROLLMENT_MONTHS;
  const overLimitWarning = input.missingMonths > MAX_BACKPAY_MONTHS;

  const yearsReceivingAtLifeExpectancy = Math.max(input.lifeExpectancy - pensionStartAge, 0);
  const totalPensionAtLifeExpectancy = Math.round(input.expectedMonthlyPensionIncrease * 12 * yearsReceivingAtLifeExpectancy);
  const netProfitAtLifeExpectancy = totalPensionAtLifeExpectancy - totalBackPayment;
  const simpleReturnRatePercent = totalBackPayment > 0 ? (netProfitAtLifeExpectancy / totalBackPayment) * 100 : 0;

  const deferralYears = Math.max(pensionStartAge - currentAge, 0);
  const discountRateDecimal = input.discountRate / 100;
  const annualPayment = input.expectedMonthlyPensionIncrease * 12;
  let presentValueOfPension = 0;
  if (yearsReceivingAtLifeExpectancy > 0) {
    if (discountRateDecimal > 0) {
      const annuityFactor = (1 - Math.pow(1 + discountRateDecimal, -yearsReceivingAtLifeExpectancy)) / discountRateDecimal;
      presentValueOfPension = (annualPayment * annuityFactor) / Math.pow(1 + discountRateDecimal, deferralYears);
    } else {
      presentValueOfPension = annualPayment * yearsReceivingAtLifeExpectancy;
    }
  }
  presentValueOfPension = Math.round(presentValueOfPension);
  const netProfitPresentValue = presentValueOfPension - totalBackPayment;

  return {
    monthlyPremium,
    totalBackPayment,
    recognizedYears,
    currentAge,
    pensionStartAge,
    breakEvenMonths,
    breakEvenYears,
    ageAtBreakEven,
    installmentMonthlyPayment,
    installmentTotalInterest,
    installmentTotalWithInterest,
    totalEnrolledMonthsAfter,
    minEnrollmentMet,
    overLimitWarning,
    yearsReceivingAtLifeExpectancy,
    totalPensionAtLifeExpectancy,
    netProfitAtLifeExpectancy,
    simpleReturnRatePercent,
    presentValueOfPension,
    netProfitPresentValue,
  };
}
