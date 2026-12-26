// 서울 구별 아파트 실거래가 리포트: 자료가 온전한지, 화면 숫자와 옛 주소의 연결 위치가 맞는지 검사한다. (빌드 후 실행)
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync("src/data/seoulApartmentTrades.json", "utf8"));
const html = readFileSync("dist/reports/seoul-apartment-price-2026/index.html", "utf8");
const redirects = readFileSync("public/_redirects", "utf8");
const errors = [];
const expect = (ok, message) => ok || errors.push(message);

expect(data.districts.length === 25, `구 ${data.districts.length}개 (25개여야 함)`);
for (const item of data.districts) {
  const { name, m59, m84, sale, jeonse, complexes } = item;
  expect(m84.count >= 20, `${name}: 84㎡ 거래가 너무 적음`);
  expect(m59.count >= 20 && m59.median > 0, `${name}: 59㎡ 거래가 너무 적음`);
  expect(jeonse.average < sale.average, `${name}: 전셋값이 매매가보다 높음`);
  expect(complexes.length > 0, `${name}: 단지 없음`);
  const total = complexes.reduce((sum, complex) => sum + complex.count, 0);
  expect(total <= m84.count, `${name}: 단지 거래 합이 구 거래보다 많음`);
  for (const complex of complexes) {
    expect(complex.name && complex.dong, `${name}: 단지명이나 동이 빔`);
    expect(complex.min <= complex.median && complex.median <= complex.max, `${name} ${complex.name}: 최저·중간·최고 순서가 틀림`);
    expect(complex.count >= 3, `${name} ${complex.name}: 거래 3건 미만`);
  }
  expect(html.includes(`<b>${name}</b>`), `${name}: 화면에 없음`);
}
const sorted = [...data.districts].sort((a, b) => b.m84.median - a.m84.median).map((item) => item.name);
const shown = [...html.matchAll(/<td><a href="#[a-z]+">([^<]+)<\/a><\/td>/g)].map((m) => m[1]);
expect(sorted.join() === shown.join(), "순위표 순서가 자료와 다름");
for (const [, id] of redirects.matchAll(/\/reports\/seoul-apartment-price-2026\/#(\S+)/g)) {
  expect(html.includes(`id="${id}"`), `옛 주소가 가리키는 #${id} 가 없음`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`서울 구별 실거래가 검사 통과 (${data.asOf} 조회, 25개 구, 단지 ${data.districts.reduce((n, d) => n + d.complexes.length, 0)}곳)`);
