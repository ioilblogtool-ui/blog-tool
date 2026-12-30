// 본문이 바뀐 페이지의 사이트맵 날짜(lastmod)를 고쳤는지 검사한다. 날짜가 그대로면 네이버·Bing 자동 알림에서 빠진다.
//   node scripts/sitemap-dates.mjs --base <비교할 저장소 폴더>         검사만 (두 폴더 모두 빌드돼 있어야 한다)
//   node scripts/sitemap-dates.mjs --base <비교할 저장소 폴더> --fix   날짜를 오늘로 고침
//   node scripts/sitemap-dates.mjs tools/salary tools/retirement       적은 페이지의 날짜를 오늘로 고침 (빌드 필요 없음)
// 빌드된 본문 글자와 계산기에 넣는 값을 비교한다. 계산기·리포트·게임·비교표만 보고 목록이나 소개 페이지는 보지 않는다.
// 링크 글자, 여러 페이지에서 똑같이 바뀐 공통 부분, 숫자 없는 문장 하나만 더한 것은 세지 않는다.
// 계산 스크립트(public/scripts)만 고친 것은 알 수 없으니, 결과가 달라지면 세 번째 방법으로 직접 고친다.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { sitemapEntries } from "./indexnow.mjs";
import { touchSitemap } from "./update-monthly-prices.mjs";

const SITE = "https://bigyocalc.com";
const SITEMAP = "public/sitemap.xml";
const SHARED = 5; // 같은 변화가 이보다 많은 페이지에 있으면 공통 부분으로 본다
const CONTENT = /^\/(tools|reports|play|compare)\/[^/]+\//;
const today = () => new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10); // 한국 날짜

/** 페이지에서 방문자가 읽는 글자와 계산기에 넣는 값을 줄 단위로 뽑는다 */
export function contentLines(source) {
  const html = source.replaceAll("&#38;", "&amp;"); // Astro 버전에 따라 & 를 적는 방식이 다르다
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "";
  const data = [...main.matchAll(/<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const text = main
    .replace(/<(script|style|svg|a)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<\/?(strong|em|b|span|small|br|sup)\b[^>]*>/g, " ")
    .split(/<[^>]+>/)
    .map((line) => line.replace(/\s+/g, " ").trim());
  const head = [html.match(/<title>([^<]*)/)?.[1], html.match(/<meta name="description" content="([^"]*)/)?.[1]];
  return new Set([...head, ...text, ...data].filter(Boolean));
}

/** @param {Map<string, string>} before 주소 → HTML. 본문이 달라진 주소를 돌려준다 */
export function changedPages(before, after) {
  const changes = new Map();
  const seen = new Map();
  for (const [path, html] of after) {
    if (!CONTENT.test(path) || !before.has(path) || before.get(path) === html) continue;
    const old = contentLines(before.get(path));
    const now = contentLines(html);
    const lines = [...[...old].filter((line) => !now.has(line)), ...[...now].filter((line) => !old.has(line))];
    const removed = [...old].some((line) => !now.has(line));
    changes.set(path, { lines, removed });
    for (const line of lines) seen.set(line, (seen.get(line) ?? 0) + 1);
  }
  return new Map([...changes]
    .map(([path, { lines, removed }]) => [path, lines.filter((line) => seen.get(line) <= SHARED), removed])
    .filter(([, lines, removed]) => lines.length > 1 || (lines.length === 1 && (removed || /\d/.test(lines[0]))))
    .map(([path, lines]) => [path, lines]));
}

/** 본문이 바뀌었는데 날짜가 그대로인 주소. 날짜가 이미 오늘이면 오늘 알림이 갔으므로 넘어간다 */
export function staleDates(changed, oldXml, newXml, date) {
  const before = sitemapEntries(oldXml);
  const after = sitemapEntries(newXml);
  return [...changed].filter(([path]) => {
    const url = SITE + path;
    return after.has(url) && before.has(url) && after.get(url) <= before.get(url) && after.get(url) < date;
  });
}

const readPages = (dist) => new Map(readdirSync(dist, { recursive: true })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => file.endsWith("/index.html"))
  .map((file) => [`/${file.slice(0, -"index.html".length)}`, readFileSync(join(dist, file), "utf8")]));

function main(args) {
  const date = today();
  const at = args.indexOf("--base");
  if (at < 0) {
    if (!args.length) throw new Error("--base 폴더 또는 tools/salary 같은 주소를 적으세요");
    const pages = args.map((path) => `/${path.replace(/^\/|\/$/g, "")}/`);
    writeFileSync(SITEMAP, touchSitemap(readFileSync(SITEMAP, "utf8"), date, pages));
    return console.log(`날짜를 ${date} 로 고침: ${args.length}개`);
  }
  const base = args[at + 1];
  for (const dist of [join(base, "dist"), "dist"]) if (!existsSync(dist)) throw new Error(`${dist} 가 없음. 먼저 npm run build 를 실행하세요`);
  const changed = changedPages(readPages(join(base, "dist")), readPages("dist"));
  const xml = readFileSync(SITEMAP, "utf8");
  const stale = staleDates(changed, readFileSync(join(base, SITEMAP), "utf8"), xml, date);
  if (!stale.length) return console.log(`통과: 본문이 바뀐 페이지 ${changed.size}개의 사이트맵 날짜 확인`);
  const paths = stale.map(([path]) => path);
  if (args.includes("--fix")) {
    writeFileSync(SITEMAP, touchSitemap(xml, date, paths));
    return console.log(`날짜를 ${date} 로 고침: ${paths.length}개\n${paths.join("\n")}`);
  }
  console.error(`본문이 바뀌었는데 사이트맵 날짜가 그대로인 페이지 ${stale.length}개 (이대로면 네이버·Bing 에 알리지 않음)`);
  for (const [path, lines] of stale) console.error(`- ${path}\n    바뀐 내용 ${lines.length}줄. 예: ${lines.at(-1).slice(0, 100)}`);
  console.error(`\n고치는 방법:\nnode scripts/sitemap-dates.mjs ${paths.map((path) => path.slice(1, -1)).join(" ")}`);
  process.exitCode = 1;
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/sitemap-dates.mjs")) main(process.argv.slice(2));
