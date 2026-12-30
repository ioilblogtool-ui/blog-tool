// SK그룹 지분구조 리포트: 주식 수로 계산한 지분율과 화면·비교 허브·간접 지분율 계산기의 값이 맞는지 확인한다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../src/data/skGroupOwnership2026.ts";
import { GROUP_SUMMARY_ROWS, LISTING_DEPTH_ROWS } from "../src/data/groupOwnershipSummary2026.ts";
import { IOC_PRESETS } from "../src/data/indirectOwnershipCalculator.ts";

const R = S.SK_RATES;

// 계산한 지분율이 공시에 적힌 값과 같아야 한다
assert.equal(R.cheyBefore, 17.9);
assert.equal(R.familyBefore, 25.4);
assert.equal(R.family, 23.11);
assert.equal(R.treasury, 24.8);
assert.equal(R.hynix, 20);
// 합산 감소분 = 최태원 매각 + 특수관계가 끝난 임원 1명(13,190주)
assert.equal(S.SK_SHARES.familyBefore - S.SK_SHARES.cheySold - 13_190, S.SK_SHARES.familyNow);
assert.ok(R.cheyAfterCancel > R.chey && R.familyAfterCancel > R.family && R.treasuryAfterCancel < R.treasury);

// 상장사 표
assert.equal(S.SK_LISTED.length, 20);
assert.equal(new Set(S.SK_LISTED.map((c) => c.stockCode)).size, 20);
assert.equal(S.SK_LISTED_NOW.length, S.SK_META.listedAffiliateCount);
assert.ok(!S.SK_LISTED.some((c) => c.name === "SK증권"), "SK증권은 SK그룹이 아님");
for (const c of S.SK_LISTED) {
  assert.match(c.stockCode, /^\d{6}$/, c.name);
  assert.ok(c.topRate === null ? !c.inGroup : c.topRate > 0 && c.topRate < 100 && c.basis, `${c.name} 지분율`);
}

// 지분 연결도와 표
const nodeName = (id) => S.SK_TREE_NODES.find((n) => n.id === id)?.name;
for (const n of S.SK_TREE_NODES.filter((n) => n.listed && n.primaryParentId !== "owner")) {
  const c = S.SK_LISTED.find((x) => x.name === n.name);
  assert.equal(nodeName(n.primaryParentId), c.topHolder, `${n.name} 연결도`);
  assert.equal(n.primaryRatePercent, c.topRate, `${n.name} 연결도 지분율`);
}

// 비교 허브와 간접 지분율 계산기
const hub = GROUP_SUMMARY_ROWS.find((r) => r.groupName === "SK");
assert.equal(hub.listedCount, S.SK_LISTED_NOW.length);
assert.equal(hub.affiliateCount, S.SK_META.affiliateCount);
for (const c of S.SK_LISTED) assert.ok(!hub.unlistedCore.includes(c.name), `${c.name}은 상장사`);
assert.equal(LISTING_DEPTH_ROWS.find((r) => r.group === "SK").path, "SK㈜ → SK스퀘어 → SK하이닉스");
assert.deepEqual(IOC_PRESETS.find((p) => p.id === "sk").steps.map((s) => s.rate), [R.square, R.hynix]);

// 만들어진 화면
const html = readFileSync("dist/reports/sk-group-ownership-2026/index.html", "utf8");
const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
for (const c of S.SK_LISTED) assert.ok(text.includes(c.name) && text.includes(c.stockCode), `${c.name} 화면 표시`);
for (const rate of [R.chey, R.family, R.square, R.hynix, R.hynixAfterCancel, R.cheyAfterCancel, S.SK_INDIRECT.holding]) {
  assert.ok(text.includes(S.pct(rate)), `${rate} 화면 표시`);
}
for (const old of ["25.41%", "32.14%", "51.09%", "40.64%", "6.59%", "완전 정리", "위즈리포트", "교차검증", "신뢰도", "추가될 예정", "2023년 219개"]) {
  assert.ok(!text.includes(old), `옛 문구가 남아 있음: ${old}`);
}
const pick = (re) => html.match(re)?.[1].replace(/&amp;/g, "&") ?? "";
const reports = readFileSync("src/data/reports.ts", "utf8");
const title = pick(/<title>([^<]*)<\/title>/);
const desc = pick(/<meta name="description" content="([^"]*)"/);
assert.ok(reports.includes(title.replace(/ \| 비교계산소$/, "")), `목록 제목과 다름: ${title}`);
assert.ok(reports.includes(desc), "목록 설명과 다름");
assert.ok(desc.length >= 80 && desc.length <= 120, `설명 길이 ${desc.length}`);

console.log(`SK 지분구조 검사 통과: 상장사 ${S.SK_LISTED_NOW.length}곳, 최태원 ${S.pct(R.chey)}, SK하이닉스 ${S.pct(R.hynix)}`);
