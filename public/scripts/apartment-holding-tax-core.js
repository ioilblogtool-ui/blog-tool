// 아파트 보유세 계산식. 화면과 검사 스크립트가 함께 쓴다.
// 연도별 세율·공제 값은 src/data/apartmentHoldingTax.ts 의 AHT_YEAR_CONFIGS 에 있다.
// 2027년 이후 근거: 종합부동산세법(법률 제22153호, 2026-12-22 공포) 제7조~제10조의2

export function calculateProgressiveTax(base, brackets) {
  if (!base || base <= 0) return 0;
  const bracket = brackets.find((item) => (
    base >= item.min && (item.max === null || base <= item.max)
  )) || brackets[0];
  return Math.max(base * bracket.rate / 100 - bracket.deduction, 0);
}

function getCreditRate(value, rates) {
  const rate = rates.find((item) => value >= item.minValue && (item.maxValue === null || value < item.maxValue));
  return rate || { rate: 0, label: "해당 없음" };
}

export function isOneHome(state) {
  return state.homeCountType === "one" && Boolean(state.isOneHouseholdOneHome);
}

export function isSpouseJointOneHome(state) {
  return isOneHome(state) && state.ownershipType === "spouseJoint";
}

function getPropertyTaxRatio(state, yearConfig) {
  if (state.propertyTaxFairMarketRatio > 0) {
    return { ratio: state.propertyTaxFairMarketRatio, label: "직접 입력" };
  }
  if (isOneHome(state)) {
    const special = yearConfig.propertyTaxOneHomeSpecialRatios.find((item) => state.officialPrice <= item.maxOfficialPrice);
    if (special) return { ratio: special.ratio, label: special.label };
  }
  return { ratio: yearConfig.propertyTaxFairMarketRatio, label: "일반 주택 기본 비율" };
}

/** 거주 중인 주택이 전체 공시가격에서 차지하는 비중(0~1). 한 채뿐이면 거주 여부만 본다. */
export function getResidentShare(state) {
  if (!state.isResident) return 0;
  if (state.homeCountType === "one") return 1;
  if (!(state.officialPrice > 0) || !(state.residentHomePrice > 0)) return 0;
  return Math.min(state.residentHomePrice / state.officialPrice, 1);
}

/** 종부세 공제금액과 납세의무 기준금액. 기준금액 이하이면 공제와 관계없이 과세하지 않는다. */
export function getComprehensiveRule(state, yearConfig) {
  const rule = yearConfig.residenceRule;
  let deduction;
  let threshold;
  if (!rule) {
    deduction = isOneHome(state) ? yearConfig.comprehensiveTaxDeductionOneHome : yearConfig.comprehensiveTaxDeductionGeneral;
    threshold = deduction;
  } else if (isSpouseJointOneHome(state)) {
    deduction = state.isResident ? rule.spouseJointResident : rule.spouseJointNonResident;
    threshold = rule.liabilityGeneral;
  } else if (isOneHome(state)) {
    deduction = state.isResident ? rule.oneHomeResident : rule.oneHomeNonResident;
    threshold = rule.liabilityOneHome;
  } else {
    const residentShare = state.residentShare ?? getResidentShare(state);
    deduction = rule.generalBase + rule.generalResidentExtra * residentShare;
    threshold = rule.liabilityGeneral;
  }
  if (state.comprehensiveTaxDeductionOverride > 0) {
    deduction = state.comprehensiveTaxDeductionOverride;
    threshold = deduction;
  }
  return { deduction, threshold: Math.max(deduction, threshold) };
}

function getCredits(state, yearConfig) {
  const none = { rate: 0, label: "해당 없음" };
  // 2027년부터 부부가 각자 내는 공동명의 1주택은 1세대 1주택자 세액공제를 받지 않는다.
  if (!isOneHome(state) || (yearConfig.residenceRule && isSpouseJointOneHome(state))) {
    return { senior: none, holding: none };
  }
  const senior = getCreditRate(state.age, yearConfig.seniorCreditRates);
  let holding = getCreditRate(state.holdingYears, yearConfig.longHoldingCreditRates);
  if (yearConfig.residenceRule) {
    const residenceYears = Math.min(state.residenceYears || 0, state.holdingYears || 0);
    const residence = getCreditRate(residenceYears, yearConfig.residenceRule.residenceCreditRates);
    if (residence.rate >= holding.rate) holding = residence;
  }
  return { senior, holding };
}

