// 자동 갱신 시세(monthlyPrices.ts)와 갱신 스크립트를 확인한다. 해가 바뀔 때의 동작도 가상 자료로 본다.
//   node scripts/check-monthly-prices.mjs   (dist 가 있으면 화면도 확인)
import { existsSync, readFileSync } from 'node:fs';
import { COIN_PRICES, METAL_MONTHS } from '../src/data/monthlyPrices.ts';
import { buildMetalSeries, toWon, yearlyAnswer } from '../src/data/metalPrice.ts';
import { CDCA_DEFAULT_INPUT, CDCA_PRESETS, CDCA_PRICE_AS_OF } from '../src/data/coinDcaCalculator.ts';
import { BTC_MDD_EVENTS, BTC_REPORT_YEARS, BTC_YEARS } from '../src/data/bitcoinAnnualReturn.ts';
import { buildCoins, checkMonths, joinMonths, pickAsOf, touchSitemap } from './update-monthly-prices.mjs';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const throws = (run, message) => { try { run(); errors.push(message); } catch { /* 멈춰야 정상 */ } };

// 1. 저장된 값: 2016년 1월부터 빠진 달이 없고, 손으로 검산한 값과 같다
METAL_MONTHS.forEach(([key], i) => expect(key === `${2016 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`, `달이 이어지지 않음: ${key}`));
const nov = METAL_MONTHS.find(([key]) => key === '2026-11');
expect(Math.round(toWon({ priceUsdOz: nov[1], usdKrw: nov[3] }, 3.75)) === 617403, '2026년 11월 금 1돈이 617,403원이 아님');
const btc = COIN_PRICES.years.at(-1);
expect(COIN_PRICES.asOf.startsWith(`${btc.year}-`), '비트코인 기준일과 마지막 해가 다름');
expect(Math.abs(btc.end * btc.usdKrw - COIN_PRICES.krw.btc.now) <= 5000, '코인 계산기와 비트코인 리포트의 현재가가 다름');
expect(COIN_PRICES.years.every((row) => row.high >= row.end) && COIN_PRICES.drawdown.low <= btc.end, '비트코인 최고가·최저가');
expect(BTC_REPORT_YEARS.every((row, i) => row.year === 2011 + i), '비트코인 연도가 이어지지 않음');
// 다른 리포트가 쓰는 값은 그대로다
expect(BTC_YEARS.length === 16 && BTC_YEARS.at(-1).endPrice === 49214.6, '2026년 12월 24일로 맞춘 비교용 값이 바뀜');
const last = BTC_MDD_EVENTS.at(-1);
expect(last.troughPrice === COIN_PRICES.drawdown.low, '최근 하락 구간의 최저가');

// 2. 이상한 값이면 멈춘다
throws(() => checkMonths(METAL_MONTHS.slice(0, -1), METAL_MONTHS), '달이 줄었는데 통과함');
throws(() => checkMonths(METAL_MONTHS.map((row, i) => (i === 50 ? [row[0], row[1] * 1.1, row[2], row[3]] : row)), METAL_MONTHS), '지난 값이 달라졌는데 통과함');
throws(() => checkMonths([...METAL_MONTHS, ['x', nov[1] * 10, nov[2], nov[3]]], METAL_MONTHS), '열 배로 뛰었는데 통과함');
checkMonths(METAL_MONTHS, METAL_MONTHS);
expect(joinMonths({ '2016-01': { gold: 1, silver: 1 }, '2016-02': { gold: 1, silver: 1 } }, { '2016-01': { KRW: 1300, USD: 1.1 } }).length === 1, '환율이 없는 달까지 이어 붙임');

