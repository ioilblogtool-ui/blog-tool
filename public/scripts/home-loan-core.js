// 주택 구입 대출·취득세·중개보수 계산식 (DOM 없음)
// 소득 대비 집값 부담 계산기와 내집마련 자금 계산기가 함께 쓴다.
// 근거: 2025. 6. 27.·10. 15. 대책, 금융위원회 스트레스 DSR(지방 0.75%p는 2027. 6. 30.까지), 지방세법 §11·§13의2
export const REGIONS = {
  regulated: { label: "규제지역", hint: "서울·경기 12곳", ltv: { first: 70, none: 40, one: 0, two_plus: 0 }, stress: 3, capped: true },
  metro: { label: "수도권 비규제지역", hint: "그 외 수도권", ltv: { first: 70, none: 70, one: 0, two_plus: 0 }, stress: 3, capped: true },
  local: { label: "지방 비규제지역", hint: "수도권 밖", ltv: { first: 80, none: 70, one: 60, two_plus: 60 }, stress: 0.75, capped: false },
};
export const OWNERSHIPS = {
  first: "생애최초",
  none: "무주택 (기존 집 처분 조건 포함)",
  one: "1주택 (추가 구입)",
  two_plus: "2주택 이상 (추가 구입)",
};
const LEGACY_REGIONS = { overheated: "regulated", unregulated: "local" }; // 예전 공유 링크
export const regionKey = (value) => (REGIONS[value] ? value : LEGACY_REGIONS[value] || "regulated");

export const getLtv = (region, ownership) => REGIONS[region].ltv[ownership] ?? 0;

/** 수도권·규제지역 주담대 총액 한도 */
export function policyLimit(region, price) {
  if (!REGIONS[region].capped) return Infinity;
  if (price <= 1_500_000_000) return 600_000_000;
  return price <= 2_500_000_000 ? 400_000_000 : 200_000_000;
}

/** 수도권·규제지역 주담대 만기는 30년까지 */
export const effectiveTerm = (region, years) => (REGIONS[region].capped ? Math.min(years, 30) : years);

/** 취득세 + 지방교육세. 중과(8%·12%)의 지방교육세는 0.4%, 생애최초는 12억원 이하에서 200만원까지 감면 */
export function acquisitionTax(price, ownership, region) {
  const regulated = region === "regulated";
  if (ownership === "two_plus") return price * (regulated ? 0.124 : 0.084);
  if (ownership === "one" && regulated) return price * 0.084;
  const eok = price / 100_000_000;
  const rate = eok <= 6 ? 1 : eok <= 9 ? (eok * 2) / 3 - 3 : 3;
  const tax = (price * rate * 1.1) / 100;
  return ownership === "first" && eok <= 12 ? Math.max(tax - 2_000_000, 0) : tax;
}

/** 매매 중개보수 상한 */
export function brokerageFee(price) {
  if (price < 50_000_000) return Math.min(price * 0.006, 250_000);
  if (price < 200_000_000) return Math.min(price * 0.005, 800_000);
  if (price < 900_000_000) return price * 0.004;
  if (price < 1_200_000_000) return price * 0.005;
  return price * (price < 1_500_000_000 ? 0.006 : 0.007);
}

export function monthlyPayment(loan, annualRate, years) {
  if (loan <= 0) return 0;
  const r = annualRate / 1200;
  const n = years * 12;
  return r === 0 ? loan / n : (loan * r) / (1 - (1 + r) ** -n);
}

/** DSR 한도 안에서 빌릴 수 있는 금액. 심사할 때는 금리에 스트레스 금리를 더한다. */
export function dsrLoanLimit({ income, existingDebtAnnual = 0, dsr, rate, term, region }) {
  const monthly = Math.max(income * dsr - existingDebtAnnual, 0) / 12;
  const unit = monthlyPayment(1, rate + REGIONS[region].stress, effectiveTerm(region, term));
  return monthly / unit;
}

/** 매매가 하나에 대한 대출 한도와 필요 현금. loanCap 은 DSR 한도 */
export function fundsFor(price, { region, ownership, loanCap = Infinity }) {
  const ltv = getLtv(region, ownership);
  const limits = { LTV: (price * ltv) / 100, "대출 총액 한도": policyLimit(region, price), DSR: loanCap };
  const maxLoan = Math.min(...Object.values(limits));
  const limitedBy = Object.keys(limits).find((key) => limits[key] === maxLoan);
  const tax = acquisitionTax(price, ownership, region);
  const brokerage = brokerageFee(price);
  const selfFund = price - maxLoan;
  return { price, ltv, maxLoan, limitedBy, tax, brokerage, selfFund, requiredCash: selfFund + tax + brokerage };
}

/** 가진 현금으로 살 수 있는 가장 높은 매매가를 찾는다 (필요 현금은 매매가에 따라 늘어난다) */
export function affordable(input) {
  const loanCap = dsrLoanLimit(input);
  let lo = 0;
  let hi = 20_000_000_000;
  for (let i = 0; i < 60; i += 1) {
    const mid = (lo + hi) / 2;
    if (fundsFor(mid, { ...input, loanCap }).requiredCash <= input.cash) lo = mid;
    else hi = mid;
  }
  const result = fundsFor(Math.floor(lo / 10_000 + 1e-6) * 10_000, { ...input, loanCap });
  const term = effectiveTerm(input.region, input.term);
  const monthly = monthlyPayment(result.maxLoan, input.rate, term);
  return {
    ...result, term, monthly, dsrLoanLimit: loanCap,
    pir: input.income > 0 ? result.price / input.income : 0,
    monthlyBurden: input.income > 0 ? (monthly / (input.income / 12)) * 100 : 0,
  };
}