function calculateComprehensiveTax(state, yearConfig, shareOfficialPrice) {
  const { deduction, threshold } = getComprehensiveRule(state, yearConfig);
  const ratio = state.comprehensiveTaxFairMarketRatio > 0
    ? state.comprehensiveTaxFairMarketRatio
    : yearConfig.comprehensiveTaxFairMarketRatio;
  const base = shareOfficialPrice > threshold ? (shareOfficialPrice - deduction) * ratio / 100 : 0;
  const brackets = state.homeCountType === "threePlus"
    ? yearConfig.comprehensiveTaxBracketsMultiHome
    : yearConfig.comprehensiveTaxBracketsGeneral;
  const beforeCredit = calculateProgressiveTax(base, brackets);
  const { senior, holding } = getCredits(state, yearConfig);
  const totalCreditRate = Math.min(senior.rate + holding.rate, yearConfig.oneHomeCreditLimitRate);
  const uncappedCredit = beforeCredit * totalCreditRate / 100;
  const creditAmount = Math.min(uncappedCredit, yearConfig.oneHomeCreditLimitAmount ?? Infinity);
  const afterCredit = Math.max(beforeCredit - creditAmount, 0);
  return {
    deduction,
    threshold,
    ratio,
    base,
    beforeCredit,
    senior,
    holding,
    totalCreditRate,
    creditAmount,
    creditAmountCapped: uncappedCredit > creditAmount,
    afterCredit,
    ruralSpecialTax: afterCredit * yearConfig.ruralSpecialTaxRate / 100,
  };
}

/** 부부 공동명의 1주택(제10조의2): 각자 내는 합계와 한 사람이 내는 금액. 농어촌특별세 포함. */
export function compareSpouseJoint(state, yearConfig) {
  if (!yearConfig.residenceRule || !isSpouseJointOneHome(state)) return null;
  const sum = (tax) => tax.afterCredit + tax.ruralSpecialTax;
  const share = Math.min(Math.max(state.ownershipShareRate, 0), 100) / 100;
  const separate = sum(calculateComprehensiveTax(state, yearConfig, state.officialPrice * share))
    + sum(calculateComprehensiveTax(state, yearConfig, state.officialPrice * (1 - share)));
  const single = sum(calculateComprehensiveTax({ ...state, ownershipType: "single" }, yearConfig, state.officialPrice));
  return { separate, single };
}

export function calculateHoldingTax(state, yearConfig) {
  const shareOfficialPrice = Math.max(state.officialPrice * state.ownershipShareRate / 100, 0);
  const propertyRatioInfo = getPropertyTaxRatio(state, yearConfig);
  const propertyTaxBase = shareOfficialPrice * propertyRatioInfo.ratio / 100;
  const propertyBrackets = isOneHome(state) && state.officialPrice <= 900000000
    ? yearConfig.propertyTaxSpecialBrackets
    : yearConfig.propertyTaxBrackets;
  const propertyTax = calculateProgressiveTax(propertyTaxBase, propertyBrackets);
  const localEducationTax = propertyTax * yearConfig.localEducationTaxRate / 100;

  const comprehensive = calculateComprehensiveTax(state, yearConfig, shareOfficialPrice);
  const totalBeforeCap = propertyTax + localEducationTax + comprehensive.afterCredit + comprehensive.ruralSpecialTax;

  let capApplied = false;
  let totalHoldingTax = totalBeforeCap;
  if (state.applyTaxBurdenCap && state.previousYearHoldingTax > 0) {
    const capRate = state.officialPrice <= 300000000 ? 105 : state.officialPrice <= 600000000 ? 110 : 130;
    const capAmount = state.previousYearHoldingTax * capRate / 100;
    if (totalHoldingTax > capAmount) {
      totalHoldingTax = capAmount;
      capApplied = true;
    }
  }

  const noCreditTotal = propertyTax + localEducationTax
    + comprehensive.beforeCredit * (1 + yearConfig.ruralSpecialTaxRate / 100);

  return {
    yearConfig,
    shareOfficialPrice,
    propertyRatioInfo,
    propertyTaxBase,
    propertyTax,
    localEducationTax,
    deduction: comprehensive.deduction,
    comprehensiveThreshold: comprehensive.threshold,
    comprehensiveRatio: comprehensive.ratio,
    comprehensiveBase: comprehensive.base,
    comprehensiveBeforeCredit: comprehensive.beforeCredit,
    seniorCredit: comprehensive.senior,
    holdingCredit: comprehensive.holding,
    totalCreditRate: comprehensive.totalCreditRate,
    creditAmount: comprehensive.creditAmount,
    creditAmountCapped: comprehensive.creditAmountCapped,
    comprehensiveAfterCredit: comprehensive.afterCredit,
    ruralSpecialTax: comprehensive.ruralSpecialTax,
    totalBeforeCap,
    totalHoldingTax,
    capApplied,
    noCreditTotal,
    creditSavingAmount: Math.max(noCreditTotal - totalHoldingTax, 0),
    isComprehensiveTaxTarget: comprehensive.base > 0,
    comprehensiveEntryPrice: comprehensive.threshold / Math.max(state.ownershipShareRate / 100, 0.01),
    effectiveTaxRate: shareOfficialPrice > 0 ? totalHoldingTax / shareOfficialPrice * 100 : 0,
  };
}
