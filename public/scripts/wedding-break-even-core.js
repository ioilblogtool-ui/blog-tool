// 결혼식 손익분기 하객 수 (DOM 없음).
/**
 * 하객이 보증인원을 넘으면 식대도 함께 늘어난다. 1인 식대가 평균 축의금 이상이면 하객이 늘어도 본전이 되지 않아 null.
 */
export function breakEvenGuests({ fixedCost, mealCost, lossRate = 0, guaranteedGuests, averageGift }) {
  if (!(averageGift > 0)) return null;
  const meal = mealCost * (1 + lossRate / 100);
  const withinGuarantee = (fixedCost + meal * guaranteedGuests) / averageGift;
  if (withinGuarantee <= guaranteedGuests) return withinGuarantee;
  return averageGift > meal ? fixedCost / (averageGift - meal) : null;
}
