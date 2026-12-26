// 업종별 성과급 비교 10종이 함께 쓰는 세후 계산식 (DOM 없음).
// 성과급은 연봉 위에 얹히는 소득이라, 연봉만 받을 때와 성과급까지 받을 때의 세금·4대보험 차이를 공제액으로 본다.
import { estimateBonusNet } from "./payroll-estimate-2026-core.js";

/** manualRate(0~0.6)를 주면 그 비율로, 아니면 세금·4대보험 차이로 계산한다. */
export function bonusAfterTax(annualSalary, grossBonus, manualRate = null) {
  const gross = Math.max(0, Number(grossBonus) || 0);
  if (manualRate !== null) {
    const rate = Math.min(0.6, Math.max(0, manualRate));
    return { deduction: gross * rate, net: gross * (1 - rate), rate };
  }
  const { net } = estimateBonusNet({ annualSalary: Math.max(0, Number(annualSalary) || 0), bonus: gross });
  return { deduction: gross - net, net, rate: gross > 0 ? (gross - net) / gross : 0 };
}

/** 안내 표: 연봉별로 성과급 1,000만원에서 빠지는 비율 */
export const deductionTable = (salaries, bonus = 10_000_000) =>
  salaries.map((salary) => ({ salary, rate: bonusAfterTax(salary, bonus).rate }));
