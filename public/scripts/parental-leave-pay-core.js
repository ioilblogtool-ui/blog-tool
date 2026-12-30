// 육아휴직 급여 공용 계산 모듈 (DOM 없음)
// - 브라우저: /scripts/parental-leave-pay.js 가 import
// - 빌드 시: src/pages/tools/parental-leave-pay.astro 가 예시표 생성에 import
// 2025년 이후 육아휴직 급여 기준 (고용보험법 시행령 §95①, 한부모는 §95의3③)
//   1~3개월: 통상임금 100%, 상한 월 250만원 (한부모 300만원)
//   4~6개월: 통상임금 100%, 상한 월 200만원
//   7개월~ : 통상임금 80%,  상한 월 160만원
//   모든 구간 하한 월 70만원, 사후지급금 없이 휴직 중 전액 지급

export const LEAVE_PAY_MIN = 700_000;
export const SINGLE_PARENT_FIRST_CAP = 3_000_000;

export const LEAVE_PAY_PHASES = [
  { untilMonth: 3, rate: 1.0, cap: 2_500_000, ratioLabel: "100%" },
  { untilMonth: 6, rate: 1.0, cap: 2_000_000, ratioLabel: "100%" },
  { untilMonth: Infinity, rate: 0.8, cap: 1_600_000, ratioLabel: "80%" },
];

export function allowedLeaveMonths(extensionType) {
  return extensionType === "NONE" ? 12 : 18;
}

/** monthNumber 번째 달(1부터)의 육아휴직 급여. 한부모는 첫 3개월 상한이 300만원 */
export function leavePayForMonth(monthlyWage, monthNumber, singleParent = false) {
  const phase = LEAVE_PAY_PHASES.find((p) => monthNumber <= p.untilMonth);
  const cap = singleParent && phase === LEAVE_PAY_PHASES[0] ? SINGLE_PARENT_FIRST_CAP : phase.cap;
  const base = Math.max(0, monthlyWage) * phase.rate;
  let pay = Math.min(base, cap);
  let status = pay < base ? "cap" : "none";
  if (monthlyWage > 0 && pay < LEAVE_PAY_MIN) {
    pay = LEAVE_PAY_MIN;
    status = "min";
  }
  return { pay, cap, ratio: phase.ratioLabel, status, capped: status === "cap" };
}

/** months 개월 사용 시 월별 급여와 합계 */
export function estimateLeavePay(monthlyWage, months, singleParent = false) {
  const rows = [];
  let total = 0;
  for (let m = 1; m <= months; m += 1) {
    const r = leavePayForMonth(monthlyWage, m, singleParent);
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

/** 1주(7일)·2주(14일) 단기 육아휴직. 한 달을 30일로 보고 날짜만큼 나눈 추정 */
export function shortLeaveMonth(monthlyWage, days, usedMonths = 0, singleParent = false) {
  const wage = Math.max(0, monthlyWage);
  const leavePay = (leavePayForMonth(wage, Math.floor(usedMonths) + 1, singleParent).pay * days) / 30;
  const companyPay = (wage * (30 - days)) / 30;
  const total = companyPay + leavePay;
  return { leavePay, companyPay, total, change: total - wage };
}

/** 2026년까지 태어난 아이의 월 부모급여(0세 100만, 1세 50만원)와 아동수당 10만원. 가정보육 기준 */
export function childSupportForAge(ageMonths) {
  return (ageMonths < 12 ? 1_000_000 : ageMonths < 24 ? 500_000 : 0) + 100_000;
}

/** 휴직을 시작한 달부터 window 개월 동안 가구 통장에 들어오는 돈 */
export function householdFlow({ wage, takerNet, spouseNet, leaveMonths, singleParent = false, childAge = 0, includeSupport = true, savings = 0 }, window = 24) {
  const usual = takerNet + spouseNet;
  let left = savings;
  let savingsMonths = 0;
  let shortfall = 0;
  const rows = Array.from({ length: window }, (_, i) => {
    const month = i + 1;
    const onLeave = month <= leaveMonths;
    const own = onLeave ? leavePayForMonth(wage, month, singleParent).pay : takerNet;
    const support = includeSupport ? childSupportForAge(childAge + i) : 0;
    const total = own + spouseNet + support;
    const change = total - usual;
    if (onLeave) {
      const need = Math.max(0, -change);
      shortfall += need;
      if (left >= need && savingsMonths === i) {
        left -= need;
        savingsMonths = month;
      }
    }
    return { month, onLeave, own, spouse: spouseNet, support, total, change };
  });
  return { rows, usual, shortfall, savingsMonths, total: rows.reduce((sum, row) => sum + row.total, 0) };
}
