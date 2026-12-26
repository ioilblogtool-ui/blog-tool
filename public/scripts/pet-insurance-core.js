// 펫보험·비보험 비용 비교 (DOM 없음)
// 예방접종·정기검진은 보험이 보장하지 않는다. 보장 한도는 기대값이 아니라 그해 실제 진료비에 적용한다.

const paid = (bill, d) => Math.min(bill, d.coverageLimit) * d.coverageRate;

/** 응급이 해마다 emergencyProb 확률로 일어날 때의 연간 기대 비용. emergencies 를 주면 기간 전체에서 그 횟수만 일어난 것으로 본다. */
export function comparePetInsurance(d, emergencies = null) {
  const years = Math.max(1, d.analysisYears);
  const premium = d.monthlyPremium * 12;
  const calm = { bill: d.annualTreatment, covered: paid(d.annualTreatment, d) };
  const bad = { bill: d.annualTreatment + d.emergencyCost, covered: paid(d.annualTreatment + d.emergencyCost, d) };
  const share = emergencies === null ? d.emergencyProb : emergencies / years;
  const mix = (key) => calm[key] * (1 - share) + bad[key] * share;
  const noInsuranceAnnual = d.annualRoutine + mix("bill");
  const insuranceAnnual = premium + noInsuranceAnnual - mix("covered");
  const coveredOnce = bad.covered - calm.covered;
  return {
    insuranceAnnual,
    noInsuranceAnnual,
    insuranceCum: Array.from({ length: years }, (_, i) => insuranceAnnual * (i + 1)),
    noInsuranceCum: Array.from({ length: years }, (_, i) => noInsuranceAnnual * (i + 1)),
    coveredOnce,
    premiumYears: premium > 0 ? coveredOnce / premium : null,
    saving: (noInsuranceAnnual - insuranceAnnual) * years,
  };
}
