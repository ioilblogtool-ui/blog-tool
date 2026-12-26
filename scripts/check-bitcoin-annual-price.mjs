// 비트코인 연도별 가격 리포트: 연도 연결, 최고가·낙폭, 문구와 화면 값을 확인한다.
//   npm run build && node scripts/check-bitcoin-annual-price.mjs
import { readFileSync } from 'node:fs';
import * as d from '../src/data/bitcoinAnnualReturn.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const y = d.BTC_REPORT_YEARS;

// 1. 연도가 이어지고, 연초가는 전년 연말가, 수익률은 두 값으로 계산한 값
y.forEach((row, i) => {
  expect(row.year === 2011 + i, `연도 순서 ${row.year}`);
  if (i) expect(row.startPrice === y[i - 1].endPrice && row.startKrw === y[i - 1].endKrw, `${row.year} 연초가가 전년 연말가와 다름`);
  expect(Math.abs(row.returnPct - (row.endPrice / row.startPrice - 1) * 100) < 0.06, `${row.year} 수익률`);
  expect(row.high >= row.endPrice, `${row.year} 최고가가 연말가보다 낮음`);
});

// 2. 최고가와 폭락, 반감기 기록이 연도별 표와 맞는다
const peak = y.reduce((a, b) => (b.high > a.high ? b : a));
expect(d.BTC_KPI.allTimeHigh === peak.high && d.BTC_KPI.allTimeHighDate.startsWith(`${peak.year}년`), '역대 최고가');
for (const e of d.BTC_MDD_EVENTS) {
  const year = y.find((r) => e.period.startsWith(`${r.year}년`));
  expect(e.troughPrice < e.peakPrice && e.peakPrice <= year.high, `${e.label}: 고점이 그 해 최고가보다 높음`);
}
const deep = d.BTC_MDD_EVENTS.filter((e) => e.troughPrice / e.peakPrice < 0.3).length;
expect(d.BTC_INTRO.join(' ').includes(`70% 넘게 떨어진 적이 ${{ 5: '다섯', 6: '여섯', 7: '일곱' }[deep]} 번`), `70% 넘는 하락 ${deep}번이라는 문구`);
for (const h of d.BTC_HALVINGS) {
  expect(h.price1YearAfter > h.priceAtHalving && h.peakPrice >= h.price1YearAfter, `${h.cycle}차 반감기`);
  expect(y.find((r) => h.peakDate.startsWith(`${r.year}년`)).high === h.peakPrice, `${h.cycle}차 최고가가 표와 다름`);
}
expect((y.at(-1).endPrice < d.BTC_HALVINGS.at(-1).priceAtHalving) === d.BTC_HALVINGS.at(-1).note.includes('반감기 날 가격보다도 낮습니다'), '4차 반감기 날보다 낮다는 문구');
const falls = y.filter((r) => r.year <= 2026).map((r) => r.returnPct < 0);
expect(falls.at(-1) && falls.at(-2) && !falls.slice(0, -1).some((v, i) => i && v && falls[i - 1]), '첫 2년 연속 하락이라는 문구');

// 3. 제목과 설명 길이, 화면
expect(d.BTC_META.seoTitle.length <= 50, '제목 길이');
expect(d.BTC_META.seoDescription.length >= 80 && d.BTC_META.seoDescription.length <= 130, `설명 ${d.BTC_META.seoDescription.length}자`);
const html = readFileSync(`dist/reports/${d.BTC_META.slug}/index.html`, 'utf8');
for (const r of y) for (const v of [d.formatKrw(r.endKrw), d.formatUsd(r.endPrice), d.formatPct(r.returnPct)]) expect(html.includes(v), `${r.year} ${v}이 화면에 없음`);
for (const old of ['109,350', '5,341', 'CoinGecko', 'NaN', 'undefined']) expect(!html.includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(`❌ 비트코인 연도별 가격 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('✅ 비트코인 연도별 가격: 연도 연결, 기록, 문구 일치');
