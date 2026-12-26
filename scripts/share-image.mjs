// 빌드가 끝나면 페이지 제목으로 공유 이미지(1200×630 PNG)를 만들어 넣는다. astro.config.mjs 가 부른다.
// - 기본 이미지(og-home)를 쓰는 페이지에만 만든다. 직접 만든 이미지가 있는 페이지는 건드리지 않는다.
// - /tools/salary/ 의 이미지는 /og/tools/salary.png. 같은 위치에 직접 만든 파일이 있으면 그 파일을 쓴다.
// - 글꼴은 scripts/fonts/ 의 파일만 쓴다. 배포 서버에 한글 글꼴이 없어도 모양이 같다.
// 디자인 기준: 가운데 정사각형으로 잘려도 제목이 보이도록 되도록 가운데 600px 안에 넣는다.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { renderAsync } from "@resvg/resvg-js";

const SITE = "https://bigyocalc.com";
const DEFAULT_IMAGE = `${SITE}/og/og-home.png`;
const FONT = {
  fontFiles: ["ExtraBold", "SemiBold"].map((name) => join(import.meta.dirname, "fonts", `Pretendard-${name}.ttf`)),
  loadSystemFonts: false,
  defaultFontFamily: "Pretendard",
};

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const encode = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** "아파트 경비 월급 계산기 2027 | 격일제 실수령액" → { headline, year, sub } */
export function splitTitle(title) {
  const text = title.replace(/\s*[|｜—-]\s*비교계산소\s*$/, "").trim();
  const [, head, tail = ""] = text.match(/^(.+?)(?:\s*[|｜]\s*|\s+[—–-]\s+|:\s+|\s+(?=\())(.+)$/) ?? [null, text];
  // 연도가 딱 하나일 때만 위로 올린다. "2016 vs 2026", "2026~2028" 은 제목에 그대로 둔다.
  const years = head.match(/20\d\d/g) ?? [];
  const lone = /(^|\s)\[?(20\d\d)\]?(?=\s|$)/;
  const year = years.length === 1 ? head.match(lone)?.[2] ?? "" : "";
  const headline = year ? head.replace(lone, " ").replace(/\s+/g, " ").trim() : head;
  return { headline, year, sub: tail.replace(/^\((.*)\)$/, "$1").trim() };
}

const text = (value, y, size, weight, fill) =>
  `<text x="600" y="${y}" text-anchor="middle" font-family="Pretendard" font-weight="${weight}" font-size="${size}" letter-spacing="${(-size * (weight === 800 ? 0.045 : 0.02)).toFixed(2)}" fill="${fill}">${encode(value)}</text>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">${body}</svg>`;

/** 글꼴 파일에서 글자별 폭 표를 읽는다. 그려서 재는 것보다 훨씬 빠르다 */
function readAdvances(file) {
  const font = readFileSync(file);
  const tables = new Map();
  for (let i = 0; i < font.readUInt16BE(4); i++) tables.set(font.toString("latin1", 12 + i * 16, 16 + i * 16), font.readUInt32BE(20 + i * 16));
  const unitsPerEm = font.readUInt16BE(tables.get("head") + 18);
  const metricCount = font.readUInt16BE(tables.get("hhea") + 34);
  const cmap = tables.get("cmap");
  let format12;
  for (let i = 0; i < font.readUInt16BE(cmap + 2); i++) {
    const at = cmap + font.readUInt32BE(cmap + 8 + i * 8);
    if (font.readUInt16BE(at) === 12) format12 = at;
  }
  if (!format12) throw new Error(`${file}: 글자 표(cmap 12)가 없음`);
  return (char) => {
    const code = char.codePointAt(0);
    for (let i = 0, at = format12 + 16; i < font.readUInt32BE(format12 + 12); i++, at += 12) {
      if (code < font.readUInt32BE(at) || code > font.readUInt32BE(at + 4)) continue;
      const glyph = font.readUInt32BE(at + 8) + code - font.readUInt32BE(at);
      return font.readUInt16BE(tables.get("hmtx") + Math.min(glyph, metricCount - 1) * 4) / unitsPerEm;
    }
    throw new Error(`공유 이미지 글꼴에 없는 글자: "${char}" (U+${code.toString(16)})`);
  };
}

const advances = { 800: readAdvances(FONT.fontFiles[0]), 600: readAdvances(FONT.fontFiles[1]) };
const widths = new Map();
export function widthOf(value, size, weight) {
  let total = 0;
  for (const char of value) {
    const key = weight + char;
    if (!widths.has(key)) widths.set(key, advances[weight](char) - (weight === 800 ? 0.045 : 0.02));
    total += widths.get(key);
  }
  return total * size;
}

/** 줄을 바꿔도 되는 조각으로 나눈다. 조각은 그대로 이어 붙이면 원래 제목이 된다 */
const pieces = (headline) => headline
  .replace(/(20\d\d) vs (20\d\d)/g, "$1\u00a0vs\u00a0$2") // 떨어지면 어색한 말은 붙여 둔다
  .replace(/(^|\s)(한|두|몇) /g, "$1$2\u00a0")
  .split(" ")
  // 이름을 넷 이상 늘어놓으면(현대차·기아·…) 가운뎃점 뒤에서도 줄을 바꾼다
  .flatMap((word) => (word.split("·").length >= 4 ? word.split(/(?<=·)/) : [word]).map((piece, i, all) => (i === all.length - 1 ? `${piece} ` : piece)));

/** 단어를 count 줄로 나누는 방법 중 가장 긴 줄이 가장 짧은 것 */
function wrap(words, count) {
  if (count === 1) return [words.join("").trim().replaceAll("\u00a0", " ")];
  let best;
  for (let i = 1; i <= words.length - count + 1; i++) {
    const lines = [...wrap(words.slice(0, i), 1), ...wrap(words.slice(i), count - 1)];
    const longest = Math.max(...lines.map((line) => widthOf(line, 100, 800)));
    if (!best || longest < best.longest) best = { lines, longest };
  }
  return best.lines;
}

/** 가운데 600px 에 크게 들어가면 그렇게, 아니면 이미지 폭 전체를 쓴다 */
export function layoutHeadline(headline) {
  const words = pieces(headline);
  const options = [1, 2, 3].filter((n) => n <= words.length).map((n) => {
    const lines = wrap(words, n);
    return { lines, unit: Math.max(...lines.map((line) => widthOf(line, 1, 800))) };
  });
  const fit = (width) => options
    .map(({ lines, unit }) => ({ lines, size: Math.floor(Math.min([0, 132, 124, 100][lines.length], width / unit)) }))
    .reduce((a, b) => (b.size > a.size ? b : a));
  const square = fit(600);
  return square.size >= 84 ? square : fit(1060);
}

function fitSub(sub) {
  if (!sub) return null;
  const size = Math.min(38, Math.floor(1060 / widthOf(sub, 1, 600)));
  if (size >= 30) return { sub, size };
  // 너무 길면 낱말 단위로 줄인다
  let short = sub;
  while (widthOf(`${short}…`, 30, 600) > 1060) short = short.replace(/[\s·,]*[^\s·,]+$/, "");
  return { sub: `${short}…`, size: 30 };
}

export function shareImageSvg({ title, label }) {
  const { headline, year, sub } = splitTitle(title);
  const { lines, size } = layoutHeadline(headline);
  const tail = fitSub(sub);
  const lineHeight = size * 1.16;
  const height = 40 + 30 + lines.length * lineHeight + (tail ? 20 + tail.size : 0);
  let y = Math.max(30, (530 - height) / 2 + 12) + 36;
  const body = [`<rect width="1200" height="630" fill="#0F6E56"/>`, text([label, year].filter(Boolean).join(" "), y, 40, 600, "#D8EBE4")];
  y += 34;
  lines.forEach((line, i) => body.push(text(line, Math.round(y + lineHeight * i + size * 0.94), size, 800, "#fff")));
  y += lines.length * lineHeight;
  if (tail) body.push(text(tail.sub, Math.round(y + 20 + tail.size * 0.8), tail.size, 600, "#D8EBE4"));
  body.push(
    `<g transform="translate(503 548) scale(1.375)"><rect width="32" height="32" rx="6" fill="#fff"/><path fill="#A9BAB4" d="M7 7h8v8H7z"/><path fill="#0F6E56" d="M7 15h8v10H7zM17 7h8v18h-8z"/></g>`,
    text("비교계산소", 581, 32, 600, "#fff").replace('x="600"', 'x="629"'),
  );
  return svg(body.join(""));
}

export const renderPng = async (source) => (await renderAsync(source, { font: FONT })).asPng();

const pagesIn = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) return pagesIn(path);
  return entry.name === "index.html" ? [path] : [];
});

