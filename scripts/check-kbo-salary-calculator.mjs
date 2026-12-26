// KBO 선수 연봉 계산기의 비교 수치를 확인한다: 상위 %의 단조성, 구단 평균의 단위와 비율, 본문 문구.
// 빌드된 페이지의 값으로 브라우저 스크립트를 가짜 화면에서 그대로 실행한다.
//   npm run build && node scripts/check-kbo-salary-calculator.mjs
import { existsSync, readFileSync } from 'node:fs';
import { KSC_BENCHMARKS, KSC_DISTRIBUTION, KSC_LEAGUE_AVG, KSC_TEAM_AVG, KSC_QUICK_SALARIES, KSC_SALARY_RANGE } from '../src/data/kboSalaryCalculator.ts';

const path = 'dist/tools/kbo-salary-calculator/index.html';
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const html = readFileSync(path, 'utf8');
const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };

const config = html.match(/id="kscConfig"[^>]*>([^<]+)</)[1];
const cards = [...html.matchAll(/data-team-avg="(\d+)"[\s\S]*?<\/article>/g)].map((m) => ({ avg: Number(m[1]), shown: m[0].match(/(\d+)억 ([\d,]+)만/) }));

let run = 0;
async function screen(salary) {
  const elements = new Map();
  const element = (key) => {
    if (!elements.has(key)) {
      elements.set(key, {
        value: '', textContent: '', innerHTML: '', className: '', style: {}, dataset: {}, checked: false, addEventListener() {},
        querySelector: element, querySelectorAll: () => [],
      });
    }
    return elements.get(key);
  };
  element('#kscConfig').textContent = config;
  element('[data-ksc-input="salary"]').value = String(salary);
  const teams = cards.map(({ avg }, i) => ({ dataset: { teamAvg: String(avg) }, querySelector: () => element(`team${i}`) }));
  globalThis.document = { querySelector: element, querySelectorAll: (s) => (s === '[data-team-avg]' ? teams : []), getElementById: (id) => element(`#${id}`) };
  globalThis.location = { search: '', href: 'http://localhost/' };
  globalThis.pageAddress = { ...globalThis.location, replace() {} };
  await import(`../public/scripts/kbo-salary-calculator.js?kbo=${run += 1}`);
  return { rank: element('[data-ksc-output="leagueRank"]').textContent, ratios: cards.map((_, i) => element(`team${i}`).textContent) };
}
const percent = (text) => (text === '상위 1% 이내' ? 0 : Number(text.match(/^상위 (\d+)%$/)?.[1] ?? NaN));

// 1. 상위 %: 연봉이 오르면 커지지 않고, 구간 경계에서는 분포표의 인원과 같다
const total = KSC_DISTRIBUTION.reduce((sum, d) => sum + d.count, 0);
let previous = 100;
for (let salary = 0; salary <= 5_000_000_000; salary += salary < 500_000_000 ? 5_000_000 : 50_000_000) {
  const { rank } = await screen(salary);
  const now = percent(rank);
  expect(now <= previous, `연봉 ${salary}: "${rank}"가 바로 아래 연봉의 ${previous}%보다 큼`);
  previous = now;
}
for (const d of KSC_DISTRIBUTION) {
  const above = KSC_DISTRIBUTION.filter((x) => x.min >= d.min).reduce((sum, x) => sum + x.count, 0);
  const { rank } = await screen(d.min);
  expect(percent(rank) === Math.round((above / total) * 100), `연봉 ${d.min}: "${rank}", 분포표로는 ${above}/${total}명`);
  expect(Math.abs(d.pct - (d.count / total) * 100) < 0.06, `${d.label}: 비율 ${d.pct}%가 인원 ${d.count}명과 다름`);
}

// 2. 구단 평균: 화면 금액이 원 단위 값과 같고, 비율은 연봉 ÷ 평균이다
const won = (m) => (m ? Number(m[1]) * 1e8 + Number(m[2].replace(",", "")) * 1e4 : NaN);
expect(cards.length === KSC_TEAM_AVG.length, `구단 카드 ${cards.length}개`);
KSC_TEAM_AVG.forEach(({ team, avgWon }, i) => {
  expect(cards[i]?.avg === avgWon && won(cards[i]?.shown) === avgWon, `${team}: 화면 ${cards[i]?.shown?.[0]}, 데이터 ${avgWon}원`);
  expect(avgWon >= KSC_SALARY_RANGE.lowest && avgWon <= 1_000_000_000, `${team}: 평균 ${avgWon}원은 단위가 잘못된 값`);
});
for (const salary of [80_000_000, 176_540_000, 1_000_000_000]) {
  const { ratios } = await screen(salary);
  ratios.forEach((text, i) => {
    const ratio = salary / KSC_TEAM_AVG[i].avgWon;
    const want = ratio >= 1 ? `평균의 ${ratio.toFixed(1)}배 ↑` : `평균의 ${(ratio * 100).toFixed(1)}% ↓`;
    expect(text === want, `${KSC_TEAM_AVG[i].team} ${salary}: "${text}", 기대 "${want}"`);
  });
}

// 3. 리그 평균은 구단 평균의 범위 안, 최고 연봉은 선수 비교표의 최댓값, 화면 설정값과 같음
const averages = KSC_TEAM_AVG.map((t) => t.avgWon);
expect(KSC_LEAGUE_AVG > Math.min(...averages) && KSC_LEAGUE_AVG < Math.max(...averages), `리그 평균 ${KSC_LEAGUE_AVG}원이 구단 평균 범위 밖`);
expect(Math.max(...KSC_BENCHMARKS.map((b) => b.salary)) === KSC_SALARY_RANGE.highest, '최고 연봉이 선수 비교표와 다름');
expect(JSON.parse(config).leagueAvg === KSC_LEAGUE_AVG, '화면의 리그 평균이 데이터와 다름');

// 4. 본문, FAQ, 빠른 선택 설명
const at100m = (await screen(100_000_000)).rank;
const count100m = KSC_DISTRIBUTION.filter((d) => d.min >= 100_000_000).reduce((sum, d) => sum + d.count, 0);
expect(html.split(at100m).length > 2 && html.includes(`${count100m}명이 1억 원 이상`), `본문·FAQ에 1억 원의 위치(${at100m}, ${count100m}명) 없음`);
for (const { value, note } of KSC_QUICK_SALARIES.filter((q) => q.note.includes('상위'))) {
  expect(note.includes((await screen(value)).rank), `빠른 선택 ${value}: "${note}"가 계산 결과와 다름`);
}
expect(!/35~40%|240~250명|연평균 연봉과 월 실수령도/.test(html), '옛 설명이 남아 있음');
expect(!/1\.4억|1억 4,000만|3,600만|25억|168억/.test(html), '공식 발표와 다른 옛 연봉이 남아 있음');
expect(!html.includes('포지션별') && !html.includes('포지션 평균'), '출처 없는 포지션 평균이 남아 있음');

if (errors.length > 0) {
  console.error(`KBO 연봉 계산기 검사 실패 ${errors.length}건`);
  errors.slice(0, 20).forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log('KBO 연봉 계산기 검사 통과 (상위 % 단조성, 구단 비율, 본문 문구)');
