// 외부 스크립트 검사: 광고·분석 말고는 다른 사이트의 스크립트를 부르지 않고, 차트 라이브러리가 npm 배포본과 같은지 본다. (빌드 뒤 실행)
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const text = (file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
assert.equal(text("public/scripts/chart.umd.js"), text("node_modules/chart.js/dist/chart.umd.js"),
  "public/scripts/chart.umd.js 가 설치된 chart.js 와 다름. node_modules/chart.js/dist/chart.umd.js 를 복사하세요");

const ALLOWED = ["pagead2.googlesyndication.com", "www.clarity.ms"];
const EXTERNAL = [
  /<script[^>]*\ssrc=["']https?:\/\/([^/"']+)/g, // HTML
  /\.src\s*=\s*["'`]https?:\/\/([^/"'`]+)[^"'`]*["'`]/g, // 스크립트가 나중에 부르는 것
  /\bimport\s*\(?\s*["']https?:\/\/([^/"']+)/g, // 불러오기
];
let count = 0;
for (const name of readdirSync("dist", { recursive: true }).filter((file) => /\.(html|js)$/.test(file))) {
  const source = readFileSync(join("dist", name), "utf8");
  for (const pattern of EXTERNAL) for (const [found, host] of source.matchAll(pattern)) {
    assert.ok(ALLOWED.includes(host), `dist/${name}: 외부 스크립트 ${found.slice(0, 120)} — 파일을 public/scripts/ 에 두고 부르세요`);
  }
  count++;
}
console.log(`통과: 파일 ${count}개에 허용하지 않은 외부 스크립트 없음`);
