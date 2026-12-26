// 입력칸(input·select·textarea)마다 이름이 있는지 검사한다.
// 이름이 없으면 화면 낭독기와 AI 에이전트가 무슨 칸인지 알 수 없다.
// 이름으로 인정: 글자가 있는 <label for>·감싸는 <label>, aria-label, aria-labelledby, title
// (placeholder 는 입력하면 사라지므로 이름으로 보지 않는다)
//  1) 빌드된 dist/ 의 모든 페이지 (<template> 안 포함)
//  2) public/scripts/ 가 화면이 열린 뒤 만드는 입력칸
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const TAG = /<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi;
const NO_NAME_NEEDED = new Set(["hidden", "submit", "button", "reset", "image"]);
const errors = [];

const walk = (dir, ext) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path, ext);
    return entry.name.endsWith(ext) ? [path] : [];
  });

const attr = (attrs, name) => {
  const match = attrs.match(new RegExp(`(?:^|\\s)${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+)))?(?=[\\s/]|$)`, "i"));
  return match ? (match[1] ?? match[2] ?? match[3] ?? "").trim() : null;
};
const hasOwnName = (attrs) => ["aria-label", "aria-labelledby", "title"].some((name) => attr(attrs, name));

function findUnnamed(source) {
  const html = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, "");
  const labelled = new Set();
  const ids = new Set();
  const fields = [];
  let label = null;
  let inSelect = false;
  let last = 0;
  for (const match of html.matchAll(TAG)) {
    if (label && !inSelect && html.slice(last, match.index).trim()) label.named = true;
    last = match.index + match[0].length;
    const [tag, close, rawName, attrs] = match;
    const name = rawName.toLowerCase();
    if (attr(attrs, "id")) ids.add(attr(attrs, "id"));
    if (name === "label") {
      if (close) {
        if (label?.named && label.target) labelled.add(label.target);
        label = null;
      } else {
        label = { named: Boolean(attr(attrs, "aria-label")), target: attr(attrs, "for"), used: false };
      }
    }
    if (name === "select") inSelect = !close;
    // 버튼도 label 의 첫 요소가 될 수 있다. 그러면 뒤에 오는 입력칸에는 이름이 가지 않는다
    if (label && !close && ["button", "meter", "output", "progress"].includes(name)) label.used = true;
    if (close || !["input", "select", "textarea"].includes(name)) continue;
    if (name === "input" && NO_NAME_NEEDED.has((attr(attrs, "type") ?? "").toLowerCase())) continue;
    // 감싸는 label 은 첫 번째 입력칸 하나에만 이름을 준다
    const wrapper = label && !label.target && !label.used ? label : null;
    if (wrapper) wrapper.used = true;
    fields.push({ tag, attrs, wrapper });
  }
  return fields.filter(({ attrs, wrapper }) => {
    if (attr(attrs, "aria-label") || attr(attrs, "title")) return false;
    const refs = attr(attrs, "aria-labelledby");
    if (refs && refs.split(/\s+/).some((id) => ids.has(id))) return false;
    return !wrapper?.named && !labelled.has(attr(attrs, "id"));
  });
}

const short = (tag) => tag.replace(/\s+/g, " ").slice(0, 140);

const pages = walk("dist", ".html");
for (const file of pages) {
  for (const { tag } of findUnnamed(readFileSync(file, "utf8"))) errors.push(`${file}: ${short(tag)}`);
}

const scripts = walk("public/scripts", ".js");
for (const file of scripts) {
  const code = readFileSync(file, "utf8");
  for (const match of code.matchAll(/<(input|select|textarea)\b((?:\$\{[^}]*\}|"[^"]*"|'[^']*'|[^"'>])*)>/g)) {
    const attrs = match[2];
    if (/type="(hidden|submit|button|reset)"/.test(attrs) || hasOwnName(attrs)) continue;
    const id = attr(attrs, "id");
    if (id && code.includes(`for="${id}"`)) continue;
    const before = code.slice(0, match.index);
    if (before.lastIndexOf("<label") > before.lastIndexOf("</label>")) continue;
    errors.push(`${file}:${before.split("\n").length}: ${short(match[0])}`);
  }
}

if (errors.length) {
  console.error(`이름 없는 입력칸 ${errors.length}개 — <label for> 로 연결하거나 aria-label 을 붙이세요.`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`입력칸 이름 검사 통과 (페이지 ${pages.length}개, 스크립트 ${scripts.length}개)`);
