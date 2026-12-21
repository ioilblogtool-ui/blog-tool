// KBO 10구단 연봉 비교 리포트의 수치가 공식 발표와 맞는지, 옛 값이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-kbo-salary-report.mjs
import { existsSync, readFileSync } from 'node:fs';
import { KBO_KPI, KBO_META, KBO_TEAMS, KBO_TOP_PLAYERS, KBO_YEARLY_TREND, formatEokMan } from '../src/data/kboSalaryComparison2026.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const read = (path) => {
  if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
  return readFileSync(path, 'utf8');
};
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// 1. 데이터: 구단 합계를 400명으로 나눈 값이 KBO가 따로 발표한 1인당 평균과 같아야 한다
const sum = (key) => KBO_TEAMS.reduce((total, t) => total + t[key], 0);
expect(KBO_TEAMS.length === 10, `구단 ${KBO_TEAMS.length}개`);
expect(Math.round(sum('top40Man') / 400) === 27_772, `2026년 상위 40명 1인 평균 ${sum('top40Man') / 400}만원, 발표 2억 7,772만원`);
expect(Math.round(sum('top40PrevMan') / 400) === 27_762, `2025년 상위 40명 1인 평균 ${sum('top40PrevMan') / 400}만원, 발표 2억 7,762만원`);
expect(Math.round(KBO_KPI.leaguePayrollMan / KBO_KPI.playerCount) === KBO_KPI.leagueAvgMan, '리그 총액 ÷ 인원이 평균 연봉과 다름');
expect(KBO_TEAMS[0].shortName === 'LG' && KBO_TEAMS[9].shortName === '키움', '상위 40명 합계 1위·10위가 발표와 다름');
expect(KBO_TEAMS.every((t) => t.top40Man <= KBO_KPI.capMan), '경쟁균형세 상한액을 넘은 구단이 있음');
expect(KBO_TEAMS.find((t) => t.avgRank === 1).shortName === 'SSG', '평균 연봉 1위가 SSG가 아님');
expect(KBO_TOP_PLAYERS[0].player === '양의지' && KBO_TOP_PLAYERS[0].salaryMan === 420_000, '최고 연봉이 양의지 42억이 아님');
expect(KBO_TOP_PLAYERS.every((p, i, all) => i === 0 || p.salaryMan <= all[i - 1].salaryMan), '선수 목록이 연봉순이 아님');
expect(KBO_YEARLY_TREND.at(-1).avgMan === KBO_KPI.leagueAvgMan && KBO_YEARLY_TREND.at(-2).avgMan === KBO_KPI.leagueAvgPrevMan, '추이의 최근 2년이 리그 평균과 다름');

// 2. 화면: 구단 금액과 선수 연봉이 모두 나온다
const report = read(`dist/reports/${KBO_META.slug}/index.html`);
const body = text(report);
for (const t of KBO_TEAMS) for (const key of ['top40Man', 'top40PrevMan', 'avgMan', 'top29AvgMan']) {
  expect(body.includes(formatEokMan(t[key])), `${t.shortName} ${key} ${formatEokMan(t[key])} 이 화면에 없음`);
}
for (const p of KBO_TOP_PLAYERS) expect(new RegExp(`${p.player} ${p.team}[^가-힣]*(리그 최고 )?${formatEokMan(p.salaryMan)} `).test(body), `${p.player} ${formatEokMan(p.salaryMan)} 이 화면에 없음`);

// 3. 옛 값: 이 리포트, K리그 비교 문구, 리포트 목록. 메타와 JSON-LD까지 보려고 원본 HTML에서 찾는다
// 1395.9억은 K리그1의 2024년 연봉 총액이라 옛 KBO 총액(1,395억)과 구분한다
const stale = [/1,?395(?!\.9억)\s*억?/, /2억 5,000만/, /류현진[^<"]{0,15}25\s*억/, /한화[^<"]{0,20}168\s*억/, /키움[^<"]{0,20}92\s*억/, /포지션별 평균, (이정후|MLB)/, /사치세/];
const reportOnly = [/원태인 6년/, /포스팅/, /선발투수가 압도적/, /구단별 포지션 평균/];
const pages = [
  [`reports/${KBO_META.slug}`, report, [...stale, ...reportOnly]],
  ['reports/kleague-salary-comparison-2026', read('dist/reports/kleague-salary-comparison-2026/index.html'), stale],
  ['reports', read('dist/reports/index.html'), stale.slice(1)],
];
for (const [name, html, patterns] of pages) for (const pattern of patterns) {
  const found = html.match(pattern);
  expect(!found, `/${name}/ 에 옛 값이 남음: "${found?.[0]}"`);
}
const kleague = text(pages[1][1]);
expect(kleague.includes('927.7억') && kleague.includes('양의지 42억'), 'K리그 리포트의 KBO 총액·최고 연봉이 발표와 다름');

if (errors.length) { console.error(`KBO 연봉 리포트 검사 실패 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('KBO 연봉 리포트 검사 통과');
