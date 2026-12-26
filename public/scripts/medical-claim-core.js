// 실손 청구 환급액 계산식 (DOM 없음). 화면과 scripts/check-welfare-utility-calculators.mjs 가 함께 쓴다.
// 통원은 "정률 자기부담과 최소 공제금액 중 큰 금액"을 묶음마다 한 번만 뺀다.
//   1세대: 급여·비급여·약제비를 합쳐 정액 공제
//   2·3세대: 급여와 비급여를 합쳐 한 번, 약제비는 따로 한 번
//   4·5세대: 급여(약제비 포함)와 비급여를 각각 한 번

/** 건강보험이 적용된 외래 진료비 중 환자 부담 비율 */
export const PATIENT_SHARE = { clinic: 0.3, hospital: 0.4, general: 0.5, tertiary: 0.6 };
export const INPATIENT_SHARE = 0.2;

function splitDeductible(items, minimum) {
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const byRate = items.reduce((sum, item) => sum + item.amount * item.rate, 0);
  const deductible = Math.min(total, Math.max(minimum, byRate));
  return items.map((item) => ({
    ...item,
    deductible: total === 0 ? 0 : byRate >= minimum ? item.amount * item.rate : (deductible * item.amount) / total,
  }));
}

export function calcMedicalClaim(input, gen) {
  const outpatient = input.visitType === "outpatient";
  const share = outpatient ? PATIENT_SHARE[input.hospitalType] ?? PATIENT_SHARE.clinic : INPATIENT_SHARE;
  const coveredRate = outpatient && gen.usesNhiRate ? Math.max(input.coveredRate, share) : input.coveredRate;
  const covered = { key: "covered", amount: input.coveredFee * share, rate: coveredRate };
  const nonCovered = { key: "nonCovered", amount: input.nonCoveredFee, rate: input.nonCoveredRate };
  const medicine = { key: "medicine", amount: input.medicineFee, rate: coveredRate };
  const min = (value) => (outpatient ? value : 0);
  const visitMinimum = gen.outpatientMin[input.hospitalType] ?? gen.outpatientMin.clinic;

  let groups;
  if (gen.grouping === "all") groups = [[[covered, nonCovered, medicine], min(visitMinimum)]];
  else if (gen.grouping === "visit") groups = [[[covered, nonCovered], min(visitMinimum)], [[medicine], min(gen.medicineMin)]];
  else groups = [[[covered, medicine], min(visitMinimum)], [[nonCovered], min(gen.nonCoveredMin)]];

  const byKey = {};
  groups.flatMap(([items, minimum]) => splitDeductible(items, minimum)).forEach((item) => {
    byKey[item.key] = { ...item, refund: Math.max(0, item.amount - item.deductible) };
  });
  const totalRefund = byKey.covered.refund + byKey.nonCovered.refund + byKey.medicine.refund;
  const totalPaid = covered.amount + nonCovered.amount + medicine.amount;
  return { ...byKey, visitMinimum: min(visitMinimum), totalRefund, totalPaid, selfPay: totalPaid - totalRefund };
}

/**
 * 청구 때문에 잃는 미청구 할인.
 * 직전 2년 동안 보험금을 받지 않으면 다음 1년 보험료를 깎아 준다. 청구하면 지금까지 쌓은 기간이 사라지므로
 * 그 개월 수만큼 할인이 늦어진다고 본다. 이미 2년을 채웠으면 2년치 할인을 잃는다.
 */
export function lostNoClaimDiscount({ monthlyPremium, discountRate, monthsElapsed }, period) {
  return monthlyPremium * discountRate * Math.min(period, Math.max(0, monthsElapsed));
}
