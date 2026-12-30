// 6+6 부모육아휴직제 계산식 (DOM 없음). 고용보험법 시행령 제95조의3.
// 특례 상한표는 "부모가 육아휴직을 사용한 기간이 각각 N개월인 경우"로 나뉜다.
// "자녀의 출생 후 18개월이 될 때까지" 부모가 모두 휴직해야 한다. 함께 쓰든 차례로 쓰든 같다.
// 두 사람의 사용 개월이 다르면 함께 채운 개월 수(짧은 쪽, 최대 6개월)까지만 특례를 적용한다.
import { LEAVE_PAY_MIN, leavePayForMonth } from "./parental-leave-pay-core.js";

export const SPECIAL_CAPS = [2_500_000, 2_500_000, 3_000_000, 3_500_000, 4_000_000, 4_500_000];

export const allowedLeaveMonths = (mother, father) => (mother >= 3 && father >= 3 ? 18 : 12);
export const specialMonths = (mother, father) => Math.min(mother, father, SPECIAL_CAPS.length);

export function payForMonth(monthlyWage, month, specialUntil) {
  if (!(monthlyWage > 0)) return 0;
  if (month <= specialUntil) return Math.max(LEAVE_PAY_MIN, Math.min(monthlyWage, SPECIAL_CAPS[month - 1]));
  return leavePayForMonth(monthlyWage, month).pay;
}

function leaveTotal(monthlyWage, months, specialUntil) {
  const monthly = Array.from({ length: months }, (_, i) => payForMonth(monthlyWage, i + 1, specialUntil));
  return { total: monthly.reduce((sum, pay) => sum + pay, 0), monthly, effectiveMonths: months };
}

export function calcSixPlusSix({ motherWage, fatherWage, motherMonths, fatherMonths, childAgeMonths }) {
  const extensionMonths = allowedLeaveMonths(motherMonths, fatherMonths);
  const specialEligible = childAgeMonths < 18 && motherMonths > 0 && fatherMonths > 0;
  const specialUntil = specialEligible ? specialMonths(motherMonths, fatherMonths) : 0;
  const mother = Math.min(motherMonths, extensionMonths);
  const father = Math.min(fatherMonths, extensionMonths);
  return {
    extensionMonths,
    specialEligible,
    specialUntil,
    motherSpecial: leaveTotal(motherWage, mother, specialUntil),
    fatherSpecial: leaveTotal(fatherWage, father, specialUntil),
    motherNormal: leaveTotal(motherWage, mother, 0),
    fatherNormal: leaveTotal(fatherWage, father, 0),
  };
}
