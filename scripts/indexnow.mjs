// 새로 올리거나 고친 페이지를 IndexNow 로 알린다(네이버·Bing 등). 구글은 받지 않는다.
//   node scripts/indexnow.mjs https://bigyocalc.com/reports/stock-news-chart/   병합 후 실제 사이트에 반영된 뒤 실행. 여러 개 가능
//   앞에 --dry-run 을 붙이면 확인만 하고 보내지 않는다. Git Bash 는 / 로 시작하는 경로를 바꾸므로 전체 주소를 쓴다
//   node scripts/indexnow.mjs --since <옛 sitemap.xml>   public/sitemap.xml 과 비교해 새 주소와 lastmod 가 바뀐 주소만 알린다.
//     .github/workflows/indexnow.yml 이 병합 뒤 자동으로 쓴다. 실제 사이트에 반영될 때까지 기다린다
// 키는 규격상 공개하는 값이다. public/<키>.txt 가 사이트 주인임을 확인하는 데 쓰인다.
import { readFileSync } from "node:fs";

export const HOST = "bigyocalc.com";
export const KEY = "01dcc8b2d2b6a192ca86bf4e5f1d0145";
const SITE = `https://${HOST}`;
const ENDPOINT = "https://api.indexnow.org/indexnow"; // 참여 검색엔진끼리 공유한다

// 우리 사이트의 슬래시로 끝나는 주소만 받는다. 잘못된 값이면 오류
export function toUrls(args) {
  const urls = args.map((arg) => {
    const url = new URL(arg, SITE);
    if (url.origin !== SITE) throw new Error(`우리 사이트 주소가 아님: ${arg}`);
    if (!url.pathname.endsWith("/")) throw new Error(`끝에 슬래시가 필요함: ${arg}`);
    if (url.search || url.hash) throw new Error(`쿼리나 # 없이 적어야 함: ${arg}`);
    return url.href;
  });
  return [...new Set(urls)];
}

export const payload = (urlList) => ({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList });

/** sitemap 의 [주소, lastmod] */
export function sitemapEntries(xml) {
  return new Map([...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => [
    block.match(/<loc>([^<]+)<\/loc>/)?.[1].trim(),
    block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim() ?? "",
  ]));
}

/** 새로 생겼거나 lastmod 가 뒤로 바뀐 주소만 남긴다 */
export function changedEntries(oldXml, newXml) {
  const before = sitemapEntries(oldXml);
  if (!before.size) throw new Error("옛 사이트맵을 읽지 못함");
  return new Map([...sitemapEntries(newXml)].filter(([url, lastmod]) => !before.has(url) || lastmod > before.get(url)));
}

/** 실제 사이트의 sitemap 에 바뀐 내용이 모두 들어갔는지. 뒤이은 배포로 날짜가 더 늦어진 것도 반영된 것으로 본다 */
export function isDeployed(changed, liveXml) {
  const live = sitemapEntries(liveXml);
  return [...changed].every(([url, lastmod]) => live.has(url) && live.get(url) >= lastmod);
}

const sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));
const get = (url) => fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });

async function pageProblem(url, sitemap) {
  if (!sitemap.includes(`<loc>${url}</loc>`)) return "사이트맵에 없음";
  const page = await get(url);
  if (page.status !== 200) return `페이지 응답 ${page.status}`;
  return /<meta name="robots" content="[^"]*noindex/.test(await page.text()) ? "색인 제외 페이지" : "";
}

async function waitForDeploy(changed) {
  for (let i = 0; i < 45; i++) {
    const response = await get(`${SITE}/sitemap.xml`).catch(() => null);
    if (response?.ok && isDeployed(changed, await response.text())) return sleep(60); // 모든 서버에 퍼질 시간을 준다
    await sleep(20);
  }
  throw new Error("15분 안에 실제 사이트에 반영되지 않음");
}

async function main(args) {
  const dryRun = args.includes("--dry-run");
  const since = args.indexOf("--since");
  const auto = since >= 0;
  let targets = args.filter((arg) => arg !== "--dry-run");
  if (auto) {
    const changed = changedEntries(readFileSync(args[since + 1], "utf8"), readFileSync("public/sitemap.xml", "utf8"));
    if (!changed.size) return console.log("새로 알릴 주소가 없음");
    targets = [...changed.keys()];
    if (dryRun) return console.log(`확인만 함. 바뀐 주소 ${targets.length}개\n${targets.join("\n")}`);
    await waitForDeploy(changed);
  }
  let urls = toUrls(targets);
  if (!urls.length) throw new Error("알릴 주소를 적어야 함. 예: node scripts/indexnow.mjs https://bigyocalc.com/reports/stock-news-chart/");

  const keyFile = await get(payload([]).keyLocation);
  if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) throw new Error("키 파일이 아직 실제 사이트에 없음");
  const sitemap = await (await get(`${SITE}/sitemap.xml`)).text();
  const problems = [];
  for (const url of urls) {
    const problem = await pageProblem(url, sitemap);
    if (problem) problems.push({ url, text: `${problem}: ${url}` });
  }
  // 직접 적은 주소에 문제가 있으면 멈추고, 자동 실행에서는 그 주소만 빼고 보낸 뒤 실패로 알린다
  if (problems.length && !auto) throw new Error(problems.map((p) => p.text).join("\n"));
  urls = urls.filter((url) => !problems.some((p) => p.url === url));
  if (!urls.length) throw new Error(problems.map((p) => p.text).join("\n"));
  if (dryRun) return console.log(`확인만 함. 보낼 주소 ${urls.length}개\n${urls.join("\n")}`);

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload(urls)),
    signal: AbortSignal.timeout(20000),
  });
  if (response.status !== 200 && response.status !== 202) throw new Error(`IndexNow 응답 ${response.status}: ${(await response.text()).slice(0, 300)}`);
  console.log(`IndexNow 접수(${response.status}${response.status === 202 ? ", 키 확인 중" : ""}): ${urls.length}개\n${urls.join("\n")}\n접수일 뿐 검색 반영을 보장하지 않음`);
  if (problems.length) throw new Error(`보내지 않은 주소\n${problems.map((p) => p.text).join("\n")}`);
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/indexnow.mjs")) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`실패: ${error.message}`);
    process.exitCode = 1;
  });
}
