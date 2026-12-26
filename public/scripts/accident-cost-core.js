// 자동차 사고 보험처리·현금처리 비교 (DOM 없음)
export function compareAccidentCost({ repairCost, deductible, annualPremium, surchargeRate, period }) {
  const annualSurcharge = annualPremium * surchargeRate;
  const insuranceTotal = deductible + annualSurcharge * period;
  const diff = repairCost - insuranceTotal;
  const saving = Math.abs(diff);
  // 할증이 끝난 해부터는 추가 보험료가 더 쌓이지 않는다.
  const rows = Array.from({ length: Math.max(period, 3) }, (_, i) => {
    const insuranceCumul = deductible + annualSurcharge * Math.min(i + 1, period);
    return { year: i + 1, insuranceCumul, cashTotal: repairCost, diff: repairCost - insuranceCumul };
  });
  return {
    verdict: saving < 100_000 ? "close" : diff < 0 ? "cash" : "insurance",
    saving,
    breakEven: insuranceTotal,
    insuranceTotal,
    cashTotal: repairCost,
    annualSurcharge,
    period,
    rows,
  };
}
