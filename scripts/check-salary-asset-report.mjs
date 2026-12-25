// 연봉·자산 2016 vs 2026 리포트의 자료가 서로 맞는지, 고정 문구가 자료와 같은지 확인한다.
//   npm run build && node scripts/check-salary-asset-report.mjs
import { existsSync, readFileSync } from 'node:fs';
import * as d from '../src/data/salaryAsset2016Vs2026.ts';
import { seoulHousing2016Vs2026 as h } from '../src/data/seoulHousing2016Vs2026.ts';
import { NWP_AGES, NWP_MEAN_STATS } from '../src/data/netWorthPercentileCalculator.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = 'dist/reports/salary-asset-2016-vs-2026/index.html';
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const html = readFileSync(path, 'utf8');
const MAN = 10_000;

// 1. 자산 - 빚 = 순자산 (공표값 반올림 1만 원 허용), 연도 빠짐 없음
d.assetSeries.forEach((row, i) => {
  expect(row.year === 2016 + i, `자산 연도 ${row.year}`);
  expect(Math.abs(row.asset - row.debt - row.net) <= 1, `${row.year} 자산-빚 ${row.asset - row.debt}, 순자산 ${row.net}`);
});
d.wageSeries.forEach((row, i) => {
  expect(row.year === 2016 + i, `월급 연도 ${row.year}`);
  expect(row.mean > row.median, `${row.year} 월급 평균이 중앙값보다 작음`);
});

// 2. 순자산 계산기와 같은 2026년 조사 값
const last = d.assetSeries.at(-1);
expect(last.asset * MAN === NWP_MEAN_STATS.totalAssetAverage && last.debt * MAN === NWP_MEAN_STATS.debtAverage && last.net * MAN === NWP_MEAN_STATS.netWorthAverage, '2026년 평균 자산이 순자산 계산기와 다름');
expect(d.netMedian.y2026 * MAN === NWP_MEAN_STATS.netWorthMedian && d.top10NetShare.y2026 === NWP_MEAN_STATS.decile10SharePercent, '순자산 중앙값·점유율이 순자산 계산기와 다름');
d.ageAssets.forEach((row, i) => expect(row.label === NWP_AGES[i].label && row.y2026 * MAN === NWP_AGES[i].asset, `${row.label} 자산이 순자산 계산기와 다름`));

// 3. 집값은 서울 집값 리포트와 같다
for (const year of [2016, 2026]) expect(html.includes(d.formatManwon(h.prices.find((p) => p.year === year).saleManwon)), `${year}년 집값이 화면에 없음`);

// 4. 고정 문구
const g = (row) => d.growth(row.y2016, row.y2026);
const ages = [...d.ageAssets].sort((a, b) => g(b) - g(a));
expect(ages[0].label === '40대' && html.includes('40대 가구의 평균 자산이 가장 많이 늘었습니다'), '가장 많이 늘어난 나이대 문구');
const [own, jeonse, rent] = d.housingTypes;
expect(g(jeonse.median) > g(own.median) && g(rent.median) > g(own.median), '전세·월세 증가율이 자가보다 높다는 문구');
expect(own.median.y2026 - own.median.y2016 > jeonse.median.y2026 - jeonse.median.y2016, '자가 증가액이 가장 크다는 문구');
expect(own.median.y2026 - rent.median.y2026 > own.median.y2016 - rent.median.y2016, '격차가 벌어졌다는 문구');
expect(html.includes(`${d.top10NetShare.y2016.toFixed(1)}%에서 ${d.top10NetShare.y2026.toFixed(1)}%`), '상위 10% 순자산 비율 문구');
expect(last.asset >= 5 * MAN && last.asset < 6 * MAN, '"평균 자산이 5억 원대" 질문');
for (const year of [2016, 2024]) expect(d.indexSeries.find((r) => r.year === year).wage !== null, `${year} 월급 지수 없음`);

// 5. 예전 값이 남지 않았다
const text = html + ['src/data/reports.ts'].map((f) => readFileSync(f, 'utf8')).join('');
for (const old of ['2,960만', '3,910만', '4,780만', '10.3억', '26.3배', '5.2억 격차']) expect(!text.includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(`❌ 연봉·자산 리포트 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('✅ 연봉·자산 리포트: 자료와 문구 일치');
