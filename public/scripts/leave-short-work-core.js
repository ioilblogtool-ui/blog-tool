// 육아휴직·육아기 근로시간 단축의 남은 기간과 12개월 현금흐름 (DOM 없음)
// 근거: 남녀고용평등법 §19·§19의2④, 고용보험법 시행령 §95·§95의3
import { leavePayForMonth } from "./parental-leave-pay-core.js";

export const SHORT_BASE_MONTHS = 12;
export const SHORT_MAX_MONTHS = 36;
const LEAVE_BASE_MONTHS = 12; // 2배 가산은 §19② 본문의 1년에만 적용된다(추가 6개월은 제외)

/** 단축 가능 기간 = 12개월 + 기본 육아휴직 1년 중 쓰지 않은 기간 × 2, 최대 36개월 */
export function shortWorkMaxMonths(leaveUsed) {
  return Math.min(SHORT_BASE_MONTHS + Math.max(LEAVE_BASE_MONTHS - leaveUsed, 0) * 2, SHORT_MAX_MONTHS);
}

/** 이미 쓴 개월 수를 이어서 센 n번째 달의 육아휴직 급여 */
export function leavePay(wage, monthNumber, householdType) {
  return leavePayForMonth(wage, monthNumber, householdType === "SINGLE_PARENT").pay;
}

/** 육아기 근로시간 단축 급여 기준액 (고용보험법 시행령 §104의2, 2026년 1월부터) */
export const SHORT_PAY = { firstTenCap: 2_500_000, extraCap: 1_600_000, minBase: 500_000 };

/**
 * 단축근무 한 달 급여. 상한과 하한은 최종 금액이 아니라 구간별 기준액에 적용한 뒤 단축시간 비율을 곱한다.
 * companyPay 를 주면 시간 비례 대신 회사가 안내한 월급을 쓴다.
 */
export function shortWorkPay({ wage, before, after, companyPay: givenPay = null }) {
  const hours = Math.max(before, 1);
  const reducedHours = Math.max(hours - after, 0);
  const firstTenHours = Math.min(reducedHours, 10);
  const extraHours = Math.max(reducedHours - 10, 0);
  const companyPay = givenPay ?? wage * (Math.min(after, hours) / hours);
  const base = (raw, cap) => (wage > 0 ? Math.min(Math.max(raw, SHORT_PAY.minBase), cap) : 0);
  const supportFirstBase = base(wage, SHORT_PAY.firstTenCap);
  const supportExtraBase = base(wage * 0.8, SHORT_PAY.extraCap);
  const supportFirst = supportFirstBase * (firstTenHours / hours);
  const supportExtra = supportExtraBase * (extraHours / hours);
  // 시행령 §104의4: 회사 지급액과 급여의 합이 월 통상임금을 넘으면 초과분을 급여에서 뺀다.
  const before104 = supportFirst + supportExtra;
  const supportReduction = Math.min(Math.max(companyPay + before104 - wage, 0), before104);
  const governmentSupport = before104 - supportReduction;
  const estimatedMonthlyTotal = companyPay + governmentSupport;
  return {
    reducedHours, firstTenHours, extraHours, companyPay,
    supportFirstBase, supportFirst, supportFirstHitCap: wage > supportFirstBase,
    supportExtraBase, supportExtra, supportExtraHitCap: wage * 0.8 > supportExtraBase,
    supportReduction, governmentSupport, estimatedMonthlyTotal,
    deltaVsOriginal: estimatedMonthlyTotal - wage,
  };
}

const pad = (n) => String(n).padStart(2, "0");
/** 만 age세 생일 전날 (만 8세 이하 = 9세 생일 전날까지) */
export function dayBeforeBirthday(birth, age) {
  const [y, m, d] = String(birth || "").split("-").map(Number);
  if (!y || !m || !d) return "-";
  const date = new Date(Date.UTC(y + age, m - 1, d - 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

const DAY = 86_400_000;
const toTime = (iso) => {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  const time = Date.UTC(y, m - 1, d);
  return y && m && d && new Date(time).getUTCDate() === d ? time : null;
};
const toIso = (time) => new Date(time).toISOString().slice(0, 10);
export const addDays = (iso, days) => toIso(toTime(iso) + days * DAY);
/** n개월 뒤 같은 날. 그 달에 같은 날이 없으면 말일 */
export function addMonths(iso, months) {
  const [y, m, d] = iso.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return toIso(Date.UTC(y, m - 1 + months, Math.min(d, lastDay)));
}

export const SHORT_WORK_RULES = { noticeDays: 30, minBenefitDays: 30, claimFromMonths: 1, claimUntilMonths: 12 };

/**
 * 단축 시작일·종료일로 회사 신청 마감일과 급여 신청 기간을 구한다.
 * 남녀고용평등법 §19의2·§19의4②, 시행령 §15①, 고용보험법 §73조의2①②
 */
export function shortWorkSchedule({ start, end, birth }) {
  if (toTime(start) == null || toTime(end) == null || toTime(end) < toTime(start)) return null;
  const days = Math.round((toTime(end) - toTime(start)) / DAY) + 1;
  const lastChildDay = dayBeforeBirthday(birth, 13);
  return {
    days,
    companyDeadline: addDays(start, -SHORT_WORK_RULES.noticeDays),
    claimFrom: addMonths(start, SHORT_WORK_RULES.claimFromMonths),
    claimUntil: addMonths(end, SHORT_WORK_RULES.claimUntilMonths),
    oneMonth: toTime(end) >= toTime(addMonths(start, 1)) - DAY,
    enoughForBenefit: days >= SHORT_WORK_RULES.minBenefitDays,
    childAgeOk: lastChildDay === "-" ? null : start <= lastChildDay,
  };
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
