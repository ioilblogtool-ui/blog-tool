// 국제학교 학비 계산기: 확인한 학비표와 값이 같은지, 합친 내용과 옛 주소가 맞는지 확인한다.
//   npm run build && node scripts/check-international-school.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { annualKrw, IST_CALC_DATA, IST_FAQ, IST_SCHOOLS, IST_TYPE_ROWS } from "../src/data/internationalSchoolTuitionCalculator2026.ts";

const school = (id) => IST_SCHOOLS.find((item) => item.id === id);
const tier = (id, key) => school(id).tiers.find((item) => item.key === key);

// 2026-12-29 학교 학비표에서 옮긴 값 (NLCS 는 학비 이미지, KIS 는 학기별 금액 × 2, 덜위치는 연납 전 금액)
assert.deepEqual([tier("nlcs-jeju", "y1_6").krw, tier("nlcs-jeju", "y1_6").usd, tier("nlcs-jeju", "y1_6").boardingKrw], [23_004_700, 13_334, 14_912_340]);
for (const [key, krw, usd] of [["jk_k", 8_670_000, 4_382], ["g1_5", 9_245_000, 4_592], ["g6_8", 9_445_000, 4_771], ["g9", 11_250_000, 5_647], ["g10", 11_670_000, 5_859], ["g11", 12_065_000, 6_053], ["g12", 12_480_000, 6_264]]) {
  assert.deepEqual([tier("kis-jeju", key).krw, tier("kis-jeju", key).usd], [krw * 2, usd * 2], `KIS ${key}`);
}
assert.deepEqual(school("dulwich-seoul").tiers.map(({ krw }) => krw), [42_740_000, 43_050_000, 45_370_000, 46_660_000, 47_940_000]);

// 학교 유형: 해외 거주 3년 조건은 외국인학교에만 있다
assert.equal(school("chadwick-songdo").type, "외국교육기관");
assert.deepEqual(IST_TYPE_ROWS.filter(({ qualification }) => qualification.includes("3년")).map(({ type }) => type), ["외국인학교"]);
assert.ok(IST_SCHOOLS.filter(({ region }) => region === "jeju").every(({ type }) => type === "제주 국제학교"));

// FAQ 문장의 금액이 데이터와 맞는지
const elementary = { "kis-jeju": "g1_5", "dulwich-seoul": "y1_6", "sfs-seoul": "k3_g5", "chadwick-songdo": "k_g5" };
const cost = (id) => annualKrw(tier(id, elementary[id]));
assert.ok(IST_FAQ[0].answer.includes("3,000만원대 초반") && cost("kis-jeju") >= 30_000_000 && cost("kis-jeju") < 33_000_000);
assert.ok(["dulwich-seoul", "sfs-seoul", "chadwick-songdo"].every((id) => cost(id) > 40_000_000));
assert.ok(IST_FAQ[3].answer.includes(`약 ${Math.round(tier("nlcs-jeju", "y1_6").usd * 100 / 10_000)}만원`));

assert.equal(IST_CALC_DATA.schools.length, 35);
for (const item of IST_CALC_DATA.schools) {
  assert.ok(IST_CALC_DATA.rates[item.currency] > 0, `${item.id}: 환율 없음`);
  assert.equal(new Set(item.tiers.map(({ key }) => key)).size, item.tiers.length, `${item.id}: 학년 구간이 겹침`);
  assert.ok(item.tiers.every(({ krw, foreign }) => krw + foreign > 0), `${item.id}: 학비 없음`);
}

const html = readFileSync("dist/tools/international-school-tuition-calculator-2026/index.html", "utf8");
for (const id of ["admission", "jeju", "seoul", "southeast-asia", "malaysia", "thailand", "vietnam", "kindergarten", "prepare"]) assert.ok(html.includes(`id="${id}"`), `#${id} 없음`);
for (const item of IST_CALC_DATA.schools) assert.ok(html.split('id="ist-data"')[0].includes(item.shortName.replaceAll("&", "&amp;").replaceAll("'", "&#39;")), `${item.shortName}: 표에 없음`);
console.log(`국제학교 검사 통과 (${IST_CALC_DATA.schools.length}개교)`);
