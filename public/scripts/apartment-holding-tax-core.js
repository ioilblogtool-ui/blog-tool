// 아파트 보유세 계산식. 화면과 검사 스크립트가 함께 쓴다.
// 연도별 세율·공제 값은 src/data/apartmentHoldingTax.ts 의 AHT_YEAR_CONFIGS 에 있다.
// 2026년 근거: 종합부동산세법(법률 제21224호) 제8조~제10조의2
// 2027년 이후 근거: 종합부동산세법(법률 제22153호, 2026-12-22 공포) 제7조~제10조의2
// 재산세 근거: 지방세법 제110조~제113조, 같은 법 시행령 제109조. 세부담상한은 제122조와 부칙(제19230호) 제15조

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
    const special = yearConfig.propertyTaxOneHomeSpecialRatios.find((item) => item.maxOfficialPrice === null || state.officialPrice <= item.maxOfficialPrice);
    if (special) return { ratio: special.ratio, label: special.label };
  }
  return { ratio: yearConfig.propertyTaxFairMarketRatio, label: "일반 주택 기본 비율" };
}

/** 재산세(지방세법 제113조제3항): 공동명의라도 주택 전체 과세표준에 세율을 적용한 세액. 지분은 부르는 쪽에서 나눈다. */
function calculatePropertyTax(state, yearConfig) {
  const ratioInfo = getPropertyTaxRatio(state, yearConfig);
  const base = Math.max(state.officialPrice, 0) * ratioInfo.ratio / 100;
  const brackets = isOneHome(state) && state.officialPrice <= 900000000
    ? yearConfig.propertyTaxSpecialBrackets
    : yearConfig.propertyTaxBrackets;
  return { ratioInfo, base, tax: calculateProgressiveTax(base, brackets) };
}

/**
 * 종부세에서 빼는 재산세 중복분(종합부동산세법 제9조제3항, 같은 법 시행령 제4조의3제1항).
 * 부과된 재산세 x (종부세 과세표준 x 재산세 비율 x 0.4%) / (공시가격 x 재산세 비율에 표준세율을 적용한 세액)
 * 분자에 최고 구간 세율만 쓰고 분모에 지분 공시가격을 쓰는 방식은 시행규칙 별지 제31호 부표·제32호서식을 따른다.
 */
