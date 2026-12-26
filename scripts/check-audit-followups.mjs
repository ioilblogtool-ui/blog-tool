// 3순위로 고친 계산기 검사: 노후자금, 사고 처리 비교, 삼성전기 성과급, 22% 일괄 공제 제거, 공유 링크.
//   npm run build && node scripts/check-audit-followups.mjs
import { readFileSync } from "node:fs";
import { atRetirement, requiredAssets, simulateRetirement } from "../public/scripts/living-cost-core.js";
import { compareAccidentCost } from "../public/scripts/accident-cost-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const page = (path) => read(`dist/${path}/index.html`);

// 노후자금: 물가와 수익률이 같으면 필요 자산은 첫해 순지출 × 기간 ÷ (1 + 수익률)
const plan = { annualExpense: 30_000_000, annualPension: 10_000_000, annualOther: 0, inflation: 0.03, returnRate: 0.03, retirementAge: 60, retirementYears: 30 };
eq("필요 자산", requiredAssets(plan), (20_000_000 * 30) / 1.03, 10);
eq("30년치만 계산", simulateRetirement({ ...plan, startingAssets: 0 }).projection.length, 30, 0);
if (simulateRetirement({ ...plan, startingAssets: requiredAssets(plan) }).depletionAge !== null) errors.push("필요 자산으로 시작했는데 고갈됨");
if (simulateRetirement({ ...plan, annualPension: 40_000_000, startingAssets: 0 }).depletionAge !== null) errors.push("연금이 생활비보다 많은데 고갈로 나옴");
if (!(requiredAssets({ ...plan, annualExpense: 1e9 }) > 1e10)) errors.push("필요 자산이 100억에서 잘림");
eq("25년 뒤 월 250만원", atRetirement(2_500_000, 0.025, 25), 4_634_860, 10);

// 사고 처리: 할증이 끝나면 더 쌓이지 않는다
const accident = { repairCost: 1_500_000, deductible: 200_000, annualPremium: 800_000, surchargeRate: 0.12, period: 1 };
const result = compareAccidentCost(accident);
eq("1년 할증 총비용", result.insuranceTotal, 296_000);
eq("1년 할증의 3년 누적", result.rows[2].insuranceCumul, 296_000);
eq("3년 할증 총비용", compareAccidentCost({ ...accident, period: 3 }).insuranceTotal, 488_000);

// 삼성전기
const semb = page("tools/samsung-electro-mechanics-bonus-calculator-2026");
for (const old of ["투표 중", "의견수렴 단계", "세율 33%", "노조안", "Opportunity Profit Index"]) if (semb.includes(old)) errors.push(`삼성전기: 옛 문구 "${old}"가 남음`);
if (!semb.includes("9,133억원")) errors.push("삼성전기: 2025년 영업이익이 없음");

// 22% 일괄 공제를 쓰던 곳
for (const file of ["doosan-enerbility-bonus-calculator", "hanwha-bonus-calculator", "public-enterprise-bonus-comparison-2026", "retail-food-bonus-comparison-2026"]) {
  if (!read(`public/scripts/${file}.js`).includes("bonusAfterTax(")) errors.push(`${file}: 공용 세후 계산식을 쓰지 않음`);
}
for (const path of ["tools/doosan-enerbility-bonus-calculator", "tools/hanwha-bonus-calculator", "reports/public-enterprise-bonus-comparison-2026", "reports/retail-food-bonus-comparison-2026", "reports/corporate-bonus-ranking-top10-2026"]) {
  if (/간이 세율|22% 단순/.test(page(path))) errors.push(`${path}: 22% 간이 세율 문구가 남음`);
}
if (page("tools/airline-bonus-comparison").includes("통합은 현재 진행 중")) errors.push("항공사: 통합이 진행 중이라고 안내함");

// 링크 복사 버튼이 입력값을 담는 화면
for (const file of ["cleaning-job-salary-calculator-2026", "birth-support-total", "parental-leave-pay", "caregiver-certificate-roi-calculator-2026", "us-stock-exchange-profit-calculator", "savings-vs-etf-retirement", "samsung-electronics-housing-loan-benefit-calculator", "samsung-electro-mechanics-bonus-calculator-2026"]) {
  const script = read(`public/scripts/${file}.js`);
  const map = script.match(/shareInputs\(\{([^}]*)\}\)/)?.[1];
  if (!map) { errors.push(`${file}: 공유 링크 연결이 없음`); continue; }
  const html = page(`tools/${file}`);
  for (const [, id] of map.matchAll(/: "([^"]+)"/g)) if (!html.includes(`id="${id}"`) && !html.includes(`name="${id}"`)) errors.push(`${file}: 입력칸 ${id}가 화면에 없음`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
