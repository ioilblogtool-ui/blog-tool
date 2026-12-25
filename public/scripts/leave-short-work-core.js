// 육아휴직·육아기 근로시간 단축의 남은 기간과 12개월 현금흐름 (DOM 없음)
// 근거: 남녀고용평등법 §19·§19의2④, 고용보험법 시행령 §95·§95의3
import { leavePayForMonth } from "./parental-leave-pay-core.js";

export const SHORT_BASE_MONTHS = 12;
export const SHORT_MAX_MONTHS = 36;
const LEAVE_BASE_MONTHS = 12; // 2배 가산은 §19② 본문의 1년에만 적용된다(추가 6개월은 제외)
const SINGLE_PARENT_FIRST_CAP = 3_000_000; // 한부모 첫 3개월 상한

/** 단축 가능 기간 = 12개월 + 기본 육아휴직 1년 중 쓰지 않은 기간 × 2, 최대 36개월 */
export function shortWorkMaxMonths(leaveUsed) {
  return Math.min(SHORT_BASE_MONTHS + Math.max(LEAVE_BASE_MONTHS - leaveUsed, 0) * 2, SHORT_MAX_MONTHS);
}

/** 이미 쓴 개월 수를 이어서 센 n번째 달의 육아휴직 급여 */
export function leavePay(wage, monthNumber, householdType) {
  if (householdType === "SINGLE_PARENT" && monthNumber <= 3) {
    return Math.max(Math.min(wage, SINGLE_PARENT_FIRST_CAP), leavePayForMonth(wage, monthNumber).pay);
  }
  return leavePayForMonth(wage, monthNumber).pay;
}

const pad = (n) => String(n).padStart(2, "0");
/** 만 age세 생일 전날 (만 8세 이하 = 9세 생일 전날까지) */
export function dayBeforeBirthday(birth, age) {
  const [y, m, d] = String(birth || "").split("-").map(Number);
  if (!y || !m || !d) return "-";
  const date = new Date(Date.UTC(y + age, m - 1, d - 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** 앞으로 12개월을 휴직 → 단축근무 → 복직 순서로 채운다. shortPay: { companyPay, governmentSupport } */
export function buildTimeline({ code, wage, householdType, leaveUsed, leaveRemaining, shortUsed, plannedLeave, shortPay, months = 12 }) {
  const planned = Math.floor(Math.min(Math.max(plannedLeave, 0), leaveRemaining));
  const leaveMonths = code === "LEAVE_FIRST" ? planned : code === "MIXED" ? Math.ceil(planned / 2) : 0;
  const shortAvailable = Math.floor(Math.max(shortWorkMaxMonths(leaveUsed + leaveMonths) - shortUsed, 0));
  return Array.from({ length: months }, (_, i) => {
    const month = i + 1;
    if (month <= leaveMonths) {
      const support = leavePay(wage, Math.floor(leaveUsed) + month, householdType);
      return { month, status: "육아휴직", companyPay: 0, support, total: support };
    }
    if (shortPay && month - leaveMonths <= shortAvailable) {
      const { companyPay, governmentSupport: support } = shortPay;
      return { month, status: "단축근무", companyPay, support, total: companyPay + support };
    }
    return { month, status: "정상근무", companyPay: wage, support: 0, total: wage };
  });
}
