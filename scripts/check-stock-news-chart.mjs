// 주가와 뉴스 함께 보기 검사.
//   node scripts/check-stock-news-chart.mjs          자료·계산·서버 함수(가짜 응답)
//   node scripts/check-stock-news-chart.mjs --live   실제 사이트 주가를 기사로 확인한 종가와 대조
//   node scripts/check-stock-news-chart.mjs --live https://….pages.dev   미리보기 주소로 대조
import { SNC_CATEGORIES, SNC_FAQ, SNC_INTRO, SNC_META, SNC_NEWS } from "../src/data/stockNewsChart.ts";
import { RANGES, SECTORS, STOCKS, formatDate, formatGap, formatPct, joinRows, returnAfter } from "../public/scripts/stock-news-core.js";
import { onRequestGet } from "../functions/api/stock-prices.js";

const errors = [];
const check = (name, ok, detail = "") => { if (!ok) errors.push(`${name} ${detail}`.trim()); };

if (process.argv.includes("--live")) {
  const site = process.argv[process.argv.indexOf("--live") + 1] ?? "https://bigyocalc.com";
  let compared = 0;
  for (const stock of Object.keys(STOCKS)) {
    const response = await fetch(`${site}/api/stock-prices?stock=${stock}`);
    check("주가 응답", response.ok, `${stock} ${response.status}`);
    if (!response.ok) continue;
    const rows = new Map((await response.json()).rows.map((r) => [r[0], r]));
    for (const n of SNC_NEWS) {
      if (n.stocks.includes(stock)) check("반영일이 거래일", rows.has(n.date), `${stock} ${n.id} ${n.date}`);
      const [, close, kospi] = rows.get(n.date) ?? [];
      for (const [want, got] of [[n.reportedClose?.[stock], close], [n.reportedClose?.kospi, kospi]]) {
        if (want == null || got == null) continue;
        compared++;
        check("기사 종가와 같음", Math.abs(want - got) < 0.01, `${n.id} ${stock} 기사 ${want}, 자료 ${got}`);
      }
    }
  }
  check("대조한 종가 10개 이상", compared >= 10, compared);
} else {
  // 1. 뉴스 자료
  check("뉴스 id 중복 없음", new Set(SNC_NEWS.map((n) => n.id)).size === SNC_NEWS.length);
  for (const n of SNC_NEWS) {
    const weekday = new Date(`${n.date}T00:00:00Z`).getUTCDay();
    check("날짜 형식", /^\d{4}-\d{2}-\d{2}$/.test(n.date), n.id);
    check("반영일은 평일", weekday > 0 && weekday < 6, n.id);
    check("현지 발표일이 반영일보다 앞", !n.announced || n.announced < n.date, n.id);
    check("종류", SNC_CATEGORIES.includes(n.category), n.id);
    check("종목", n.stocks.length > 0 && n.stocks.every((s) => Object.hasOwn(STOCKS, s)), n.id);
    check("출처 주소", /^(https:\/\/|\/[a-z].*\/$)/.test(n.source.url), n.id);
    check("요약 길이", n.summary.length >= 30 && n.summary.length <= 140, `${n.id} ${n.summary.length}`);
  }
  for (const s of Object.keys(STOCKS)) check("종목별 뉴스 5건 이상", SNC_NEWS.filter((n) => n.stocks.includes(s)).length >= 5, s);
  for (const [id, s] of Object.entries(SECTORS)) check("섹터 종목 2개 이상, 등록된 종목만", s.stocks.length >= 2 && s.stocks.every((x) => Object.hasOwn(STOCKS, x)), id);
  for (const s of Object.keys(STOCKS)) check("모든 종목이 섹터에 있음", Object.values(SECTORS).some((x) => x.stocks.includes(s)), s);
  check("소개 5문단·800자", SNC_INTRO.length >= 5 && SNC_INTRO.join("").length >= 800, SNC_INTRO.join("").length);
  check("FAQ 5개", SNC_FAQ.length >= 5);
  check("뉴스는 날짜순으로 적음", SNC_NEWS.every((n, i) => i === 0 || SNC_NEWS[i - 1].date <= n.date));
  for (const c of SNC_CATEGORIES) check("분류마다 뉴스가 있음", SNC_NEWS.some((n) => n.category === c), c);
  // 계속 갱신하는 페이지라 제목·설명에 연도를 넣지 않는다
  for (const k of ["title", "seoTitle", "description"]) check("연도 없음", !/20\d\d/.test(SNC_META[k]), k);
  check("설명 80~120자", SNC_META.description.length >= 80 && SNC_META.description.length <= 120, SNC_META.description.length);
  check("1년 보기는 받는 주가(380일) 안", RANGES[12] >= 240 && RANGES[12] < 252, RANGES[12]);
  check("날짜 표기", formatDate("2027-01-06") === "2027년 1월 6일");

  // 2. 등락률
  const closes = [100, 90, 99, 120];
  check("당일", Math.abs(returnAfter(closes, 1, 1) + 10) < 1e-9);
  check("3거래일", Math.abs(returnAfter(closes, 1, 3) - 20) < 1e-9);
  check("아직 지나지 않음", returnAfter(closes, 1, 4) === null);
  check("첫날은 기준이 없음", returnAfter(closes, 0, 1) === null);
  check("없는 날짜", returnAfter(closes, -1, 1) === null && returnAfter(closes, -1, 5) === null);
  check("표기", formatPct(-3.03) === "▼ 3.0%" && formatPct(0.04) === "0.0%" && formatPct(null) === "아직 없음" && formatGap(-2.05).startsWith("−"));
  check("공통 날짜만", JSON.stringify(joinRows([["2026-01-05", 3], ["2026-01-02", 2], ["2026-01-06", 4]], [["2026-01-02", 20], ["2026-01-05", 30]])) === '[["2026-01-02",2,20],["2026-01-05",3,30]]');

  // 3. 서버 함수: 공공데이터 응답을 흉내 낸다
  const KEY = "test+key/=";
  const saved = new Map();
  globalThis.caches = { default: { match: async (r) => saved.get(r.url)?.clone(), put: async (r, v) => { saved.set(r.url, v); } } };
  const realFetch = globalThis.fetch;
  let calls = [];
  let fail = false;
  let hang = 0;
  let savedCopy = null;
  globalThis.fetch = async (url, options) => {
    const u = new URL(url);
    if (u.hostname !== "apis.data.go.kr") return savedCopy && u.hostname === "cdn.jsdelivr.net" ? Response.json(savedCopy) : new Response("", { status: 404 });
    calls.push(u);
    if (hang-- > 0) return new Promise((_, reject) => options.signal.addEventListener("abort", () => reject(options.signal.reason)));
    if (fail) return new Response(`<error>${u.search}</error>`, { status: 500 });
    const item = u.pathname.includes("getETFPriceInfo")
      ? [{ basDt: "20261113", srtnCd: "360750", clpr: "25120" }, { basDt: "20261112", srtnCd: "360750", clpr: "25000" }]
      : u.pathname.includes("getStockPriceInfo")
      ? [{ basDt: "20261113", srtnCd: "000660", clpr: "1216000" }, { basDt: "20261112", srtnCd: "000660", clpr: "1254000" }, { basDt: "20261112", srtnCd: "0006600", clpr: "1" }]
      : [{ basDt: "20261113", idxNm: "코스피", clpr: "5290.53" }, { basDt: "20261112", idxNm: "코스피", clpr: "5342.73" }, { basDt: "20261112", idxNm: "코스피 200", clpr: "1" }];
    return Response.json({ response: { header: { resultCode: "00" }, body: { items: { item } } } });
  };
  const call = (query, env = { DATA_GO_KR_KEY: KEY }) => onRequestGet({ request: new Request(`https://x.test/api/stock-prices${query}`), env, waitUntil: (p) => p });
  for (const q of ["", "?stock=005930", "?stock=toString"]) check("모르는 종목은 400", (await call(q)).status === 400, q);
  check("키가 없으면 503", (await call("?stock=hynix", {})).status === 503);
  check("잘못된 요청은 외부를 부르지 않음", calls.length === 0);
  fail = true;
  const failed = await call("?stock=hynix");
  const failedText = await failed.text();
  check("외부 오류는 502이고 저장하지 않음", failed.status === 502 && failed.headers.get("cache-control") === "no-store" && saved.size === 0);
  check("오류에 키가 없음", !failedText.includes("test") && !failedText.includes("serviceKey"));
  fail = false;
  calls = [];
  const good = await (await call("?stock=hynix")).json();
  check("날짜순으로 합침", JSON.stringify(good.rows) === '[["2026-11-12",1254000,5342.73],["2026-11-13",1216000,5290.53]]', JSON.stringify(good.rows));
  check("키를 그대로 전달", calls.length === 2 && calls.every((u) => u.searchParams.get("serviceKey") === KEY));
  await call("?stock=hynix&x=1");
  check("저장된 응답을 다시 씀", calls.length === 2, calls.length);
  const etf = await (await call("?stock=sp500")).json();
  check("ETF는 증권상품시세정보에서 받음", JSON.stringify(etf.rows) === '[["2026-11-12",25000,5342.73],["2026-11-13",25120,5290.53]]', JSON.stringify(etf.rows));
  saved.clear();
  hang = 6; // 주가와 코스피가 세 번씩 멈춤
  const began = Date.now();
  check("답이 멈추면 다시 불러 받음", (await call("?stock=hynix")).status === 200 && Date.now() - began < 6000);
  saved.clear();
  hang = 0;
  fail = true;
  savedCopy = { stock: "hynix", source: "금융위원회", rows: good.rows };
  const old = await call("?stock=hynix");
  const oldBody = await old.json();
  check("실패하면 저장해 둔 주가를 보여 주고 캐시하지 않음", old.status === 200 && old.headers.get("cache-control") === "no-store" && oldBody.saved === true && oldBody.rows.length === 2 && saved.size === 0);
  check("다른 종목의 저장 주가는 쓰지 않음", (await call("?stock=samsung")).status === 502);
  fail = false;
  hang = 4; // 주가와 코스피가 두 번씩 멈춤: 저장 주가를 먼저 주고, 새 주가는 뒤에서 받아 저장
  const late = await (await call("?stock=hynix")).json();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  check("늦으면 저장 주가를 먼저 보여 주고 새 주가를 캐시함", late.saved === true && saved.size === 1);
  globalThis.fetch = realFetch;
}

if (errors.length) {
  console.error(`주가와 뉴스 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`주가와 뉴스 검사 통과: 뉴스 ${SNC_NEWS.length}건`);
