// 한국은행 기준금리 변경 기록을 받아 src/data/baseRate.ts 를 새로 쓴다. 금리가 바뀌었으면 sitemap 의 lastmod 도 고친다.
//   node scripts/update-base-rate.mjs      금융통화위원회 결정회의 다음 날과 매달 시세 갱신 때 실행한다
// 출처: 한국은행 홈페이지 '한국은행 기준금리 추이'. robots.txt 가 /portal/ 을 허용한다.
import { readFileSync, writeFileSync } from "node:fs";
import { touchSitemap } from "./update-monthly-prices.mjs";

const URL_RATE = "https://www.bok.or.kr/portal/singl/baseRate/list.do?dataSeCd=01&menuNo=200643";
const PAGES = ["/tools/jeonwolse-conversion/", "/tools/loan-interest-rate-change-calculator/", "/reports/seoul-apartment-jeonse-report/"];
const DATA = new URL("../src/data/baseRate.ts", import.meta.url);
const SITEMAP = new URL("../public/sitemap.xml", import.meta.url);
const KEEP = 8;

/** 변경일자 표 → [["2026-11-26", 3.25], ...] 오래된 순 */
export function parseRates(html) {
  const table = html.match(/<table[^>]*>\s*<caption>한국은행 기준금리 추이<\/caption>[\s\S]*?<\/table>/)?.[0];
  if (!table || !/변경일자[\s\S]*기준금리[\s\S]*<tbody>/.test(table.replace(/<caption>.*?<\/caption>/, ""))) throw new Error("한국은행 기준금리 표를 찾지 못함");
  const rows = [...table.slice(table.indexOf("<tbody>")).matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, row]) => {
    const text = row.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const m = text.match(/^(\d{4}) (\d{2})월 (\d{2})일 (\d+\.\d+)$/);
    if (!m) throw new Error(`기준금리 줄을 읽지 못함: ${text}`);
    return [`${m[1]}-${m[2]}-${m[3]}`, Number(m[4])];
  });
  return rows.reverse();
}

/** 이상한 값이거나 이미 저장한 기록과 다르면 멈춘다 */
export function checkRates(rows, today, stored = []) {
  if (rows.length < 4) throw new Error(`기준금리 기록이 ${rows.length}개뿐임`);
  rows.forEach(([date, rate], i) => {
    if (!(rate >= 0 && rate <= 10)) throw new Error(`${date} 기준금리가 이상함: ${rate}`);
    if (date > today) throw new Error(`${date} 는 아직 오지 않은 날`);
    if (!i) return;
    if (date <= rows[i - 1][0]) throw new Error(`${date} 날짜 순서가 이상함`);
    const step = Math.abs(rate - rows[i - 1][1]);
    if (step === 0 || step > 1) throw new Error(`${date} 기준금리 변경 폭이 이상함: ${rows[i - 1][1]} → ${rate}`);
  });
  for (const [date, rate] of stored) {
    if (date >= rows[0][0] && !rows.some((row) => row[0] === date && row[1] === rate)) throw new Error(`저장한 기록 ${date} ${rate}% 가 받은 표에 없음`);
  }
}

export const render = (rows, today) => `// scripts/update-base-rate.mjs 가 쓰는 파일. 손으로 고치지 않는다.
// 출처: 한국은행 기준금리 추이 ${URL_RATE}
export const BASE_RATE_CHECKED_AT = "${today}";

/** [바뀐 날, 기준금리(%)] 오래된 순 */
export const BASE_RATE_CHANGES: [date: string, rate: number][] = [
${rows.map(([date, rate]) => `  ["${date}", ${rate}],`).join("\n")}
];

const korean = (date: string) => \`\${date.slice(0, 4)}년 \${Number(date.slice(5, 7))}월 \${Number(date.slice(8))}일\`;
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
export const BASE_RATE_LABEL = \`\${latest[1].toFixed(2)}%\`;
/** 예: 2026년 11월 26일에 3.00%에서 3.25%로 올랐 — 뒤에 '습니다', '지만' 을 붙인다 */
export const BASE_RATE_CHANGE_TEXT = \`\${korean(latest[0])}에 \${previous[1].toFixed(2)}%에서 \${latest[1].toFixed(2)}%로 \${latest[1] > previous[1] ? "올랐" : "내렸"}\`;
`;

async function download() {
  for (let i = 1; ; i += 1) {
    try {
      const response = await fetch(URL_RATE, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      if (i === 3) throw new Error(`한국은행: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 2000 * i));
    }
  }
}

async function main() {
  const today = new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10); // 한국 날짜
  const rows = parseRates(await download()).slice(-KEEP);
  let stored = [];
  try { stored = [...readFileSync(DATA, "utf8").matchAll(/^ {2}\["(\d{4}-\d\d-\d\d)", ([\d.]+)\],$/gm)].map((m) => [m[1], Number(m[2])]); } catch (error) { if (error.code !== "ENOENT") throw error; }
  checkRates(rows, today, stored);
  const changed = stored.at(-1)?.[0] !== rows.at(-1)[0];
  if (changed) writeFileSync(SITEMAP, touchSitemap(readFileSync(SITEMAP, "utf8"), today, PAGES));
  writeFileSync(DATA, render(rows, today));
  console.log(`기준금리 ${rows.at(-1)[1].toFixed(2)}% (${rows.at(-1)[0]}부터)${changed ? "" : " 그대로, 확인일만 고침"}`);
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/update-base-rate.mjs")) await main();
