// K리그 연봉 리포트의 수치가 연맹 발표 합계와 맞는지, 옛 추정치가 남지 않았는지 확인한다.
//   npm run build && node scripts/check-kleague-salary-report.mjs
import { existsSync, readFileSync } from 'node:fs';
import {
  KLE_LEAGUE, KLE_META, KLE_STANDINGS_2026, KLE_TEAMS, KLE_TOP_DOMESTIC, KLE_TOP_FOREIGN, formatThousandWon, formatThousandWonEok,
} from '../src/data/kleagueSalaryComparison2026.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const read = (path) => {
  if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
  return readFileSync(path, 'utf8');
};

// 1. 데이터: 구단별 값을 더하면 연맹이 발표한 리그 합계가 된다 (천원 반올림 오차만 허용)
const near = (a, b, tolerance) => Math.abs(a - b) <= tolerance;
expect(KLE_TEAMS.length === 11, `구단 ${KLE_TEAMS.length}개`);
for (const [key, total] of [
  ['total', KLE_LEAGUE.total], ['domesticTotal', KLE_LEAGUE.domesticTotal],
  ['foreignTotal', KLE_LEAGUE.foreignTotal], ['prevTotal', KLE_LEAGUE.prevTotalSameClubs],
]) {
  const sum = KLE_TEAMS.reduce((acc, t) => acc + t[key], 0);
  expect(near(sum, total, 11), `${key} 합계 ${sum}, 발표 ${total}`);
}
for (const t of KLE_TEAMS) {
  expect(near(t.domesticTotal + t.foreignTotal, t.total, 2), `${t.shortName}: 국내 + 외국인이 총액과 다름`);
  expect(near(t.total / t.avg, t.players, 0.06), `${t.shortName}: 총액 ÷ 평균 ${(t.total / t.avg).toFixed(2)}명, 발표 ${t.players}명`);
  const players = t.domesticTotal / t.domesticAvg + t.foreignTotal / t.foreignAvg;
  expect(near(players, t.players, 0.06), `${t.shortName}: 국내·외국인 평균으로 구한 선수 수 ${players.toFixed(2)}명, 발표 ${t.players}명`);
}
expect(KLE_TEAMS[0].shortName === '울산' && KLE_TEAMS[10].shortName === '안양', '총액 1위·11위가 발표와 다름');
expect(KLE_STANDINGS_2026.every((r, i) => r.rank === i + 1) && KLE_STANDINGS_2026.length === 12, '2026년 순위가 1~12위가 아님');
expect(KLE_STANDINGS_2026.every((r) => (r.team === '김천') === (r.salary2025 === null)), '김천 외에 2025년 연봉이 빠진 구단이 있음');

// 2. 화면: 구단 금액과 선수 연봉이 모두 나온다
const html = read(`dist/reports/${KLE_META.slug}/index.html`);
const body = html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
for (const t of KLE_TEAMS) for (const key of ['total', 'avg', 'domesticAvg', 'foreignAvg']) {
  expect(body.includes(formatThousandWon(t[key])), `${t.shortName} ${key} ${formatThousandWon(t[key])} 이 화면에 없음`);
}
for (const p of [...KLE_TOP_FOREIGN, ...KLE_TOP_DOMESTIC]) {
  const salary = formatThousandWonEok(p.salaryMan * 10);
  expect(new RegExp(`${p.player} ${p.team} (K리그2 )?${salary} `).test(body), `${p.player} ${salary} 이 화면에 없음`);
}

// 3. 옛 추정치: 메타와 JSON-LD까지 보려고 원본 HTML에서 찾는다
const linkStale = [/구스타보/, /K리그1 12구단/];
const stale = [...linkStale, /832\s*억/, /나상호/, /팔로세비치/, /전북[^<"]{0,15}112\s*억/, /수원 ?FC[^<"]{0,15}38\s*억/, /1억\s?3,800만/];
for (const [name, source, patterns] of [
  [`reports/${KLE_META.slug}`, html, stale],
  ['reports', read('dist/reports/index.html'), linkStale],
  ['reports/kbo-salary-comparison-2026', read('dist/reports/kbo-salary-comparison-2026/index.html'), linkStale],
  ['tools/kbo-salary-calculator', read('dist/tools/kbo-salary-calculator/index.html'), linkStale],
]) for (const pattern of patterns) {
  const found = source.match(pattern);
  expect(!found, `/${name}/ 에 옛 값이 남음: "${found?.[0]}"`);
}

if (errors.length) { console.error(`K리그 연봉 리포트 검사 실패 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('K리그 연봉 리포트 검사 통과');
