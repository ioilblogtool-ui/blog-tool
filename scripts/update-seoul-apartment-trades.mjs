// 서울부동산정보광장(서울시)에서 아파트 매매 실거래를 받아 src/data/seoulApartmentTrades.json 을 새로 만든다.
//   node scripts/update-seoul-apartment-trades.mjs [연도] [마지막 달]     예) node scripts/update-seoul-apartment-trades.mjs 2026 10
// - 계약은 30일 안에 신고하므로 마지막 달은 두 달 전으로 잡는다. 작년 같은 기간도 함께 받는다.
// - 해제된 계약은 뺀다. 구·월별 건수가 사이트의 "아파트 동향" 집계와 다르면 저장하지 않는다.
// - 받은 자료는 임시 폴더에 두므로 중간에 끊겨도 다시 실행하면 이어서 받는다. (전체 500회 요청, 1시간쯤)
// - --skip-prev 를 붙이면 작년 자료 없이 저장한다. 화면의 작년 비교는 작년 자료가 있을 때만 나온다.
// - 조회 화면이 404를 주면 사이트가 조회를 멈춘 것이니 바로 다시 두드리지 말고 나중에 실행한다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const year = Number(process.argv[2] ?? 2026);
const lastMonth = Number(process.argv[3] ?? 10);
const skipPrev = process.argv.includes("--skip-prev");
const cache = process.env.TRADES_CACHE ?? join(tmpdir(), `seoul-trades-${year}-${lastMonth}`);
const OUT = "src/data/seoulApartmentTrades.json";
const BASE = "https://land.seoul.go.kr/land/";
mkdirSync(cache, { recursive: true });

const post = async (path, body = {}) => {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(BASE + path, { method: "POST", body: new URLSearchParams(body), signal: AbortSignal.timeout(120_000) });
      if (!res.ok) throw new Error(`${path} ${res.status}`);
      return (await res.json()).result ?? [];
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 4000));
    }
  }
};
const text = (html) => html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "").replace(/&amp;/g, "&").trim();

/** 거래 표 HTML → [동, 단지, 준공연도, 전용면적, 만원, 해제 여부, 지번 코드] */
function parseDeals(html, dongs) {
  const deals = [];
  let name = "";
  let built = null;
  let land = "";
  for (const row of html.split(/<tr[^>]*>/).slice(1)) {
    const cells = [...row.matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/g)].map((m) => [m[1], m[2]]);
    if (cells.length && /bldgnmTD/.test(cells[0][0])) {
      const match = text(cells[0][1]).match(/^([\s\S]*?)\s*\[(\d*)\]/);
      name = (match ? match[1].trim() : text(cells[0][1])) || name; // 바로 위와 이름이 같은 단지는 칸을 비워 둔다
      built = Number(match?.[2]) || null;
      land = cells[0][0].match(/landCd='(\d+)/)?.[1] ?? "";
    }
    const values = cells.filter(([attrs]) => !/(bldgnmTD|beonjiTD)/.test(attrs));
    while (values.length && !text(values[0][1])) values.shift(); // 같은 단지의 둘째 면적부터는 앞 칸이 비어 있다
    const area = values.length ? parseFloat(text(values[0][1])) : NaN;
    if (!(area > 0)) continue;
    for (const [, cell] of values.slice(1)) {
      for (const m of cell.matchAll(/(?:^|>)(\d{1,3}(?:,\d{3})+)(?:&nbsp;|\s)*((?:<input[^>]*>(?:&nbsp;|\s)*)*)/g)) {
        deals.push([dongs[land.slice(0, 10)] ?? "", name, built, area, Number(m[1].replace(/,/g, "")), /계약해제/.test(m[2]) ? 1 : 0, land]);
      }
    }
  }
  return deals;
}

const months = Array.from({ length: lastMonth }, (_, i) => String(i + 1).padStart(2, "0"));
const districts = (await post("common/getSggList.do")).filter((item) => item.sggCd !== "11000");
const official = {};
const dongs = {};
for (const { sggCd } of districts) {
  for (const item of await post("common/getBjdongList.do", { sggCd })) dongs[sggCd + item.bjdongCd] = item.bjdongNm;
  const range = { selectSigungu: sggCd, changeBgnde: `${year - 1}01`, changeEndde: `${year}${months.at(-1)}` };
  for (const item of await post("rtms/getAptDealQntyList.do", range)) {
    const key = { 매매: "saleCount", 전세: "jeonseCount" }[item.trGbnNm?.trim()];
    if (key) (official[sggCd + item.statYm] ??= {})[key] = Number(item.dealCnt);
  }
  for (const [kind, key] of [["S", "sale"], ["D", "jeonse"]]) {
    for (const item of await post("rtms/getAptDealPriceAvgList.do", { ...range, selectKind: kind })) {
      (official[sggCd + item.statYm] ??= {})[key] = Number(item.avgAmt);
    }
  }
}

