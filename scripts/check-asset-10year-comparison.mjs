// 비트코인·금·S&P500 10년 비교: 배수, 연도별 표, 다른 리포트와의 일치, 문구를 확인한다.
//   npm run build && node scripts/check-asset-10year-comparison.mjs
import { readFileSync } from 'node:fs';
import { bitcoinGoldSp5002026 as r, formatKoreanWon, formatSignedPercent } from '../src/data/bitcoinGoldSp5002026.ts';
import { BTC_YEARS } from '../src/data/bitcoinAnnualReturn.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const s = Object.fromEntries(r.snapshots.map((a) => [a.id, a]));
const last = r.growthSeries.at(-1);

for (const a of r.snapshots) {
  expect(Math.abs(a.multiple * 100 - last[a.id]) / last[a.id] < 0.002, `${a.label}: 배수 ${a.multiple}가 연도별 표 ${last[a.id]}와 다름`);
  expect(Math.abs((1 + a.cagr / 100) ** 9.98 - a.multiple) < 0.01, `${a.label}: 연평균`);
  expect(a.realReturn < a.totalReturn && a.mdd <= a.fromPeak, `${a.label}: 물가·하락폭`);
  // 연도별 값으로 잰 하락폭은 하루 값으로 잰 하락폭보다 클 수 없다
  let peak = 0;
  for (const row of r.growthSeries) { peak = Math.max(peak, row[a.id]); expect((row[a.id] / peak - 1) * 100 >= a.mdd - 0.1, `${a.label} ${row.year}: 하락폭`); }
}
// 비트코인 연도별 리포트의 원화 가격과 같은 비율
const base = BTC_YEARS.find((y) => y.year === 2016).endKrw;
for (const row of r.growthSeries) expect(Math.abs((BTC_YEARS.find((y) => y.year === row.year).endKrw / base) * 100 / row.BTC - 1) < 0.002, `비트코인 ${row.year}`);
// 상관표는 대칭
const ids = Object.keys(s);
r.correlationMatrix.forEach((row, i) => ids.forEach((id, j) => expect(row[id] === r.correlationMatrix[j][ids[i]] && (i !== j || row[id] === 1), `상관 ${row.label} ${id}`)));
for (const m of r.mixes) expect(m.weights.reduce((t, [, w]) => t + w, 0) === 100, `${m.label} 비중 합`);

// 문구가 기대는 순서
const max = (key) => r.snapshots.reduce((a, b) => (b[key] > a[key] ? b : a)).id;
expect(max('mdd') === 'SP500' && r.snapshots.every((a) => a.volatility >= s.SP500.volatility), 'S&P500이 가장 덜 떨어지고 덜 흔들렸다는 문구');
expect(r.snapshots.filter((a) => a.recoveredAt).every((a) => a.recoveryMonths >= s.SP500.recoveryMonths), 'S&P500 회복이 가장 빠르다는 문구');
expect(s.SP500.multiple > s.GOLD.multiple && r.growthSeries.at(-2).GOLD > r.growthSeries.at(-2).SP500, '2025년 말까지 금이 앞섰다는 문구');
expect(last.BTC / r.growthSeries.find((y) => y.year === 2024).BTC < 0.5, '2024년 말에 샀다면 절반이 안 된다는 문구');
expect(r.meta.title.length <= 50 && r.meta.description.length >= 80 && r.meta.description.length <= 130, `제목 ${r.meta.title.length}자, 설명 ${r.meta.description.length}자`);

const html = readFileSync(`dist/reports/${r.meta.slug}/index.html`, 'utf8');
for (const a of r.snapshots) for (const v of [formatKoreanWon(a.multiple * 1e6), formatSignedPercent(a.totalReturn), a.displayEnd]) expect(html.includes(v), `${a.label} ${v}이 화면에 없음`);
for (const old of ['1억 300만원', '19,708', '2,578', '세후 추정', '2026년 4월', 'NaN', 'undefined']) expect(!html.includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(`❌ 10년 자산 비교 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('✅ 10년 자산 비교: 배수, 연도별 표, 문구 일치');
