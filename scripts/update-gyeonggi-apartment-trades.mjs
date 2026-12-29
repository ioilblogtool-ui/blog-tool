// 국토교통부 아파트 매매 실거래가(공공데이터포털)를 받아 src/data/gyeonggiApartmentTrades.json 을 새로 만든다.
//   node --env-file=.env.local scripts/update-gyeonggi-apartment-trades.mjs [연도] [마지막 달]     예) ... 2026 10
// - .env.local 에 DATA_GO_KR_KEY 가 있어야 한다. (data.go.kr 15126468 "아파트 매매 실거래가 상세 자료" 활용신청, 무료) 키는 커밋하지 않는다.
// - 계약은 30일 안에 신고하므로 마지막 달은 두 달 전으로 잡는다. 작년 같은 기간도 함께 받는다.
// - 해제된 계약과 직거래는 뺀다. 받은 건수가 API 가 알려준 전체 건수와 다르면 저장하지 않는다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const year = Number(process.argv[2] ?? 2026);
const lastMonth = Number(process.argv[3] ?? 10);
const rawKey = (process.env.DATA_GO_KR_KEY ?? "").trim();
if (!rawKey) throw new Error(".env.local 에 DATA_GO_KR_KEY 가 없습니다");
const key = /%[0-9A-F]{2}/i.test(rawKey) ? decodeURIComponent(rawKey) : rawKey;
const cache = join(tmpdir(), `gyeonggi-trades-${year}-${lastMonth}`);
const OUT = "src/data/gyeonggiApartmentTrades.json";
const API = "https://apis.data.go.kr/1613000/RTMSDataSvcAptTradeDev/getRTMSDataSvcAptTradeDev";
mkdirSync(cache, { recursive: true });

const GWANGGYO = ["이의동", "하동", "원천동"];
// 동탄구(41597)는 2026년에 생겼지만 그 전 거래도 새 코드로 조회된다
const REGIONS = [
  { id: "bundang", name: "분당", code: "41135" },
  { id: "suji", name: "수지", code: "41465" },
  { id: "gwanggyo", name: "광교", code: "41117", keep: (dong) => GWANGGYO.includes(dong) },
  { id: "yeongtong", name: "영통", code: "41117", keep: (dong) => !GWANGGYO.includes(dong) },
  { id: "hanam", name: "하남", code: "41450" },
  { id: "dongtan", name: "동탄", code: "41597" },
];

const months = Array.from({ length: lastMonth }, (_, i) => String(i + 1).padStart(2, "0"));
const tag = (item, name) => item.match(new RegExp(`<${name}>([^<]*)</${name}>`))?.[1].replaceAll("&amp;", "&").trim() ?? "";

