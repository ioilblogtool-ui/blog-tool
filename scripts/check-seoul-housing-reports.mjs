// 서울 집값 2016 vs 2026, 서울 전월세 비중 2026 리포트의 문구 속 숫자를 데이터로 다시 계산해 비교한다.
//   npm run build && node scripts/check-seoul-housing-reports.mjs
import { existsSync, readFileSync } from 'node:fs';
import { seoulHousing2016Vs2026 as h, formatManwon } from '../src/data/seoulHousing2016Vs2026.ts';
import { cityRows, districtRows, groupRows, seoulJeonwolseRatio2026 as r } from '../src/data/seoulJeonwolseRatio2026.ts';
import { seoulDistrictDeals, seoulLeaseByYear } from '../src/data/seoulApartmentDeals.ts';
import { seoulApartmentJeonseReport as j } from '../src/data/seoulApartmentJeonseReport.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const has = (text, parts, where) => parts.forEach((part) => expect(text.includes(part), `${where}에 "${part}" 없음`));
const page = (slug) => {
  const path = `dist/reports/${slug}/index.html`;
  if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
  return readFileSync(path, 'utf8');
};
const housing = page(h.meta.slug);
const ratio = page(r.meta.slug);
const hFaq = h.faq.map((item) => item.a);
const rFaq = r.faq.map((item) => item.a);

// 1. 구별 거래량을 더하면 서울 전체와 같다
expect(seoulDistrictDeals.length === 25, '자치구가 25개가 아님');
for (const y of [2016, 2021, 2026]) for (const kind of ['jeonse', 'rent']) {
  const sum = seoulDistrictDeals.reduce((total, item) => total + item.lease[`y${y}`][kind], 0);
  const city = seoulLeaseByYear.find((item) => item.year === y)[kind];
  expect(sum === city, `${y} ${kind}: 구 합계 ${sum}, 서울 ${city}`);
}

// 2. 집값 리포트
const at = (year) => h.prices.find((item) => item.year === year);
const [a, b] = [at(2016), at(2026)];
const x = (now, before) => `${(now / before).toFixed(2)}배`;
has(h.meta.description, [formatManwon(a.saleManwon), formatManwon(b.saleManwon), x(b.saleManwon, a.saleManwon)], '집값 설명');
has(hFaq[0], [formatManwon(a.jeonseManwon), formatManwon(b.jeonseManwon), x(b.saleManwon, a.saleManwon), x(b.jeonseManwon, a.jeonseManwon)], '집값 FAQ 1');
has(hFaq[1], [formatManwon(at(2022).saleManwon), formatManwon(at(2023).saleManwon), `${((1 - at(2023).saleManwon / at(2022).saleManwon) * 100).toFixed(1)}%`, formatManwon(at(2021).jeonseManwon), formatManwon(at(2023).jeonseManwon)], '집값 FAQ 2');
has(hFaq[2], [formatManwon(a.saleManwon - a.jeonseManwon), formatManwon(b.saleManwon - b.jeonseManwon), ...[a, b].map((p) => `${((p.jeonseManwon / p.saleManwon) * 100).toFixed(1)}%`)], '집값 FAQ 3');
has(hFaq[3], [2016, 2022, 2026].map((y) => `${h.pir.find((p) => p.year === y).pir.toFixed(1)}배`), '집값 FAQ 4');
for (const p of h.pir) expect(Math.abs(p.priceManwon / p.incomeManwon - p.pir) < 0.11, `PIR ${p.year}: 집값÷소득 ${(p.priceManwon / p.incomeManwon).toFixed(2)}, 표 ${p.pir}`);
const sales = seoulDistrictDeals.map((item) => ({ name: item.name, ...item.sale, t: item.sale.y2026 / item.sale.y2016 })).sort((p, q) => q.t - p.t);
has(hFaq[4], [sales[0].name, formatManwon(sales[0].y2016), formatManwon(sales[0].y2026), `${sales[0].t.toFixed(2)}배`, sales[24].name, `${sales[24].t.toFixed(2)}배`], '집값 FAQ 5');
expect(sales[2].t > 2.6, '상위 3개 구가 2.6배를 넘지 않음');

// 3. 전월세 비중 리포트
const now = cityRows.at(-1);
const prev = cityRows.at(-2);
const p1 = (value) => `${value.toFixed(1)}%`;
const change = (key) => p1(Math.abs((now[key] / prev[key] - 1) * 100));
has(r.meta.description, [p1(now.rentShare)], '비중 설명');
has(rFaq[0], [p1(now.rentShare)], '비중 FAQ 1');
expect(cityRows.slice(0, -1).every((row) => row.rentShare < 50), '2026년 전에 월세가 절반을 넘은 해가 있음');
const over = (key) => districtRows.filter((row) => row[key] > 50);
has(rFaq[1], [...districtRows.slice(0, 3).flatMap((row) => [row.name, p1(row.y2026)]), over('y2021')[0].name, `${over('y2021').length}곳`, `${over('y2026').length}곳`], '비중 FAQ 2');
has(rFaq[2], districtRows.slice(-4).flatMap((row) => [row.name, p1(100 - row.y2026)]), '비중 FAQ 3');
has(rFaq[4], [now.jeonse, now.rent].map((n) => `${n.toLocaleString('ko-KR')}건`).concat(change('jeonse'), change('rent')), '비중 FAQ 5');
const [gangnam, nodo] = groupRows;
expect(nodo.y2026 - nodo.y2021 > gangnam.y2026 - gangnam.y2021, '노도강 증가폭이 강남 3구보다 크지 않음');
expect(cityRows[0].rentShare > cityRows[3].rentShare && cityRows[4].rentShare > cityRows[3].rentShare, '2019년 저점 문구가 다름');
const geum = districtRows.find((row) => row.name === '금천구');
has(ratio, [p1(geum.y2021), `${geum.change.toFixed(1)}%p`], '비중 본문(금천구)');

// 4. 세 리포트가 같은 값을 쓴다
expect(j.rentShare.at(-1).rentShare === now.rentShare && h.rentShare.y2026 === now.rentShare, '월세 비중이 리포트마다 다름');
expect(j.kbPoints.at(-1).manwon === b.jeonseManwon, 'KB 전셋값이 전세 리포트와 다름');
expect(j.reb.rentMonthlyManwon === h.rent.now.manwon, '평균 월세가 전세 리포트와 다름');

// 5. 옛 추정값이 남지 않았다
for (const old of ['4.1억', '10.3억', '25.6배', 'PIR 11.9', '117만', '64%', 'Editor']) expect(!housing.includes(old), `집값 리포트에 옛 문구 남음: ${old}`);
for (const old of ['양천 49%', '2026-04-14', 'fastest', '잔존율', 'Editor']) expect(!ratio.includes(old), `비중 리포트에 옛 문구 남음: ${old}`);

if (errors.length) { console.error(errors.map((e) => `❌ ${e}`).join('\n')); process.exit(1); }
console.log('✅ 서울 집값·전월세 비중 리포트: 문구와 계산값 일치');
