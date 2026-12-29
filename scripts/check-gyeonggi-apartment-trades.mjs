// 경기 남부 아파트 실거래가 리포트: 자료, 대출 한도 계산, 화면 숫자, 옛 주소의 연결 위치를 검사한다. (빌드 후 실행)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loanLimit, maxPrice, monthlyPayment } from "../public/scripts/mortgage-limit.js";

const SLUG = "gyeonggi-south-leader-apartment-comparison-2026";
const data = JSON.parse(readFileSync("src/data/gyeonggiApartmentTrades.json", "utf8"));
const html = readFileSync(`dist/reports/${SLUG}/index.html`, "utf8");
const redirects = readFileSync("public/_redirects", "utf8");

assert.equal(data.regions.length, 6, "지역은 6곳이어야 함");
for (const { name, m84, m59, same, months, complexes, top } of data.regions) {
  assert.ok(m84.count >= 100 && m59.count >= 100, `${name}: 거래가 너무 적음`);
  assert.ok(same.count >= 10, `${name}: 작년과 비교한 단지가 너무 적음`);
  assert.equal(months.length, data.lastMonth, `${name}: 달이 빠짐`);
  assert.equal(months.reduce((sum, item) => sum + item.count, 0), m84.count, `${name}: 달별 거래 합이 다름`);
  assert.ok(complexes.every((item) => item.count >= 3 && item.min <= item.median && item.median <= item.max && item.max <= top.price), `${name}: 단지 가격 순서가 틀림`);
  assert.ok(html.includes(`<b>${name}</b>`), `${name}: 화면에 없음`);
}

assert.equal(loanLimit(100000), 40000, "10억은 40%");
assert.equal(loanLimit(150000), 60000, "15억은 6억");
assert.equal(loanLimit(150001), 40000, "15억을 넘으면 4억");
assert.equal(loanLimit(250001), 20000, "25억을 넘으면 2억");
assert.equal(loanLimit(80000, true), 56000, "생애 첫 집은 70%");
for (const [cash, first, expected] of [[0, false, 0], [60000, false, 100000], [90000, false, 150000], [105000, false, 150000], [112000, false, 152000], [160000, false, 200000], [24000, true, 80000]]) {
  assert.equal(maxPrice(cash, first), expected, `내 돈 ${cash}만원으로 살 수 있는 가격`);
  assert.ok(expected - loanLimit(expected || 1, first) <= cash, `내 돈 ${cash}만원으로 부족함`);
}
assert.equal(Math.round(monthlyPayment(40000, 4.5)), 203, "4억 원, 4.5%, 30년이면 월 203만 원");

const targets = [...redirects.matchAll(new RegExp(`/reports/${SLUG}/#(\\S+)`, "g"))].map((match) => match[1]);
assert.ok(targets.length >= 16, "옛 주소 8개가 연결되지 않음");
for (const id of targets) assert.ok(html.includes(`id="${id}"`), `옛 주소가 가리키는 #${id} 가 없음`);
console.log(`통과: 경기 남부 실거래가 (${data.asOf} 조회, 6개 지역, 단지 ${data.regions.reduce((sum, item) => sum + item.complexes.length, 0)}곳)`);
