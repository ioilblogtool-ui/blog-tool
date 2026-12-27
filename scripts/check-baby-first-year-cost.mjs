// 첫해 육아 비용·2016 vs 2026 리포트의 분유·기저귀·지원금 검사.   npm run build && node scripts/check-baby-first-year-cost.mjs
import { readFileSync } from "node:fs";

const page = (slug) => readFileSync(new URL(`../dist/reports/${slug}/index.html`, import.meta.url), "utf8");
const errors = [];
const check = (name, html, wanted, old) => {
  for (const text of wanted) if (!html.includes(text)) errors.push(`${name}: "${text}" 없음`);
  for (const text of old) if (html.includes(text)) errors.push(`${name}: 옛 문구 "${text}"`);
};

// 첫해 지원금 = (부모급여 100만 + 아동수당 10만) × 12 + 첫만남이용권 200만 = 1,520만
// 평균 총비용 = 150+240+30+25 ~ 300+420+60+60. 월 분유값 = 37,800g ÷ 12, 월 기저귀 = 2,700장 ÷ 12
check(
  "첫해 비용",
  page("baby-cost-guide-first-year"),
  ["215만~445만원", "445만~840만원", "840만~1,540만원+", "1,520만원", "약 880만원", "약 8.2만원", "약 13만원", "약 20.4만원", "약 6.2만원", "약 8.3만원", "약 11.5만원", "약 99만원에서 305만원"],
  ["60만~150만", "300만원 이상입니다", "−300만원", "선택 접종(로타", "2026년 4월 기준"],
);

const compare = page("baby-cost-2016-vs-2026");
check(
  "2016 비교",
  compare,
  ["+6~39%", "21,960원", "20,940원", "+81%", "장당 367원", "전액 지원"],
  ["29,550", "22,000원", "476원", "134%", "월 40만원 이상"],
);

// 한 달 결과: 보육료는 바우처라 부담에 넣지 않는다. 0세 어린이집은 100만 − 58.4만 = 41.6만을 현금으로 받는다
const { results } = JSON.parse(compare.match(/id="babyCost2016Vs2026Data"[^>]*>([\s\S]*?)<\/script>/)[1]);
const expected = {
  "newborn-formula-home": ["16.9만원", "100만원", "0만원"],
  "newborn-formula-daycare": ["16.9만원", "41.6만원", "0만원"],
  "newborn-breast-daycare": ["10.1만원", "41.6만원", "0만원"],
  "infant-formula-home": ["11.8만원", "50만원", "0만원"],
  "infant-formula-daycare": ["11.8만원", "0만원", "11.8만원"],
  "infant-mixed-daycare": ["10.7만원", "0만원", "10.7만원"],
};
for (const [key, values] of Object.entries(expected)) {
  const row = results[key];
  const got = row && [row.cost, row.support, row.net];
  if (JSON.stringify(got) !== JSON.stringify(values)) errors.push(`${key}: ${got} (맞는 값 ${values})`);
}
if (Object.keys(results).length !== 12) errors.push(`조합이 ${Object.keys(results).length}개`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
