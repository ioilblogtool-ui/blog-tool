// 빌드가 끝나면 /scripts/*.js 주소에 파일 내용으로 만든 버전(?v=해시)을 붙인다. astro.config.mjs 가 부른다.
// - 스크립트를 고치면 버전이 저절로 바뀐다. 손으로 적은 ?v= 는 덮어쓰므로 새로 적거나 올릴 필요가 없다.
// - 스크립트가 불러오는 파일이 바뀌어도 버전이 바뀐다. 그래서 방문자 브라우저에 새 화면과 옛 계산식이 섞이지 않는다.
// 개발 서버(npm run dev)에는 적용되지 않는다. 캐시를 쓰지 않아 필요 없다.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// from "./a.js", import "./a.js", import("./a.js"), 그리고 /scripts/ 로 시작하는 주소
const IMPORT = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])(\.\/|\/scripts\/)([\w.-]+\.js)(?:\?[^"']*)?\2/g;
const HTML_REF = /(["'`])\/scripts\/([\w.-]+\.js)(?:\?[^"'`]*)?\1/g;

/** @param {Map<string, string>} sources 파일 이름 → 내용. 버전을 붙인 내용과 버전을 돌려준다 */
export function versionSources(sources) {
  const done = new Map();
  const visit = (name, path) => {
    if (done.has(name)) return done.get(name).version;
    if (!sources.has(name)) throw new Error(`없는 스크립트를 불러옴: ${[...path, name].join(" → ")}`);
    if (path.includes(name)) throw new Error(`스크립트가 서로를 불러와 버전을 정할 수 없음: ${[...path, name].join(" → ")}`);
    const code = sources.get(name).replace(IMPORT, (_, keyword, quote, prefix, target) =>
      `${keyword}${quote}${prefix}${target}?v=${visit(target, [...path, name])}${quote}`);
    const version = createHash("sha256").update(code).digest("hex").slice(0, 10);
    done.set(name, { code, version });
    return version;
  };
  for (const name of sources.keys()) visit(name, []);
  return done;
}

/** @param {(name: string) => string} versionOf 없는 파일이면 오류를 낸다 */
export const versionHtml = (html, versionOf) =>
  html.replace(HTML_REF, (_, quote, name) => `${quote}/scripts/${name}?v=${versionOf(name)}${quote}`);

const htmlFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) return htmlFiles(path);
  return entry.name.endsWith(".html") ? [path] : [];
});

export function versionDist(dist) {
  const dir = join(dist, "scripts");
  const names = readdirSync(dir).filter((name) => name.endsWith(".js"));
  const scripts = versionSources(new Map(names.map((name) => [name, readFileSync(join(dir, name), "utf8")])));
  for (const [name, { code }] of scripts) writeFileSync(join(dir, name), code);
  const pages = htmlFiles(dist);
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    const next = versionHtml(html, (name) => {
      if (!scripts.has(name)) throw new Error(`${file}: 없는 스크립트 /scripts/${name}`);
      return scripts.get(name).version;
    });
    if (next !== html) writeFileSync(file, next);
  }
  return { scripts: scripts.size, pages: pages.length };
}

export default function scriptVersion() {
  return {
    name: "script-version",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const { scripts, pages } = versionDist(fileURLToPath(dir));
        logger.info(`스크립트 ${scripts}개, 페이지 ${pages}개에 버전을 붙임`);
      },
    },
  };
}