function calculateDuplicatePropertyTax(comprehensiveBase, shareOfficialPrice, leviedTax, ratio, yearConfig) {
  const brackets = yearConfig.propertyTaxBrackets;
  const standardTax = calculateProgressiveTax(shareOfficialPrice * ratio / 100, brackets);
  if (!(comprehensiveBase > 0) || !(standardTax > 0)) return 0;
  const topRate = brackets[brackets.length - 1].rate;
  const overlappedTax = comprehensiveBase * ratio / 100 * topRate / 100;
  return Math.min(leviedTax * overlappedTax / standardTax, leviedTax);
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
    // 부부가 각자 내면 1세대 1주택자가 아니므로 각자 일반 공제를 받는다.
    deduction = isOneHome(state) && !isSpouseJointOneHome(state) ? yearConfig.comprehensiveTaxDeductionOneHome : yearConfig.comprehensiveTaxDeductionGeneral;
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
  // 부부가 각자 내는 공동명의 1주택은 1세대 1주택자 세액공제를 받지 않는다. 한 사람이 내는 특례는 compareSpouseJoint 참고.
  if (!isOneHome(state) || isSpouseJointOneHome(state)) {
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

/** cappedPropertyTax: 세부담상한이 걸린 재산세(본인 몫). 중복분은 상한을 적용한 재산세로 구한다(제9조제3항). */
function calculateComprehensiveTax(state, yearConfig, shareOfficialPrice, cappedPropertyTax = Infinity) {
  const { deduction, threshold } = getComprehensiveRule(state, yearConfig);
  const ratio = state.comprehensiveTaxFairMarketRatio > 0
    ? state.comprehensiveTaxFairMarketRatio
    : yearConfig.comprehensiveTaxFairMarketRatio;
  const base = shareOfficialPrice > threshold ? (shareOfficialPrice - deduction) * ratio / 100 : 0;
  const brackets = state.homeCountType === "threePlus"
    ? yearConfig.comprehensiveTaxBracketsMultiHome
    : yearConfig.comprehensiveTaxBracketsGeneral;
  const grossTax = calculateProgressiveTax(base, brackets);
  const property = calculatePropertyTax(state, yearConfig);
  const uncappedPropertyTax = state.officialPrice > 0 ? property.tax * shareOfficialPrice / state.officialPrice : 0;
  const leviedPropertyTax = Math.min(uncappedPropertyTax, cappedPropertyTax);
  const propertyTaxDeduction = Math.min(
    calculateDuplicatePropertyTax(base, shareOfficialPrice, leviedPropertyTax, property.ratioInfo.ratio, yearConfig),
    grossTax,
  );
  // 세액공제는 재산세 중복분을 뺀 산출세액에 적용한다(제9조제5항).
  const beforeCredit = grossTax - propertyTaxDeduction;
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
    grossTax,
    propertyTaxDeduction,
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
  if (!isSpouseJointOneHome(state)) return null;
  const sum = (tax) => tax.afterCredit + tax.ruralSpecialTax;
  const share = Math.min(Math.max(state.ownershipShareRate, 0), 100) / 100;
  const separate = sum(calculateComprehensiveTax(state, yearConfig, state.officialPrice * share))
    + sum(calculateComprehensiveTax(state, yearConfig, state.officialPrice * (1 - share)));
  const single = sum(calculateComprehensiveTax({ ...state, ownershipType: "single" }, yearConfig, state.officialPrice));
  return { separate, single };
}

/** 세부담상한을 켜고 전년도 재산세를 넣었을 때만 적용한다. 전년도 종부세가 비어 있으면 0원으로 본다. */
function usesTaxBurdenCap(state) {
  return Boolean(state.applyTaxBurdenCap) && state.previousYearPropertyTax > 0;
}

/**
 * 주택 재산세 세부담상한. 2024년에 없어졌지만 그 전에 재산세가 과세된 주택은 2028년까지 종전대로 적용한다
 * (지방세법 부칙 제19230호 제15조, 종전 제122조 각 호: 공시가격별 105·110·130%).
 */
function capPropertyTax(state, yearConfig, propertyTax) {
  if (!usesTaxBurdenCap(state) || !state.taxedBefore2024) return propertyTax;
  const { rate } = yearConfig.propertyTaxBurdenCaps.find((item) => item.maxOfficialPrice === null || state.officialPrice <= item.maxOfficialPrice);
  return Math.min(propertyTax, state.previousYearPropertyTax * rate / 100);
}

/**
 * 종부세 세부담상한(종합부동산세법 제10조, 같은 법 시행령 제5조): 재산세 + 종부세가 전년도 합계의 150%를 넘으면 넘는 만큼 종부세에서 뺀다.
 * 지방교육세·농어촌특별세·도시지역분은 비교에 넣지 않는다.
 */
function capComprehensiveTax(state, yearConfig, propertyTax, comprehensiveTax) {
  if (!usesTaxBurdenCap(state)) return comprehensiveTax;
  const previousTotal = state.previousYearPropertyTax + (state.previousYearComprehensiveTax || 0);
  const limit = previousTotal * yearConfig.comprehensiveTaxBurdenCapRate / 100;
  return Math.min(comprehensiveTax, Math.max(limit - propertyTax, 0));
}

export function calculateHoldingTax(state, yearConfig) {
  const shareOfficialPrice = Math.max(state.officialPrice * state.ownershipShareRate / 100, 0);
  const property = calculatePropertyTax(state, yearConfig);
  const uncappedPropertyTax = Math.max(property.tax * state.ownershipShareRate / 100, 0);
  const propertyTax = capPropertyTax(state, yearConfig, uncappedPropertyTax);
  const localEducationTax = propertyTax * yearConfig.localEducationTaxRate / 100;

  const comprehensive = calculateComprehensiveTax(state, yearConfig, shareOfficialPrice, propertyTax);
  const comprehensiveTax = capComprehensiveTax(state, yearConfig, propertyTax, comprehensive.afterCredit);
  const propertyTaxCapReduction = uncappedPropertyTax - propertyTax;
  const comprehensiveTaxCapReduction = comprehensive.afterCredit - comprehensiveTax;
  const ruralSpecialTax = comprehensiveTax * yearConfig.ruralSpecialTaxRate / 100;
  const totalHoldingTax = propertyTax + localEducationTax + comprehensiveTax + ruralSpecialTax;

  // 공제 절감액에 상한으로 줄어든 금액이 섞이지 않게 공제 전 세액에도 같은 상한을 적용한다.
  const noCreditTotal = propertyTax + localEducationTax
    + capComprehensiveTax(state, yearConfig, propertyTax, comprehensive.beforeCredit) * (1 + yearConfig.ruralSpecialTaxRate / 100);

  return {
    yearConfig,
    shareOfficialPrice,
    propertyRatioInfo: property.ratioInfo,
    /** 지분을 나누기 전 주택 전체 과세표준 */
    propertyTaxBase: property.base,
    propertyTax,
    localEducationTax,
    deduction: comprehensive.deduction,
    comprehensiveThreshold: comprehensive.threshold,
    comprehensiveRatio: comprehensive.ratio,
    comprehensiveBase: comprehensive.base,
    comprehensiveGrossTax: comprehensive.grossTax,
    propertyTaxDeduction: comprehensive.propertyTaxDeduction,
    comprehensiveBeforeCredit: comprehensive.beforeCredit,
    seniorCredit: comprehensive.senior,
    holdingCredit: comprehensive.holding,
    totalCreditRate: comprehensive.totalCreditRate,
    creditAmount: comprehensive.creditAmount,
    creditAmountCapped: comprehensive.creditAmountCapped,
    comprehensiveAfterCredit: comprehensive.afterCredit,
    /** 세부담상한까지 적용한 최종 종부세 */
    comprehensiveTax,
    propertyTaxCapReduction,
    comprehensiveTaxCapReduction,
    ruralSpecialTax,
    totalHoldingTax,
    capApplied: propertyTaxCapReduction > 0 || comprehensiveTaxCapReduction > 0,
    noCreditTotal,
    isSpouseJoint: isSpouseJointOneHome(state),
    creditSavingAmount: Math.max(noCreditTotal - totalHoldingTax, 0),
    isComprehensiveTaxTarget: comprehensive.base > 0,
    comprehensiveEntryPrice: comprehensive.threshold / Math.max(state.ownershipShareRate / 100, 0.01),
    effectiveTaxRate: shareOfficialPrice > 0 ? totalHoldingTax / shareOfficialPrice * 100 : 0,
  };
}
