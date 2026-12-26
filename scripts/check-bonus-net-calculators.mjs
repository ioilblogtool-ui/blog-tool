// 업종별 성과급 비교 10종과 명절 상여의 세후 계산 검사.   npm run build && node scripts/check-bonus-net-calculators.mjs
import { readFileSync } from "node:fs";
import { bonusAfterTax } from "../public/scripts/bonus-net-core.js";
import { calcHolidayBonus } from "../public/scripts/holiday-bonus-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const has = (name, html, text) => html.includes(text) || errors.push(`${name}: "${text}" 문구가 없음`);
const hasNot = (name, html, text) => html.includes(text) && errors.push(`${name}: 옛 문구 "${text}"가 남음`);

eq("연봉 1억 + 성과급 1억", bonusAfterTax(1e8, 1e8).net, 60_221_800);
eq("연봉 1.2억 + 1,800만", bonusAfterTax(1.2e8, 1.8e7).net, 10_328_730);
eq("직접 공제율 22%", bonusAfterTax(1e8, 1e7, 0.22).net, 7_800_000);
eq("성과급 0원", bonusAfterTax(1e8, 0).net, 0);
let previous = 0;
for (const salary of [4e7, 6e7, 8e7, 1e8, 1.5e8, 2e8]) {
  const { rate } = bonusAfterTax(salary, 1e7);
  if (rate < previous - 0.02) errors.push(`연봉 ${salary}에서 공제율이 크게 줄어듦`);
  previous = rate;
}

for (const slug of ["airline", "auto", "finance", "game-industry", "it-bigtech", "it-platform", "oil-refinery", "semiconductor", "shipbuilding", "telecom"]) {
  const html = page(`tools/${slug}-bonus-comparison`);
  const script = readFileSync(new URL(`../public/scripts/${slug}-bonus-comparison.js`, import.meta.url), "utf8");
  has(slug, script, "bonusAfterTax(");
  for (const old of ["간편 공제율", "간이 공제율", "estimatedDeductionRate"]) hasNot(slug, html, old);
}

const holiday = (o) => calcHolidayBonus({ bonusGrossAmount: 500_000, annualSalary: 45_000_000, includeLocalIncomeTax: true, pensionHealthReflection: "notReflected", ...o });
eq("명절 상여 소득세+지방세", holiday({}).incomeTax + holiday({}).localIncomeTax, 65_620, 10);
eq("월급이 상한을 넘으면 국민연금 0", holiday({ annualSalary: 9e7, bonusGrossAmount: 5e6, pensionHealthReflection: "immediate" }).nationalPension, 0);
eq("상여 20만원 국민연금", holiday({ annualSalary: 4e7, bonusGrossAmount: 2e5, pensionHealthReflection: "immediate" }).nationalPension, 9_500, 10);
eq("상여 0원", holiday({ bonusGrossAmount: 0, pensionHealthReflection: "immediate" }).totalDeduction, 0);
hasNot("명절 상여", page("tools/holiday-bonus-after-tax-calculator"), "보수적 모드");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
