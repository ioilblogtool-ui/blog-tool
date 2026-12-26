// 비탈릭 부테린 리포트: 평가액이 이더리움 연도별 리포트 가격과 맞는지, 옛 값이 남지 않았는지 확인한다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as V from "../src/data/vitalikButerin.ts";
import { ethereumReturnRows, ethereumSummary } from "../src/data/ethereumHistoricalReturns20152026.ts";

const [before, now] = V.VB_VALUE_ROWS;
assert.equal(now.price, ethereumSummary.price, "최신 가격");
assert.equal(before.price, ethereumReturnRows.find((row) => row.year === 2025).end, "2025년 말 가격");
for (const row of V.VB_VALUE_ROWS) assert.equal(row.usd, row.eth * row.price);

// "판 물량보다 가격이 떨어진 영향이 훨씬 크다"는 문구
assert.ok(now.eth < before.eth);
assert.ok(1 - now.price / before.price > 3 * (1 - now.eth / before.eth), "가격 하락 영향 문구");

const { seoTitle, seoDescription } = V.VB_META;
assert.ok(seoTitle.length <= 50 && seoTitle.includes("2026"), `제목 ${seoTitle.length}자`);
assert.ok(seoDescription.length >= 80 && seoDescription.length <= 120, `설명 ${seoDescription.length}자`);
assert.ok(V.VB_INTRO.length >= 4 && V.VB_INTRO.every((p) => p.length >= 150), `소개 ${V.VB_INTRO.map((p) => p.length)}`);

const html = readFileSync("dist/reports/vitalik-buterin-ethereum-creator/index.html", "utf8");
for (const row of V.VB_VALUE_ROWS) {
  for (const text of [V.formatKrw(row.krw), V.formatUsd(row.price), V.eokUsd(row.usd)]) assert.ok(html.includes(text), `화면에 ${text} 없음`);
}
for (const old of ["240,000", "$3,200", "768M", "$1.5B", "31세", "14억 달러", "3억 달러", "undefined", "NaN"]) {
  assert.ok(!html.includes(old), `옛 문구 남음: ${old}`);
}
console.log("OK vitalik-buterin");
