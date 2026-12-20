// 돈 성격 테스트와 테스트·게임 목록 검사. 채점은 원본 모듈로, 화면 연결은 빌드 결과(dist)로 확인한다.
//   npm run build && node scripts/check-money-personality.mjs
import { existsSync, readFileSync } from 'node:fs';
import { AXES, MATCH_NAMES, MP_META, QUESTIONS, TYPES } from '../src/data/moneyPersonality.ts';
import { PLAY_GAMES } from '../src/data/playGames.ts';
import { leansOf, matchOf, polesOf, scoreAnswers, typeIndex, walletOfType } from '../public/scripts/money-personality-core.js';

const errors = [];
const check = (name, ok, detail = '') => { if (!ok) errors.push(`${name} ${detail}`.trim()); };

// 1. 문항 구성: 기준마다 점수 합이 5(홀수)라 동점이 없고, 두 선택지는 서로 다른 쪽이다
check('문항 12개', QUESTIONS.length === 12);
check('유형 8개, 이름 중복 없음', new Set(TYPES.map((t) => t.name)).size === 8);
AXES.forEach((axis, i) => {
  const mine = QUESTIONS.filter((q) => q.axis === i);
  check(`${axis.label} 문항 4개, 합계 5점`, mine.length === 4 && mine.reduce((a, q) => a + q.weight, 0) === 5);
  // 한쪽 답이 늘 같은 자리에 있으면 한 줄로만 눌러도 유형이 정해진다
  check(`${axis.label} 선택지 자리가 섞임`, new Set(mine.map((q) => q.options[0].pole)).size === 2);
});
check('선택지 두 개가 서로 다른 쪽', QUESTIONS.every((q) => q.options.length === 2 && q.options[0].pole !== q.options[1].pole));

// 2. 가능한 답 4,096가지를 모두 채점: 동점이 없고 8유형이 똑같이 512번씩 나온다
const counts = Array(8).fill(0);
let ties = 0;
for (let n = 0; n < 4096; n += 1) {
  const scores = scoreAnswers(QUESTIONS, QUESTIONS.map((_, i) => (n >> i) & 1));
  if (scores.some(([a, b]) => a === b || a + b !== 5)) ties += 1;
  counts[typeIndex(scores)] += 1;
}
check('동점 없음', ties === 0, `${ties}건`);
check('8유형이 고르게 나옴', counts.every((c) => c === 512), counts.join('/'));

// 3. 유형 번호와 설명이 맞는지: 한쪽만 고른 사람의 유형
const always = (poles) => typeIndex(scoreAnswers(QUESTIONS, QUESTIONS.map((q) => q.options.findIndex((o) => o.pole === poles[q.axis]))));
for (let i = 0; i < 8; i += 1) check('유형 번호 왕복', always(polesOf(i)) === i, i);
check('지금·안전·계획 = 예산 안의 미식가', TYPES[always([0, 0, 0])].name === '예산 안의 미식가');
check('지금·과감·그때그때 = 월급날 불꽃놀이', TYPES[always([0, 1, 1])].name === '월급날 불꽃놀이');
check('나중·안전·계획 = 통장 정리 장인', TYPES[always([1, 0, 0])].name === '통장 정리 장인');
check('나중·과감·계획 = 미래 건축가', TYPES[always([1, 1, 0])].name === '미래 건축가');

// 4. 궁합과 그림
for (let a = 0; a < 8; a += 1) for (let b = 0; b < 8; b += 1) {
  const [ab, ba] = [matchOf(AXES, a, b), matchOf(AXES, b, a)];
  check('궁합은 순서와 무관', JSON.stringify(ab) === JSON.stringify(ba), `${a}-${b}`);
  check('궁합 이름과 설명', Boolean(MATCH_NAMES[ab.same]) && ab.lines.length === 3 && ab.lines.every(Boolean), `${a}-${b}`);
}
check('유형마다 그림이 다름', new Set(TYPES.map((_, i) => walletOfType(i))).size === 8);
check('답이 없을 때 기울기 0', leansOf(scoreAnswers(QUESTIONS, [])).every((v) => v === 0));

// 5. 빌드 결과
const read = (path) => {
  if (existsSync(path)) return readFileSync(path, 'utf8');
  errors.push(`${path} 없음. 먼저 npm run build 를 실행하세요.`);
  return '';
};
const html = read(`dist/play/${MP_META.slug}/index.html`);
const hub = read('dist/play/index.html');
const sitemap = read('dist/sitemap.xml');
const js = read('dist/scripts/money-personality.js');
if (html && hub && js) {
  for (const type of TYPES) {
    check('유형 설명이 정적 HTML 에 있음', html.includes(type.line), type.name);
    for (const l of type.links) check('추천 계산기 페이지가 있음', existsSync(`dist${l.href}index.html`), l.href);
  }
  const ids = new Set([...js.matchAll(/\$\("([a-z-]+)"\)/g)].map((m) => `mp-${m[1]}`));
  for (const id of ids) check('스크립트가 찾는 요소', html.includes(`id="${id}"`), id);
  check('주소나 저장소에 답을 남기지 않음', !/pushState|replaceState|localStorage|sessionStorage|searchParams/.test(js));
  for (const game of PLAY_GAMES) {
    const href = `/play/${game.slug}/`;
    check('목록에서 작품으로 연결', hub.includes(`href="${href}"`), href);
    check('작품이 사이트맵에 있음', sitemap.includes(`https://bigyocalc.com${href}`), href);
  }
  check('상단 메뉴가 목록으로 연결', /site-nav__link" href="\/play\/"/.test(hub));
}

if (errors.length > 0) {
  console.error(`돈 성격 테스트 검사 실패 ${errors.length}건`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log('돈 성격 테스트 검사 통과 (답 4,096가지, 유형별 512번)');
