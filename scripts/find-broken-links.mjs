// 페이지에 걸린 외부 링크 가운데 없어진 것을 찾는다. 링크를 고치거나 지우지는 않는다.
//   npm run build && node scripts/find-broken-links.mjs            결과 보기
//   npm run build && node scripts/find-broken-links.mjs <파일>     깨진 링크가 있으면 이슈로 쓸 글(첫 줄 제목)을 쓴다
// .github/workflows/find-broken-links.yml 이 매달 실행해 이슈를 만든다.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OWN = "bigyocalc.com";
// 제휴 링크는 자동으로 열면 클릭으로 집계될 수 있어 점검하지 않는다
const AFFILIATE = /(^|\.)(coupang\.com|coupa\.ng|linkprice\.com|adpick\.co\.kr)$/;
const HOSTS_AT_ONCE = 20;
const TIMEOUT = 20_000;
const GIVE_UP_AFTER = 2; // 한 사이트에서 연달아 이만큼 접속이 안 되면 나머지 링크는 확인하지 않는다

/** 한 페이지의 외부 링크. 우리 사이트와 제휴 링크는 뺀다 */
export function externalLinks(html) {
  const links = new Set();
  for (const [, raw] of html.matchAll(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"/g)) {
    const text = raw.replace(/&(amp|#38);/g, "&");
    if (!URL.canParse(text)) continue;
    const { hostname } = new URL(text);
    if (hostname === OWN || hostname.endsWith(`.${OWN}`) || AFFILIATE.test(hostname)) continue;
    links.add(text);
  }
  return links;
}

/**
 * 없어진 링크(gone), 첫 화면으로 넘어간 링크(home), 정상(ok), 알 수 없음(unknown).
 * 접속 거부·시간 초과·서버 오류는 해외 서버라서 막힌 것일 수 있어 깨졌다고 보지 않는다.
 */
export function classify(url, { status, finalUrl, errorCode }) {
  if (errorCode) return errorCode === "ENOTFOUND" ? "gone" : "unknown";
  const from = new URL(url);
  const isHome = (u) => /^\/(index\.\w+|main\.\w+)?$/.test(u.pathname) && !u.search;
  // 첫 화면이 404·410 이면 해외 접속을 막은 것이다(삼성증권은 해외에 410 으로 답한다)
  if (status === 404 || status === 410) return isHome(from) ? "unknown" : "gone";
  if (status < 200 || status >= 300) return "unknown";
  const to = new URL(finalUrl);
  // noti.kinfa.or.kr 처럼 점검 안내 화면으로 잠시 넘기는 경우는 깨진 것이 아니다
  if (/^(noti|notice)\./.test(to.hostname) && to.hostname !== from.hostname) return "unknown";
  return !isHome(from) && isHome(to) ? "home" : "ok";
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT),
      headers: { "user-agent": "Mozilla/5.0 (compatible; bigyocalc-link-check)", accept: "text/html,*/*", "accept-language": "ko" },
    });
    await response.body?.cancel();
    return { status: response.status, finalUrl: response.url };
  } catch (error) {
    return { errorCode: error.cause?.code ?? error.name };
  }
}

/** 같은 사이트에는 1초 간격으로 하나씩, 서로 다른 사이트는 동시에 요청한다 */
export async function inspect(urls, { ask = request, pause = 1000 } = {}) {
  const byHost = Map.groupBy(urls, (url) => new URL(url).hostname);
  const queue = [...byHost.values()].sort((a, b) => b.length - a.length);
  const results = new Map();
  await Promise.all(Array.from({ length: HOSTS_AT_ONCE }, async () => {
    for (let group = queue.shift(); group; group = queue.shift()) {
      let missed = 0;
      for (const url of group) {
        if (missed >= GIVE_UP_AFTER) {
          results.set(url, { errorCode: "SKIPPED", kind: "unknown" });
          continue;
        }
        const answer = await ask(url);
        missed = answer.errorCode && answer.errorCode !== "ENOTFOUND" ? missed + 1 : 0;
        results.set(url, { ...answer, kind: classify(url, answer) });
        await sleep(pause);
      }
    }
  }));
  return results;
}

const reason = ({ status, errorCode, kind }) =>
  kind === "home" ? "첫 화면으로 이동" : errorCode === "ENOTFOUND" ? "사이트 주소가 없어짐" : `응답 ${status}`;

export function report(links, results, month) {
  const rows = [...results].filter(([, r]) => r.kind === "gone" || r.kind === "home");
  if (!rows.length) return "";
  const list = (kind) => rows.filter(([, r]) => r.kind === kind).map(([url, r]) => {
    const pages = [...links.get(url)];
    const shown = pages.slice(0, 5).map((path) => `[${path}](https://${OWN}${path})`).join(", ");
    return `- [ ] ${reason(r)}: <${url}>\n  - 쓰인 곳: ${shown}${pages.length > 5 ? ` 외 ${pages.length - 5}곳` : ""}`;
  });
  const section = (title, items) => (items.length ? `\n**${title} (${items.length}개)**\n\n${items.join("\n")}\n` : "");
  const unknown = [...results.values()].filter((r) => r.kind === "unknown").length;
  return `[링크 점검] ${month} 깨진 외부 링크 ${rows.length}개
외부 링크 ${results.size}개를 두 번 확인해 찾았습니다. 링크는 자동으로 고치지 않았습니다.
${section("없어진 링크", list("gone"))}${section("첫 화면으로 넘어가는 링크", list("home"))}
접속이 거부되거나 응답이 없던 ${unknown}개는 해외 서버라서 막힌 것일 수 있어 넣지 않았습니다. 쿠팡 등 제휴 링크는 점검하지 않습니다.

같은 내용의 새 주소로 바꾸거나, 근거로 쓰는 링크면 다른 공식 자료를 찾은 뒤 이 이슈를 닫으세요.
`;
}

const htmlFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) return htmlFiles(path);
  return entry.name.endsWith(".html") ? [path] : [];
});

async function main(output) {
  const links = new Map();
  for (const file of htmlFiles("dist")) {
    const path = file.replaceAll("\\", "/").replace(/^dist/, "").replace(/index\.html$/, "");
    for (const url of externalLinks(readFileSync(file, "utf8"))) links.set(url, (links.get(url) ?? new Set()).add(path));
  }
  if (links.size < 300) throw new Error(`외부 링크를 ${links.size}개만 찾음. 빌드 결과를 확인하세요`);

  const results = await inspect([...links.keys()]);
  // 잠깐 멈춘 사이트를 깨졌다고 하지 않게, 문제가 있던 링크만 1분 뒤 다시 확인한다
  const suspects = [...results].filter(([, r]) => r.kind === "gone" || r.kind === "home").map(([url]) => url);
  if (suspects.length) {
    await sleep(60_000);
    for (const [url, result] of await inspect(suspects)) results.set(url, result);
  }

  const count = (kind) => [...results.values()].filter((r) => r.kind === kind).length;
  console.log(`외부 링크 ${results.size}개: 정상 ${count("ok")}, 없어짐 ${count("gone")}, 첫 화면으로 이동 ${count("home")}, 알 수 없음 ${count("unknown")}`);
  for (const [url, r] of results) if (r.kind !== "ok") console.log(`${r.kind}\t${r.status ?? r.errorCode}\t${url}`);
  const month = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit" }).format(new Date());
  const text = report(links, results, month);
  if (output && text) writeFileSync(output, text);
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/find-broken-links.mjs")) await main(process.argv[2]);
