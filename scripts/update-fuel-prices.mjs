// 휘발유·경유·LPG 전국 월평균 판매가를 받아 src/data/fuelPrices.ts 와 sitemap 의 lastmod 를 새로 쓴다. 매달 7일쯤 시세 갱신과 함께 실행한다.
//   node scripts/update-fuel-prices.mjs
// 출처: 한국석유공사 오피넷. 아래 두 자료는 공공데이터포털에 '이용허락범위 제한 없음'으로 등록돼 있다. 오피넷의 다른 화면은 조건이 다르니 가져오지 않는다.
//   제품별 주유소 판매가격 https://www.data.go.kr/data/15044628/fileData.do
//   자동차충전소 전국 평균 판매가격 https://www.data.go.kr/data/15101741/fileData.do
import { readFileSync, writeFileSync } from "node:fs";
import { touchSitemap } from "./update-monthly-prices.mjs";

const PAGES = ["/tools/ev-vs-ice-cost-calculator/", "/tools/ev-vs-ice-10year-cost/", "/tools/hometown-trip-cost-calculator/"];
const DATA = new URL("../src/data/fuelPrices.ts", import.meta.url);
const SITEMAP = new URL("../public/sitemap.xml", import.meta.url);

async function search(path, first, last, extra) {
  const [[y1, m1], [y2, m2]] = [first.split("-"), last.split("-")];
  const body = new URLSearchParams({ TERM: "M", STA_Y: y1, STA_M: m1, END_Y: y2, END_M: m2, sta_dt: y1 + m1, end_dt: y2 + m2, ...extra });
  for (let i = 1; ; i += 1) {
    try {
      const response = await fetch(`https://www.opinet.co.kr/user/${path}`, { method: "POST", body, signal: AbortSignal.timeout(40_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      if (i === 3) throw new Error(`오피넷 ${path}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 2000 * i));
    }
  }
}

/** 월별 표 → { "2026-11": [값, ...] }. 표 머리글이 다르면 멈춘다. */
export function parseMonths(html, heading, columns) {
  const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
  const start = text.search(heading);
  if (start < 0) throw new Error(`오피넷 표 머리글이 바뀜: ${heading}`);
  const row = new RegExp(`(?:20)?(\\d{2})년 ?(\\d{2})월((?: [\\d,]+\\.\\d+){${columns}})(?= )`, "g");
  return Object.fromEntries([...text.slice(start).matchAll(row)].map(([, y, m, values]) => [`20${y}-${m}`, values.trim().split(" ").map((v) => Number(v.replaceAll(",", "")))]));
}

export function monthRange(last, count) {
  const [year, month] = last.split("-").map(Number);
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(year, month - count + i, 1)).toISOString().slice(0, 7));
}

/** 빠진 달, 이상한 값, 이미 저장한 값과 다른 달이 있으면 멈춘다 */
export function checkFuel(rows, stored = []) {
  rows.forEach(([month, ...prices], i) => {
    if (prices.length !== 3 || prices.some((price) => !(price > 500 && price < 4000))) throw new Error(`${month} 유가가 없거나 이상함: ${prices}`);
    if (prices[2] >= prices[0]) throw new Error(`${month} LPG가 휘발유보다 비쌈`);
    prices.forEach((price, k) => {
      if (i && Math.abs(price / rows[i - 1][k + 1] - 1) > 0.25) throw new Error(`${month} 유가가 한 달에 25% 넘게 바뀜: ${rows[i - 1][k + 1]} → ${price}`);
      const old = stored.find((row) => row[0] === month)?.[k + 1];
      if (old && Math.abs(price / old - 1) > 0.02) throw new Error(`${month} 유가가 저장한 값과 다름: ${old} → ${price}`);
    });
  });
}

export const render = (rows, date) => `// scripts/update-fuel-prices.mjs 가 쓰는 파일. 손으로 고치지 않는다.
// 한국석유공사 오피넷 전국 월평균 판매가 (원/L)
export const FUEL_FETCHED_AT = "${date}";

/** [월, 보통휘발유, 자동차용 경유, 자동차용 부탄(LPG)] */
export const FUEL_MONTHS: [month: string, gasoline: number, diesel: number, lpg: number][] = [
${rows.map((row) => `  ${JSON.stringify(row).replaceAll(",", ", ")},`).join("\n")}
];

const [month, gasoline, diesel, lpg] = FUEL_MONTHS[FUEL_MONTHS.length - 1];
const round = (price: number) => Math.round(price / 10) * 10;

/** 계산기 기본값. 마지막 달 평균을 10원 단위로 반올림한다. */
export const FUEL_PRICE = { gasoline: round(gasoline), diesel: round(diesel), lpg: round(lpg) };
/** 예: 2026년 11월 */
export const FUEL_MONTH_LABEL = \`\${month.slice(0, 4)}년 \${Number(month.slice(5))}월\`;
export const FUEL_SOURCE = \`\${FUEL_MONTH_LABEL} 전국 평균(한국석유공사 오피넷)\`;
`;

async function main() {
  const today = new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10); // 한국 날짜
  const months = monthRange(new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 2, 1)).toISOString().slice(0, 7), 13);
  const [station, lpg] = await Promise.all([
    search("dopospdrg/dopOsPdrgSelect.do", months[0], months.at(-1), { OIL_CD_B027: "Y", OIL_CD_D047: "Y", chk_cnt: "2", all_chk_cnt: "5", INIF_FLAG: "N", equal: "Y" }),
    search("dopvsavsel/dopVsAvselSelect.do", months[0], months.at(-1), { OIL_CD_K015_P: "Y", OIL_CD_K021_P: "", OIL_CD_K022_P: "" }),
  ]);
  const oil = parseMonths(station, /구분 보통휘발유 자동차용경유/, 2);
  const gas = parseMonths(lpg, /기간 자동차부탄/, 1);
  const rows = months.map((month) => [month, ...(oil[month] ?? []), ...(gas[month] ?? [])]);
  let stored = [];
  try { stored = [...readFileSync(DATA, "utf8").matchAll(/^ {2}(\["\d{4}-\d\d".*\]),$/gm)].map((m) => JSON.parse(m[1])); } catch (error) { if (error.code !== "ENOENT") throw error; }
  checkFuel(rows, stored);
  const sitemap = touchSitemap(readFileSync(SITEMAP, "utf8"), today, PAGES);
  writeFileSync(DATA, render(rows, today));
  writeFileSync(SITEMAP, sitemap);
  console.log(`유가 ${rows.at(-1)[0]}: 휘발유 ${rows.at(-1)[1]}원, 경유 ${rows.at(-1)[2]}원, LPG ${rows.at(-1)[3]}원`);
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/update-fuel-prices.mjs")) await main();
