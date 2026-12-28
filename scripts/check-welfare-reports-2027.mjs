// 복지지원금·차상위 리포트가 2027년 고시 금액을 쓰는지, 틀렸던 자격 설명이 되돌아오지 않는지 확인한다.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { WELFARE_YEARS } from '../src/data/welfareThresholds.ts';
import { GWB_BENEFIT_ITEMS, GWB_FAQ, GWB_MEDIAN_INCOME_ROWS, GWB_META, GWB_SEO_CONTENT } from '../src/data/governmentWelfareBenefits2026.ts';
import { NPT_BENEFIT_ITEMS, NPT_FAQ, NPT_META, NPT_SEO_CONTENT } from '../src/data/nearPovertyTierBenefits2026.ts';

const rows = WELFARE_YEARS[2027].rows;
for (const row of GWB_MEDIAN_INCOME_ROWS) {
  for (const key of ['livelihood', 'medical', 'housing', 'education']) assert.equal(row[key], rows[row.householdSize][key].amount);
  assert.equal(row.median2027, rows[row.householdSize].median.amount);
  assert.equal((row.increaseRate * 100).toFixed(2), '6.70', `${row.householdSize}인 인상률`);
}

// 카드 문장에 직접 적은 금액도 고시와 같아야 한다.
const won = value => `${value.toLocaleString('ko-KR')}원`;
const card = (items, id) => {
  const found = items.find(item => item.id === id);
  assert.ok(found, id);
  return JSON.stringify(found);
};
assert.ok(card(GWB_BENEFIT_ITEMS, 'livelihood-benefit').includes(won(rows[1].livelihood.amount)));
assert.ok(card(GWB_BENEFIT_ITEMS, 'livelihood-benefit').includes(won(rows[4].livelihood.amount)));
assert.ok(card(GWB_BENEFIT_ITEMS, 'medical-benefit').includes(won(rows[4].medical.amount)));
assert.ok(card(GWB_BENEFIT_ITEMS, 'housing-benefit').includes(won(rows[4].housing.amount)));
assert.ok(card(GWB_BENEFIT_ITEMS, 'near-poor').includes(won(rows[4].education.amount)));
assert.ok(card(NPT_BENEFIT_ITEMS, 'near-poverty-cert').includes(won(rows[4].education.amount)));

for (const [meta, items] of [[GWB_META, GWB_BENEFIT_ITEMS], [NPT_META, NPT_BENEFIT_ITEMS]]) {
  assert.ok(meta.title.includes('2027') && meta.seoTitle.includes('2027') && meta.seoTitle.length <= 50, meta.seoTitle);
  assert.ok(meta.seoDescription.length >= 80 && meta.seoDescription.length <= 130, `${meta.slug} 설명 ${meta.seoDescription.length}자`);
  assert.ok(meta.description.includes(`${items.length}`), `${meta.slug} 제도 개수`);
  assert.equal(new Set(items.map(item => item.id)).size, items.length);
}

// 에너지바우처는 수급자만, 우선돌봄 차상위는 2016년에 확인사업으로 바뀐 제도
const near = JSON.stringify([NPT_BENEFIT_ITEMS, NPT_FAQ, NPT_SEO_CONTENT]);
assert.ok(!NPT_BENEFIT_ITEMS.some(item => ['energy-voucher', 'priority-childcare'].includes(item.id)));
assert.ok(!near.includes('52%'), '한부모 옛 소득 기준');
assert.ok(!JSON.stringify([GWB_BENEFIT_ITEMS, GWB_FAQ, GWB_SEO_CONTENT]).includes('"name":"청년도약계좌"'));

for (const { slug, title } of [GWB_META, NPT_META]) {
  const file = `dist/reports/${slug}/index.html`;
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  assert.ok(html.includes(title) && html.includes(won(rows[4].median.amount)) && html.includes(won(rows[4].education.amount)), slug);
  assert.ok(!html.includes('undefined원') && !html.includes('NaN'), slug);
}
console.log('복지 리포트 검증 통과: 2027년 고시 금액, 제도 개수, 자격 설명');
