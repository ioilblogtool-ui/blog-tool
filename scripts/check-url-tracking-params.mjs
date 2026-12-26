// 주소에 광고·유입 추적 값(utm_source, gclid, NaPm 등)만 붙었을 때 계산기 입력이 바뀌지 않는지 검사한다.
// "주소에 값이 하나라도 있으면 공유 링크"로 보는 조건(params.size)은 쓰지 않는다.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const dir = new URL("../public/scripts/", import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), "utf8");

// 값마다 기본값이 있어 추적 값만 붙어도 결과가 같은 스크립트
const HAS_OWN_DEFAULTS = new Set(["ai-automation-hourly-roi.js", "coin-dca-calculator.js"]);
const guarded = [];
for (const name of readdirSync(dir).filter((n) => n.endsWith(".js"))) {
  const source = read(name);
  assert.ok(!/!\s*params\.size\b|params\.size\s*(?:===?|<)/.test(source), `${name}: params.size 로 공유 링크를 판단함. SHARE_KEYS 로 바꿀 것`);
  if (/!\s*params\.toString\(\)/.test(source)) assert.ok(HAS_OWN_DEFAULTS.has(name), `${name}: params.toString() 로 공유 링크를 판단함`);
  if (source.includes("const SHARE_KEYS = [")) guarded.push(name);
}
assert.equal(guarded.length, 11);

for (const name of guarded) {
  const source = read(name);
  const keys = [...source.match(/const SHARE_KEYS = \[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(source.includes("if (!SHARE_KEYS.some((key) => params.has(key))) return"), `${name}: SHARE_KEYS 를 쓰지 않음`);

  // 공유 주소를 만들 때 쓰는 이름과 같아야 한다
  const written = [...source.matchAll(/params\.set\("([^"]+)"/g)].map((m) => m[1]);
  const literal = source.match(/new URLSearchParams\(\{([\s\S]*?)\n\s*\}\)/);
  if (literal) written.push(...[...literal[1].matchAll(/^\s*(\w+)(?=[:,])/gm)].map((m) => m[1]));
  assert.deepEqual([...new Set(keys)].sort(), [...new Set(written)].sort(), `${name}: SHARE_KEYS 와 공유 주소의 이름이 다름`);

  const isShared = (query) => { const params = new URLSearchParams(query); return keys.some((key) => params.has(key)); };
  for (const query of ["utm_source=x&utm_medium=cpc", "gclid=1", "fbclid=1", "NaPm=a", "n_media=1", "msclkid=1"]) assert.equal(isShared(query), false, `${name}: ${query}`);
  assert.equal(isShared(`${keys[0]}=1&utm_source=x`), true, name);

  // 주소에 없는 숫자는 0이 아니라 기본값, 빈 입력칸은 0
  const body = source.match(/function num\(value, fallback = 0\) \{([\s\S]*?)\n\s{2}\}/);
  if (!body) continue;
  const num = new Function("value", "fallback = 0", body[1]);
  assert.deepEqual([num(null, 7), num("", 7), num("1,200", 7), num("0", 7)], [7, 0, 1200, 0], name);
}
console.log(`주소 추적 값: 스크립트 ${guarded.length}개 통과`);
