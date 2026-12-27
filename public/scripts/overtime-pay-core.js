// 야근수당 계산 (DOM 없음)
// - 브라우저: /scripts/overtime-pay-calculator.js
// - 빌드 시: src/pages/tools/overtime-pay-calculator.astro 예시표
import { estimateBonusNet } from "./payroll-estimate-2026-core.js";

/** 월 통상임금 = 기본급 + 매달 고정수당 + 연간 정기상여 ÷ 12 (2024-12-19 대법원 전원합의체 판결 이후 기준) */
export const monthlyOrdinaryWage = ({ basePay, fixedAllowance = 0, annualBonus = 0 }) => basePay + fixedAllowance + annualBonus / 12;

/**
 * 연장·야간·휴일 수당. 5인 미만 사업장(isUnder5)은 근로기준법 제56조 가산이 없다.
 * 세후는 매달 같은 수당을 받는다고 보고 늘어나는 세금과 4대보험을 뺀 추정값이다.
 */
export function calcOvertimePay({ basePay, fixedAllowance = 0, annualBonus = 0, scheduledHours = 209, overtimeHours = 0, nightHours = 0, holidayUnder8 = 0, holidayOver8 = 0, isUnder5 = false, year = "2026" }) {
  const ordinaryWage = monthlyOrdinaryWage({ basePay, fixedAllowance, annualBonus });
  const hourlyWage = scheduledHours > 0 ? ordinaryWage / scheduledHours : 0;
  const addRate = isUnder5 ? 0 : 0.5;
  const holiday2Rate = isUnder5 ? 1 : 2;
  const overtimePay = hourlyWage * (1 + addRate) * overtimeHours;
  const nightPay = hourlyWage * addRate * nightHours;
  const holidayPayUnder8 = hourlyWage * (1 + addRate) * holidayUnder8;
  const holidayPayOver8 = hourlyWage * holiday2Rate * holidayOver8;
  const totalGross = overtimePay + nightPay + holidayPayUnder8 + holidayPayOver8;
  const totalNet = totalGross > 0 ? estimateBonusNet({ annualSalary: ordinaryWage * 12, bonus: totalGross * 12, year }).net / 12 : 0;
  return {
    ordinaryWage, hourlyWage, overtimePay, nightPay, holidayPayUnder8, holidayPayOver8, totalGross, totalNet, addRate, holiday2Rate,
    // 월 연장시간 ÷ 4.345주 > 12시간. 5인 미만 사업장은 연장근로 한도(제53조)도 적용되지 않는다.
    weeklyOvertimeWarning: !isUnder5 && overtimeHours / 4.345 > 12,
  };
}
