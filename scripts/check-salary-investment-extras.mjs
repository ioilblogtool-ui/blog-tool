// 임금피크·축의금·위약금 등 급여·투자 계산기 검사.   npm run build && node scripts/check-salary-investment-extras.mjs
import { readFileSync } from "node:fs";
import { breakEvenLabel, calculatePeakWage } from "../public/scripts/peak-wage-core.js";
import { breakEvenGuests } from "../public/scripts/wedding-break-even-core.js";
import { estimateSalaryNet } from "../public/scripts/payroll-estimate-2026-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const has = (name, html, text) => html.includes(text) || errors.push(`${name}: "${text}" 문구가 없음`);
const hasNot = (name, html, text) => html.includes(text) && errors.push(`${name}: 옛 문구 "${text}"가 남음`);

// 임금피크: 구한 수익률을 넣으면 두 금액이 같아야 한다
const peak = { currentSalaryManwon: 8000, currentServiceYears: 20, yearsUntilPeak: 1, yearsAfterPeak: 3, salaryCutRate: 20, dcReturnRate: 5 };
for (const input of [peak, { ...peak, salaryCutRate: 10 }, { ...peak, yearsAfterPeak: 5, salaryCutRate: 25 }]) {
  const { breakEvenReturnRate } = calculatePeakWage(input);
  eq("손익분기 검산(만원)", calculatePeakWage({ ...input, dcReturnRate: breakEvenReturnRate }).diffManwon, 0, 0.1);
}
eq("기본값 DB 유지(만원)", calculatePeakWage(peak).dbKeepManwon, 12_800);
if (breakEvenLabel(calculatePeakWage(peak).breakEvenReturnRate) !== "-6.9%") errors.push("임금피크 기본 손익분기가 -6.9%가 아님");
has("임금피크", page("tools/peak-wage-retirement-calculator"), "-6.9%");

// 축의금: 보증인원을 넘으면 식대도 늘어난다
eq("보증인원 안", breakEvenGuests({ fixedCost: 5e6, mealCost: 6e4, guaranteedGuests: 200, averageGift: 1e5 }), 170);
eq("보증인원 초과", breakEvenGuests({ fixedCost: 2e7, mealCost: 6e4, guaranteedGuests: 200, averageGift: 1e5 }), 500);
if (breakEvenGuests({ fixedCost: 1e7, mealCost: 1.1e5, guaranteedGuests: 300, averageGift: 1e5 }) !== null) errors.push("식대가 축의금보다 비싼데 손익분기 하객 수가 나옴");

// 약사: 고정 비율이 아니라 세금·4대보험을 뺀 금액
eq("연봉 4,500만 월 실수령", estimateSalaryNet(45_000_000).monthlyNet, 3_233_190);
has("약사", readFileSync(new URL("../public/scripts/pharmacist-salary-calculator.js", import.meta.url), "utf8"), "estimateSalaryNet(annual, { year: payrollYear.value })");

// 거래세와 표시 단위
const stock = page("tools/stock-breakeven-calculator");
hasNot("주식 본전가", stock, "0.18%");
has("주식 본전가", stock, "0.20%");
if (/만만|백만만/.test(page("tools/monthly-dividend-etf-calculator"))) errors.push("월배당 표에 단위가 두 번 붙음");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
