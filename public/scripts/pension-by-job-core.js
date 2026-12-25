// 직역연금(공무원·사학·군인) 월 수령액과 본인 납입액 계산 모듈 (DOM 없음, 금액 단위: 만원)
// 가정: 2026년 1월에 시작하고 소득이 지금 가치로 그대로 유지된다. 국민연금은 national-pension-core.js를 쓴다.
// 근거: 공무원연금법 제43조제4항·제67조, 부칙 제13조 / 군인연금법 제21조·제28조·제42조 / 사립학교교직원 연금법 제42조·제44조

export const START_YEAR = 2026;
/** 공무원 전체 기준소득월액 평균액 (인사혁신처고시 제2026-3호). 소득재분배 비율을 정하는 데 쓴다. */
export const CIVIL_AVERAGE_INCOME = 595;
export const CIVIL_SELF_RATE = 0.09;
export const MILITARY_SELF_RATE = 0.07;

/** 부칙 제13조제2항의 표: [공무원 평균 대비 소득 하한, 적용 비율] */
const REDISTRIBUTION = [
  [1.6, 0.8125], [1.5, 0.8333], [1.4, 0.8571], [1.3, 0.8846], [1.2, 0.9167], [1.1, 0.9545], [1.0, 1],
  [0.9, 1.0556], [0.8, 1.125], [0.7, 1.2143], [0.6, 1.3333], [0.5, 1.5], [0.4, 1.75], [0.3, 2.1667], [0, 3],
];

export function redistributionFactor(income) {
  const ratio = income / CIVIL_AVERAGE_INCOME;
  return REDISTRIBUTION.find(([min]) => ratio >= min)[1];
}

/** 재직 1년에 쌓이는 지급률(%). 2026년 1.736에서 해마다 0.004씩 내려 2035년부터 1.7 */
export function civilAccrualRate(year) {
  return year >= 2035 ? 1.7 : 1.736 - (year - 2026) * 0.004;
}

/** 공무원·사학연금 월액. 10년 미만 재직이면 연금이 없어 null */
export function civilPension(income, years) {
  if (years < 10) return null;
  const factor = redistributionFactor(income);
  let percent = 0;
  for (let i = 0; i < Math.min(36, years); i += 1) {
    const rate = civilAccrualRate(START_YEAR + i);
    const adjusted = i < 30 ? factor + (rate - 1) : rate;
    percent += Math.min(1.9, adjusted); // 개정 전 지급률 1.9%보다 많이 주지 않는다
  }
  return (income * percent) / 100;
}

/** 군인연금 월액. 20년 미만 복무면 연금 대신 퇴직일시금이라 null */
export function militaryPension(income, years) {
  if (years < 20) return null;
  return (income * Math.min(62.7, 1.9 * years)) / 100;
}

/** 본인 납입 총액 */
export function selfContribution(income, years, rate) {
  return income * rate * 12 * years;
}

/** 본인 납입 총액을 월 수령액으로 돌려받는 데 걸리는 햇수(소수 첫째 자리) */
export function paybackYears(total, monthly) {
  return Math.round((total / monthly / 12) * 10) / 10;
}