async function request(code, ym, page) {
  for (let attempt = 0; ; attempt++) {
    try {
      const query = new URLSearchParams({ serviceKey: key, LAWD_CD: code, DEAL_YMD: ym, pageNo: page, numOfRows: 1000 });
      const res = await fetch(`${API}?${query}`, { signal: AbortSignal.timeout(60_000) });
      const xml = await res.text();
      if (!res.ok || tag(xml, "resultCode") !== "000") throw new Error(`${code} ${ym} ${res.status} ${tag(xml, "resultMsg") || tag(xml, "returnAuthMsg")}`);
      return xml;
    } catch (error) {
      if (attempt === 3) throw new Error(`${code} ${ym} 를 받지 못함: ${error.message}`); // 주소에 키가 있으므로 원래 오류를 그대로 내보내지 않는다
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

async function fetchMonth(code, ym) {
  const file = join(cache, `${code}-${ym}.json`);
  if (existsSync(file)) return;
  const deals = [];
  for (let page = 1, total = 1; deals.length < total; page++) {
    const xml = await request(code, ym, page);
    total = Number(tag(xml, "totalCount"));
    const items = xml.split("<item>").slice(1);
    if (!items.length && deals.length < total) throw new Error(`${code} ${ym}: ${deals.length}건만 받음, 전체 ${total}건`);
    for (const item of items) {
      deals.push({
        seq: tag(item, "aptSeq"), name: tag(item, "aptNm"), dong: tag(item, "umdNm"), built: Number(tag(item, "buildYear")) || null,
        area: Number(tag(item, "excluUseAr")), price: Number(tag(item, "dealAmount").replaceAll(",", "")), floor: Number(tag(item, "floor")),
        month: Number(tag(item, "dealMonth")), day: Number(tag(item, "dealDay")),
        cancelled: tag(item, "cdealType") === "O", direct: tag(item, "dealingGbn") === "직거래",
      });
    }
  }
  writeFileSync(file, JSON.stringify(deals));
}

const jobs = [...new Set(REGIONS.flatMap(({ code }) => months.flatMap((m) => [`${code}|${year}${m}`, `${code}|${year - 1}${m}`])))];
await Promise.all([1, 2, 3].map(async () => {
  while (jobs.length) await fetchMonth(...jobs.shift().split("|"));
}));

const median = (deals) => {
  if (!deals.length) return null;
  const sorted = deals.map((deal) => deal.price).sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return Math.round(sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2);
};
const raw = (code, y) => months.flatMap((m) => JSON.parse(readFileSync(join(cache, `${code}-${y}${m}.json`), "utf8")));
const inSize = (size) => (deal) => deal.area >= size && deal.area < size + 1;
const excluded = { cancelled: 0, direct: 0, all: 0 };

// 거래가 많은 8곳과 가장 비싼 5곳을 비싼 순서로 싣는다. (겹치면 한 번만)
const pickComplexes = (list) => {
  const busy = [...list].sort((a, b) => b.count - a.count || b.median - a.median).slice(0, 8);
  const pricey = [...list].sort((a, b) => b.median - a.median).slice(0, 5);
  return [...new Set([...busy, ...pricey])].sort((a, b) => b.median - a.median);
};

const regions = REGIONS.map(({ id, name, code, keep = () => true }) => {
  const thisYear = raw(code, year).filter((deal) => keep(deal.dong));
  const lastYear = raw(code, year - 1).filter((deal) => keep(deal.dong));
  excluded.all += thisYear.length;
  excluded.cancelled += thisYear.filter((deal) => deal.cancelled).length;
  excluded.direct += thisYear.filter((deal) => !deal.cancelled && deal.direct).length;
  const normal = (deal) => !deal.cancelled && !deal.direct;
  const now = thisYear.filter(normal);
  const now84 = now.filter(inSize(84));
  const before84 = lastYear.filter(normal).filter(inSize(84));
  const list = [...Map.groupBy(now84, (deal) => deal.seq)].map(([seq, deals]) => {
    const prev = before84.filter((deal) => deal.seq === seq);
    const top = deals.reduce((a, b) => (b.price > a.price ? b : a));
    return {
      name: deals[0].name, dong: deals[0].dong, built: deals[0].built, count: deals.length,
      median: median(deals), min: Math.min(...deals.map((deal) => deal.price)), max: top.price, maxDate: `${top.month}월 ${top.day}일`, maxFloor: top.floor,
      prevMedian: prev.length >= 3 ? median(prev) : null,
    };
  });
  // 거래된 단지가 해마다 달라 지역 중간값끼리 비교하면 오르내림이 왜곡된다. 두 해 모두 3건 이상 거래된 단지의 상승률만 모아 중간값을 낸다
  const sorted = list.filter((item) => item.count >= 3 && item.prevMedian).map((item) => (item.median / item.prevMedian - 1) * 100).sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  const same = { count: sorted.length, change: Number((sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2).toFixed(1)), up: sorted.filter((value) => value > 0).length };
  const newer = now84.filter((deal) => deal.built >= year - 9);
  const older = now84.filter((deal) => deal.built && deal.built <= year - 25);
  return {
    id, name, allCount: now.length, same,
    m84: { median: median(now84), count: now84.length, prevMedian: median(before84), prevCount: before84.length },
    m59: { median: median(now.filter(inSize(59))), count: now.filter(inSize(59)).length },
    newer: { median: median(newer), count: newer.length },
    older: { median: median(older), count: older.length },
    top: (({ name, dong, price, month, day, floor }) => ({ name, dong, price, date: `${month}월 ${day}일`, floor }))(now84.reduce((a, b) => (b.price > a.price ? b : a))),
    months: months.map((m) => now84.filter((deal) => deal.month === Number(m))).map((deals) => ({ median: median(deals), count: deals.length })),
    dongs: [...Map.groupBy(now84, (deal) => deal.dong)].filter(([, deals]) => deals.length >= 10)
      .map(([dong, deals]) => ({ name: dong, median: median(deals), count: deals.length })).sort((a, b) => b.median - a.median),
    complexes: pickComplexes(list.filter((item) => item.count >= 3)),
  };
});

writeFileSync(OUT, `${JSON.stringify({ asOf: new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10), year, lastMonth, excluded, regions }, null, 1)}\n`);
console.log(`${OUT} 저장 (${year}년 1~${lastMonth}월)`, excluded);
for (const r of regions) console.log(r.name, r.allCount, JSON.stringify(r.m84), "같은 단지", JSON.stringify(r.same), "59㎡", JSON.stringify(r.m59), "신축", JSON.stringify(r.newer), "구축", JSON.stringify(r.older));
