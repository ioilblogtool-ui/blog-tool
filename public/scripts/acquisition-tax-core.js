// 부동산 취득세 세율·부가세 계산식 (DOM 없음)
const SIX_EOK = 600_000_000;
const NINE_EOK = 900_000_000;

function normalRate(price) {
  if (price <= SIX_EOK) return 0.01;
  if (price <= NINE_EOK) return 0.01 + ((price - SIX_EOK) / (NINE_EOK - SIX_EOK)) * 0.02;
  return 0.03;
}

export function acquisitionRate(input) {
  // 농지는 매매 3%·상속 2.3%, 그 외 비주택은 매매 4%·상속 2.8% (지방세법 §11①)
  if (input.propertyType !== "housing") {
    const isFarmland = input.propertyType === "farmland";
    if (input.acquisitionType === "inherit") return { rate: isFarmland ? 0.023 : 0.028, kind: "nonHousingInherit" };
    if (input.acquisitionType === "gift") return { rate: 0.035, kind: "nonHousingGift" };
    return { rate: isFarmland ? 0.03 : 0.04, kind: "nonHousingBuy" };
  }

  if (input.acquisitionType === "inherit") return { rate: 0.028, kind: "inherit" };

  if (input.acquisitionType === "gift") {
    const standardPrice = input.giftAppraisalPrice || input.price;
    if (input.isAdjusted && standardPrice >= 300_000_000) return { rate: 0.12, kind: "giftHeavy" };
    return { rate: 0.035, kind: "gift" };
  }

  if (input.houseCountAfter >= 4) return { rate: 0.12, kind: "heavy12" };
  if (input.houseCountAfter === 3) return { rate: input.isAdjusted ? 0.12 : 0.08, kind: input.isAdjusted ? "heavy12" : "heavy8" };
  if (input.houseCountAfter === 2 && input.isAdjusted) return { rate: 0.08, kind: "heavy8" };
  return { rate: normalRate(input.price), kind: "normal" };
}

export function surtaxes(input, rateInfo, acquisitionTax) {
  const isHousing = input.propertyType === "housing";
  const isOver85 = isHousing && input.area > 85;
  const isHeavy8 = rateInfo.kind === "heavy8";
  const isHeavy12 = rateInfo.kind === "heavy12" || rateInfo.kind === "giftHeavy";

  if (isHeavy12) {
    return {
      localEducationTax: input.price * 0.004,
      localEducationBasis: "취득가액 × 0.4%",
      ruralSpecialTax: isOver85 ? input.price * 0.01 : 0,
      ruralBasis: isOver85 ? "취득가액 × 1.0%" : "85㎡ 이하 주택은 0원",
    };
  }

  if (isHeavy8) {
    return {
      localEducationTax: input.price * 0.004,
      localEducationBasis: "취득가액 × 0.4%",
      ruralSpecialTax: isOver85 ? input.price * 0.006 : 0,
      ruralBasis: isOver85 ? "취득가액 × 0.6%" : "85㎡ 이하 주택은 0원",
    };
  }

  // 주택 유상거래(1~3%)는 지방교육세 = 취득세 × 10% (지방세법 §151①1호 가목 단서: 세율 × 50% × 20%)
  if (rateInfo.kind === "normal") {
    return {
      localEducationTax: acquisitionTax * 0.1,
      localEducationBasis: "취득세 × 10%",
      ruralSpecialTax: isOver85 ? input.price * 0.002 : 0,
      ruralBasis: isOver85 ? "취득가액 × 0.2%" : "85㎡ 이하 주택은 0원",
    };
  }

  // 증여·상속·비주택: 지방교육세 = 취득가액 × (세율 − 2%) × 20%, 농어촌특별세 = 취득가액 × 0.2%
  const eduRate = Math.max(0, rateInfo.rate - 0.02) * 0.2;
  const hasRural = !isHousing || isOver85;
  return {
    localEducationTax: input.price * eduRate,
    localEducationBasis: `취득가액 × ${Number((eduRate * 100).toFixed(2))}%`,
    ruralSpecialTax: hasRural ? input.price * 0.002 : 0,
    ruralBasis: hasRural ? "취득가액 × 0.2%" : "85㎡ 이하 주택은 0원",
  };
}

export function calcAcquisitionTax(input) {
  const rateInfo = acquisitionRate(input);
  const acquisitionTax = input.price * rateInfo.rate;
  const extra = surtaxes(input, rateInfo, acquisitionTax);
  return { ...rateInfo, acquisitionTax, ...extra, totalTax: acquisitionTax + extra.localEducationTax + extra.ruralSpecialTax };
}
