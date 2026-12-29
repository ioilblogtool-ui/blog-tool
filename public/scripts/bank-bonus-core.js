// 은행 성과급 계산식 (DOM 없음). 성과급 = 월 기본급 × 지급률 + 정액
/** 언론이 은행원 월 기본급을 추산할 때 쓰는 횟수: 12개월 + 설·추석·1월·7월 */
export const PAY_COUNT = 16;

/** 월 기본급을 모를 때 쓰는 추정값. 만 원 단위로 반올림한다 */
export const estimateBase = (salary) => Math.round(Math.max(0, salary) / PAY_COUNT / 10_000) * 10_000;

/** @param {{ base: number, rate: number, flat?: number }} input base·flat 은 원, rate 는 % */
export const bankBonus = ({ base, rate, flat = 0 }) => Math.round((base * rate) / 100) + flat;
