// 맞벌이 부부 가구소득 계산기 검사. 공식 경계값, 순위 계산, 빌드 결과의 문구가 서로 맞는지 확인한다.
//   npm run build && node scripts/check-couple-salary-rank.mjs
import { existsSync, readFileSync } from 'node:fs';
import { isTailEstimate, percentText, tailAlpha, tailAmount, topPercent } from '../public/scripts/couple-salary-rank-core.js';

const errors = [];
const check = (name, ok, detail = '') => { if (!ok) errors.push(`${name} ${detail}`.trim()); };
const near = (a, b, gap) => Math.abs(a - b) <= gap;
const read = (path) => {
  if (existsSync(path)) return readFileSync(path, 'utf8');
  errors.push(`${path} 없음. 먼저 npm run build 를 실행하세요.`);
  return '';
};

const html = read('dist/tools/couple-salary-rank-calculator/index.html');
const js = read('dist/scripts/couple-salary-rank-calculator.js');
// 데이터 파일은 확장자 없는 import 를 써서 node 가 바로 읽지 못한다. 페이지에 실린 값을 검사한다.
const config = JSON.parse(html.match(/<script id="csrConfig"[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? 'null');
check('페이지에 계산 값이 있음', config?.incomeSurvey);

if (config?.incomeSurvey) {
  const survey = config.incomeSurvey;
  const top = (man) => topPercent(man, survey);

  // 1. KOSIS DT_1HDAAA21(P10~P90, 평균), DT_1HDAAA22(소득 10분위 평균과 중앙값)
  const official = { 90: 1548, 80: 2556, 70: 3612, 60: 4668, 50: 5831, 40: 7215, 30: 8861, 20: 11141, 10: 15028, 5: 19198 };
  check('경계값 개수', survey.points.length === Object.keys(official).length);
  for (const p of survey.points) check('공식 경계값', official[p.topPct] === p.annualM, p.label);
  check('평균 가구소득', survey.meanM === 7587 && config.averageHouseholdIncome === 75_870_000);
  check('상위 10% 값', survey.p90 === 15028 && survey.top10Mean === 23043);

  // 2. 순위 계산
  for (const p of survey.points) check('경계값에서 정확함', near(top(p.annualM), p.topPct, 1e-9), p.label);
  let last = Infinity;
  for (let man = 0; man <= 100_000; man += 50) {
    const value = top(man);
    if (!(value < last) || value <= 0 || value > 100) { check('소득이 늘면 순위가 오름', false, `${man}만 원 ${value}`); break; }
    last = value;
  }
  // 상위 10%만으로 추정한 상위 5%가 공식 값과 2% 안에서 맞아야 그 위의 추정도 쓸 만하다
  const top5 = survey.p90 * 2 ** (1 / tailAlpha(survey));
  check('추정 방법 검산(상위 5%)', near(top5 / 19198, 1, 0.02), top5.toFixed(0));
  check('상위 1% 금액과 순위가 맞음', near(top(tailAmount(1, survey)), 1, 1e-9));
  check('추정 표시 구간', !isTailEstimate(19198, survey) && isTailEstimate(19199, survey));
  check('표기', percentText(top(5831)) === '상위 약 50%' && percentText(top(1000)) === '하위 10% 이내' && percentText(top(60_000)) === '상위 1% 이내');

  // 3. 화면 문구. 표는 정적 HTML 에 있어야 한다
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const won = (man) => [Math.floor(man / 10000) && `${Math.floor(man / 10000)}억`, `${(man % 10000).toLocaleString('ko-KR')}만원`].filter(Boolean).join(' ');
  for (const p of survey.points) check('기준표', text.includes(`${p.label} ${won(p.annualM)}`), p.label);
  const sal = (name) => config.companies.find((c) => c.name === name)?.sal;
  const [skt, hyundai] = [sal('SK텔레콤'), sal('현대자동차')];
  check('본문 맞벌이 예시', text.includes(`${won(skt + hyundai)}으로 전국 ${percentText(top(skt + hyundai))}(추정)`));
  check('본문 외벌이 예시', text.includes(`전국 ${percentText(top(skt))}로 낮아집니다`));
  for (const word of ['2025년 세전 가구소득', '상위 10%는 1억 5,028만원', '상위 20%는 1억 1,141만원', '상위 5%(1억 9,198만원)', '상위 1% 추정']) check('기준 설명', text.includes(word), word);
  const tools = read('src/data/tools.ts').split('slug: "couple-salary-rank-calculator"')[1]?.split('slug:')[0] ?? '';
  check('목록 카드의 예시 순위', tools.includes(`value: "${percentText(top(skt + hyundai))}"`));
  check('이전 추정값이 남지 않음', !/2024 평균 가구소득|7,427만|상위 4% 구간|상위 1% 구간|estimateTopPercentile/.test(html + js));
  for (const [, id] of js.matchAll(/setText\("([A-Za-z]+)"/g)) check('스크립트가 찾는 요소', html.includes(`id="${id}"`), id);
}

if (errors.length > 0) {
  console.error(`맞벌이 부부 가구소득 계산기 검사 실패 ${errors.length}건`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`맞벌이 부부 가구소득 계산기 검사 통과 (상위 1% 추정 ${Math.round(tailAmount(1, config.incomeSurvey)).toLocaleString('ko-KR')}만원)`);
