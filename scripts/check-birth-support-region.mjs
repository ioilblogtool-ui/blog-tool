// 지역별 출산지원금 리포트의 기준 검사.   npm run build && node scripts/check-birth-support-region.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BSR_META, BSR_METRO_BENEFITS, BSR_NATIONAL_BENEFITS, BSR_REGIONS } from "../src/data/birthSupportByRegion2026.ts";

const html = readFileSync(new URL("../dist/reports/birth-support-by-region-2026/index.html", import.meta.url), "utf8");
const amounts = (name) => { const row = BSR_REGIONS.find((item) => item.region === name); return [row.first, row.second, row.thirdOrMore].map((won) => won / 10000); };

assert.deepEqual(amounts("서울 강남구"), [200, 200, 300]);
assert.deepEqual(amounts("경기 화성시"), [100, 200, 200]);
assert.deepEqual(amounts("경기 파주시"), [100, 200, 300]);
assert.deepEqual(amounts("충북 괴산군"), [2000, 3000, 5000]);

// 경기도 산후조리비는 2026년 12월 31일 출생아까지다. 금액을 적은 곳마다 연도가 붙어야 한다
const gyeonggi = BSR_METRO_BENEFITS.find((item) => item.name === "경기도 산후조리비");
assert.match(gyeonggi.amount, /^2026년 출생아/);
assert.match(gyeonggi.desc, /12월 31일 출생아까지/);
for (const row of BSR_REGIONS.filter((item) => item.province === "경기")) assert.match(row.extra, /2026년 출생아는 경기도 산후조리비/);

assert.match(BSR_NATIONAL_BENEFITS.find((item) => item.name === "아동수당").amount, /만 9세 미만 월 10만~12만원/);
for (const old of ["만 8세 미만", "도 공통 50만원"]) assert.ok(!html.includes(old), `옛 문구 "${old}"`);
assert.ok(BSR_META.seoTitle.length <= 50 && BSR_META.seoTitle.includes("2026"), `제목 ${BSR_META.seoTitle.length}자`);
assert.ok(BSR_META.description.length >= 80 && BSR_META.description.length <= 120, `설명 ${BSR_META.description.length}자`);
console.log("OK");
