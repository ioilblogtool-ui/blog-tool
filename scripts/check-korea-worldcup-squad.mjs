// 월드컵 대표팀 연봉 리포트: 최종 명단 26명 안의 선수인지, K리그 공식 연봉과 같은지, 합친 옛 주소가 남지 않았는지 확인한다.
//   npm run build && node scripts/check-korea-worldcup-squad.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { KLE_TOP_DOMESTIC } from "../src/data/kleagueSalaryComparison2026.ts";
import { WCSST_COUNTRIES, WCSST_META, WCSST_SQUADS } from "../src/data/worldcupSquadSalaryTotalComparison2026.ts";

// 최종 명단에 있던 선수. 한국은 대한축구협회 발표(2026-05-16, 조유민 부상으로 조위제 합류) 26명 전원,
// 나머지는 위키백과 '2026 FIFA World Cup squads'(2026-12-27)에서 연봉 자료가 나올 만한 선수를 옮겼다.
const FINAL_SQUADS = {
  korea: "조현우 송범근 김승규 김민재 이한범 김태현 조위제 설영우 이태석 김문환 이기혁 카스트로프 박진섭 이강인 이재성 황인범 김진규 양현준 이동경 황희찬 엄지성 배준호 백승호 손흥민 오현규 조규성".split(" "),
  argentina: "lionel-messi lautaro-martinez enzo-fernandez cristian-romero emiliano-martinez alexis-mac-allister rodrigo-de-paul julian-alvarez nahuel-molina giovani-lo-celso lisandro-martinez nicolas-otamendi".split(" "),
  france: "kylian-mbappe ousmane-dembele dayot-upamecano jules-kounde lucas-hernandez michael-olise aurelien-tchouameni william-saliba warren-zaire-emery adrien-rabiot bradley-barcola desire-doue mike-maignan theo-hernandez ngolo-kante ibrahima-konate marcus-thuram".split(" "),
  brazil: "vinicius-junior casemiro raphinha fabinho marquinhos gabriel-martinelli matheus-cunha bruno-guimaraes bremer alisson neymar endrick lucas-paqueta ederson-moraes gabriel-magalhaes".split(" "),
};
assert.equal(FINAL_SQUADS.korea.length, 26);

const html = readFileSync(`dist/reports/${WCSST_META.slug}/index.html`, "utf8");
const redirects = readFileSync("public/_redirects", "utf8");
let count = 0;
for (const { id, nameKo, players } of WCSST_SQUADS) {
  assert.equal(new Set(players.map((player) => player.id)).size, players.length, `${nameKo}: 선수가 겹침`);
  for (const player of players) {
    assert.ok(FINAL_SQUADS[id].includes(id === "korea" ? player.nameKo : player.id), `${player.nameKo}: 최종 명단에 없음`);
    if (id !== "korea") assert.ok(player.sourceUrl, `${player.nameKo}: 출처 없음`);
    if (player.league === "K리그1") {
      const official = KLE_TOP_DOMESTIC.find((row) => row.player === player.nameKo);
      assert.equal(player.salaryAmount, official?.salaryMan * 10_000, `${player.nameKo}: K리그 발표 값과 다름`);
    }
    count += 1;
  }
  assert.ok(html.includes(`id="${id}"`), `${nameKo}: 옛 주소가 이동할 자리가 없음`);
  const old = `/reports/${id}-worldcup-squad-salary-2026`;
  for (const path of [old, `${old}/`]) assert.ok(redirects.includes(`${path}  /reports/${WCSST_META.slug}/#${id}  301`), `이동 규칙 없음: ${path}`);
  assert.ok(!existsSync(`dist${old}/index.html`), `합친 페이지가 다시 생김: ${old}`);
}
assert.deepEqual(WCSST_COUNTRIES, [...WCSST_COUNTRIES].sort((a, b) => b.millionGbp - a.millionGbp), "국가별 합계 순서가 틀림");

const row = html.match(/<tr data-player="jo-hyeon-woo"[\s\S]*?<\/tr>/)?.[0] ?? "";
assert.ok(row.includes("14.6억") && row.includes("공식 발표"), "조현우 연봉이 표에 없음");
console.log(`월드컵 대표팀 연봉 검사 통과 (${count}명)`);
