// 이더리움 연도별 가격 리포트: 연도 연결, 하락 기록, 비트코인 비교 문구, 화면 값을 확인한다.
//   npm run build && node scripts/check-ethereum-annual-price.mjs
import { readFileSync } from 'node:fs';
import { ethereumHistoricalReturns20152026 as r, formatKrw, formatPct, formatUsd } from '../src/data/ethereumHistoricalReturns20152026.ts';
import { BTC_YEARS } from '../src/data/bitcoinAnnualReturn.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const y = r.rows;
const at = (year) => y.find((row) => row.year === year);

y.forEach((row, i) => {
  expect(row.year === 2015 + i, `연도 순서 ${row.year}`);
  expect(row.low <= row.end && row.end <= row.high, `${row.year} 연말가가 최저·최고가 밖`);
  expect(row.usdKrw === BTC_YEARS.find((b) => b.year === row.year).usdKrw, `${row.year} 환율`);
  if (i) expect(row.low <= y[i - 1].end * 1.35 && row.high >= y[i - 1].end * 0.9, `${row.year} 전년 연말가와 이어지지 않음`);
});

// 하락 기록: 순서, 고점이 저점보다 먼저, 그 해 최고·최저가와 일치
const month = (text) => { const [, a, b] = text.match(/(\d{4})년 (\d+)월/); return a * 12 + Number(b); };
r.drawdownEvents.forEach((e, i) => {
  const [from, to] = e.period.split(' → ');
  expect(month(from) < month(to), `${e.label}: 저점이 고점보다 먼저`);
  expect(at(Number(from.slice(0, 4))).high === e.peakPrice, `${e.label}: 고점이 표와 다름`);
  expect(at(Number(to.slice(0, 4))).low <= e.troughPrice, `${e.label}: 저점이 표보다 낮음`);
  if (i) expect(e.drawdownPct > r.drawdownEvents[i - 1].drawdownPct, `${e.label}: 순위`);
});
expect(r.summary.peakPrice === Math.max(...y.map((row) => row.high)), '역대 최고가');

// 문구가 기대는 사실
for (const b of r.buyRows.filter((row) => row.year >= 2021)) {
  expect(b.btcMultiple > b.multiple, `${b.year}: 비트코인 쪽이 낫다는 문구`);
  expect(b.year === 2022 ? b.multiple > 1 : b.multiple < 1, `${b.year}: 2022년 말만 이익이라는 문구`);
}
const b16 = r.buyRows.find((row) => row.year === 2016);
expect(b16.multiple > b16.btcMultiple, '2016년 이더리움이 높다는 문구');
expect(r.meta.title.length <= 50 && r.meta.description.length >= 80 && r.meta.description.length <= 120, `제목 ${r.meta.title.length}자, 설명 ${r.meta.description.length}자`);

const html = readFileSync(`dist/reports/${r.meta.slug}/index.html`, 'utf8');
for (const row of y) for (const v of [formatKrw(row.endKrw), formatUsd(row.end), ...(row.returnRate === null ? [] : [formatPct(row.returnRate)])]) expect(html.includes(v), `${row.year} ${v}이 화면에 없음`);
for (const old of ['2026년 6월', '1,581', '9,383', '4,952', 'CoinLore', 'SlickCharts', 'YTD', 'NaN', 'undefined']) expect(!html.includes(old), `옛 문구 남음: ${old}`);

// 같은 데이터를 쓰는 리포트: 6월 말 기준은 6월 가격, 저평가 리포트는 12월 가격과 비율
for (const [slug, has, not] of [
  ['bitmine-vs-strategy-2026', '$2,968 → $1,568', '1,581'],
  ['bitcoin-ethereum-etf-flow-history-2026', '$1,568', '1,581'],
  ['ethereum-undervaluation-thesis-2026', '0.0317', '0.0344'],
]) {
  const page = readFileSync(`dist/reports/${slug}/index.html`, 'utf8');
  expect(page.includes(has) && !page.includes(not) && !page.includes('NaN'), `${slug}: ${has} 없음 또는 ${not} 남음`);
}

if (errors.length) { console.error(`❌ 이더리움 연도별 가격 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('✅ 이더리움 연도별 가격: 연도 연결, 하락 기록, 문구 일치');
