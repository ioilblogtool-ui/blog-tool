// 월드컵 대표팀 연봉 리포트: 최종 명단 26명 안의 선수인지, K리그 공식 연봉과 같은지, 옛 소속이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-korea-worldcup-squad.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KLE_TOP_DOMESTIC } from "../src/data/kleagueSalaryComparison2026.ts";
import { KWSS_META, KWSS_PLAYERS } from "../src/data/koreaWorldcupSquadSalary2026.ts";

// 2026-05-16 대한축구협회 발표. 조유민은 부상으로 빠지고 조위제가 들어갔다.
const SQUAD = "조현우 송범근 김승규 김민재 이한범 김태현 조위제 설영우 이태석 김문환 이기혁 카스트로프 박진섭 이강인 이재성 황인범 김진규 양현준 이동경 황희찬 엄지성 배준호 백승호 손흥민 오현규 조규성".split(" ");
assert.equal(SQUAD.length, 26);
for (const player of KWSS_PLAYERS) {
  assert.ok(SQUAD.includes(player.nameKo), `${player.nameKo}: 최종 명단에 없음`);
  const official = KLE_TOP_DOMESTIC.find((row) => row.player === player.nameKo);
  if (player.league === "K리그1") assert.equal(player.salaryAmount, official?.salaryMan * 10_000, `${player.nameKo}: K리그 발표 값과 다름`);
}

const html = readFileSync(`dist/reports/${KWSS_META.slug}/index.html`, "utf8");
const row = html.match(/<tr data-player-row="jo-hyeon-woo"[\s\S]*?<\/tr>/)?.[0] ?? "";
assert.ok(row.includes("14.6억") && row.includes("공식 발표"), "조현우 연봉이 표에 없음");
for (const stale of ["알샤바브", "벨기에 프로리그", "kim-young-gwon"]) assert.ok(!html.includes(stale), `옛 값이 남음: ${stale}`);
console.log(`월드컵 대표팀 연봉 검사 통과 (${KWSS_PLAYERS.length}명)`);
