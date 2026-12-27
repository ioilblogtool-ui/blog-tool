// 의사 연봉 계산: 세전 연봉 ↔ 세후 월급(네트). 세금 식은 연봉 실수령액 계산기와 같다. (DOM 없음)
import { estimateSalaryNet } from "./payroll-estimate-2026-core.js?v=20261225";

export const MAX_ANNUAL_MAN = 200_000; // 20억 원
export const MAX_FAMILY = 10;

/** 세전 연봉(만 원) → 월 실수령과 공제 내역(원). family 에 보험료율 연도(year)도 함께 넣는다 */
export function fromGross(annualMan, family = {}) {
  return { annual: annualMan * 10_000, ...estimateSalaryNet(annualMan * 10_000, family) };
}

export const maxNetMan = (family = {}) => Math.floor(fromGross(MAX_ANNUAL_MAN, family).monthlyNet / 10_000);

/** 세후 월급(만 원)을 받으려면 필요한 세전 연봉. 1만 원 단위로 올림 */
export function fromNet(monthlyNetMan, family = {}) {
  const target = monthlyNetMan * 10_000;
  let low = 0;
  let high = MAX_ANNUAL_MAN;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (fromGross(mid, family).monthlyNet >= target) high = mid;
    else low = mid + 1;
  }
  return fromGross(low, family);
}
