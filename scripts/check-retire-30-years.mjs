// 은퇴하고 30년 버티기 검사. 자료와 계산은 원본 모듈로, 화면 연결은 빌드 결과(dist)로 확인한다.
//   npm run build && node scripts/check-retire-30-years.mjs
import { existsSync, readFileSync } from 'node:fs';
import { EVENTS, GATES, MIXES, RANKS, RT_META } from '../src/data/retire30Years.ts';
import { MARKET_HISTORY as H } from '../src/data/retireMarketHistory.ts';
import {
  DAILY_STEP, SPENDS, START, START_AGE, TURNS, YEARS,
  dailyEra, dailyNumber, eraCount, formatMan, formatPercent, maxSteadySpend, pickEra, playTurn, rankOf, scoreOf, turnMarket,
} from '../public/scripts/retire-30-years-core.js';

const errors = [];
const check = (name, ok, detail = '') => { if (!ok) errors.push(`${name} ${detail}`.trim()); };
const near = (a, b, gap = 0.01) => Math.abs(a - b) < gap;
const count = eraCount(H);

// 1. 자료: 빠진 해가 없고, 널리 알려진 해의 값이 맞는지
check('1965년부터 시작', H[0][0] === 1965);
check('해가 이어짐', H.every(([year], i) => year === 1965 + i));
check('값이 상식 범위', H.every(([, s, b, i]) => Math.abs(s) < 60 && Math.abs(b) < 40 && i > -2 && i < 16));
const row = (year) => H[year - 1965].slice(1).join('/');
check('1974년', row(1974) === '-25.9/1.99/11.1', row(1974));
check('2008년', row(2008) === '-36.55/20.1/3.8', row(2008));
check('2022년', row(2022) === '-18.04/-17.83/8', row(2022));
check('사건이 자료 기간 안', EVENTS.every(({ year }) => H.some(([y]) => y === year)));
check('수문 금액이 계산과 같음', GATES.map((g) => g.spend).join() === SPENDS.join());

// 2. 계산: 수익과 물가가 0이면 단순 나눗셈과 같아야 한다
const flat = Array.from({ length: YEARS }, (_, i) => [2000 + i, 0, 0, 0]);
check('수익 0일 때 최대 생활비 250만', near(maxSteadySpend(flat, 0, 1), 250));
check('2년치 생활비를 뺌', playTurn(flat, 0, 0, START, 500, 1).asset === START - 12000);
check('첫해에 모자라면 그 나이에 끝', playTurn(flat, 0, 5, 1000, 500, 1).brokeAge === 60);
check('둘째 해에 모자라면 다음 나이', playTurn(flat, 0, 5, 7000, 500, 1).brokeAge === 61);
const two = [[1, 10, 0, 5], [2, -20, 0, 5]];
check('2년 수익률은 곱해서', near(turnMarket(two, 0, 0).stock, -12) && near(turnMarket(two, 0, 0).inflation, 10.25));
check('물가를 뺀 수익', near(playTurn([[1, 10, 0, 10], [2, 0, 0, 0]], 0, 0, START, 200, 1).asset, START - 4800));

