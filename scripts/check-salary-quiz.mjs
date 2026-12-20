// 연봉 맞히기 검사. 문제 뽑기는 원본 모듈로, 화면 연결은 빌드 결과(dist)로 확인한다.
//   npm run build && node scripts/check-salary-quiz.mjs
import { existsSync, readFileSync } from 'node:fs';
import { JOBS, RANKS, SQ_META } from '../src/data/salaryQuiz.ts';
import { LEVELS, REST, ROUNDS, annualOf, formatMan, pickPair, rankOf, winnerOf } from '../public/scripts/salary-quiz-core.js';

const errors = [];
const check = (name, ok, detail = '') => { if (!ok) errors.push(`${name} ${detail}`.trim()); };

// 1. 자료: 같은 기준의 직업만, 높은 순서로
check('직업 20개 이상', JOBS.length >= 20, JOBS.length);
for (const key of ['code', 'name', 'official']) check(`${key} 중복 없음`, new Set(JOBS.map((j) => j[key])).size === JOBS.length);
for (const j of JOBS) {
  check('근로자 5,000명 이상', j.workers >= 5000, j.name);
  check('월 130시간 이상', j.hours >= 130, j.name);
  check('월임금총액이 천원 단위', j.monthly > 1500 && j.monthly < 30000, j.name);
}
check('연봉이 높은 순서', JOBS.every((j, i) => i === 0 || JOBS[i - 1].monthly >= j.monthly));
// 공무원이나 시간제가 많아 뺀 분류
const excluded = ['251', '252', '253', '411', '421', '951'];
check('뺀 분류가 다시 들어오지 않음', JOBS.every((j) => !excluded.includes(j.code)));

// 2. 금액 계산과 표기
check('의사 연봉', formatMan(annualOf(15635)) === '1억 8,762만 원', formatMan(annualOf(15635)));
check('간호사 연봉', formatMan(annualOf(4493)) === '5,392만 원', formatMan(annualOf(4493)));
check('딱 떨어지는 억', formatMan(10000) === '1억 원', formatMan(10000));

// 3. 완주를 2,000번 해 보며 문제 조건을 확인한다(같은 결과가 나오도록 고정된 난수)
let seed = 7;
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const shown = new Set();
const left = [0, 0];
for (let game = 0; game < 2000; game += 1) {
  const seen = [];
  for (let round = 0; round < ROUNDS; round += 1) {
    const pair = pickPair(JOBS, round, seen, random);
    const pays = pair.map((i) => JOBS[i].monthly);
    const ratio = Math.max(...pays) / Math.min(...pays);
    const [min, max] = LEVELS[Math.floor(round / 5)];
    if (pair[0] === pair[1] || ratio < min || ratio > max) errors.push(`난이도를 벗어난 문제 ${round + 1}: ${pays.join('/')}`);
    if (pair.some((i) => seen.slice(-REST).includes(i))) errors.push(`최근 직업이 다시 나옴 ${round + 1}`);
    const winner = winnerOf(JOBS, pair);
    if (pays[winner] !== Math.max(...pays)) errors.push(`정답이 틀림: ${pays.join('/')}`);
    left[winner] += 1;
    pair.forEach((i) => shown.add(i));
    seen.push(...pair);
  }
}
check('차이가 5% 미만인 문제 없음', Math.min(...LEVELS.map(([min]) => min)) >= 1.05);
check('모든 직업이 문제에 나옴', shown.size === JOBS.length, `${shown.size}/${JOBS.length}`);
check('정답 자리가 한쪽으로 쏠리지 않음', Math.abs(left[0] - left[1]) / (left[0] + left[1]) < 0.03, left.join('/'));
for (let streak = 0; streak <= ROUNDS; streak += 1) check('모든 기록에 칭호가 있음', Boolean(rankOf(RANKS, streak)), streak);
check('완주 칭호', rankOf(RANKS, ROUNDS).min === ROUNDS);

// 4. 빌드 결과
const read = (path) => {
  if (existsSync(path)) return readFileSync(path, 'utf8');
  errors.push(`${path} 없음. 먼저 npm run build 를 실행하세요.`);
  return '';
};
const html = read(`dist/play/${SQ_META.slug}/index.html`);
const js = read('dist/scripts/salary-quiz.js');
if (html && js) {
  for (const j of JOBS) {
    check('순위표에 금액이 있음', html.includes(formatMan(annualOf(j.monthly))), j.name);
    if (j.link) check('연봉 페이지가 있음', existsSync(`dist${j.link.href}index.html`), j.link.href);
  }
  for (const [, id] of js.matchAll(/\$\("([a-z-]+)"\)/g)) check('스크립트가 찾는 요소', html.includes(`id="sq-${id}"`), id);
  check('주소에 기록을 남기지 않음', !/pushState|replaceState|searchParams/.test(js));
  check('저장하는 값은 최고 기록 하나', (js.match(/setItem\(/g) ?? []).length === 1 && js.includes('setItem(BEST_KEY'));
}

if (errors.length > 0) {
  console.error(`연봉 맞히기 검사 실패 ${errors.length}건`);
  errors.slice(0, 30).forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`연봉 맞히기 검사 통과 (직업 ${JOBS.length}개, 문제 ${2000 * ROUNDS}개 확인)`);
