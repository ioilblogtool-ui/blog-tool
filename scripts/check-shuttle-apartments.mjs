// 삼성전자·SK하이닉스 셔틀 아파트 리포트: 자료가 앞뒤가 맞는지, 근거 없는 옛 문구가 남지 않았는지 확인한다.
//   npm run build && node scripts/check-shuttle-apartments.mjs
import { existsSync, readFileSync } from "node:fs";
import { SH_SOURCES, distanceKm, formatPrice, shApartments } from "../src/data/shuttleApartments2026.ts";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const read = (slug) => {
  const path = `dist/reports/${slug}/index.html`;
  if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
  return readFileSync(path, "utf8").replace(/&nbsp;|\u00a0/g, " ");
};
const pages = { 삼성: read("samsung-shuttle-real-estate-2026"), 하이닉스: read("sk-hynix-shuttle-real-estate-2026") };

expect(formatPrice(188_500) === "18억 8,500만" && formatPrice(250_000) === "25억" && formatPrice(9_500) === "9,500만", "가격 표기");
expect(distanceKm(37.2573, 127.0521, "suwon") === 0 && distanceKm(37.2573, 127.0521, "icheon") === 38, "거리 계산");

// 1. 단지 자료: 가격 순서, 거래 건수, 모든 단지가 어느 한 페이지에는 나옴
for (const item of Object.values(shApartments)) {
  const name = `${item.name} ${item.size}㎡`;
  expect(item.min <= item.median && item.median <= item.max, `${name}: 최저·중간·최고 순서`);
  expect(item.count >= 5, `${name}: 매매 5건 미만`);
  expect(item.jeonse.count >= 3 && item.jeonse.median < item.median, `${name}: 전세 자료`);
  if (item.change) expect([item.change.from, item.change.to].every((v) => v >= item.min && v <= item.max), `${name}: 연초·최근 값이 범위 밖`);
  expect(Object.values(pages).some((html) => html.includes(item.name) && html.includes(`${formatPrice(item.median)}원`)), `${name}: 화면에 없음`);
  if (item.shuttle) expect(item.shuttle.source in SH_SOURCES, `${name}: 셔틀 출처`);
}

// 2. 셔틀 보도 단지는 그 회사 페이지의 표에 출처 링크와 함께 나온다
for (const [name, html] of Object.entries(pages)) {
  const table = html.split('id="shuttle"')[1].split("</table>")[0];
  for (const item of Object.values(shApartments)) {
    if (!item.shuttle?.[name === "삼성" ? "samsung" : "hynix"]) continue;
    expect(table.includes(item.name) && table.includes(SH_SOURCES[item.shuttle.source].href), `${name}: ${item.name} 셔틀 보도`);
  }
  for (const [, id] of html.matchAll(/href="#(area-[^"]+)"/g)) expect(html.includes(`id="${id}"`), `${name}: #${id} 없음`);
  for (const old of ["HAPPYROAD", "확인됨", "1번출구", "평당", "80~100분", "직장인 커뮤니티", "undefined", "NaN"]) expect(!html.includes(old), `${name}: 옛 문구 "${old}"`);
}

if (errors.length) { console.error(`❌ 셔틀 아파트 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log(`✅ 셔틀 아파트: 단지 ${Object.keys(shApartments).length}개 자료와 화면 일치`);
