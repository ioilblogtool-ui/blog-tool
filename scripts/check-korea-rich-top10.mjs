// 한국 부자 TOP 10 리포트: 순위·합계가 서로 맞는지, 화면에 같은 값이 나오는지 확인한다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as K from "../src/data/koreaRichTop10Current.ts";

const { entries, meta, intro, conversionDefaults } = K.koreaRichTop10Seed;

assert.equal(entries.length, 10);
entries.forEach((entry, i) => {
  assert.equal(entry.rank, i + 1);
  if (i) assert.ok(entry.netWorthUsdB <= entries[i - 1].netWorthUsdB, `${entry.name} 재산 순서`);
  assert.equal(entry.prevRank == null, entry.prevNetWorthUsdB == null, `${entry.name} 2025년 값`);
});
const byPrev = entries.filter((e) => e.prevRank).sort((a, b) => a.prevRank - b.prevRank);
byPrev.slice(1).forEach((e, i) => assert.ok(e.prevNetWorthUsdB < byPrev[i].prevNetWorthUsdB, `${e.name} 2025년 순서`));

// 2025년 1~10위는 지금 TOP 10과 빠진 사람으로 빠짐없이 채워진다
const prevRanks = [...byPrev, ...K.DROPPED_FROM_TOP10].map((e) => e.prevRank).filter((r) => r <= 10);
assert.deepEqual(prevRanks.sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
for (const item of K.DROPPED_FROM_TOP10) assert.ok(item.rank > 10);
assert.equal(Math.round((K.KRT_STATS.top50UsdB / K.KRT_STATS.top50PrevUsdB - 1) * 100), K.KRT_STATS.top50ChangePercent);

// 12월 주식 평가액: 순서와 삼성가 합계
K.STOCK_RANK_2026_12.forEach((item, i, list) => {
  assert.equal(item.rank, i + 1);
  if (i) assert.ok(item.valueEok < list[i - 1].valueEok, `${item.name} 평가액 순서`);
});
const family = K.STOCK_RANK_2026_12.filter((item) => K.SAMSUNG_FAMILY_STOCK.names.includes(item.name));
assert.equal(family.length, 4);
const sum = (key) => family.reduce((total, item) => total + item[key], 0);
assert.ok(Math.abs(sum("valueEok") - K.SAMSUNG_FAMILY_STOCK.totalEok) <= 1);
assert.ok(Math.abs(sum("prevEok") - K.SAMSUNG_FAMILY_STOCK.prevTotalEok) <= 1);
assert.ok(K.STOCK_RANK_2026_12.reduce((t, i) => t + i.valueEok, 0) < K.TOP100_STOCK_TOTAL_EOK);

// 연도별 재산의 마지막 값은 순위표와 같다
for (const { slug, history } of K.koreaCurrentTop10HistorySeed) {
  assert.equal(history.at(-1).netWorthUsdB, entries.find((e) => e.slug === slug).netWorthUsdB);
  history.slice(1).forEach((p, i) => assert.ok(p.year > history[i].year, `${slug} 연도 순서`));
}

assert.ok(meta.title.length <= 50 && meta.title.includes("2026"), `제목 ${meta.title.length}자`);
assert.ok(meta.description.length >= 80 && meta.description.length <= 120, `설명 ${meta.description.length}자`);
assert.ok(intro.length >= 4 && intro.every((p) => p.length >= 150), `소개 ${intro.map((p) => p.length)}`);

const html = readFileSync("dist/reports/korea-rich-top10-assets/index.html", "utf8");
for (const id of ["krtForbesTable", "krtStockTable"]) {
  const table = html.match(new RegExp(`<table[^>]*id="${id}"[\\s\\S]*?</table>`))?.[0];
  assert.equal(table?.match(/<tr/g).length, 11, `${id} 행 수`);
}
for (const e of entries) {
  assert.ok(html.includes(K.formatJo(K.usdBillionToKrw(e.netWorthUsdB, conversionDefaults.usdKrwRate))), `${e.name} 재산`);
}
for (const i of K.STOCK_RANK_2026_12) assert.ok(html.includes(K.formatJo(i.valueEok * 1e8)), `${i.name} 평가액`);
for (const old of ["자수성가형 4명", "나란히 TOP10에 새로", "$21.6B", "38570000", "1328680000", "undefined", "NaN"]) {
  assert.ok(!html.includes(old), `옛 문구 남음: ${old}`);
}
console.log("OK korea-rich-top10");
