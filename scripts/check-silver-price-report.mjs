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
expect(b.endUsdOz === last.priceUsdOz && b.endUsdKrw === last.usdKrw && b.endLabel === last.label, '비교 끝 달이 월별 표의 마지막 달과 다름');
expect(b.startLabel === `${last.year - 10}년 ${last.month}월`, '비교 시작이 10년 전 같은 달이 아님');
expect(r.meta.title.includes(String(last.year)), '제목의 연도가 마지막 달과 다름');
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

// 4. 마지막 해의 평균은 그 해 월별 값의 평균이다
const inYear = r.monthPoints.filter((m) => m.year === last.year);
const avg = inYear.reduce((sum, m) => sum + m.priceUsdOz, 0) / inYear.length;
expect(Math.abs(avg - r.yearPoints.at(-1).priceUsdOz) < 0.051, `${last.year}년 평균 은값 ${avg}`);

// 5. 내린 해, 가장 높은 달, 하락률이 FAQ와 같다
const down = r.yearPoints.filter((y, i, all) => i > 0 && (y.year < last.year || last.month === 12) && kg(y) < kg(all[i - 1])).map((y) => `${y.year}년`).join(', ');
expect(faq.includes(down), `내린 해: ${down}`);
const top = (list) => [...list].sort((x, y) => kg(y) - kg(x))[0];
const peak = top(r.monthPoints);
expect(faq.includes(`${peak.label}에 ${man(kg(peak))}`) || (peak === last && faq.includes(`${peak.label}이 1kg ${man(kg(peak))}`)), `가장 높은 달: ${peak.label} ${man(kg(peak))}`);
const drop = (list) => Math.round((1 - kg(list.at(-1)) / kg(top(list))) * 100);
const dropText = (name, list) => (top(list) === list.at(-1) ? `${name}은 ${list.at(-1).label}이 가장 높습니다` : `${name}은 약 ${drop(list)}% 내렸습니다`);
expect(faq.includes(`${dropText('금', gold.monthPoints)}. ${dropText('은', r.monthPoints)}.`), '최고 달 대비 하락률이 FAQ와 다름');
// 은이 가장 높던 달과 마지막 달의 순위가 다를 때만 그 사실을 쓴다
const aheadAtPeak = kg(peak) / start > kg(gold.monthPoints.find((m) => m.label === peak.label)) / goldStart;
const aheadNow = end / start > goldEnd / goldStart;
expect(faq.includes(`${peak.label}에 비교하면 ${aheadAtPeak ? '은이' : '금이'} 더 많이`) === (aheadAtPeak !== aheadNow), '은이 가장 높던 달의 비교 문구');

// 6. 살 때와 팔 때 차이
const { retailBuyDon: buy, retailSellDon: sell } = r.current;
expect(faq.includes(`${(((buy - sell) / buy) * 100).toFixed(1)}%`) && faq.includes(`${((buy / sell - 1) * 100).toFixed(1)}%`), '살 때와 팔 때 차이 비율이 FAQ와 다름');

// 7. 화면에 금액이 나오고 옛 기준이 남지 않았다
for (const won of [(start * 3.75) / 1000, (end * 3.75) / 1000, buy, sell]) expect(html.includes(`${Math.round(won).toLocaleString('ko-KR')}원`), `화면에 ${Math.round(won)}원 없음`);
for (const old of ['1,368원', '70.696', '300만원대', 'NaN', 'undefined']) expect(!html.includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(errors.map((e) => `❌ ${e}`).join('\n')); process.exit(1); }
console.log('✅ 은값 10년 비교 리포트: 문구와 계산값 일치');
