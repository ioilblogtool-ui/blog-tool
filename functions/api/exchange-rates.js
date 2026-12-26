// GET /api/exchange-rates → { rates: { USD: { krw, date, source }, … } } (1단위당 원)
// 유럽중앙은행 기준환율로 계산한다. 유럽중앙은행이 다루지 않는 동·대만달러만 Frankfurter 자료를 쓴다. 인증키는 필요 없다.
const ECB = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
const FRANKFURTER = "https://api.frankfurter.dev";
const CACHE_SECONDS = 3600;
const LAST_SECONDS = 7 * 86400;
const MAX_AGE_DAYS = 14; // 연휴보다 길게 잡는다
// 2026-12-24 환율. 받은 값이 절반보다 작거나 두 배보다 크면 잘못된 자료로 보고 버린다
const EXPECTED = { USD: 1335, EUR: 1428, JPY: 8.24, GBP: 1705, AUD: 870, SGD: 1027, THB: 39.4, PHP: 20.8, VND: 0.0514, TWD: 40.4 };
const EXTRA = ["VND", "TWD"];

const json = (body, status, cache) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache, "x-robots-tag": "noindex" },
});

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
  if (!response.ok) throw new Error(`upstream ${response.status}`);
  return response;
}

// perEuro: 1유로당 각 통화 금액
function toKrw(perEuro, date, source, codes) {
  const age = Date.now() - Date.parse(date);
  if (!(age < MAX_AGE_DAYS * 86400000)) throw new Error("old rates");
  const rates = {};
  for (const code of codes) {
    const krw = perEuro.KRW / (code === "EUR" ? 1 : perEuro[code]);
    if (krw > EXPECTED[code] / 2 && krw < EXPECTED[code] * 2) rates[code] = { krw: Number(krw.toPrecision(6)), date, source };
  }
  return rates;
}

async function loadMain() {
  const codes = Object.keys(EXPECTED).filter((code) => !EXTRA.includes(code));
  const parse = (perEuro, date) => {
    const rates = toKrw(perEuro, date, "유럽중앙은행", codes);
    if (!rates.USD) throw new Error("no usd");
    return rates;
  };
  try {
    const xml = await (await get(ECB)).text();
    const perEuro = Object.fromEntries([...xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g)].map((m) => [m[1], Number(m[2])]));
    return parse(perEuro, xml.match(/time=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1]);
  } catch {
    const body = await (await get(`${FRANKFURTER}/v1/latest?base=EUR`)).json(); // 같은 유럽중앙은행 자료를 다시 제공하는 곳
    return parse(body.rates, body.date);
  }
}

async function loadExtra() {
  const rows = await (await get(`${FRANKFURTER}/v2/rates?base=EUR&quotes=${["KRW", ...EXTRA].join(",")}`)).json();
  const date = rows.map((row) => row.date).sort()[0];
  return toKrw(Object.fromEntries(rows.map((row) => [row.quote, row.rate])), date, "Frankfurter", EXTRA);
}

export async function onRequestGet({ request, waitUntil }) {
  // 다른 쿼리를 붙여도 저장된 응답을 쓰도록 주소를 정리한다
  const cacheKey = new Request(new URL("/api/exchange-rates", request.url));
  const lastKey = new Request(new URL("/api/exchange-rates?last", request.url));
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  const [main, extra] = await Promise.allSettled([loadMain(), loadExtra()]);
  if (main.status === "fulfilled") {
    const body = { rates: { ...main.value, ...(extra.value ?? {}) } };
    const response = json(body, 200, `public, max-age=${CACHE_SECONDS}`);
    waitUntil(Promise.all([
      caches.default.put(cacheKey, response.clone()),
      caches.default.put(lastKey, json(body, 200, `public, max-age=${LAST_SECONDS}`)),
    ]));
    return response;
  }
  // 둘 다 실패하면 마지막으로 받은 환율을 쓴다. 화면에 환율 날짜가 함께 나온다
  const last = await caches.default.match(lastKey);
  if (last) return json(await last.json(), 200, "no-store");
  return json({ error: "rates unavailable" }, 502, "no-store");
}
