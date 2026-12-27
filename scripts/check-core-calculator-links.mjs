/**
 * 상세 안내 본문의 핵심 계산기 문장 링크 검사 — 빌드 후 실행.
 * - 자료에 적은 페이지마다 문장 링크가 그대로 나오고, 최대 2개인지
 * - 링크한 계산기 페이지가 실제로 있고, 자기 자신이나 같은 페이지의 다른 링크와 겹치지 않는지
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { PAGE_SENTENCES, getCoreCalculatorSentences } from "../src/data/coreCalculatorLinks.ts";

const errors = [];
const count = {};
const read = (path) => readFileSync(`dist${path}index.html`, "utf8");

for (const path of Object.keys(PAGE_SENTENCES)) {
  if (!existsSync(`dist${path}index.html`)) {
    errors.push(`${path}: 빌드된 페이지가 없음`);
    continue;
  }
  const html = read(path);
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;
  const sentences = getCoreCalculatorSentences(path);
  const shown = (main.match(/class="seo-copy__calculator"/g) ?? []).length;
  if (shown !== sentences.length || shown > 2) errors.push(`${path}: 문장 링크 ${shown}개 (자료 ${sentences.length}개, 최대 2개)`);
  for (const { before, href, label, after } of sentences) {
    count[href] = (count[href] ?? 0) + 1;
    if (!existsSync(`dist${href}index.html`)) errors.push(`${path}: 없는 계산기 ${href}`);
    if (href === path) errors.push(`${path}: 자기 자신을 링크함`);
    if (!main.includes(`${before}<a href="${href}">${label}</a>${after}`)) errors.push(`${path}: 문장이 자료와 다름 (${label})`);
    const links = main.split(`href="${href}`).length - 1;
    if (links !== 1) errors.push(`${path}: ${label} 링크가 ${links}번 나옴 — 자료에서 빼세요`);
  }
}

// 자료에 없는 페이지에는 문장 링크가 나오면 안 된다.
const pages = readdirSync("dist", { recursive: true }).map((f) => String(f).replaceAll("\\", "/")).filter((f) => f.endsWith("index.html"));
for (const file of pages) {
  const path = `/${file.replace(/index\.html$/, "")}`;
  if (!PAGE_SENTENCES[path] && readFileSync(`dist/${file}`, "utf8").includes('class="seo-copy__calculator"')) errors.push(`${path}: 자료에 없는 문장 링크`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`핵심 계산기 문장 링크 ${Object.keys(PAGE_SENTENCES).length}개 페이지 통과: ${Object.entries(count).map(([h, n]) => `${h.split("/")[2]} ${n}`).join(", ")}`);
