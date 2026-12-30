// 축구 선수·감독 연봉(2026-12-30 통합): 화면 금액이 자료와 같은지, 스크립트 환율이 자료와 같은지, 합친 옛 주소가 제자리로 가는지 확인한다.
//   npm run build && node scripts/check-football-salary.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { FOOTBALL_LEGENDS, FOOTBALL_MANAGERS, FOOTBALL_RATES, FOOTBALL_STARS, formatEok, toKrw } from "../src/data/footballStarSalary2026.ts";
import { KWSS_PLAYERS } from "../src/data/koreaWorldcupSquadSalary2026.ts";
import { WCSST_META } from "../src/data/worldcupSquadSalaryTotalComparison2026.ts";

const target = `/reports/${WCSST_META.slug}/`;
const html = readFileSync(`dist${target}index.html`, "utf8");
const rowOf = (attribute) => html.match(new RegExp(`<tr[^>]*${attribute}[\\s\\S]*?</tr>`))?.[0] ?? "";

for (const star of FOOTBALL_STARS) {
  const row = rowOf(`data-star="${star.id}"`);
  const krw = toKrw(star.amount, star.currency);
  for (const [label, value] of [["연봉", krw], ["월급", krw / 12], ["주급", krw / 52], ["세금 뺀 연봉", krw * (1 - star.taxRate)]]) {
    assert.ok(row.includes(`>${formatEok(value)}<`), `${star.nameKo}: ${label} ${formatEok(value)}이 화면에 없음`);
  }
}
for (const id of ["son-heung-min", "kim-min-jae"]) {
  const star = FOOTBALL_STARS.find((item) => item.id === id);
  const squad = KWSS_PLAYERS.find((item) => item.id === id);
  assert.equal(star.amount, squad.salaryAmount, `${star.nameKo}: 대표팀 표와 금액이 다름`);
  assert.equal(star.currency, squad.salaryCurrency, `${star.nameKo}: 대표팀 표와 통화가 다름`);
}
for (let i = 1; i < FOOTBALL_MANAGERS.length; i += 1) {
  const [before, now] = [FOOTBALL_MANAGERS[i - 1], FOOTBALL_MANAGERS[i]];
  assert.ok(before.rank < now.rank && before.amount >= now.amount, `감독 순위와 금액 순서가 다름: ${now.country}`);
}
for (const manager of FOOTBALL_MANAGERS) assert.ok(html.includes(manager.manager), `감독이 화면에 없음: ${manager.manager}`);
for (const legend of FOOTBALL_LEGENDS) assert.ok(rowOf(`data-legend="${legend.id}"`).replaceAll("&amp;", "&").includes(legend.source.url), `${legend.name}: 출처가 화면에 없음`);

const script = readFileSync(`public/scripts/${WCSST_META.slug}.js`, "utf8");
const jpy = FOOTBALL_RATES.find((rate) => rate.code === "JPY").krwRate;
assert.ok(script.includes(`JPY: ${jpy},`), "스크립트의 엔 환율이 자료와 다름");

const redirects = readFileSync("public/_redirects", "utf8");
const sitemap = readFileSync("public/sitemap.xml", "utf8");
for (const [slug, id] of Object.entries({
  "son-heung-min-lafc-salary-net-worth-2026": "son",
  "lee-kang-in-psg-salary-2026": "lee",
  "worldcup-manager-salary-comparison-2026": "managers",
  "korea-football-legends-salary-comparison-2026": "legends",
})) {
  const old = `/reports/${slug}`;
  assert.ok(html.includes(`id="${id}"`), `옛 주소가 이동할 자리가 없음: ${id}`);
  for (const path of [old, `${old}/`]) assert.ok(redirects.includes(`${path}  ${target}#${id}  301`), `이동 규칙 없음: ${path}`);
  assert.ok(!existsSync(`dist${old}/index.html`), `합친 페이지가 다시 생김: ${old}`);
  assert.ok(!sitemap.includes(`${old}/`), `사이트맵에 옛 주소가 남음: ${old}`);
}
console.log(`축구 연봉 검사 통과 (선수 ${FOOTBALL_STARS.length}명, 감독 ${FOOTBALL_MANAGERS.length}명, 옛 선수 ${FOOTBALL_LEGENDS.length}명)`);
