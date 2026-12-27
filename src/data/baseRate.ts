// scripts/update-base-rate.mjs 가 쓰는 파일. 손으로 고치지 않는다.
// 출처: 한국은행 기준금리 추이 https://www.bok.or.kr/portal/singl/baseRate/list.do?dataSeCd=01&menuNo=200643
export const BASE_RATE_CHECKED_AT = "2026-12-27";

/** [바뀐 날, 기준금리(%)] 오래된 순 */
export const BASE_RATE_CHANGES: [date: string, rate: number][] = [
  ["2023-01-13", 3.5],
  ["2024-10-11", 3.25],
  ["2024-11-28", 3],
  ["2025-02-25", 2.75],
  ["2025-05-29", 2.5],
  ["2026-07-16", 2.75],
  ["2026-08-27", 3],
  ["2026-11-26", 3.25],
];

const korean = (date: string) => `${date.slice(0, 4)}년 ${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`;
const [previous, latest] = BASE_RATE_CHANGES.slice(-2);

/** 지금 기준금리(%) */
export const BASE_RATE = latest[1];
/** 직전 기준금리(%) */
export const BASE_RATE_PREVIOUS = previous[1];
/** 마지막으로 바뀐 날. 예: 2026-11-26 */
export const BASE_RATE_DATE = latest[0];
/** 예: 2026년 11월 26일 */
export const BASE_RATE_DATE_LABEL = korean(latest[0]);
/** 예: 3.25% */
export const BASE_RATE_LABEL = `${latest[1].toFixed(2)}%`;
/** 예: 2026년 11월 26일에 3.00%에서 3.25%로 올랐 — 뒤에 '습니다', '지만' 을 붙인다 */
export const BASE_RATE_CHANGE_TEXT = `${korean(latest[0])}에 ${previous[1].toFixed(2)}%에서 ${latest[1].toFixed(2)}%로 ${latest[1] > previous[1] ? "올랐" : "내렸"}`;
