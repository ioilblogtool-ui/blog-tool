// 페이지 전용 스타일이 모든 페이지에 실려 나가지 않는지 검사한다.
//  1) app.scss 에는 공통 스타일만 둔다 (scss/pages/ 는 seo-content 만 허용)
//  2) scss/pages/ 의 모든 파일은 어딘가에서 import 되어야 한다 (연결 누락 방지)
//  3) 공통 스타일은 페이지 스타일보다 먼저 불러와야 한다 (순서가 바뀌면 여백·색이 달라진다)
//  4) 빌드된 페이지마다 불러오는 CSS 합계가 상한을 넘지 않아야 한다
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const MAX_KB = 200; // 압축 전 기준
const SHARED = new Set(["seo-content"]);
const errors = [];

const walk = (dir, ext) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path, ext);
    return entry.name.endsWith(ext) ? [path] : [];
  });

const appScss = readFileSync("src/styles/app.scss", "utf8");
for (const [, name] of appScss.matchAll(/^\s*@(?:use|import|forward)\s+["']\.?\/?scss\/pages\/_?([^"']+?)(?:\.scss)?["']/gm)) {
  if (!SHARED.has(name)) {
    errors.push(`app.scss: scss/pages/${name} 은 공통 스타일이 아닙니다. 해당 .astro 파일에서 import 하세요.`);
  }
}

const imported = new Set(SHARED);
for (const file of walk("src", ".astro")) {
  for (const [, name] of readFileSync(file, "utf8").matchAll(/^\s*import\s+["'][^"']*scss\/pages\/_([^"']+)\.scss["']/gm)) {
    imported.add(name);
  }
}
for (const file of readdirSync("src/styles/scss/pages")) {
  const name = file.replace(/^_|\.scss$/g, "");
  if (!imported.has(name)) errors.push(`${file}: 이 스타일을 import 하는 페이지가 없습니다.`);
}

const size = new Map();
const cssSize = (href) => {
  if (!size.has(href)) size.set(href, existsSync(`dist${href}`) ? readFileSync(`dist${href}`).length : 0);
  return size.get(href);
};
let largest = [0, ""];
const firstSheet = new Map();
const pages = walk("dist", ".html");
for (const file of pages) {
  const html = readFileSync(file, "utf8");
  let total = 0;
  const first = html.match(/<link[^>]+href="(\/_astro\/[^"]+\.css)"/)?.[1] ?? "없음";
  firstSheet.set(first, [...(firstSheet.get(first) ?? []), file]);
  for (const [, href] of html.matchAll(/<link[^>]+href="(\/_astro\/[^"]+\.css)"/g)) total += cssSize(href);
  for (const [, css] of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) total += Buffer.byteLength(css);
  if (total > largest[0]) largest = [total, file];
  if (total > MAX_KB * 1024) errors.push(`${file}: CSS ${Math.round(total / 1024)}KB (상한 ${MAX_KB}KB)`);
}

const [, ...misordered] = [...firstSheet.entries()].sort((a, b) => b[1].length - a[1].length);
for (const [href, files] of misordered) {
  for (const file of files) errors.push(`${file}: 공통 스타일보다 ${href} 를 먼저 불러옵니다. 다른 페이지의 스타일 파일을 함께 쓰고 있는지 확인하세요.`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`페이지 CSS 검사 통과: ${pages.length}개 페이지, 가장 큰 페이지 ${Math.round(largest[0] / 1024)}KB (${largest[1]})`);