// 3. 해가 바뀌는 경우
expect(pickAsOf('2027-01-05') === '2026-12-31' && pickAsOf('2027-01-28') === '2027-01-28' && pickAsOf('2026-12-25') === '2026-12-25', '새해 기준일');
const base = METAL_MONTHS.filter(([key]) => key <= '2026-11');
const future = [...base, ['2026-12', 3900, 50, 1345], ['2027-01', 6000, 95, 1350]];
const notes = { 2026: '설명' };
const december = buildMetalSeries('gold', notes, future.slice(0, -1));
expect(december.baseCompare.startLabel === '2016년 12월' && december.yearPoints.at(-1).note === '설명' && december.monthPoints[0].label === '2026년 1월', '2026년 12월 자료');
const january = buildMetalSeries('gold', notes, future);
expect(january.baseCompare.startLabel === '2017년 1월' && january.yearPoints[0].year === 2017 && january.yearPoints.at(-1).note === '1월 평균. 1월이 가장 높음', '2027년 1월 자료');
expect(january.monthPoints.length === 12 && january.monthPoints[0].label === '2026년 2월' && january.previousMonth.label === '2026년 1월', '최근 12개월');
const falling = buildMetalSeries('gold', notes, [...future.slice(0, -1), ['2027-01', 3000, 40, 1300]]);
expect(!falling.downYears.includes(2027) && falling.downYears.includes(2018), '끝나지 않은 해를 내린 해로 셈');
expect(january.isPeakNow && yearlyAnswer(january, '금값', 3.75, '1돈').includes('2027년 1월이 1돈 약 98만 원으로 가장 높습니다'), `새 최고가 문구: ${yearlyAnswer(january, '금값', 3.75, '1돈')}`);
const day = (i) => new Date(Date.UTC(2021, 0, 1) + i * 86_400_000).toISOString().slice(0, 10);
const daily = Array.from({ length: 2240 }, (_, i) => ({ date: day(i), btc: day(i) === '2025-10-06' ? 124824.45 : day(i) === '2027-02-10' ? 130000 : 50000 + i, eth: 2000, supply: 2e7 + i }));
const fx = daily.filter((_, i) => i % 5 === 0).map((row) => [row.date, 1300]);
const early = buildCoins(daily.filter((row) => row.date <= '2027-01-05'), fx, 124824.45);
expect(early.asOf === '2026-12-31' && early.years.length === 1 && early.drawdown.recovered === null, '새해 첫 주');
const later = buildCoins(daily.filter((row) => row.date <= '2027-02-15'), fx, 124824.45);
expect(later.years.length === 2 && later.years[1].high === 130000 && later.drawdown.recovered === '2027-02-10' && later.drawdown.lowDate < '2027-02-10', '최고가를 되찾은 경우');
throws(() => buildCoins(daily.filter((row) => row.date > '2025-11-01'), fx, 124824.45), '기간이 짧은데 통과함');
const map = '<url>\n<loc>https://bigyocalc.com/x/</loc>\n</url>';
throws(() => touchSitemap(map, '2027-01-05'), 'sitemap 에 없는 페이지를 넘어감');

// 4. 코인 계산기 예시
expect(JSON.stringify(CDCA_PRESETS.map((p) => p.months)) === '[12,24,60]' && CDCA_DEFAULT_INPUT.currentPrice === COIN_PRICES.krw.btc.now, '코인 계산기 예시');
const page = 'dist/tools/coin-dca-calculator/index.html';
if (existsSync(page)) {
  const html = readFileSync(page, 'utf8');
  for (const text of [CDCA_PRICE_AS_OF, ...CDCA_PRESETS.map((p) => p.summary)]) expect(html.includes(text), `코인 계산기 화면에 ${text} 없음`);
  for (const old of ['2026년 5월', '1.3억', 'NaN', 'undefined']) expect(!html.includes(old), `코인 계산기에 옛 문구 남음: ${old}`);
}

if (errors.length) { console.error(`❌ 자동 갱신 시세 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log(`✅ 자동 갱신 시세: 금·은 ${METAL_MONTHS.at(-1)[0]}, 비트코인 ${COIN_PRICES.asOf}`);
