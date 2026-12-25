// 은값 10년 비교 리포트의 문구 속 숫자가 데이터로 계산한 값과 같은지 확인한다.
//   npm run build && node scripts/check-silver-price-report.mjs
import { existsSync, readFileSync } from 'node:fs';
import { silverPrice2016Vs2026 as r } from '../src/data/silverPrice2016Vs2026.ts';
import { goldPrice2016Vs2026 as gold } from '../src/data/goldPrice2016Vs2026.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = `dist/reports/${r.meta.slug}/index.html`;
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const html = readFileSync(path, 'utf8');
const kg = (p) => (p.priceUsdOz * p.usdKrw * 1000) / 31.1034768;
const man = (won) => `약 ${Math.round(won / 10000)}만 원`;
const faq = r.faq.map((item) => item.answer).join(' ');
const ends = (b) => [{ priceUsdOz: b.startUsdOz, usdKrw: b.startUsdKrw }, { priceUsdOz: b.endUsdOz, usdKrw: b.endUsdKrw }].map(kg);

// 1. 10년 비교: 끝 달은 월별 표의 마지막 달과 같아야 한다
const b = r.baseCompare;
const last = r.monthPoints.at(-1);
expect(b.endUsdOz === last.priceUsdOz && b.endUsdKrw === last.usdKrw && b.endLabel === `2026년 ${last.month}월`, '비교 끝 달이 월별 표의 마지막 달과 다름');
const [start, end] = ends(b);
for (const value of [man(start), man(end)]) {
  expect(r.meta.description.includes(value), `설명에 ${value} 없음`);
  expect(faq.includes(value), `FAQ에 ${value} 없음`);
}

// 2. 금과 비교: 같은 달을 쓰고 배수가 FAQ와 같다
const [goldStart, goldEnd] = ends(gold.baseCompare);
expect(gold.baseCompare.startLabel === b.startLabel && gold.baseCompare.endLabel === b.endLabel, '금과 은의 비교 달이 다름');
expect(faq.includes(`은은 약 ${(end / start).toFixed(1)}배, 금은 약 ${(goldEnd / goldStart).toFixed(1)}배`), 'FAQ의 금·은 배수가 계산과 다름');

// 3. 환율은 금값 리포트와 같다
for (const key of ['yearPoints', 'monthPoints']) {
  r[key].forEach((p, i) => expect(p.usdKrw === gold[key][i]?.usdKrw, `${key} ${p.year ?? p.month} 환율이 금값 리포트와 다름`));
}

// 4. 2026년 연평균은 월별 값의 평균이다
const avg = r.monthPoints.reduce((sum, m) => sum + m.priceUsdOz, 0) / r.monthPoints.length;
expect(Math.abs(avg - r.yearPoints.at(-1).priceUsdOz) < 0.051, `2026년 평균 은값 ${avg}`);

// 5. 내린 해, 가장 높은 달, 하락률이 FAQ와 같다
const down = r.yearPoints.filter((y, i, all) => i > 0 && kg(y) < kg(all[i - 1])).map((y) => `${y.year}년`).join(', ');
expect(down.split(', ').length === 3 && faq.includes(down), `내린 해: ${down}`);
const top = (list) => [...list].sort((x, y) => kg(y) - kg(x))[0];
const peak = top(r.monthPoints);
expect(faq.includes(`${peak.month}월에 ${man(kg(peak))}`), `가장 높은 달: ${peak.month}월 ${man(kg(peak))}`);
const drop = (list) => Math.round((1 - kg(list.at(-1)) / kg(top(list))) * 100);
expect(faq.includes(`금은 약 ${drop(gold.monthPoints)}% 내렸고 은은 약 ${drop(r.monthPoints)}% 내렸습니다`), '최고 달 대비 하락률이 FAQ와 다름');
expect(kg(peak) / start > kg(gold.monthPoints.find((m) => m.month === peak.month)) / goldStart, '은이 가장 높던 달에 금이 더 올랐음');

// 6. 살 때와 팔 때 차이
const { retailBuyDon: buy, retailSellDon: sell } = r.current;
expect(faq.includes(`${(((buy - sell) / buy) * 100).toFixed(1)}%`) && faq.includes(`${((buy / sell - 1) * 100).toFixed(1)}%`), '살 때와 팔 때 차이 비율이 FAQ와 다름');

// 7. 화면에 금액이 나오고 옛 기준이 남지 않았다
for (const won of [(start * 3.75) / 1000, (end * 3.75) / 1000, buy, sell]) expect(html.includes(`${Math.round(won).toLocaleString('ko-KR')}원`), `화면에 ${Math.round(won)}원 없음`);
for (const old of ['2026년 6월', '1,368원', '70.696', '300만원대']) expect(!html.includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(errors.map((e) => `❌ ${e}`).join('\n')); process.exit(1); }
console.log('✅ 은값 10년 비교 리포트: 문구와 계산값 일치');
