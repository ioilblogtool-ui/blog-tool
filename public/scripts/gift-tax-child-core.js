// 자녀 증여세 계산식 (DOM 없음). 세율·신고세액공제는 증여세 계산기와 같은 모듈을 쓴다.
import { progressiveGiftTax, SELF_REPORT_CREDIT_RATE } from "./gift-tax-core.js";

export const MINOR_BASIC_DEDUCTION = 20_000_000;
export const ADULT_BASIC_DEDUCTION = 50_000_000;
export const MARRIAGE_BIRTH_MAX_DEDUCTION = 100_000_000;
export const ADULT_AGE = 19;

const addYears = (date, years) => {
  const next = new Date(date);
  next.setFullYear(next.getFullYear() + years);
  return next;
};
const parseDay = (value) => {
  const [y, m, d] = String(value || "").split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};

// 혼인: 혼인신고일 전후 2년. 출산: 출생일부터 2년(출생 전에는 적용되지 않음). 상증세법 §53의2
export function isMarriageEligible(dateStr, today = new Date()) {
  const day = parseDay(dateStr);
  return Boolean(day) && today >= addYears(day, -2) && today < addYears(day, 2);
}
export function isBirthEligible(dateStr, today = new Date()) {
  const day = parseDay(dateStr);
  return Boolean(day) && today >= day && today < addYears(day, 2);
}

/**
 * 10년 합산과세: 이전 증여를 더해 누진세율을 적용하고, 이전 증여분 산출세액을 뺀다.
 * usedDeduction 은 이전 증여에서 이미 쓴 혼인·출산 공제다. 이전 증여분에서만 빼고 이번 한도를 그만큼 줄인다.
 */
export function calcChildGiftTax({ age, giftAmount, priorGift = 0, eligible = false, usedDeduction = 0 }) {
  const gift = Math.max(0, giftAmount);
  const prior = Math.max(0, priorGift);
  const basicDeduction = age < ADULT_AGE ? MINOR_BASIC_DEDUCTION : ADULT_BASIC_DEDUCTION;
  const usedAdditional = Math.min(Math.max(0, usedDeduction), MARRIAGE_BIRTH_MAX_DEDUCTION, prior);
  const priorAfterAdditional = prior - usedAdditional;
  const priorBase = Math.max(0, priorAfterAdditional - basicDeduction);
  const basicLeft = Math.max(0, basicDeduction - priorAfterAdditional);
  const basicApplied = Math.min(gift, basicLeft);
  const additionalLeft = MARRIAGE_BIRTH_MAX_DEDUCTION - Math.min(Math.max(0, usedDeduction), MARRIAGE_BIRTH_MAX_DEDUCTION);
  const additionalApplied = eligible ? Math.min(gift - basicApplied, additionalLeft) : 0;
  const taxBase = priorBase + gift - basicApplied - additionalApplied;
  const total = progressiveGiftTax(taxBase);
  const priorTax = progressiveGiftTax(priorBase).tax;
  const calculatedTax = Math.max(0, total.tax - priorTax);
  const reportCredit = Math.floor(calculatedTax * SELF_REPORT_CREDIT_RATE);
  return {
    basicDeduction, basicApplied, additionalApplied, priorBase, taxBase, rate: total.rate,
    totalTax: total.tax, priorTax, calculatedTax, reportCredit, finalTax: calculatedTax - reportCredit,
  };
}
