// 금·은·비트코인 시세를 받아 src/data/monthlyPrices.ts 와 sitemap 의 lastmod 를 새로 쓴다. 매달 7일쯤 실행한다(세계은행이 월초에 지난달 평균을 올린다).
//   node scripts/update-monthly-prices.mjs
// 금·은: 세계은행 Pink Sheet 월평균 / 월평균 환율: 유럽중앙은행 / 비트코인·이더리움: Coin Metrics 하루 마감 / 하루 환율: FRED DEXKOUS
import { readFileSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

const FIRST_MONTH = "2016-01";
const FIRST_BTC_YEAR = 2026; // 2025년까지는 bitcoinAnnualReturn.ts 에 확정값이 있다
const PAGES = ["/reports/gold-price-2016-vs-2026/", "/reports/silver-price-2016-vs-2026/", "/reports/bitcoin-annual-return-history/", "/tools/coin-dca-calculator/"];
const DATA = new URL("../src/data/monthlyPrices.ts", import.meta.url);
const SITEMAP = new URL("../public/sitemap.xml", import.meta.url);

async function get(url, type = "text") {
  for (let i = 1; ; i += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(40_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response[type]();
    } catch (error) {
      if (i === 3) throw new Error(`${url}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 2000 * i));
    }
  }
}

/** 엑셀(zip)에서 파일 하나를 꺼낸다 */
function unzip(buffer, wanted) {
  const end = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  let at = buffer.readUInt32LE(end + 16);
  for (let i = 0; i < buffer.readUInt16LE(end + 10); i += 1) {
    const nameLength = buffer.readUInt16LE(at + 28);
    if (buffer.toString("utf8", at + 46, at + 46 + nameLength) === wanted) {
      const local = buffer.readUInt32LE(at + 42);
      const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
      const data = buffer.subarray(start, start + buffer.readUInt32LE(at + 20));
      return (buffer.readUInt16LE(at + 10) ? inflateRawSync(data) : data).toString("utf8");
    }
    at += 46 + nameLength + buffer.readUInt16LE(at + 30) + buffer.readUInt16LE(at + 32);
  }
  throw new Error(`엑셀에 ${wanted} 없음`);
}

/** { "2016-01": { gold, silver } } */
export function parseMetals(buffer) {
  const workbook = unzip(buffer, "xl/workbook.xml");
  const id = workbook.match(/<sheet name="Monthly Prices"[^>]*r:id="(\w+)"/)?.[1];
  const relation = unzip(buffer, "xl/_rels/workbook.xml.rels").match(new RegExp(`<Relationship [^>]*Id="${id}"[^>]*>`))?.[0];
  const sheet = unzip(buffer, `xl/${relation?.match(/Target="([^"]+)"/)?.[1]}`);
  const strings = [...unzip(buffer, "xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)]
    .map((si) => [...si[1].matchAll(/<t[^>]*>([^<]*)/g)].map((t) => t[1]).join(""));
  const rows = [...sheet.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)].map((row) => Object.fromEntries(
    [...row[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(([, column, attrs, body]) => {
      const value = body?.match(/<v>([^<]*)/)?.[1];
      return [column, /t="s"/.test(attrs) ? strings[value] : value];
    })));
  const header = rows.findIndex((row) => Object.values(row).includes("Gold"));
  if (header < 0) throw new Error("세계은행 표에서 Gold 열을 찾지 못함");
  const column = (name) => Object.keys(rows[header]).find((key) => rows[header][key] === name);
  const [gold, silver] = [column("Gold"), column("Silver")];
  if (!/troy oz/.test(rows[header + 1][gold]) || !/troy oz/.test(rows[header + 1][silver] ?? "")) throw new Error("금·은 단위가 트로이온스가 아님");
  const result = {};
  for (const row of rows) {
    const month = row.A?.match(/^(\d{4})M(\d\d)$/);
    if (month && Number(row[gold]) > 0 && Number(row[silver]) > 0) result[`${month[1]}-${month[2]}`] = { gold: Number(row[gold]), silver: Number(row[silver]) };
  }
  return result;
}

const round = (value, digits) => Number(value.toFixed(digits));
const nextMonth = (key) => { const [y, m] = key.split("-").map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; };

/** [["2016-01", 금, 은, 원·달러], …] 두 출처에 모두 있는 달까지만 이어 붙인다 */
export function joinMonths(metals, euro) {
  const months = [];
  for (let key = FIRST_MONTH; metals[key] && euro[key]?.KRW && euro[key]?.USD; key = nextMonth(key)) {
    months.push([key, round(metals[key].gold, 0), round(metals[key].silver, 1), round(euro[key].KRW / euro[key].USD, 1)]);
  }
  return months;
}

export function checkMonths(months, previous) {
  if (months.length < previous.length || months.length < 12) throw new Error(`달이 줄어듦: ${previous.length}개월 → ${months.length}개월`);
  months.forEach((row, i) => [1, 2, 3].forEach((k) => {
    if (previous[i] && Math.abs(row[k] / previous[i][k] - 1) > 0.02) throw new Error(`${row[0]} 값이 저장된 값과 다름: ${previous[i]} → ${row}`);
    if (i && Math.abs(row[k] / months[i - 1][k] - 1) > 0.6) throw new Error(`${row[0]} 값이 전월보다 60% 넘게 움직임: ${row}`);
  }));
}

/** 새해가 28일 지나기 전에는 전년 마지막 날을 기준일로 쓴다 */
export const pickAsOf = (lastDate) => (lastDate.slice(5) < "01-28" ? `${Number(lastDate.slice(0, 4)) - 1}-12-31` : lastDate);

const yearsBefore = (date, years) => `${Number(date.slice(0, 4)) - years}${date.slice(4) === "-02-29" ? "-02-28" : date.slice(4)}`;

/** daily: [{ date, btc, eth, supply }], fx: [[날짜, 원]] (둘 다 날짜순), knownPeak: 2025년까지의 최고가 */
export function buildCoins(daily, fx, knownPeak) {
  const asOf = pickAsOf(daily.at(-1).date);
  const rows = daily.filter((row) => row.date <= asOf);
  const byDate = Object.fromEntries(rows.map((row) => [row.date, row]));
  const fxAt = (date) => {
    const found = fx.filter(([day]) => day <= date).at(-1);
    if (!found || Date.parse(date) - Date.parse(found[0]) > 21 * 86_400_000) throw new Error(`${date} 환율 없음`);
    return found[1];
  };
  const years = [];
  for (let year = FIRST_BTC_YEAR; year <= Number(asOf.slice(0, 4)); year += 1) {
    const inYear = rows.filter((row) => row.date.startsWith(`${year}-`));
    const high = inYear.reduce((a, b) => (b.btc > a.btc ? b : a));
    const end = inYear.at(-1);
    years.push({ year, end: round(end.btc, 2), usdKrw: fxAt(end.date), high: round(high.btc, 2), highDate: high.date });
  }
  const top = rows.reduce((a, b) => (b.btc > a.btc ? b : a));
  if (round(top.btc, 2) < knownPeak) throw new Error(`최고가 ${top.btc}가 저장된 ${knownPeak}보다 낮음. 받은 기간이 짧은지 확인`);
  // 2025년 10월 최고가 뒤의 최저가와 회복한 날
  const after = rows.filter((row) => row.date > "2025-10-06");
  const recovered = after.find((row) => round(row.btc, 2) > knownPeak)?.date ?? null;
  const low = after.filter((row) => !recovered || row.date < recovered).reduce((a, b) => (b.btc < a.btc ? b : a));
  const krw = (coin, date) => {
    if (!byDate[date]) throw new Error(`${date} 코인 가격 없음`);
    return Math.round((byDate[date][coin] * fxAt(date)) / 10_000) * 10_000;
  };
  const history = (coin) => ({ now: krw(coin, asOf), ago1: krw(coin, yearsBefore(asOf, 1)), ago2: krw(coin, yearsBefore(asOf, 2)), ago5: krw(coin, yearsBefore(asOf, 5)) });
  return {
    asOf,
    supply: Math.floor(byDate[asOf].supply),
    years,
    drawdown: { low: round(low.btc, 2), lowDate: low.date, recovered },
    krw: { btc: history("btc"), eth: history("eth") },
  };
}

export function render(months, coins, fetchedAt) {
  return `// 자동 생성 파일. 직접 고치지 말고 node scripts/update-monthly-prices.mjs 로 다시 만든다.
export const PRICES_FETCHED_AT = "${fetchedAt}";

/** [달, 금 달러/온스, 은 달러/온스, 원·달러] 월평균. 세계은행, 유럽중앙은행 */
export const METAL_MONTHS: [string, number, number, number][] = [
${months.map((row) => `  ${JSON.stringify(row).replaceAll(",", ", ")},`).join("\n")}
];

export interface CoinHistory { now: number; ago1: number; ago2: number; ago5: number }

/** 비트코인 하루 마감 가격(달러). Coin Metrics, 환율은 FRED DEXKOUS. krw 는 1·2·5년 전 같은 날의 원화 환산값 */
export const COIN_PRICES: {
  asOf: string;
  supply: number;
  years: { year: number; end: number; usdKrw: number; high: number; highDate: string }[];
  drawdown: { low: number; lowDate: string; recovered: string | null };
  krw: { btc: CoinHistory; eth: CoinHistory };
} = ${JSON.stringify(coins, null, 2)};
`;
}

export function touchSitemap(xml, date, pages = PAGES) {
  for (const page of pages) {
    const entry = new RegExp(`(<loc>https://bigyocalc\\.com${page}</loc>\\s*)(?:<lastmod>[^<]*</lastmod>(\\s*))?`);
    if (!entry.test(xml)) throw new Error(`sitemap 에 ${page} 없음`);
    xml = xml.replace(entry, (_, loc, gap) => `${loc}<lastmod>${date}</lastmod>${gap ?? loc.match(/\s*$/)[0]}`);
  }
  return xml;
}

async function main() {
  const today = new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10); // 한국 날짜
  const coinStart = `${Number(today.slice(0, 4)) - 6}-12-01`;
  const [page, euroCsv, fxCsv, coinBody] = await Promise.all([
    get("https://www.worldbank.org/en/research/commodity-markets"),
    get(`https://data-api.ecb.europa.eu/service/data/EXR/M.KRW+USD.EUR.SP00.A?startPeriod=${FIRST_MONTH}&format=csvdata`),
    get(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXKOUS&cosd=${coinStart}`),
    get(`https://community-api.coinmetrics.io/v4/timeseries/asset-metrics?assets=btc,eth&metrics=PriceUSD,SplyCur&frequency=1d&start_time=${coinStart}&page_size=10000`, "json"),
  ]);
  const link = page.match(/https:\/\/thedocs\.worldbank\.org\/[^"]*CMO-Historical-Data-Monthly\.xlsx/)?.[0];
  if (!link) throw new Error("세계은행 월별 엑셀 주소를 찾지 못함");
  const metals = parseMetals(Buffer.from(await get(link, "arrayBuffer")));

  const euro = {};
  for (const line of euroCsv.split("\n").slice(1)) {
    const cells = line.split(",");
    if (cells[7]) (euro[cells[6]] ??= {})[cells[2]] = Number(cells[7]);
  }
  const fx = [...fxCsv.matchAll(/^(\d{4}-\d\d-\d\d),([\d.]+)/gm)].map((m) => [m[1], Number(m[2])]);
  if (coinBody.next_page_url) throw new Error("코인 가격이 한 번에 다 오지 않음");
  const days = {};
  for (const row of coinBody.data) {
    const day = (days[row.time.slice(0, 10)] ??= { date: row.time.slice(0, 10) });
    day[row.asset] = Number(row.PriceUSD);
    if (row.asset === "btc") day.supply = Number(row.SplyCur);
  }
  const daily = Object.values(days).filter((d) => d.btc > 0 && d.eth > 0 && d.supply > 0).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (Date.parse(today) - Date.parse(daily.at(-1).date) > 7 * 86_400_000) throw new Error(`코인 가격이 ${daily.at(-1).date} 뒤로 없음`);

  const saved = await import(DATA.href).catch(() => ({ METAL_MONTHS: [] }));
  const months = joinMonths(metals, euro);
  checkMonths(months, saved.METAL_MONTHS);
  const coins = buildCoins(daily, fx, 124_824.45);
  const sitemap = touchSitemap(readFileSync(SITEMAP, "utf8"), today);
  writeFileSync(DATA, render(months, coins, today));
  writeFileSync(SITEMAP, sitemap);
  const last = months.at(-1);
  console.log(`금·은 ${last[0]} (금 ${last[1]}달러, 은 ${last[2]}달러, 환율 ${last[3]}원)`);
  console.log(`비트코인 ${coins.asOf} ${coins.years.at(-1).end}달러, 약 ${(coins.krw.btc.now / 10_000).toLocaleString("ko-KR")}만 원`);
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/update-monthly-prices.mjs")) await main();
