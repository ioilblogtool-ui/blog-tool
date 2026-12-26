// 공유 이미지 검사: 제목 나누기 규칙과, 빌드된 모든 페이지의 이미지 파일·크기·중복. (빌드 뒤 실행)
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { layoutHeadline, splitTitle, widthOf } from "./share-image.mjs";

const split = (title) => Object.values(splitTitle(title));
assert.deepEqual(split("아파트 경비 월급 계산기 2027 | 격일제 실수령액 바로 계산"), ["아파트 경비 월급 계산기", "2027", "격일제 실수령액 바로 계산"]);
assert.deepEqual(split("LG전자 성과급 2026 — H&A·HE 사업부별 PI 비교 | 비교계산소"), ["LG전자 성과급", "2026", "H&A·HE 사업부별 PI 비교"]);
assert.deepEqual(split("항공사 5사 성과급 비교 계산기 2026 (대한항공·진에어)"), ["항공사 5사 성과급 비교 계산기", "2026", "대한항공·진에어"]);
assert.deepEqual(split("결혼비용 2016 vs 2026 | 10년 비교"), ["결혼비용 2016 vs 2026", "", "10년 비교"]);
assert.deepEqual(split("삼성전자·TSMC 2026~2028 실적 전망 비교"), ["삼성전자·TSMC 2026~2028 실적 전망 비교", "", ""]);
assert.deepEqual(split("6+6 부모육아휴직제 계산기"), ["6+6 부모육아휴직제 계산기", "", ""]);

assert.ok(layoutHeadline("한 명만 육아휴직 총수령액 계산기").lines[0].startsWith("한 명만"));
assert.ok(layoutHeadline("현대차·기아·현대모비스·한국GM·르노코리아 성과급 비교 계산기").size >= 70);
assert.equal(layoutHeadline("현대차·기아·현대모비스·한국GM·르노코리아 성과급 비교 계산기").lines.join("").replaceAll(" ", ""), "현대차·기아·현대모비스·한국GM·르노코리아성과급비교계산기");

const pages = readdirSync("dist", { recursive: true }).map((f) => f.replaceAll("\\", "/")).filter((f) => /(^|\/)index\.html$/.test(f));
const used = new Map();
for (const page of pages) {
  const html = readFileSync(join("dist", page), "utf8");
  const image = html.match(/property="og:image" content="https:\/\/bigyocalc\.com(\/[^"]+)"/)?.[1];
  assert.ok(image, `${page}: 공유 이미지 없음`);
  assert.equal(html.match(/name="twitter:image" content="https:\/\/bigyocalc\.com([^"]+)"/)?.[1], image, `${page}: 트위터 이미지가 다름`);
  const file = join("dist", image);
  assert.ok(existsSync(file), `${page}: 파일 없음 ${image}`);
  const png = readFileSync(file);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], `${image}: 크기`);
  used.set(image, [...(used.get(image) ?? []), page]);
  const title = html.match(/<title>([^<]+)/)[1].replaceAll("&amp;", "&");
  const { lines, size } = layoutHeadline(splitTitle(title).headline);
  assert.ok(size >= 50, `${page}: 공유 이미지 제목이 ${size}px 로 너무 작음. 제목을 줄이거나 띄어 쓰세요`);
  assert.ok(lines.every((line) => widthOf(line, size, 800) <= 1061), `${page}: 제목이 이미지 밖으로 나감`);
}
const shared = [...used].filter(([, list]) => list.length > 1);
for (const [image, list] of shared) console.log(`같은 이미지를 함께 씀: ${image} ← ${list.join(", ")}`);
console.log(`통과: 페이지 ${pages.length}개, 공유 이미지 ${used.size}개`);
