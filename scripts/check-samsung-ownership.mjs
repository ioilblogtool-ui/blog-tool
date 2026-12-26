// 삼성그룹 지분구조 리포트: 공시 주식 수와 지분율, 연결된 화면의 값이 서로 맞는지 확인한다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../src/data/samsungGroupOwnership2026.ts";
import { GROUP_SUMMARY_ROWS, LISTING_DEPTH_ROWS } from "../src/data/groupOwnershipSummary2026.ts";
import { IOC_PRESETS } from "../src/data/indirectOwnershipCalculator.ts";

const near = (a, b, msg, tol = 0.0051) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

// 개인 지분율은 주식 수 ÷ 보통주 총수와 같아야 한다
for (const f of S.SAMSUNG_FAMILY) {
  for (const key of Object.keys(f.shares)) {
    near((f.shares[key] / S.COMMON_SHARES[key]) * 100, f.rate[key], `${f.name} ${key}`);
  }
}

// 상장사 표
assert.equal(S.SAMSUNG_LISTED.length, S.SAMSUNG_META.listedAffiliateCount);
assert.equal(new Set(S.SAMSUNG_LISTED.map((c) => c.stockCode)).size, S.SAMSUNG_LISTED.length);
assert.equal(new Set(S.SAMSUNG_LISTED.map((c) => c.rcpNo)).size, S.SAMSUNG_LISTED.length);
for (const c of S.SAMSUNG_LISTED) {
  assert.ok(c.topRate <= c.totalRate && c.totalRate < 100, `${c.name} 합계`);
  assert.match(c.rcpNo, /^2026\d{10}$/, `${c.name} 접수번호`);
  assert.ok(c.baseDate <= `${c.rcpNo.slice(0, 4)}-${c.rcpNo.slice(4, 6)}-${c.rcpNo.slice(6, 8)}`, `${c.name} 기준일`);
}

// 가장 긴 줄기는 앞 회사가 뒤 회사의 최대주주여야 한다
S.SAMSUNG_LONGEST_CHAIN.slice(1).forEach((name, i) => {
  assert.equal(S.listedBy(name).topHolder, S.SAMSUNG_LONGEST_CHAIN[i], `${name} 최대주주`);
});

// 2026년 변동은 이어지고, 마지막 값이 현재 지분율이다
const lee = S.SAMSUNG_FAMILY[0];
for (const [company, key] of [["삼성물산", "cnt"], ["삼성전자", "elec"]]) {
  const rows = S.SAMSUNG_CHANGES_2026.filter((c) => c.company === company);
  rows.slice(1).forEach((r, i) => assert.equal(r.before, rows[i].after, `${company} 변동 연결`));
  assert.equal(rows.at(-1).after, lee.rate[key], `${company} 최신 지분율`);
}
assert.equal(97_414_196 + 7_667_100 + 11_158_000, lee.shares.elec, "삼성전자 주식 수");

// 지분 연결도의 최대주주가 표와 같아야 한다
const nodeName = (id) => S.SAMSUNG_TREE_NODES.find((n) => n.id === id)?.name;
for (const n of S.SAMSUNG_TREE_NODES.filter((n) => n.listed && n.primaryParentId !== "owner")) {
  const c = S.listedBy(n.name);
  assert.equal(nodeName(n.primaryParentId), c.topHolder, `${n.name} 연결도`);
  assert.equal(n.primaryRatePercent, c.topRate, `${n.name} 연결도 지분율`);
}

// 비교 허브와 간접 지분율 계산기
const hub = GROUP_SUMMARY_ROWS.find((r) => r.groupName === "삼성");
assert.equal(hub.listedCount, S.SAMSUNG_LISTED.length);
assert.equal(hub.maxListedDepth, `${S.SAMSUNG_LONGEST_CHAIN.length}단계`);
assert.equal(LISTING_DEPTH_ROWS.find((r) => r.group === "삼성").path, S.SAMSUNG_LONGEST_CHAIN.join(" → "));
const preset = IOC_PRESETS.find((p) => p.id === "samsung");
assert.deepEqual(preset.steps.map((s) => s.rate), [S.listedBy("삼성생명").topRate, S.listedBy("삼성전자").topRate]);

// 만들어진 화면
const html = readFileSync("dist/reports/samsung-group-ownership-2026/index.html", "utf8");
const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
for (const c of S.SAMSUNG_LISTED) {
  assert.ok(text.includes(`${c.topHolder} ${S.pct(c.topRate)}`), `${c.name} 화면 표시`);
  assert.ok(html.includes(c.rcpNo), `${c.name} 공시 링크`);
}
for (const old of ["5.05%", "38.07%", "17.09%", "22.59%", "6.70%", "완전 정리", "위즈리포트", "알파스퀘어", "신뢰도", "각사 코드", "확인 필요"]) {
  assert.ok(!text.includes(old), `옛 문구가 남아 있음: ${old}`);
}
const pick = (re) => html.match(re)?.[1].replace(/&amp;/g, "&") ?? "";
const reports = readFileSync("src/data/reports.ts", "utf8");
const title = pick(/<title>([^<]*)<\/title>/);
const desc = pick(/<meta name="description" content="([^"]*)"/);
assert.ok(reports.includes(title.replace(/ \| 비교계산소$/, "")), `목록 제목과 다름: ${title}`);
assert.ok(reports.includes(desc), "목록 설명과 다름");
assert.ok(desc.length >= 80 && desc.length <= 120, `설명 길이 ${desc.length}`);

console.log(`삼성 지분구조 검사 통과: 상장사 ${S.SAMSUNG_LISTED.length}곳, 이재용 삼성전자 ${S.pct(lee.rate.elec)}`);
