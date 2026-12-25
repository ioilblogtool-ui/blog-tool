// 주가와 뉴스 함께 보기: 화면, 서버 함수(functions/api/stock-prices.js), 검사가 함께 쓰는 값과 계산.
export const STOCKS = {
  hynix: { name: "SK하이닉스", code: "000660" },
  samsung: { name: "삼성전자", code: "005930" },
  hyundai: { name: "현대차", code: "005380" },
  kia: { name: "기아", code: "000270" },
  kb: { name: "KB금융", code: "105560" },
  shinhan: { name: "신한지주", code: "055550" },
  hana: { name: "하나금융지주", code: "086790" },
  woori: { name: "우리금융지주", code: "316140" },
  square: { name: "SK스퀘어", code: "402340" },
  lges: { name: "LG에너지솔루션", code: "373220" },
  biologics: { name: "삼성바이오로직스", code: "207940" },
  semco: { name: "삼성전기", code: "009150" },
  samlife: { name: "삼성생명", code: "032830" },
  samct: { name: "삼성물산", code: "028260" },
  // 국내에 상장된 미국 주식 ETF. 시세를 다른 자료(증권상품시세정보)에서 받는다
  sp500: { name: "TIGER 미국S&P500", code: "360750", etf: true },
  nasdaq100: { name: "TIGER 미국나스닥100", code: "133690", etf: true },
  bigtech: { name: "TIGER 미국테크TOP10", code: "381170", etf: true },
  usai: { name: "KODEX 미국AI테크TOP10", code: "485540", etf: true },
};
// 섹터 탭. 한 종목을 여러 섹터에 넣어도 된다
export const SECTORS = {
  semi: { name: "반도체", stocks: ["hynix", "samsung"] },
  auto: { name: "자동차·로봇", stocks: ["hyundai", "kia"] },
  bank: { name: "은행", stocks: ["kb", "shinhan", "hana", "woori"] },
  // 2026-12-23 종가 기준 시가총액 순서, 우선주 제외
  top: { name: "코스피 상위 10", stocks: ["samsung", "hynix", "square", "lges", "biologics", "semco", "hyundai", "samlife", "samct", "kb"] },
  usetf: { name: "미국 주식 ETF", stocks: ["sp500", "nasdaq100", "bigtech", "usai"] },
};
export const sectorOf = (stock) => Object.keys(SECTORS).find((id) => SECTORS[id].stocks.includes(stock));
export const RANGES = { 1: 21, 3: 62, 6: 124, 12: 248 };

// 반영일 직전 거래일 종가 대비 n번째 거래일(반영일이 1일째)의 등락률. 값이 아직 없으면 null
export function returnAfter(closes, index, n) {
  const base = closes[index - 1];
  const close = closes[index + n - 1];
  return index > 0 && base > 0 && close > 0 ? (close / base - 1) * 100 : null;
}

// 여러 해의 뉴스가 쌓이므로 날짜에는 항상 연도를 붙인다
export function formatDate(date) {
  const [y, m, d] = date.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

export function formatPct(value) {
  if (value == null) return "아직 없음";
  if (Math.abs(value) < 0.05) return "0.0%";
  return `${value > 0 ? "▲" : "▼"} ${Math.abs(value).toFixed(1)}%`;
}

export function formatGap(value) {
  return value == null ? "–" : `${value >= 0 ? "+" : "−"}${Math.abs(value).toFixed(1)}%p`;
}

// 두 자료에 모두 있는 날짜만 [날짜, 종가, 코스피]로 합친다
export function joinRows(stockRows, indexRows) {
  const index = new Map(indexRows);
  return stockRows
    .filter(([date, close]) => close > 0 && index.get(date) > 0)
    .map(([date, close]) => [date, close, index.get(date)])
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
}
