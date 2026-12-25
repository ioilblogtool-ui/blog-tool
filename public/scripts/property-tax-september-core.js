// 9월 재산세 계산식 (DOM 없음). 화면 스크립트와 빌드 시 기본값·예시표가 함께 쓴다.
// 근거: 지방세법 §111·§111의2·§112·§151, 시행령 §109 / 금천구청 재산세 안내(key=199)
const HOUSING_GENERAL = [[0, 0, 0.001], [60_000_000, 60_000, 0.0015], [150_000_000, 195_000, 0.0025], [300_000_000, 570_000, 0.004]];
const HOUSING_SPECIAL = [[0, 0, 0.0005], [60_000_000, 30_000, 0.001], [150_000_000, 120_000, 0.002], [300_000_000, 420_000, 0.0035]];
const LAND = {
  aggregate: [[0, 0, 0.002], [50_000_000, 100_000, 0.003], [100_000_000, 250_000, 0.005]],
  separate: [[0, 0, 0.002], [200_000_000, 400_000, 0.003], [1_000_000_000, 2_800_000, 0.004]],
  farmland: [[0, 0, 0.0007]],
  specialGeneral: [[0, 0, 0.002]],
  specialHighRate: [[0, 0, 0.04]],
};
export const SPECIAL_RATE_PRICE_LIMIT = 900_000_000; // 1세대 1주택 특례세율 상한(공시가격)
export const URBAN_RATE = 0.0014; // 재산세 도시지역분
export const EDUCATION_RATE = 0.2; // 지방교육세 (도시지역분을 뺀 재산세의 20%)

function progressive(base, brackets) {
  if (base <= 0) return 0;
  const [from, tax, rate] = brackets.filter(([min]) => base > min).pop();
  return Math.round(tax + (base - from) * rate);
}

// 2026년 공정시장가액비율: 1세대 1주택 43·44·45%, 그 외 60%
export function fairMarketRatio(price, singleHome) {
  if (!singleHome) return 60;
  if (price <= 300_000_000) return 43;
  return price <= 600_000_000 ? 44 : 45;
}

export const calcLandTax = (base, type) => progressive(base, LAND[type] || LAND.specialGeneral);

/** fairMarketValueRatio·localEducationTax 가 null 이면 자동으로 계산한다. */
export function calcSeptember(input) {
  const { mode } = input;
  const single = input.useSingleHomeSpecialRate;
  const ratio = input.fairMarketValueRatio ?? fairMarketRatio(input.housingPublicPrice, single);
  const specialRateApplied = single && input.housingPublicPrice <= SPECIAL_RATE_PRICE_LIMIT;
  const housingTaxBase = (input.housingPublicPrice * ratio) / 100;
  const annualHousingTax = progressive(housingTaxBase, specialRateApplied ? HOUSING_SPECIAL : HOUSING_GENERAL);

  let septemberHousingTax = 0;
  let landPropertyTax = 0;
  let urbanTax = 0;
  let educationBase = 0;
  if (mode === "manual") {
    septemberHousingTax = input.manualHousingTax;
    landPropertyTax = input.manualLandTax;
  } else {
    if (mode === "july" && !input.paidAllInJuly) {
      septemberHousingTax = input.julyHousingAmount;
      // 총 납부액에는 지방교육세·도시지역분이 이미 들어 있다. 본세만 입력했을 때만 지방교육세를 더한다.
      if (input.julyInputBasis === "baseTax") educationBase += septemberHousingTax;
    }
    if (mode === "house") {
      septemberHousingTax = Math.round(annualHousingTax / 2);
      educationBase += septemberHousingTax;
      if (input.includeUrbanTax) urbanTax += (housingTaxBase * URBAN_RATE) / 2;
    }
    if (mode === "land" || input.includeLandTax) {
      landPropertyTax = calcLandTax(input.landTaxBase, input.landTaxType);
      educationBase += landPropertyTax;
      if (input.includeUrbanTax) urbanTax += input.landTaxBase * URBAN_RATE;
    }
  }
  urbanTax = Math.round(urbanTax);
  const educationTax = input.localEducationTax ?? Math.round(educationBase * EDUCATION_RATE);
  const extraTax = urbanTax + educationTax + input.regionalResourceFacilityTax;
  return {
    ratio, specialRateApplied, housingTaxBase, annualHousingTax, septemberHousingTax, landPropertyTax,
    urbanTax, educationTax, extraTax,
    septemberTotal: Math.max(0, septemberHousingTax + landPropertyTax + extraTax - input.taxCreditAmount),
  };
}
