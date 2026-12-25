// GET /api/stock-prices?stock=hynix → { stock, source, rows: [[날짜, 종가, 코스피], …] }
// 금융위원회 공공데이터(주식시세정보·증권상품시세정보·지수시세정보). 인증키는 Cloudflare Pages 환경변수 DATA_GO_KR_KEY 에만 둔다.
import { STOCKS, joinRows } from "../../public/scripts/stock-news-core.js";

const API = "https://apis.data.go.kr/1160100";
const DAYS_BACK = 380;
const CACHE_SECONDS = 3600;

const compact = (date) => date.toISOString().slice(0, 10).replaceAll("-", "");
const json = (body, status, cache) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache, "x-robots-tag": "noindex" },
});

async function load(path, params, key, pick) {
  const query = new URLSearchParams({ serviceKey: key, resultType: "json", numOfRows: "1000", pageNo: "1", ...params });
  const response = await fetch(`${API}/${path}?${query}`, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`upstream ${response.status}`);
  const data = await response.json();
  const result = data?.response ?? data; // 명세에는 header·body 만 적혀 있어 바깥 묶음이 없어도 읽는다
  if (result?.header?.resultCode !== "00") throw new Error("upstream result");
  const items = [result.body?.items?.item ?? []].flat();
  return items.filter(pick).map((item) => [
    String(item.basDt).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3"),
    Number(item.clpr),
  ]);
}

// 공공데이터가 가끔 한 번씩 실패해 한 번만 다시 부른다
const loadTwice = (...args) => load(...args).catch(() => load(...args));

export async function onRequestGet({ request, env, waitUntil }) {
  const id = new URL(request.url).searchParams.get("stock") ?? "";
  if (!Object.hasOwn(STOCKS, id)) return json({ error: "unknown stock" }, 400, "no-store");
  if (!env.DATA_GO_KR_KEY) return json({ error: "not configured" }, 503, "no-store");

  // 다른 쿼리를 붙여도 저장된 응답을 쓰도록 주소를 정리한다
  const cacheKey = new Request(new URL(`/api/stock-prices?stock=${id}`, request.url));
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  const now = new Date();
  const beginBasDt = compact(new Date(now.getTime() - DAYS_BACK * 86400000));
  const endBasDt = compact(new Date(now.getTime() + 86400000));
  const { code, etf } = STOCKS[id];
  const pricePath = etf ? "GetSecuritiesProductInfoService_V3/getETFPriceInfo_V3" : "GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3";
  try {
    const [stock, index] = await Promise.all([
      loadTwice(pricePath, { likeSrtnCd: code, beginBasDt, endBasDt }, env.DATA_GO_KR_KEY, (item) => item.srtnCd === code),
      loadTwice("GetMarketIndexInfoService_V3/getStockMarketIndex_V3", { idxNm: "코스피", beginBasDt, endBasDt }, env.DATA_GO_KR_KEY, (item) => item.idxNm === "코스피"),
    ]);
    const rows = joinRows(stock, index);
    if (rows.length < 2) throw new Error("no rows");
    const response = json({ stock: id, source: "금융위원회", rows }, 200, `public, max-age=${CACHE_SECONDS}`);
    waitUntil(caches.default.put(cacheKey, response.clone()));
    return response;
  } catch {
    // 오류 내용에 요청 주소(인증키)가 섞일 수 있어 화면과 로그에 남기지 않는다
    return json({ error: "prices unavailable" }, 502, "no-store");
  }
}
