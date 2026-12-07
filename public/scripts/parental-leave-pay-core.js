// 육아휴직 급여 공용 계산 모듈 (DOM 없음)
// - 브라우저: /scripts/parental-leave-pay.js 가 import
// - 빌드 시: src/pages/tools/parental-leave-pay.astro 가 예시표 생성에 import
// 2025년 이후 일반 육아휴직 급여 기준 (고용보험법 시행령 §95)
//   1~3개월: 통상임금 100%, 상한 월 250만원
//   4~6개월: 통상임금 100%, 상한 월 200만원
//   7개월~ : 통상임금 80%,  상한 월 160만원
//   모든 구간 하한 월 70만원, 사후지급금 없이 휴직 중 전액 지급

export const LEAVE_PAY_MIN = 700_000;

export const LEAVE_PAY_PHASES = [
  { untilMonth: 3, rate: 1.0, cap: 2_500_000, ratioLabel: "100%" },
  { untilMonth: 6, rate: 1.0, cap: 2_000_000, ratioLabel: "100%" },
  { untilMonth: Infinity, rate: 0.8, cap: 1_600_000, ratioLabel: "80%" },
];

export function allowedLeaveMonths(extensionType) {
  return extensionType === "NONE" ? 12 : 18;
}

/** monthNumber 번째 달(1부터)의 육아휴직 급여 */
export function leavePayForMonth(monthlyWage, monthNumber) {
  const phase = LEAVE_PAY_PHASES.find((p) => monthNumber <= p.untilMonth);
  const base = Math.max(0, monthlyWage) * phase.rate;
  let pay = Math.min(base, phase.cap);
  let status = pay < base ? "cap" : "none";
  if (monthlyWage > 0 && pay < LEAVE_PAY_MIN) {
    pay = LEAVE_PAY_MIN;
    status = "min";
  }
  return { pay, cap: phase.cap, ratio: phase.ratioLabel, status, capped: status === "cap" };
}

/** months 개월 사용 시 월별 급여와 합계 */
export function estimateLeavePay(monthlyWage, months) {
  const rows = [];
  let total = 0;
  for (let m = 1; m <= months; m += 1) {
    const r = leavePayForMonth(monthlyWage, m);
    total += r.pay;
    rows.push({ month: m, ...r });
  }
  return {
    rows,
    total,
    average: months > 0 ? total / months : 0,
    replacementRate: monthlyWage > 0 && months > 0 ? total / months / monthlyWage : 0,
    cappedCount: rows.filter((r) => r.status === "cap").length,
    minCount: rows.filter((r) => r.status === "min").length,
  };
}
