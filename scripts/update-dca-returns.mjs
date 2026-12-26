// 적립식 투자 계산기의 연도별 수익률을 실제 시세로 다시 만든다.
//   node scripts/update-dca-returns.mjs 2025        (마지막으로 끝난 해)
// 미국 자산·ETF: Yahoo Finance 월별 종가와 배당 / 한국 지수·종목 가격: 네이버 금융(거래소 수정주가), 배당: Yahoo
// 환율: 미국 연준 일별 환율(FRED DEXKOUS)의 그해 마지막 값
import { writeFileSync } from "node:fs";
import { DCA_ASSET_META } from "../src/data/dcaInvestment.ts";

const END = Number(process.argv[2]);
if (!(END >= 2025 && END < new Date().getFullYear() + 1)) throw new Error("끝난 해를 적어 주세요. 예: 2025");
const START = 2005;

const SYMBOL = { SP500: "^GSPC", NASDAQ100: "^NDX", DJIA: "^DJI", RUSSELL2000: "^RUT", KOSPI: "^KS11", KOSDAQ: "^KQ11", BRKB: "BRK-B", TIGER_SP500: "360750.KS" };
// 지수 자체에는 배당이 없어, 배당 포함 지수나 그 지수를 따르는 ETF로 배당률을 구한다
const DIVIDEND_FROM = { SP500: "^SP500TR", NASDAQ100: "QQQ", DJIA: "DIA", RUSSELL2000: "^RUTTR", KOSPI: "069500.KS", KOSDAQ: null };
const KR_CODE = { ECOPROBM: "247540", ECOPRO: "086520", KRAFTON: "259960", KAKAOBANK: "323410", SHINHAN: "055550", LGE: "066570", SKT: "017670" };
const KOSDAQ_CODES = new Set(["196170", "247540", "086520", "240810", "095340", "058470", "080580"]);
// 지금 회사가 되기 전 시세를 빼려고 시작 연도를 늦춘 종목
const FIRST_YEAR = { CELLTRION: 2009, KAKAO: 2015 };

// Yahoo 배당 기록이 공시와 다른 해. SK하이닉스는 사업보고서상 2006~2009년 무배당, 2010년 주당 150원
const DIVIDEND_FIX = { SKHYNIX: { 2005: 0, 2006: 0, 2007: 0, 2008: 0, 2009: 0, 2010: 0.0065 } };

const krCode = (a) => (a.category === "STOCK_KR" ? KR_CODE[a.id] ?? a.nameEn : null);
const yahooSymbol = (a) => {
  if (SYMBOL[a.id]) return SYMBOL[a.id];
  const code = krCode(a);
  if (code) return `${code}${KOSDAQ_CODES.has(code) ? ".KQ" : ".KS"}`;
  return /^[A-Z]+$/.test(a.id) ? a.id : a.nameEn;
};
const load = async (url, parse) => {
  for (let i = 0; ; i += 1) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parse(await res.text());
    } catch (error) {
      if (i === 2) throw new Error(`${url}: ${error.message}`);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
};
/** 연도 → [12월 말 종가, 배당까지 조정한 종가] */
const yahoo = (symbol) =>
  load(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?period1=1101859200&period2=${Date.UTC(END + 1, 0, 1) / 1000}&interval=1mo&events=div%2Csplit`, (text) => {
    const r = JSON.parse(text).chart.result[0];
    const close = r.indicators.quote[0].close;
    const adjusted = r.indicators.adjclose[0].adjclose;
    const byYear = {};
    r.timestamp.forEach((t, i) => {
      const month = new Date((t + r.meta.gmtoffset + 43_200) * 1000).toISOString().slice(0, 7);
      if (month.endsWith("-12") && close[i]) byYear[month.slice(0, 4)] = [close[i], adjusted[i]];
    });
    return byYear;
  });
const naver = (code) =>
  load(`https://api.finance.naver.com/siseJson.naver?symbol=${code}&requestType=1&startTime=${START - 1}1201&endTime=${END}1231&timeframe=month`, (text) => {
    const byYear = {};
    for (const m of text.matchAll(/\["(\d{4})12\d\d",\s*[\d.]+,\s*[\d.]+,\s*[\d.]+,\s*([\d.]+)/g)) byYear[m[1]] = [Number(m[2])];
    return byYear;
  });