/** 끝까지 해 보기. choose(남은 돈) 이 생활비를 정한다. */
const play = (era, share, choose) => {
  let asset = START;
  const spends = [];
  for (let turn = 0; turn < TURNS; turn += 1) {
    const spend = choose(asset, turn);
    const result = playTurn(H, era, turn, asset, spend, share);
    if (result.brokeAge !== null) return { brokeAge: result.brokeAge };
    spends.push(spend);
    asset = result.asset;
  }
  return { brokeAge: null, asset, average: spends.reduce((a, b) => a + b) / TURNS };
};
const eras = [...Array(count).keys()];
for (const { share, name } of MIXES) {
  for (const era of eras) {
    const best = maxSteadySpend(H, era, share);
    check('최대 생활비로는 버팀', play(era, share, () => best * 0.999).brokeAge === null, `${name} ${H[era][0]}`);
    check('조금만 넘어도 바닥남', play(era, share, () => best * 1.01).brokeAge !== null, `${name} ${H[era][0]}`);
  }
  // 3. 난이도: 가장 아끼면 언제나 버티고, 계속 활짝 열면 꽤 자주 바닥난다
  const always = (spend) => eras.filter((era) => play(era, share, () => spend).brokeAge === null).length;
  check('월 200만은 모두 버팀', always(200) === count, name);
  check('월 500만은 자주 바닥남', count - always(500) >= 8, `${name} ${count - always(500)}`);
  const careful = eras.map((era) => play(era, share, (asset) => (asset > 105000 ? 500 : asset > 60000 ? 350 : 200)));
  check('형편에 맞추면 모두 버팀', careful.every((r) => r.brokeAge === null), name);
}
for (const score of [0, 40, 60, 80, 95, 130]) check('모든 점수에 칭호가 있음', Boolean(rankOf(RANKS, score)), score);
const thrifty = eras.map((era) => rankOf(RANKS, scoreOf(200, maxSteadySpend(H, era, 1))).min);
check('가장 아끼면 맨 위 칭호가 안 나옴', thrifty.every((min) => min < 80));

// 4. 오늘의 시대
check('첫날 번호', dailyNumber(Date.UTC(2026, 11, 26)) === 1);
check('한국 자정에 바뀜', dailyNumber(Date.UTC(2026, 11, 26, 14, 59)) === 1 && dailyNumber(Date.UTC(2026, 11, 26, 15)) === 2);
check(`한 바퀴 동안 겹치지 않음. 겹치면 DAILY_STEP(${DAILY_STEP})을 바꾸세요`, new Set(eras.map((i) => dailyEra(i + 1, count))).size === count);
check('기기 날짜가 이전이어도 범위 안', eras.includes(dailyEra(-50, count)));
const years = eras.map((era) => H[era][0]);
check('남은 시대부터 고름', pickEra(H, years.slice(1), 5) === 0);
check('다 버텨도 고를 수 있음', eras.includes(pickEra(H, years, 3)));

// 5. 표기
check('억', formatMan(90000) === '9억원', formatMan(90000));
check('억과 만', formatMan(81234) === '8억 1,200만원', formatMan(81234));
check('반올림으로 억이 됨', formatMan(9999.7) === '1억원', formatMan(9999.7));
check('만', formatMan(350) === '350만원');
check('영', formatMan(0) === '0만원');
check('부호', formatPercent(-36.55) === '−37%' && formatPercent(0.2) === '0%' && formatPercent(12) === '+12%');

// 6. 빌드 결과
const read = (path) => {
  if (existsSync(path)) return readFileSync(path, 'utf8');
  errors.push(`${path} 없음. 먼저 npm run build 를 실행하세요.`);
  return '';
};
const html = read(`dist/play/${RT_META.slug}/index.html`);
const js = read('dist/scripts/retire-30-years.js');
if (html && js) {
  for (const era of eras) check('표에 최대 생활비가 있음', html.includes(formatMan(maxSteadySpend(H, era, 1))), H[era][0]);
  for (const [, id] of js.matchAll(/\$\("([a-z-]+)"\)/g)) check('스크립트가 찾는 요소', html.includes(`id="rt-${id}"`), id);
  check('시작 나이가 문구와 같음', html.includes(`${START_AGE}세에 9억원`));
  check('주소에 기록을 남기지 않음', !/pushState|replaceState|searchParams/.test(js));
  check('저장하는 곳은 하나', (js.match(/setItem\(/g) ?? []).length === 1 && js.includes('setItem(SAVE_KEY'));
}

if (errors.length > 0) {
  console.error(`은퇴 게임 검사 실패 ${errors.length}건`);
  errors.slice(0, 30).forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`은퇴 게임 검사 통과 (${H[0][0]}~${H.at(-1)[0]}년, 시대 ${count}개)`);