const jobs = (skipPrev ? [year] : [year, year - 1]).flatMap((y) => districts.flatMap(({ sggCd }) => months.map((m) => [sggCd, `${y}${m}`])));
const mismatches = [];
await Promise.all([1, 2].map(async () => {
  while (jobs.length) {
    const [sggCd, ym] = jobs.shift();
    const file = join(cache, `${sggCd}-${ym}.json`);
    if (!existsSync(file)) {
      const result = await post("rtms/getRtmsPriceList.do", {
        sggCd, rightGbnGrp: "RTMS", bjdong10Cd: "", selectGubun: "1", rnCd: "", startDate: `${ym}01`, endDate: `${ym}31`, bldgNm: "", bldgGbn: "AP",
      });
      await new Promise((resolve) => setTimeout(resolve, 1500)); // 공공 사이트에 부담을 주지 않도록 쉬어 간다
      writeFileSync(file, JSON.stringify(result.flatMap((item) => parseDeals(item.HTML ?? "", dongs))));
    }
    const count = JSON.parse(readFileSync(file, "utf8")).filter((deal) => !deal[5]).length;
    const expected = official[sggCd + ym]?.saleCount ?? 0;
    // 받는 사이 새로 신고된 계약 때문에 한두 건은 다를 수 있다
    if (Math.abs(count - expected) > Math.max(2, expected * 0.02)) mismatches.push(`${sggCd} ${ym}: ${count}건, 공식 ${expected}건`);
  }
}));
if (mismatches.length) {
  console.error(`공식 집계와 건수가 다릅니다. 저장하지 않았습니다.\n${mismatches.join("\n")}`);
  process.exit(1);
}

const median = (values) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return Math.round(sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2);
};
const load = (sggCd, y) => (skipPrev && y < year ? [] : months).flatMap((m) => JSON.parse(readFileSync(join(cache, `${sggCd}-${y}${m}.json`), "utf8"))).filter((deal) => !deal[5]);
const inSize = (size) => (deal) => deal[3] >= size && deal[3] < size + 1;
const prices = (deals) => deals.map((deal) => deal[4]);
// 사이트가 주는 월평균을 거래 건수로 가중한 1월~마지막 달 평균
const averageOf = (sggCd, y, kind) => {
  let sum = 0;
  let count = 0;
  for (const m of months) {
    const item = official[`${sggCd}${y}${m}`];
    const n = item?.[`${kind}Count`];
    if (n) { sum += item[kind] * n; count += n; }
  }
  return { average: Math.round(sum / count), count };
};

// 거래가 많은 8곳과 가장 비싼 5곳을 비싼 순서로 싣는다. (겹치면 한 번만)
const pickComplexes = (list) => {
  const busy = [...list].sort((a, b) => b.count - a.count || b.median - a.median).slice(0, 8);
  const pricey = [...list].sort((a, b) => b.median - a.median).slice(0, 5);
  return [...new Set([...busy, ...pricey])].sort((a, b) => b.median - a.median);
};
const rows = districts.map(({ sggCd, sggNm }) => {
  const now = load(sggCd, year);
  const before = load(sggCd, year - 1);
  const now84 = now.filter(inSize(84));
  const before84 = before.filter(inSize(84));
  const complexes = Map.groupBy(now84, (deal) => `${deal[6]}|${deal[1]}`);
  const list = [...complexes].map(([key, deals]) => {
    const prev = before84.filter((deal) => `${deal[6]}|${deal[1]}` === key);
    return {
      name: deals[0][1], dong: deals[0][0], built: deals.concat(prev).find((deal) => deal[2])?.[2] ?? null, count: deals.length,
      median: median(prices(deals)), min: Math.min(...prices(deals)), max: Math.max(...prices(deals)),
      prevMedian: prev.length >= 3 ? median(prices(prev)) : null,
    };
  });
  const recent = now84.filter((deal) => deal[2] >= year - 9);
  const older = now84.filter((deal) => deal[2] && deal[2] <= year - 25);
  return {
    name: sggNm,
    sale: averageOf(sggCd, year, "sale"), jeonse: averageOf(sggCd, year, "jeonse"),
    m84: { median: median(prices(now84)), count: now84.length, prevMedian: median(prices(before84)), prevCount: before84.length },
    m59: { median: median(prices(now.filter(inSize(59)))), count: now.filter(inSize(59)).length },
    newer: { median: median(prices(recent)), count: recent.length },
    older: { median: median(prices(older)), count: older.length },
    complexes: pickComplexes(list.filter((item) => item.count >= 3)),
  };
});
const all = (y) => districts.flatMap(({ sggCd }) => load(sggCd, y)).filter(inSize(84));
const cityNow = all(year);
const cityBefore = all(year - 1);
writeFileSync(OUT, `${JSON.stringify({
  asOf: new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10),
  year, lastMonth,
  city84: { median: median(prices(cityNow)), count: cityNow.length, prevMedian: median(prices(cityBefore)), prevCount: cityBefore.length },
  districts: rows,
}, null, 1)}\n`);
console.log(`${OUT} 저장 (${year}년 1~${lastMonth}월, 25개 구 ${rows.length === 25 ? "확인" : rows.length})`);
