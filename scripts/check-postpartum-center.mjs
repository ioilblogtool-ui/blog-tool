// 산후조리원 비용 리포트의 금액 검사.   npm run build && node scripts/check-postpartum-center.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PC_CENTER_COUNT, PC_CHART_DATA, PC_META, PC_PUBLIC_REGION, PC_REGION_GENERAL, PC_SURVEY, pcManwon } from "../src/data/postpartumCenter2026.ts";

const html = readFileSync(new URL("../dist/reports/postpartum-center-cost-2026/index.html", import.meta.url), "utf8");

assert.deepEqual([pcManwon(366.4), pcManwon(436), pcManwon(1732)], ["366만 4천원", "436만원", "1,732만원"]);
assert.deepEqual([PC_SURVEY.private, PC_SURVEY.public], [436, 179]);
assert.equal(PC_PUBLIC_REGION.reduce((sum, row) => sum + row.publicCount, 0), PC_CENTER_COUNT.public, "공공 산후조리원 수의 합");
for (const row of PC_REGION_GENERAL) assert.ok(html.includes(pcManwon(row.avg)), row.region);
// 본문에 직접 적은 지역 금액이 표와 같아야 한다
for (const [region, text] of [["서울", "505만원"], ["경기", "366만 4천원"], ["인천", "359만 8천원"]]) {
  assert.equal(pcManwon(PC_REGION_GENERAL.find((row) => row.region === region).avg), text);
  assert.ok(html.split(text).length > 2, `${region} 본문 금액`);
}
assert.ok(html.includes(JSON.stringify(PC_CHART_DATA)), "차트 값이 데이터와 같아야 한다");
for (const old of ["438만원", "396만원", "477.5", "764.1", "229.5", "마포·용산", "undefined", "NaN"]) assert.ok(!html.includes(old), `옛 값 "${old}"`);
assert.ok(PC_META.title.length <= 50, `제목 ${PC_META.title.length}자`);
assert.ok(PC_META.description.length >= 80 && PC_META.description.length <= 120, `설명 ${PC_META.description.length}자`);
console.log("OK", PC_META.title.length, PC_META.description.length);
