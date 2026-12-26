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
  hanwha: { name: "한화에어로스페이스", code: "012450" },
  rotem: { name: "현대로템", code: "064350" },
  lig: { name: "LIG디펜스앤에어로스페이스", code: "079550" },
  kai: { name: "한국항공우주", code: "047810" },
  doosan: { name: "두산에너빌리티", code: "034020" },
  kepcoenc: { name: "한전기술", code: "052690" },
  kepco: { name: "한국전력", code: "015760" },
  // 국내에 상장된 ETF. 시세를 다른 자료(증권상품시세정보)에서 받고, etf 값에 맞는 안내(ETF_NOTES)를 붙인다
  sp500: { name: "TIGER 미국S&P500", code: "360750", etf: "us" },
  nasdaq100: { name: "TIGER 미국나스닥100", code: "133690", etf: "us" },
  bigtech: { name: "TIGER 미국테크TOP10", code: "381170", etf: "us" },
  usai: { name: "KODEX 미국AI테크TOP10", code: "485540", etf: "us" },
  gold: { name: "ACE KRX금현물", code: "411060", etf: "metal" },
  goldh: { name: "KODEX 골드선물(H)", code: "132030", etf: "metal" },
  silver: { name: "KODEX 은선물(H)", code: "144600", etf: "metal" },
};
export const ETF_NOTES = {
  us: {
    label: "미국 주식 ETF",
    tab: "국내에 상장된 ETF의 가격입니다. 미국 지수 자체가 아니며 원/달러 환율이 함께 반영됩니다. 미국 증시의 밤사이 움직임은 다음 한국 거래일에 나타납니다.",
    read: "ETF 가격에는 원/달러 환율과 한국 장중의 미국 지수 선물 움직임도 반영됩니다. 그래서 미국 지수의 등락률과 다를 수 있습니다.",
  },
  metal: {
    label: "금·은 ETF",
    tab: "국내에 상장된 ETF의 가격입니다. 금 현물 ETF에는 원/달러 환율이 함께 반영되고, 이름에 (H)가 붙은 선물 ETF는 환율 영향을 줄인 상품입니다. 해외의 밤사이 움직임은 다음 한국 거래일에 나타납니다.",
    read: "국제 금·은 가격은 한국 장이 닫힌 뒤에도 움직입니다. 그래서 뉴스에 나온 국제 가격의 등락률과 ETF 등락률이 다를 수 있습니다.",
  },
};
// 섹터 탭. 한 종목을 여러 섹터에 넣어도 된다
export const SECTORS = {
  semi: { name: "반도체", stocks: ["hynix", "samsung"] },
  auto: { name: "자동차·로봇", stocks: ["hyundai", "kia"] },
  bank: { name: "은행", stocks: ["kb", "shinhan", "hana", "woori"] },
  defense: { name: "방산", stocks: ["hanwha", "rotem", "lig", "kai"] },
  nuclear: { name: "원전", stocks: ["doosan", "kepcoenc", "kepco"] },
  // 2026-12-23 종가 기준 시가총액 순서, 우선주 제외
  top: { name: "코스피 상위 10", stocks: ["samsung", "hynix", "square", "lges", "biologics", "semco", "hyundai", "samlife", "samct", "kb"] },
  usetf: { name: "미국 주식 ETF", stocks: ["sp500", "nasdaq100", "bigtech", "usai"] },
  metal: { name: "금·은", stocks: ["gold", "goldh", "silver"] },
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
