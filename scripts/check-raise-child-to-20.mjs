// 아이 스무 살까지 키우기 검사. 계산 규칙은 원본 모듈로, 화면 연결은 빌드 결과(dist)로 확인한다.
//   npm run build && node scripts/check-raise-child-to-20.mjs
import { existsSync, readFileSync } from 'node:fs';
import { GAME_CONFIG as config, RC_META } from '../src/data/raiseChildTo20.ts';
import { createGame, formatMan, fullCost } from '../public/scripts/raise-child-to-20-core.js';

const errors = [];
const check = (name, ok, detail = '') => { if (!ok) errors.push(`${name} ${detail}`.trim()); };
const near = (a, b) => Math.abs(a - b) < 1e-6;
const sum = (list) => list.reduce((a, b) => a + b, 0);

const { questions } = config;
const game = createGame(config);
const all = (tier) => questions.map(() => tier);

// 1. 이중 계산 방지: 모두 "중" = 조사 평균 합계 + 조사 밖 지출
const middle = game.simulate(all(1));
const survey = sum(config.stages.map((s) => s.average * (s.to - s.from)));
const outside = sum(questions.map((q, i) => (q.outsideSurvey ? middle.items[i] : 0)));
check('조사 평균 합계', near(survey, 18391.2), survey);
check('모두 중 = 조사 평균 + 조사 밖 지출', near(middle.total, survey + outside), `${middle.total} / ${survey + outside}`);
check('기본 생활비가 0보다 큼', game.stages.every((s) => s.base > 0));

// 2. 선택지: 금액 순서와, 시기 경계를 넘는 항목이 없는지(넘으면 1번 보정에서 빠진다)
for (const q of questions) {
  const [low, mid, high] = q.options.map((o) => o.value);
  check(`${q.id} 하<중<상`, low < mid && mid < high, `${low}/${mid}/${high}`);
  check(`${q.id} 시기 안에 있음`, q.outsideSurvey || config.stages.some((s) => q.from >= s.from && q.to <= s.to));
  check(`${q.id} 분류 번호`, config.categories[q.category] !== undefined);
}
check('질문이 나이순', questions.every((q, i) => i === 0 || q.from >= questions[i - 1].from));

// 3. 지원금 (2027년 개편안, 첫째·일반지역)
check('지원금 합계', near(game.simulate(all(1)).aid, 4120) && near(game.simulate(all(2)).aid, 4840));

// 4. 임의의 판 2만 개: 합계와 통장 식
let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const broken = { total: 0, balance: 0, decrease: 0 };
const styles = new Set([0, 1, 2].map((tier) => game.styleOf(all(tier)).name));
for (let n = 0; n < 20000; n += 1) {
  const picks = questions.map((q) => Math.floor(random() * q.options.length));
  const opt = { budget: config.budgets[n % 3], savings: config.savings[(n >> 2) % 3], gameId: n };
  const r = game.simulate(picks, opt);
  if (!near(sum(r.years.flat()), r.total) || !near(sum(r.items) + r.base + r.eventCost, r.total)) broken.total += 1;
  if (!near(opt.savings + r.earned + r.aid + r.gift - r.total, r.balance)) broken.balance += 1;
  styles.add(game.styleOf(picks).name);
  if (n < 400) {
    let last = 0;
    for (let k = 0; k <= picks.length; k += 1) {
      const { total } = game.simulate(picks.slice(0, k), opt);
      if (total < last - 1e-9) broken.decrease += 1;
      last = total;
    }
  }
}
check('연도 합 = 항목 합 = 총액', broken.total === 0, `${broken.total}건`);
check('통장 식', broken.balance === 0, `${broken.balance}건`);
check('진행 중 쓴 돈이 줄지 않음', broken.decrease === 0, `${broken.decrease}건`);
check('모든 육아 스타일이 나옴', styles.size === Object.keys(config.styles).length, [...styles].join(', '));

// 5. 돌발 사건: 같은 판이면 같고, 모두 나온다
const titles = new Set();
for (let id = 0; id < 2000; id += 1) game.eventsFor(id).forEach((e) => titles.add(e.title));
check('같은 판이면 같은 사건', JSON.stringify(game.eventsFor(7)) === JSON.stringify(game.eventsFor(7)));
check('모든 사건이 나옴', titles.size === sum(config.eventSlots.map((s) => s.pool.length)), titles.size);
check('금액 표기', formatMan(18391.2) === '1억 8,391만원' && formatMan(-20000) === '−2억원' && formatMan(0) === '0만원');

// 6. 빌드 결과
const file = `dist/play/${RC_META.slug}/index.html`;
if (!existsSync(file)) errors.push(`${file} 없음. 먼저 npm run build 를 실행하세요.`);
else {
  const html = readFileSync(file, 'utf8');
  const js = readFileSync('dist/scripts/raise-child-to-20.js', 'utf8');
  for (const tier of [0, 1, 2]) check('표와 본문의 합계', html.includes(formatMan(game.simulate(all(tier)).total)), formatMan(game.simulate(all(tier)).total));
  for (const q of questions) check('비용표 금액', html.includes(formatMan(fullCost(q, q.options[1].value))), q.id);
  const ids = new Set([...js.matchAll(/\$\("([a-z-]+)"\)/g)].map((m) => `rc-${m[1]}`));
  for (const id of ids) check('스크립트가 찾는 요소', html.includes(`id="${id}"`), id);
  check('NaN·undefined 없음', !/NaN|undefined/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')));
  // 예산과 통장 금액은 공유 문구와 주소에 넣지 않는다
  const share = js.slice(js.indexOf('$("share").onclick'), js.indexOf('document.querySelectorAll'));
  check('공유 문구에 예산·통장 없음', share.length > 100 && !/budget|savings|balance|bank/.test(share));
  check('주소에 상태를 쓰지 않음', !/pushState|replaceState|searchParams/.test(js));
}

if (errors.length > 0) {
  console.error(`아이 키우기 검사 실패 ${errors.length}건`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`아이 키우기 검사 통과 (하 ${formatMan(game.simulate(all(0)).total)} / 중 ${formatMan(middle.total)} / 상 ${formatMan(game.simulate(all(2)).total)})`);
