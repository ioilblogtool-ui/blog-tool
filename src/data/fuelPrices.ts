// scripts/update-fuel-prices.mjs 가 쓰는 파일. 손으로 고치지 않는다.
// 한국석유공사 오피넷 전국 월평균 판매가 (원/L)
export const FUEL_FETCHED_AT = "2026-12-27";

/** [월, 보통휘발유, 자동차용 경유, 자동차용 부탄(LPG)] */
export const FUEL_MONTHS: [month: string, gasoline: number, diesel: number, lpg: number][] = [
  ["2025-11", 1718.14, 1619.1, 998.34],
  ["2025-12", 1740.2, 1650.49, 998.12],
  ["2026-01", 1704.38, 1600.08, 998.22],
  ["2026-02", 1688.6, 1587.26, 998.03],
  ["2026-03", 1836.41, 1828.92, 1011.67],
  ["2026-04", 1986.07, 1979.31, 1039.03],
  ["2026-05", 2011.23, 2005.71, 1089.49],
  ["2026-06", 2004.67, 1998.65, 1107.27],
  ["2026-07", 1882.41, 1867.87, 1134.28],
  ["2026-08", 1863.23, 1846.57, 1100.33],
  ["2026-09", 1858.48, 1843.62, 1097.11],
  ["2026-10", 1856.51, 1842.66, 1143.45],
  ["2026-11", 1854.67, 1841.44, 1177.59],
];

const [month, gasoline, diesel, lpg] = FUEL_MONTHS[FUEL_MONTHS.length - 1];
const round = (price: number) => Math.round(price / 10) * 10;

/** 계산기 기본값. 마지막 달 평균을 10원 단위로 반올림한다. */
export const FUEL_PRICE = { gasoline: round(gasoline), diesel: round(diesel), lpg: round(lpg) };
/** 예: 2026년 11월 */
export const FUEL_MONTH_LABEL = `${month.slice(0, 4)}년 ${Number(month.slice(5))}월`;
export const FUEL_SOURCE = `${FUEL_MONTH_LABEL} 전국 평균(한국석유공사 오피넷)`;
