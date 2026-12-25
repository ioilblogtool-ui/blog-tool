// 금값 10년 비교 리포트의 문구 속 숫자가 데이터로 계산한 값과 같은지 확인한다.
//   npm run build && node scripts/check-gold-price-report.mjs
import { existsSync, readFileSync } from 'node:fs';
import { goldPrice2016Vs2026 as r } from '../src/data/goldPrice2016Vs2026.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = `dist/reports/${r.meta.slug}/index.html`;
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const html = readFileSync(path, 'utf8');
const don = (usd, krw) => (usd * krw * 3.75) / 31.1034768;
const man = (won) => `약 ${Math.round(won / 10000)}만 원`;
const faq = r.faq.map((item) => item.answer).join(' ');

// 1. 10년 비교: 끝 달은 월별 표의 마지막 달과 같아야 한다
const b = r.baseCompare;
const last = r.monthPoints.at(-1);
expect(b.endUsdOz === last.priceUsdOz && b.endUsdKrw === last.usdKrw && b.endLabel === `2026년 ${last.month}월`, '비교 끝 달이 월별 표의 마지막 달과 다름');
const start = don(b.startUsdOz, b.startUsdKrw);
const end = don(b.endUsdOz, b.endUsdKrw);
for (const value of [man(start), man(end)]) {
  expect(r.meta.description.includes(value), `설명에 ${value} 없음`);
  expect(faq.includes(value), `FAQ에 ${value} 없음`);
}
expect(faq.includes(`약 ${(end / start).toFixed(1)}배`), `FAQ 배수가 ${(end / start).toFixed(1)}배와 다름`);

// 2. 2026년 연평균은 월별 값의 평균이다
const avg = (key) => r.monthPoints.reduce((sum, m) => sum + m[key], 0) / r.monthPoints.length;
const y2026 = r.yearPoints.at(-1);
expect(Math.round(avg('priceUsdOz')) === y2026.priceUsdOz, `2026년 평균 금값 ${avg('priceUsdOz')}`);
expect(Math.abs(avg('usdKrw') - y2026.usdKrw) < 0.1, `2026년 평균 환율 ${avg('usdKrw')}`);

// 3. 전년보다 내린 해와 가장 높은 달이 FAQ와 같다
const years = r.yearPoints.map((y) => ({ year: y.year, won: don(y.priceUsdOz, y.usdKrw) }));
const down = years.filter((y, i) => i > 0 && y.won < years[i - 1].won).map((y) => `${y.year}년`).join(', ');
expect(down === '2017년, 2018년, 2021년' && faq.includes(down), `내린 해: ${down}`);
const peak = r.monthPoints.map((m) => ({ month: m.month, won: don(m.priceUsdOz, m.usdKrw) })).sort((x, y) => y.won - x.won)[0];
expect(faq.includes(`${peak.month}월에 ${man(peak.won)}`), `가장 높은 달: ${peak.month}월 ${man(peak.won)}`);

// 4. 살 때와 팔 때 차이
const { retailBuyDon: buy, retailSellDon: sell } = r.current;
expect(faq.includes(`${(((buy - sell) / buy) * 100).toFixed(1)}%`) && faq.includes(`${((buy / sell - 1) * 100).toFixed(1)}%`), '살 때와 팔 때 차이 비율이 FAQ와 다름');

// 5. 화면에 금액이 나오고 옛 기준이 남지 않았다
for (const won of [start, end, buy, sell]) expect(html.includes(`${Math.round(won).toLocaleString('ko-KR')}원`), `화면에 ${Math.round(won)}원 없음`);
for (const old of ['2026년 6월', '1,368원', '4,330.9', '100만원대였던']) expect(!html.includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(errors.map((e) => `❌ ${e}`).join('\n')); process.exit(1); }
console.log('✅ 금값 10년 비교 리포트: 문구와 계산값 일치');
