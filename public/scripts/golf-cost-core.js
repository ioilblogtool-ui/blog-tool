// 골프 비용 계산식. 화면(golf-monthly-cost-calculator)과 scripts/check-golf-cost.mjs 가 같이 쓴다.

/** 월 유지비와 항목별 금액 */
export function calculateMonthlyCost(s) {
  const perRound = s.greenFee + (s.hasCaddy ? s.caddyFee : 0) + (s.hasCart ? s.cartFee : 0) + s.mealCost + s.transportPerRound;
  const rounding = s.roundingCount * perRound;
  const practice = s.practiceType === "monthly" ? s.practiceMonthly
    : s.practiceType === "session" ? s.practiceSessionCount * s.practiceSessionPrice : 0;
  const equipment = s.clubPrice / Math.max(1, s.clubYears) / 12 + s.consumables + s.shoesAnnual / 12;
  const breakdown = [
    { label: "라운딩", monthly: rounding },
    { label: "연습장", monthly: practice },
    { label: "장비·소모품", monthly: equipment },
    { label: "골프웨어", monthly: s.apparelAnnual / 12 },
    { label: "스크린·보험", monthly: s.screenCount * s.screenPrice + s.insurance },
  ];
  const total = breakdown.reduce((sum, item) => sum + item.monthly, 0);
  return { perRound, total, annual: total * 12, allInPerRound: s.roundingCount > 0 ? total / s.roundingCount : null, breakdown };
}

const RESALE = {
  base: (m) => m.resalePrice,
  noLoss: (m) => m.membershipPrice,
  loss30: (m) => m.membershipPrice * 0.7,
};

/** 회원권과 퍼블릭 비교. 매각 손실은 한 번만 생기므로 누적 비용의 출발점에 더한다. */
export function compareMembership(m, scenario = "base") {
  const holdingYears = Math.max(1, Math.round(m.holdingYears));
  const rounds = m.roundingPerMonth * m.activeMonths;
  const weekend = m.weekendPercent / 100;
  const publicGreenFee = m.weekdayGreenFee * (1 - weekend) + m.weekendGreenFee * weekend;
  const onSite = m.caddyFee + m.cartFee;
  const resaleLoss = m.membershipPrice - RESALE[scenario](m);
  const fixedAnnual = m.annualFee + (m.membershipPrice * m.interestPercent) / 100;
  const memberAnnual = rounds * (m.memberGreenFee + onSite) + fixedAnnual;
  const publicAnnual = rounds * (publicGreenFee + onSite);

  const years = Array.from({ length: holdingYears }, (_, i) => ({
    year: i + 1,
    member: resaleLoss + memberAnnual * (i + 1),
    public: publicAnnual * (i + 1),
  }));
  const last = years[years.length - 1];

  // 연 고정비를 1회당 아끼는 그린피로 나누면 본전이 되는 연간 횟수. 그린피가 싸지 않으면 구할 수 없다.
  const savingPerRound = publicGreenFee - m.memberGreenFee;
  const fixedWithLoss = fixedAnnual + resaleLoss / holdingYears;
  const breakEvenRounds = savingPerRound > 0 ? Math.max(0, Math.ceil(fixedWithLoss / savingPerRound)) : null;

  return {
    rounds, publicGreenFee, holdingYears, years, breakEvenRounds, publicAnnual,
    memberTotal: last.member,
    publicTotal: last.public,
    memberAnnual: last.member / holdingYears,
    memberPerRound: rounds > 0 ? last.member / holdingYears / rounds : null,
    publicPerRound: rounds > 0 ? publicAnnual / rounds : null,
    saving: last.public - last.member,
  };
}

/** 취미 총비용 = 초기 비용 + 월 비용 × 12 × 년. 골프는 월 비용에 장비값이 들어 있어 초기 비용을 더하지 않는다. */
export const hobbyTotal = (hobby, years) => (hobby.isGolf ? 0 : hobby.initialCost) + hobby.monthlyAvg * 12 * years;
