// 가구 소득 계산기 검사. 기준값이 공식 수치와 같은지, 문구와 빌드 결과가 맞는지 확인한다.
//   npm run build && node scripts/check-household-income.mjs
import { existsSync, readFileSync } from 'node:fs';
import { averageDisposableIncome, averageHouseholdIncome, factAnchors, householdSizeOptions } from '../src/data/householdIncome.ts';

const errors = [];
const check = (name, ok, detail = '') => { if (!ok) errors.push(`${name} ${detail}`.trim()); };
const read = (path) => {
  if (existsSync(path)) return readFileSync(path, 'utf8');
  errors.push(`${path} 없음. 먼저 npm run build 를 실행하세요.`);
  return '';
};
const man = (won) => `${Math.floor(won / 10_000).toLocaleString('ko-KR')}만`;

// 2026년 가계금융복지조사: 소득 7,587만, 비소비지출 1,434만, 처분가능소득 6,152만(반올림 1만 차이)
check('평균 가구소득', averageHouseholdIncome === 75_870_000);
check('평균 처분가능소득', averageDisposableIncome === 61_520_000);
check('소득 - 비소비지출 = 처분가능소득', Math.abs(averageHouseholdIncome - 14_340_000 - averageDisposableIncome) <= 10_000);
check('기준값 카드', factAnchors[0].value.startsWith(man(averageHouseholdIncome)) && factAnchors[1].value.startsWith(man(averageDisposableIncome)));

const html = read('dist/tools/household-income/index.html');
const js = read('dist/scripts/household-income.js');
if (html && js) {
  check('이전 조사 수치가 남지 않음', !/7,427만|6,032만|2024년? 평균/.test(html + js));
  check('본문에 새 기준값', [averageHouseholdIncome, averageDisposableIncome].every((won) => html.split(man(won)).length > 3));
  for (const item of householdSizeOptions.slice(0, 4)) check('본문의 기준 중위소득', html.includes(`${item.label} ${man(item.medianMonthlyIncome)}`), item.label);
  const ids = new Set([...js.matchAll(/(?:\$|setText)\("([A-Za-z-]+)"/g)].map((m) => m[1]));
  for (const id of ids) check('스크립트가 찾는 요소', html.includes(`id="${id}"`), id);
}

// 목록 카드의 예시: 4인 가구, 연 8천만 원
const ratio = Math.round((80_000_000 / 12 / householdSizeOptions[3].medianMonthlyIncome) * 100);
const tools = readFileSync('src/data/tools.ts', 'utf8');
const card = tools.slice(tools.indexOf('slug: "household-income"')).slice(0, 700);
check('목록 카드의 예시', card.includes(`value: "${ratio}%"`) && card.includes(`value: "${man(averageHouseholdIncome)}"`), `${ratio}%`);

if (errors.length > 0) {
  console.error(`가구 소득 계산기 검사 실패 ${errors.length}건`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log('가구 소득 계산기 검사 통과');
