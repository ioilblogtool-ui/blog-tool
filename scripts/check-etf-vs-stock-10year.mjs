// ETF vs 개별주 10년 비교의 값과 다른 리포트와의 일치 검사.   npm run build && node scripts/check-etf-vs-stock-10year.mjs
import { readFileSync } from "node:fs";
import { YEARS, assetRows, priceMultiple, report, usEtfRows } from "../src/data/etfVsDirectStock10Year2026.ts";
import { samsungStock2016Vs2026 as samsungReport } from "../src/data/samsungStock2016Vs2026.ts";

const html = readFileSync(new URL("../dist/reports/etf-vs-direct-stock-10year-2026/index.html", import.meta.url), "utf8");
const text = html.match(/<main[\s\S]*<\/main>/)[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const errors = [];

for (const row of assetRows) {
  if (row.yearEnds.length !== YEARS.length) errors.push(`${row.name} 연말 종가 개수가 다름`);
  // 배당을 더하면 주가만보다 크고, 세금을 떼면 줄어든다
  if (!(priceMultiple(row) < row.total && row.afterTax < row.total)) errors.push(`${row.name} 배당·세금 배수의 크기가 이상함`);
  const { rate, peakPrice, lowPrice } = row.drop;
  if (Math.abs((lowPrice / peakPrice - 1) * 100 - rate) > 0.06) errors.push(`${row.name} 하락폭이 고점·저점과 다름`);
}
for (const row of usEtfRows) if (!(row.endPrice / row.startPrice < row.total && row.afterTax < row.total)) errors.push(`${row.name} 배수의 크기가 이상함`);
// 같은 종목을 다룬 삼성전자 리포트와 값이 같아야 한다
const samsung = assetRows.find((row) => row.id === "samsung").yearEnds;
samsungReport.yearPoints.forEach(({ year, priceKrw }, i) => { if (samsung[i] !== priceKrw) errors.push(`삼성전자 ${year}년 종가가 삼성전자 리포트와 다름`); });

for (const want of ["2억 6,353만원", "2억 9,972만원", "3,779만원", "6,534만원", "1,059만원", "26.35배", "0.42배", "-67.5%", "55.3%", "2.06배"])
  if (!text.includes(want)) errors.push(`"${want}" 없음`);
for (const old of ["132.6", "315.4", "세후 단순 추정", "CAGR", "MDD", "코어", "NaN", "undefined"]) if (text.includes(old)) errors.push(`옛 문구 "${old}"`);
if (report.title.length > 50 || !report.title.includes("2026")) errors.push(`제목 ${report.title.length}자`);
if (report.description.length < 80 || report.description.length > 120) errors.push(`설명 ${report.description.length}자`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
