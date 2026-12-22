// 2026년 공무원 급여 계산. 일반직 리포트와 계산기, 경찰·소방 화면이 함께 쓴다.
import { PAYROLL_2026, annualDeterminedIncomeTax } from "./payroll-estimate-2026-core.js";

export const MEAL_ALLOWANCE = 160_000; // 정액급식비(비과세)
export const HOLIDAY_BONUS_RATE = 0.6; // 명절휴가비, 설·추석 각각
export const SPOUSE_ALLOWANCE = 40_000; // 가족수당 배우자
const PUBLIC_PENSION_RATE = 0.09;

/** 가족수당 자녀분(월). 첫째 5만, 둘째 8만, 셋째부터 12만 원. @param {number} count 자녀 수 */
export function childAllowance(count) {
  return (count >= 1 ? 50_000 : 0) + (count >= 2 ? 80_000 : 0) + Math.max(0, count - 2) * 120_000;
}

/** 정근수당 지급률(%). 1월과 7월에 각각 지급한다. @param {number} years 근무연수 */
export function longevityPercent(years) {
  if (years >= 10) return 50;
  if (years >= 5) return years * 5;
  return years >= 2 ? 20 : 10;
}

/** 정근수당 가산금(월). @param {number} years 근무연수 */
export function longevityAddon(years) {
  if (years >= 25) return 130_000;
  if (years >= 20) return 110_000;
  if (years >= 15) return 80_000;
  if (years >= 10) return 60_000;
  return years >= 5 ? 50_000 : 30_000;
}

/** @param {number} value */
const floor10 = (value) => Math.floor(Math.round(value) / 10) * 10;

/**
 * 공무원 월 세후 추정. 공무원연금 9%, 건강보험, 장기요양, 소득세(본인 1인), 지방소득세를 뺀다.
 * @param {number} taxable 과세 월급
 * @param {number} nonTaxable 비과세 월급
 */
export function publicServantMonthlyNet(taxable, nonTaxable = 0) {
  const health = floor10(taxable * PAYROLL_2026.healthRate);
  const insurance = floor10(taxable * PUBLIC_PENSION_RATE) + health + floor10(health * PAYROLL_2026.longTermCareOnHealth);
  const incomeTax = floor10(annualDeterminedIncomeTax(taxable * 12, insurance * 12) / 12);
  return taxable + nonTaxable - insurance - incomeTax - floor10(incomeTax * PAYROLL_2026.localTaxRate);
}

/**
 * 봉급에 매달 나오는 수당과 명절휴가비·정근수당을 더한 월급과 연봉.
 * 시간외근무수당, 성과상여금, 관리업무수당은 넣지 않는다.
 * @param {{ base: number, support: number, years: number, extra?: number }} input extra는 가족수당 같은 월 추가액(과세)
 */
export function publicServantPay({ base, support, years, extra = 0 }) {
  const addon = longevityAddon(years);
  const taxable = base + support + addon + extra;
  const monthlyGross = taxable + MEAL_ALLOWANCE;
  const holidayBonus = base * HOLIDAY_BONUS_RATE * 2;
  const longevityBonus = (base * longevityPercent(years) * 2) / 100;
  const bonus = holidayBonus + longevityBonus;
  return {
    addon,
    monthlyGross,
    monthlyNet: publicServantMonthlyNet(taxable, MEAL_ALLOWANCE),
    holidayBonus,
    longevityBonus,
    annualGross: monthlyGross * 12 + bonus,
    annualNet: publicServantMonthlyNet(taxable + bonus / 12, MEAL_ALLOWANCE) * 12,
  };
}
