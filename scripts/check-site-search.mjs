// 사이트 내 검색 검사. dist/search-index.json 을 읽으므로 빌드 뒤에 실행한다.
//   node scripts/check-site-search.mjs            # 대표 검색어 검사
//   node scripts/check-site-search.mjs 육휴 급여   # 검색어 하나의 결과 보기
import { existsSync, readFileSync } from 'node:fs';
import { searchDocs } from '../src/lib/siteSearch.ts';

const INDEX = 'dist/search-index.json';
if (!existsSync(INDEX)) {
  console.error(`${INDEX} 가 없습니다. 먼저 npm run build 를 실행하세요.`);
  process.exit(1);
}
const docs = JSON.parse(readFileSync(INDEX, 'utf8'));

const adhoc = process.argv.slice(2).join(' ');
if (adhoc) {
  const { items, fuzzy } = searchDocs(docs, adhoc);
  console.log(`${items.length}건${fuzzy ? ' (비슷한 결과)' : ''}`);
  items.slice(0, 10).forEach((doc) => console.log(`- ${doc.title}  ${doc.href}`));
  process.exit(0);
}

// [검색어, 1위여야 하는 페이지]
const FIRST = [
  ['퇴직금', '/tools/retirement/'],
  ['퇴직금계산기', '/tools/retirement/'],
  ['삼성 성과급', '/tools/samsung-bonus/'],
  ['삼성성과급', '/tools/samsung-bonus/'],
  ['하이닉스 성과급', '/tools/sk-hynix-bonus/'],
  ['SK하이닉스 성과급', '/tools/sk-hynix-bonus/'],
  ['현차 성과급', '/tools/hyundai-bonus/'],
  ['육휴 급여', '/tools/parental-leave-pay/'],
  ['코인 세금', '/tools/coin-tax-calculator/'],
  ['비트코인 세금', '/tools/coin-tax-calculator/'],
  ['야구 연봉', '/tools/kbo-salary-calculator/'],
  ['연봉 실수령', '/tools/salary/'],
];
// 정확한 결과가 1건 이상 있어야 하는 검색어
const NOT_EMPTY = ['연봉', '육휴', '출산 지원금', '청년 지원금', '전세 대출', '건보료', '성과금', '결혼 비용', '국민연금 수령액', '양도세', '주담대'];

const errors = [];
for (const [query, href] of FIRST) {
  const { items } = searchDocs(docs, query);
  if (items[0]?.href !== href) errors.push(`"${query}" 1위가 ${href} 가 아님 → ${items[0]?.href ?? '결과 없음'}`);
}
for (const query of NOT_EMPTY) {
  const { items, fuzzy } = searchDocs(docs, query);
  if (items.length === 0 || fuzzy) errors.push(`"${query}" 에 맞는 결과가 없음`);
}
for (const query of ['', '   ', 'ㅋㅋ', '쀍뷁쀍']) {
  if (searchDocs(docs, query).items.length > 0) errors.push(`"${query}" 는 결과가 없어야 함`);
}
for (const doc of docs) {
  if (!existsSync(`dist${doc.href}index.html`)) errors.push(`검색 데이터의 페이지가 없음: ${doc.href}`);
}

if (errors.length > 0) {
  console.error(`사이트 검색 검사 실패 ${errors.length}건`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`사이트 검색 검사 통과 (문서 ${docs.length}개, 검색어 ${FIRST.length + NOT_EMPTY.length}개)`);
