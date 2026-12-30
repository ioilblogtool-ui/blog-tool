// 자동차 세금·보조금·구매 방식 계산식 (DOM 없음)

/** 비영업용 승용차 자동차세 연 세액(원). 지방세법 제127조. 3년째부터 해마다 5%, 최대 50% 줄어든다. */
export function annualCarTax(cc, ageYear = 1) {
  const perCc = cc <= 1000 ? 80 : cc <= 1600 ? 140 : 200;
  const discount = Math.min(0.5, Math.max(0, ageYear - 2) * 0.05);
  return Math.round(cc * perCc * (1 - discount) * 1.3); // 지방교육세 30% 포함
}

/** 새 차를 years 년 타는 동안 내는 자동차세 합계 */
export const carTaxTotal = (cc, years) => Array.from({ length: years }, (_, i) => annualCarTax(cc, i + 1)).reduce((sum, tax) => sum + tax, 0);

export const EV_ANNUAL_TAX = 130_000; // 전기차는 정액 10만원 + 교육세 3만원

/** 차 가격에 따른 전기차 보조금 지급 비율 (2026년) */
export const evSubsidyRate = (priceWon) => (priceWon < 53_000_000 ? 1 : priceWon < 85_000_000 ? 0.5 : 0);

// 만원. 2026년 중·대형 전기 승용차 상한. 서울 시비는 국비+시비 최대 754만원에서 국비를 뺀 값이다.
export const EV_SUBSIDY_MAX = { national: 580, seoul: 174 };

/** 차 가격(만원)에 맞춘 보조금 상한(만원) */
export function evSubsidyCap(priceMan) {
  const rate = evSubsidyRate(priceMan * 10_000);
  return { national: Math.round(EV_SUBSIDY_MAX.national * rate), local: Math.round(EV_SUBSIDY_MAX.seoul * rate) };
}

// 전기차 취득세 감면 한도. 2026년 140만원 → 2027년 90만원 → 2028~2029년 70만원 (지방세특례제한법 개정안, 2026-12-29 국회 의결)
export const EV_ACQUISITION_CUT = 900_000;
export const evAcquisitionTax = (priceWon) => Math.max(0, priceWon * 0.07 - EV_ACQUISITION_CUT);

/** 내연기관차 취득세. 1,000cc 미만은 경차로 보고 4%에서 75만원까지 뺀다 (지방세특례제한법 제67조, 2027년 말까지) */
export const iceAcquisitionTax = (priceWon, cc) => (cc < 1000 ? Math.max(0, priceWon * 0.04 - 750_000) : priceWon * 0.07);

/** 전기차가 앞선 뒤 끝까지 앞서는 첫 해. 중간에 다시 역전되면 그 뒤를 본다. 없으면 null */
export function lastingBreakEven(evYearly, iceYearly) {
  let year = null;
  evYearly.forEach((ev, i) => {
    if (ev > iceYearly[i]) year = null;
    else if (year === null) year = i + 1;
  });
  return year;
}

const BATTERY_YEAR = 10; // 배터리를 바꾸는 해

/**
 * 전기차와 내연기관차를 years 년 탈 때 드는 돈. 가격·보조금·보험료·정비비·결과는 만원, 단가는 원.
 * slowPct 는 완속으로 충전하는 비율(%)
 */
export function evVsIceCost(s, years) {
  const fuelEv = s.evEff > 0 ? (s.km / s.evEff) * (s.slowPct * s.slowRate + (100 - s.slowPct) * s.fastRate) / 100 / 10_000 : 0;
  const fuelIce = s.iceEff > 0 ? (s.km / s.iceEff) * s.fuelPrice / 10_000 : 0;
  const pack = (price, acquisition, carTax, fuel, maintenance, insurance, battery) => ({
    price, acquisition, carTax, fuel, maintenance, insurance, battery,
    total: price + acquisition + carTax + fuel + maintenance + insurance + battery,
  });
  const ev = pack(
    Math.max(0, s.evPrice - s.national - s.local), evAcquisitionTax(s.evPrice * 10_000) / 10_000, EV_ANNUAL_TAX * years / 10_000,
    fuelEv * years, s.evMaintenance * years, s.evInsurance * years, years >= BATTERY_YEAR ? s.battery : 0,
  );
  const ice = pack(
    s.icePrice, iceAcquisitionTax(s.icePrice * 10_000, s.cc) / 10_000, carTaxTotal(s.cc, years) / 10_000,
    fuelIce * years, s.iceMaintenance * years, s.iceInsurance * years, 0,
  );
  return { ev, ice, saving: ice.total - ev.total, annualFuel: { ev: fuelEv, ice: fuelIce } };
}

