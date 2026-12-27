// 교복비 계산기 기본값·상한가 검사.   npm run build && node scripts/check-school-uniform-2027.mjs
import { readFileSync } from "node:fs";
import { SUC_DEFAULT_INPUT, SUC_PRESETS, SUC_PRICE_CAPS, SUC_SCENARIOS, calcSchoolUniformCost } from "../src/data/schoolUniformCostCalculator2026.ts";

const errors = [];
const eq = (name, actual, expected) => actual === expected || errors.push(`${name}: ${actual} (기대 ${expected})`);

// 유형을 고르면 스크립트가 넣는 수량(표준 구매)과 같은 입력
const run = (type) => {
  const preset = SUC_PRESETS.find((p) => p.id === type);
  const scenario = SUC_SCENARIOS.standard;
  return calcSchoolUniformCost({
    ...SUC_DEFAULT_INPUT,
    uniformType: type,
    extraRiskRatio: scenario.extraRiskRatio,
    items: SUC_DEFAULT_INPUT.items.map((item) => ({
      ...item,
      quantity: item.id === "extra-shirt" ? scenario.extraTopQuantity : preset.quantityOverrides?.[item.id] ?? item.quantity,
    })),
  });
};
const cases = {
  mixed: [721_000, 421_000, 36_050, 457_050, 172],
  formal: [596_000, 296_000, 29_800, 325_800, 224],
  casual: [295_000, 0, 14_750, 14_750, 193],
};
for (const [type, [total, pocket, extra, budget, ratio]] of Object.entries(cases)) {
  const r = run(type);
  eq(`${type} 총액`, r.uniformSubtotal, total);
  eq(`${type} 차감 후`, r.outOfPocket, pocket);
  eq(`${type} 예비비`, r.extraRiskBudget, extra);
  eq(`${type} 1년차`, r.firstYearBudget, budget);
  eq(`${type} 기준 대비`, Math.round(r.ratioToAverage * 100), ratio);
}

const [set, winter, summer, formal, casual] = SUC_PRICE_CAPS.map((row) => row.amount);
eq("서울 동복+하복", winter + summer, set);
eq("혼합형 기준", SUC_PRESETS.find((p) => p.id === "mixed").averageBidPrice, formal + casual);
for (const p of SUC_PRESETS) if (!p.baseLabel.includes(p.averageBidPrice.toLocaleString("ko-KR"))) errors.push(`${p.id} 기준 이름과 금액이 다름`);

// 데이터 파일, 공개 스크립트, 화면의 판정 이름이 같아야 한다
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const script = read("../public/scripts/school-uniform-cost-calculator-2026.js");
const html = read("../dist/tools/school-uniform-cost-calculator-2026/index.html");
for (const label of ["기준보다 낮음", "기준과 비슷", "높은 편", "매우 높은 편"]) if (!script.includes(`"${label}"`)) errors.push(`스크립트에 "${label}" 없음`);
for (const text of ["344,530원", "245,380원", "99,150원", "매우 높은 편"]) if (!html.includes(text)) errors.push(`화면에 "${text}" 없음`);
for (const old of ["평균권", "평균보다 낮음", "2025학년도"]) for (const [name, body] of [["스크립트", script], ["화면", html]]) if (body.includes(old)) errors.push(`${name}에 옛 문구 "${old}"가 남음`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
