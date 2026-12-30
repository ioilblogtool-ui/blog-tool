// 스크립트 버전이 내용대로 붙었는지 검사한다.
//   npm run build && node scripts/check-script-version.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { versionHtml, versionSources } from "./script-version.mjs";

// 1. 규칙
const files = (core) => new Map([
  ["page.js", 'import { a } from "./mid.js?v=20260101";\nimport "/scripts/core.js";\nconst b = await import("./core.js");'],
  ["mid.js", "export * from './core.js';"],
  ["core.js", core],
  ["other.js", "// from \"./나중에.txt\"\n1;"],
]);
const one = versionSources(files("export const a = 1;"));
const two = versionSources(files("export const a = 2;"));
for (const name of ["page.js", "mid.js", "core.js"]) assert.notEqual(one.get(name).version, two.get(name).version, `${name}: 불러오는 파일이 바뀌면 버전도 바뀜`);
assert.equal(one.get("other.js").version, two.get("other.js").version);
assert.deepEqual(versionSources(files("export const a = 1;")), one); // 내용이 같으면 언제나 같은 버전
const core = one.get("core.js").version;
assert.equal(one.get("page.js").code, `import { a } from "./mid.js?v=${one.get("mid.js").version}";\nimport "/scripts/core.js?v=${core}";\nconst b = await import("./core.js?v=${core}");`);
assert.throws(() => versionSources(new Map([["a.js", 'import "./b.js";'], ["b.js", 'import "./a.js";']])), /서로를/);
assert.throws(() => versionSources(new Map([["a.js", 'import "./none.js";']])), /없는 스크립트/);
assert.equal(versionHtml('<script src="/scripts/a.js?v=old"></script><script>import("/scripts/a.js")</script>', () => "x"), '<script src="/scripts/a.js?v=x"></script><script>import("/scripts/a.js?v=x")</script>');
assert.equal(versionHtml('<script>t.src=`/scripts/a.js`</script>', () => "x"), '<script>t.src=`/scripts/a.js?v=x`</script>'); // Astro 7 은 짧은 문자열을 백틱으로 적는다

// 2. 빌드 결과
if (!existsSync("dist/scripts")) throw new Error("dist/ 가 없습니다. 먼저 npm run build 를 실행하세요.");
const expected = versionSources(new Map(readdirSync("public/scripts").filter((n) => n.endsWith(".js")).map((n) => [n, readFileSync(`public/scripts/${n}`, "utf8")])));
const errors = [];
for (const [name, { code }] of expected) if (readFileSync(`dist/scripts/${name}`, "utf8") !== code) errors.push(`dist/scripts/${name} 이 원본과 다름`);
// import·export 를 쓰는 스크립트는 type="module" 이 없으면 실행되지 않는다
const modules = new Set([...expected].filter(([, { code }]) => /^\s*(import|export)\b/m.test(code)).map(([name]) => name));
let refs = 0;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) return walk(path);
  if (!/\.(html|js)$/.test(entry.name) || path.startsWith(join("dist", "scripts"))) return;
  const text = readFileSync(path, "utf8");
  for (const [tag, name] of text.matchAll(/<script\b[^>]*src="\/scripts\/([\w.-]+\.js)[^"]*"[^>]*>/g)) {
    if (modules.has(name) && !tag.includes("type=\"module\"")) errors.push(`${path}: ${name} 에 type="module" 이 없어 실행되지 않음`);
  }
  for (const [, name, version] of text.matchAll(/["'`]\/scripts\/([\w.-]+\.js)(?:\?v=([^"'`]*))?["'`]/g)) {
    refs++;
    if (version !== expected.get(name)?.version) errors.push(`${path}: /scripts/${name} 버전이 ${version ?? "없음"}`);
  }
});
walk("dist");
// 페이지 소스가 부르는 스크립트는 빌드된 그 페이지에도 있어야 한다. 페이지를 합치면 전체 개수가 줄므로 개수 대신 하나씩 대조한다.
let sourceRefs = 0;
for (const file of readdirSync("src/pages", { recursive: true }).map((name) => name.replaceAll("\\", "/"))) {
  if (!file.endsWith(".astro") || file.includes("[")) continue;
  const built = join("dist", file.replace(/(^|\/)index\.astro$|\.astro$/, "$1").replace(/\/?$/, "/index.html"));
  for (const [, name] of readFileSync(join("src/pages", file), "utf8").matchAll(/<script\b[^>]*scripts\/([\w.-]+\.js)/g)) {
    sourceRefs++;
    if (!existsSync(built) || !readFileSync(built, "utf8").includes(`/scripts/${name}?v=`)) errors.push(`${file}: ${name} 이 빌드 결과에 없음`);
  }
}
if (sourceRefs === 0 || refs < sourceRefs) errors.push(`소스는 스크립트를 ${sourceRefs}번 부르는데 빌드 결과에서는 ${refs}개만 찾음`);
// 배포 중에 나간 옛 스크립트가 브라우저에 오래 남지 않아야 한다. 차트 규칙은 값이 합쳐지지 않게 뒤에서 지우고 다시 적는다
const rules = readFileSync("dist/_headers", "utf8").split(/\r?\n/).filter((line) => line.trim() && !line.startsWith("#")).join("\n");
const scriptRule = rules.indexOf("/scripts/*\n  Cache-Control: private, no-cache");
const chartRule = rules.indexOf("/scripts/chart.umd.js\n  ! Cache-Control\n  Cache-Control: public, max-age=604800");
if (scriptRule < 0 || chartRule < scriptRule) errors.push("public/_headers 의 스크립트 캐시 규칙이 없거나 순서가 다름");
if (errors.length) {
  console.error(`스크립트 버전 검사 실패 ${errors.length}건\n- ${errors.slice(0, 20).join("\n- ")}`);
  process.exit(1);
}
console.log(`스크립트 버전 검사 통과: 스크립트 ${expected.size}개, 페이지의 주소 ${refs}개`);
