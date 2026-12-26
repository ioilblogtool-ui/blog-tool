// 영유아 정부지원금 월 지급액 (DOM 없음). 화면과 scripts/check-pay-family-calculators.mjs 가 함께 쓴다.
// rules 는 src/data/babyGovernmentSupport.ts 에서 온다. 금액은 원.

export const isCapitalArea = (region) => ["서울", "경기", "인천"].includes(region);

/** 자녀 한 명의 월 지원 항목 */
export function monthlySupportItems({ age, care, region }, rules) {
  const items = [];
  const add = (label, amount, method) => amount > 0 && items.push({ label, amount, method });
  const parental = rules.parentalBenefit[age] || 0;
  // 유치원은 3세부터 다닌다. 그 전 나이는 가정양육으로 계산한다.
  const effectiveCare = care === "kindergarten" && age !== "age3to5" ? "home" : care;

  if (effectiveCare === "daycare") {
    const fee = rules.daycareSubsidy[age] || 0;
    add("보육료 지원", fee, "바우처");
    add("부모급여 차액", parental - fee, "현금");
  } else if (effectiveCare === "kindergarten") {
    add("유아학비 지원", rules.kindergartenSubsidy[age] || 0, "바우처");
  } else {
    add("부모급여", parental, "현금");
    // 가정양육수당은 24개월부터라 부모급여와 겹치지 않는다.
    add("가정양육수당", rules.homeCare[age] || 0, "현금");
  }
  if (rules.childAllowanceAges.includes(age)) {
    add("아동수당", isCapitalArea(region) ? rules.childAllowance.capital : rules.childAllowance.nonCapital, "현금");
  }
  return items;
}

export const monthlySupportTotal = (child, rules) => monthlySupportItems(child, rules).reduce((sum, item) => sum + item.amount, 0);

export const formatManwon = (won) => `${(Math.round(won / 1000) / 10).toLocaleString("ko-KR")}만원`;
