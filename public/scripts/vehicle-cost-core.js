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

export const EV_ACQUISITION_CUT = 1_400_000; // 취득세 감면 한도. 2026-12-31 등록분까지
export const evAcquisitionTax = (priceWon) => Math.max(0, priceWon * 0.07 - EV_ACQUISITION_CUT);

/** 전기차가 앞선 뒤 끝까지 앞서는 첫 해. 중간에 다시 역전되면 그 뒤를 본다. 없으면 null */
export function lastingBreakEven(evYearly, iceYearly) {
  let year = null;
  evYearly.forEach((ev, i) => {
    if (ev > iceYearly[i]) year = null;
    else if (year === null) year = i + 1;
  });
  return year;
}

const EV_KM_PER_KWH = 6;

/** 전기차·내연기관 장기 비용. 입력과 결과 모두 만원 단위 */
export function longTermCost(s, subsidies) {
  const rate = evSubsidyRate(s.evPrice * 10_000);
  const region = subsidies.local[s.region] ?? 0;
  const national = Math.round(subsidies.nationalMax * rate);
  const local = Math.round(region * rate);
  const evNetPrice = s.evPrice - national - local;
  const evTax = evAcquisitionTax(s.evPrice * 10_000) / 10_000;
  const iceTax = s.icePrice * 0.07;
  const kwh = s.annualKm / EV_KM_PER_KWH;
  const evAnnualCharge = (kwh * (s.homeChargePct * s.homeChargeRate + (100 - s.homeChargePct) * s.publicChargeRate)) / 100 / 10_000;
  const iceFuel = s.iceFuelEff > 0 ? (s.annualKm / s.iceFuelEff) * s.iceFuelPrice / 10_000 : 0;
  const evCarTax = EV_ANNUAL_TAX / 10_000;
  const evYearly = [];
  const iceYearly = [];
  for (let y = 1; y <= s.holdYears; y += 1) {
    const battery = s.includeBatteryReplace && y >= 10 ? 1000 : 0;
    evYearly.push(evNetPrice + evTax + (evAnnualCharge + s.evInsuranceAnnual + s.evMaintenanceAnnual + evCarTax) * y + battery);
    iceYearly.push(s.icePrice + iceTax + (iceFuel + s.iceInsuranceAnnual + s.iceMaintenanceAnnual) * y + carTaxTotal(s.iceCc, y) / 10_000);
  }
  return {
    national, local, evNetPrice, evTax, iceTax, evAnnualCharge, iceFuel, evYearly, iceYearly,
    evCarTax: evCarTax * s.holdYears,
    iceCarTax: carTaxTotal(s.iceCc, s.holdYears) / 10_000,
    breakEven: lastingBreakEven(evYearly, iceYearly),
  };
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
