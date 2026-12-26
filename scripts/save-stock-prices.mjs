// 실제 사이트에서 종목별 주가를 받아 폴더에 저장한다. 공공데이터가 멈췄을 때 functions/api/stock-prices.js 가 대신 보여 준다.
//   node scripts/save-stock-prices.mjs <저장할 폴더>
import { mkdirSync, writeFileSync } from "node:fs";
import { STOCKS } from "../public/scripts/stock-news-core.js";

const SITE = "https://bigyocalc.com/api/stock-prices?stock=";
const SAVED = "https://raw.githubusercontent.com/ioilblogtool-ui/blog-tool/stock-prices-data/";
const TRIES = 5;
const MAX_AGE_DAYS = 14; // 명절 연휴보다 길게 잡는다
const out = process.argv[2];
if (!out) throw new Error("저장할 폴더를 적어 주세요");
mkdirSync(out, { recursive: true });

const valid = (body, id) => body?.stock === id && Array.isArray(body.rows) && body.rows.length >= 200
  && body.rows.every(([date, close, kospi]) => /^\d{4}-\d{2}-\d{2}$/.test(date) && close > 0 && kospi > 0);
const get = async (url, id) => {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    const body = response.ok ? await response.json() : null;
    return valid(body, id) ? body : null;
  } catch { return null; }
};
const lastDate = (body) => body?.rows.at(-1)[0] ?? "";

const problems = [];
async function save(id) {
  let fresh = null;
  for (let i = 0; i < TRIES && !fresh; i++) {
    if (i) await new Promise((resolve) => setTimeout(resolve, 3000));
    const body = await get(SITE + id, id);
    if (body && !body.saved) fresh = body; // saved 는 이 작업이 전에 저장한 값이라 새 주가가 아니다
  }
  const previous = await get(`${SAVED}${id}.json`, id);
  const body = lastDate(fresh) >= lastDate(previous) ? fresh : previous;
  if (!body) { problems.push(`${id}: 주가 없음`); return; }
  writeFileSync(`${out}/${id}.json`, JSON.stringify({ stock: id, source: body.source, rows: body.rows }));
  if (Date.now() - Date.parse(lastDate(body)) > MAX_AGE_DAYS * 86400000) problems.push(`${id}: ${lastDate(body)} 뒤로 갱신되지 않음`);
  console.log(`${id} ${lastDate(body)} ${body === fresh ? "새로 받음" : "전에 저장한 값 유지"}`);
}

// 공공데이터에 요청이 몰리지 않게 네 종목씩 받는다
const queue = Object.keys(STOCKS);
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await save(queue.shift()); }));
if (problems.length) {
  console.error(problems.map((p) => `::error::${p}`).join("\n"));
  process.exit(1);
}
