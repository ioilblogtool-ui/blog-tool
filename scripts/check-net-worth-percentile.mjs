// 순자산 상위 % 계산기 검사. 조사 수치가 서로 맞는지, 계산과 빌드 결과가 맞는지 확인한다.
//   npm run build && node scripts/check-net-worth-percentile.mjs
import { existsSync, readFileSync } from 'node:fs';
import { NWP_AGES, NWP_BINS, NWP_MEAN_STATS, NWP_META, NWP_POINTS, NWP_PRESETS, NWP_SURVEY } from '../src/data/netWorthPercentileCalculator.ts';
import { binOf, formatWon, nextStep, percentText, tailAlpha, topPercent } from '../public/scripts/net-worth-percentile-core.js';

const errors = [];
const check = (name, ok, detail = '') => { if (!ok) errors.push(`${name} ${detail}`.trim()); };
const near = (a, b, gap) => Math.abs(a - b) <= gap;
const eok = (n) => n * 100_000_000;
const top = (n) => topPercent(eok(n), NWP_SURVEY);

// 1. 조사 수치끼리 맞는지
check('분포 합계 100%', near(NWP_BINS.reduce((sum, b) => sum + b.share, 0), 100, 0.11));
NWP_BINS.forEach((bin, i) => {
  if (bin.from === null) return;
  const above = NWP_BINS.slice(i).reduce((sum, b) => sum + b.share, 0);
  // 분포표와 분위 경계값은 다른 표다. 서로 1%p 안에서 맞아야 옮겨 적은 값이 옳다.
  check('분포표와 경계값이 맞음', near(topPercent(bin.from, NWP_SURVEY), above, 1), `${bin.label}: ${topPercent(bin.from, NWP_SURVEY).toFixed(1)} / ${above.toFixed(1)}`);
});
check('경계값은 금액이 클수록 상위', NWP_POINTS.every((p, i) => i === 0 || (p.value > NWP_POINTS[i - 1].value && p.top < NWP_POINTS[i - 1].top)));
check('중앙값은 상위 50%', near(topPercent(NWP_MEAN_STATS.netWorthMedian, NWP_SURVEY), 50, 0.1));
check('전체 평균 = 자산 - 부채', near(NWP_MEAN_STATS.totalAssetAverage - NWP_MEAN_STATS.debtAverage, NWP_MEAN_STATS.netWorthAverage, 20_000));
for (const a of NWP_AGES) {
  check('나이대 평균 = 자산 - 부채', near(a.asset - a.debt, a.mean, 20_000), a.label);
  check('나이대 중앙값이 평균보다 작음', a.median < a.mean, a.label);
}

// 2. 순위 계산
for (const p of NWP_POINTS) check('경계값에서 정확함', near(topPercent(p.value, NWP_SURVEY), p.top, 1e-9), p.top);
let last = Infinity;
for (let man = -30_000; man <= 1_000_000; man += 250) {
  const value = topPercent(man * 10_000, NWP_SURVEY);
  if (!(value <= last) || value <= 0 || value > 100) { check('금액이 늘면 순위가 오름', false, `${man}만 원 ${value}`); break; }
  last = value;
}
check('상위 10% 위의 평균이 공식 평균과 맞음', near((NWP_SURVEY.p90 * tailAlpha(NWP_SURVEY)) / (tailAlpha(NWP_SURVEY) - 1), NWP_SURVEY.top10Mean, 1));
check('15억은 5~8%', top(15) > 5 && top(15) < 8, top(15));
check('0%로 표시하지 않음', [15, 20, 50, 500].every((n) => !/약 0%/.test(percentText(top(n)))));
check('아주 큰 금액은 1% 이내', percentText(top(100)) === '상위 1% 이내');
// 2025년 조사로 같은 방법을 쓰면 보도된 상위 1% 기준(34.8억)과 5% 안에서 맞는다
const survey2025 = { p90: 1_100_200_000, top10Mean: 2_171_220_000 };
const top1In2025 = survey2025.p90 * 10 ** (1 / tailAlpha(survey2025));
check('2025년 상위 1% 기준과 비교', near(top1In2025 / eok(34.8), 1, 0.05), formatWon(top1In2025));

// 3. 표기와 구간
check('금액 표기', formatWon(1_195_000_000) === '11억 9,500만 원' && formatWon(-4_000_000) === '-400만 원' && formatWon(0) === '0만 원' && formatWon(eok(3)) === '3억 원');
check('구간 찾기', NWP_BINS[binOf(-1, NWP_BINS)].label === '마이너스' && NWP_BINS[binOf(0, NWP_BINS)].label === '0~1억' && NWP_BINS[binOf(eok(5), NWP_BINS)].label === '5~6억' && NWP_BINS[binOf(eok(40), NWP_BINS)].label === '10억 이상');
check('다음 구간', nextStep(eok(3), NWP_POINTS).top === 40 && nextStep(eok(10), NWP_POINTS).top === 10 && nextStep(eok(12), NWP_POINTS) === null);
check('예시마다 나이대가 있음', NWP_PRESETS.every((p) => NWP_AGES.some((a) => a.id === p.age)));

// 4. 빌드 결과
const read = (path) => {
  if (existsSync(path)) return readFileSync(path, 'utf8');
  errors.push(`${path} 없음. 먼저 npm run build 를 실행하세요.`);
  return '';
};
const html = read(`dist/tools/${NWP_META.slug}/index.html`);
const js = read('dist/scripts/net-worth-percentile-calculator.js');
if (html && js) {
  for (const a of NWP_AGES) check('나이대 표가 정적 HTML 에 있음', html.includes(formatWon(a.median)) && html.includes(formatWon(a.mean)), a.label);
  for (const [, id] of js.matchAll(/\$\("#(nwp[A-Za-z]+)"\)/g)) check('스크립트가 찾는 요소', html.includes(`id="${id}"`), id);
  check('이전 조사 수치가 남지 않음', !/57\.0%|10억 원? ?이상[^<]{0,12}11\.8%|4억 7,144|5억 6,678|9,534만|2025년 가계금융/.test(html + js));
  check('공유 주소에 입력값을 넣지 않음', /const url = `\$\{location\.origin\}\$\{location\.pathname\}`/.test(js));
}

if (errors.length > 0) {
  console.error(`순자산 상위 % 계산기 검사 실패 ${errors.length}건`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`순자산 상위 % 계산기 검사 통과 (15억 원 = ${percentText(top(15))}, 2025년 상위 1% 검산 ${formatWon(top1In2025)})`);