const change = (data, year, column) => (data[year] && data[year - 1] ? data[year][column] / data[year - 1][column] - 1 : null);
const round = (n) => Math.round(n * 10_000) / 10_000;

const result = {};
const queue = [...DCA_ASSET_META];
await Promise.all(
  Array.from({ length: 5 }, async () => {
    for (let a = queue.shift(); a; a = queue.shift()) {
      const code = krCode(a) ?? (a.category === "INDEX_KR" ? a.id : null);
      const fromYahoo = await yahoo(yahooSymbol(a));
      const price = code ? await naver(code) : fromYahoo;
      const dividendSource = a.id in DIVIDEND_FROM ? DIVIDEND_FROM[a.id] : yahooSymbol(a);
      const dividend = !dividendSource ? {} : dividendSource === yahooSymbol(a) ? fromYahoo : await yahoo(dividendSource);
      const isTotalIndex = dividendSource?.startsWith("^");
      const years = [];
      for (let y = FIRST_YEAR[a.id] ?? START; y <= END; y += 1) if (change(price, y, 0) !== null) years.push(y);
      if (!years.length || years.at(-1) !== END || years.at(-1) - years[0] + 1 !== years.length) throw new Error(`${a.id}: 빠진 해가 있음 ${years}`);
      result[a.id] = {
        from: years[0],
        price: years.map((y) => round(change(price, y, 0))),
        dividend: years.map((y) => {
          const fixed = DIVIDEND_FIX[a.id]?.[y];
          if (fixed !== undefined) return fixed;
          const total = change(dividend, y, 1);
          if (total === null) return 0;
          return Math.max(0, round(total - change(isTotalIndex ? price : dividend, y, 0)));
        }),
      };
    }
  }),
);

const fx = await load(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXKOUS&cosd=${START - 1}-12-01&coed=${END}-12-31`, (text) => {
  const byYear = {};
  for (const m of text.matchAll(/^(\d{4})-12-\d\d,([\d.]+)/gm)) if (Number(m[2]) > 0) byYear[m[1]] = Number(m[2]);
  return byYear;
});
for (let y = START - 1; y <= END; y += 1) if (!fx[y]) throw new Error(`환율 없음: ${y}`);

const lines = DCA_ASSET_META.map((a) => {
  const r = result[a.id];
  const dividend = r.dividend.some(Boolean) ? `, dividend: [${r.dividend.join(", ")}]` : "";
  return `  ${a.id}: { from: ${r.from}, price: [${r.price.join(", ")}]${dividend} },`;
});
writeFileSync(
  new URL("../src/data/dcaReturns.ts", import.meta.url),
  `// 자동 생성 파일. 직접 고치지 말고 node scripts/update-dca-returns.mjs ${END} 로 다시 만든다.
export const DCA_END_YEAR = ${END};
export const DCA_FETCHED_AT = "${new Date().toISOString().slice(0, 10)}";

/** from 해부터 해마다의 가격 수익률과 배당 수익률. 전년 말 종가 대비 */
export const DCA_RETURNS: Record<string, { from: number; price: number[]; dividend?: number[] }> = {
${lines.join("\n")}
};

/** 연말 원/달러 환율 */
export const USD_KRW_YEAR_END: Record<number, number> = {
${Object.entries(fx).map(([y, v]) => `  ${y}: ${v},`).join("\n")}
};
`,
);
console.log(`${lines.length}개 자산, ${START}~${END}년`);