/** 해마다 누적 비용과 전기차가 끝까지 앞서기 시작하는 해 */
export function evVsIceYears(s, horizon) {
  const rows = Array.from({ length: horizon }, (_, i) => evVsIceCost(s, i + 1));
  return { rows, breakEven: lastingBreakEven(rows.map((r) => r.ev.total), rows.map((r) => r.ice.total)) };
}

// ── 리스·할부·현금 비교 ───────────────────────────────────────────────

const TAX_RATE = 0.25;
const DEPRECIATION_CAP = 800; // 업무용 승용차 감가상각비 연 한도(만원)

/**
 * 같은 기간을 탄 뒤 차를 팔거나(할부·현금) 반납(리스)한다고 보고 실제로 쓴 돈을 비교한다. 만원 단위.
 * 낸 돈에 붙는 기회비용은 세 방식 모두 같은 금리의 단리로 계산한다.
 */
export function comparePurchase(s, years = s.holdYears) {
  const months = years * 12;
  const opp = s.cashOppRate / 100 / 12;
  const business = s.buyerType === "business";
  // 보유 기간이 끝날 때 가치가 residualPct 가 되도록 해마다 같은 비율로 떨어진다.
  const residual = s.carPrice * Math.pow(Math.max(0.01, s.residualPct / 100), years / s.holdYears);
  const depreciation = Math.min(s.carPrice, Math.min(s.carPrice / 5, DEPRECIATION_CAP) * years);
  // 팔 때 장부가보다 비싸게 받으면 그 차액은 이익으로 잡힌다.
  const ownedDeduction = depreciation - (residual - (s.carPrice - depreciation));

  const deposit = (s.carPrice * s.leaseDepositPct) / 100;
  const leasePaid = s.leaseMonthly * months;
  const annualLease = s.leaseMonthly * 12;
  const leaseTax = business ? (Math.min(annualLease * 0.93, DEPRECIATION_CAP) + annualLease * 0.07) * years * TAX_RATE : 0;
  const leaseOpp = deposit * opp * months + s.leaseMonthly * opp * ((months * (months - 1)) / 2);

  const down = (s.carPrice * s.instDownPct) / 100;
  const rate = s.instRate / 100 / 12;
  const term = Math.max(1, s.instTerm || 1);
  let balance = s.carPrice - down;
  const payment = rate > 0 ? (balance * rate) / (1 - Math.pow(1 + rate, -term)) : balance / term;
  let interest = 0;
  let instOpp = down * opp * months;
  for (let m = 1; m <= Math.min(months, term); m += 1) {
    const monthInterest = balance * rate;
    interest += monthInterest;
    balance -= payment - monthInterest;
    instOpp += payment * opp * (months - m);
  }
  const instTax = business ? (ownedDeduction + interest) * TAX_RATE : 0;
  const cashOpp = s.carPrice * opp * months;
  const cashTax = business ? ownedDeduction * TAX_RATE : 0;

  const pack = (paid, back, opportunityCost, taxSaving, extra = {}) => ({ paid, back, opportunityCost, taxSaving, total: paid - back + opportunityCost - taxSaving, ...extra });
  return {
    lease: pack(deposit + leasePaid, deposit, leaseOpp, leaseTax),
    inst: pack(s.carPrice + interest, residual, instOpp, instTax, { interest, payment }),
    cash: pack(s.carPrice, residual, cashOpp, cashTax),
  };
}