/** 계산기 목록 페이지에 적힌 분류. 없으면 "계산기" 로 쓴다 */
function toolLabels(dist) {
  const html = readFileSync(join(dist, "tools", "index.html"), "utf8");
  return new Map([...html.matchAll(/href="(\/tools\/[^"]+\/)" data-tool-card data-category="([^"]+)"/g)].map(([, path, label]) => [path, decode(label)]));
}

export async function addShareImages(dist) {
  const labels = toolLabels(dist);
  const jobs = [];
  for (const file of pagesIn(dist)) {
    const path = `/${relative(dist, dirname(file)).split(sep).join("/")}`;
    if (path === "/") continue;
    const html = readFileSync(file, "utf8");
    if (!html.includes(`property="og:image" content="${DEFAULT_IMAGE}"`)) continue;
    const title = decode(html.match(/<title>([^<]+)<\/title>/)[1]);
    // 목록 페이지(/tools/, /reports/)는 폴더와 이름이 겹치지 않게 index.png
    const image = `/og${path}${["/tools", "/reports", "/play"].includes(path) ? "/index" : ""}.png`;
    const target = join(dist, image);
    if (!existsSync(target)) {
      const label = labels.get(`${path}/`) ?? (path.startsWith("/reports/") ? "비교 리포트" : path.startsWith("/tools/") ? "계산기" : "");
      mkdirSync(dirname(target), { recursive: true });
      jobs.push(renderPng(shareImageSvg({ title, label })).then((png) => writeFileSync(target, png)));
    }
    writeFileSync(file, html
      .replaceAll(`content="${DEFAULT_IMAGE}"`, `content="${SITE}${image}"`)
      .replace(/(property="og:image:alt" content=")[^"]*/, (_, start) => start + encode(title)));
  }
  await Promise.all(jobs);
  return jobs.length;
}

export default function shareImage() {
  return {
    name: "share-image",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const start = Date.now();
        const made = await addShareImages(fileURLToPath(dir));
        logger.info(`공유 이미지 ${made}개를 만듦 (${Math.round((Date.now() - start) / 1000)}초)`);
      },
    },
  };
}
