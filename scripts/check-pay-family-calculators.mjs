// 6+6·나이별 지원금 계산식 검사.   npm run build && node scripts/check-pay-family-calculators.mjs
import { readFileSync } from "node:fs";
import { calcSixPlusSix } from "../public/scripts/six-plus-six-core.js";
import { monthlySupport } from "../src/data/babyGovernmentSupport.ts";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const has = (name, html, text) => html.includes(text) || errors.push(`${name}: "${text}" 문구가 없음`);

// 6+6: 특례는 함께 채운 개월 수까지, 하한 70만원
const six = (o) => calcSixPlusSix({ motherWage: 5e6, fatherWage: 5e6, motherMonths: 6, fatherMonths: 6, childAgeMonths: 0, ...o });
eq("6+6 통상임금 500만", six({}).motherSpecial.total, 20_000_000);
eq("엄마 6 아빠 1", six({ fatherMonths: 1 }).motherSpecial.total, 13_500_000);
eq("엄마 6 아빠 3", six({ fatherMonths: 3 }).motherSpecial.total, 14_000_000);
eq("하한", six({ motherWage: 800_000, motherMonths: 12, fatherMonths: 12 }).motherNormal.total, 9_000_000);

// 나이별 월 지원금 [집 현금, 어린이집 현금, 보육료]
for (const [age, home, cash, voucher] of [
  ["age0", 1_100_000, 516_000, 584_000],
  ["age1", 600_000, 100_000, 515_000],
  ["age2", 200_000, 100_000, 426_000],
  ["age3to5", 200_000, 100_000, 280_000],
  ["age6to9", 100_000, 100_000, 0],
]) {
  eq(`${age} 집`, monthlySupport(age, "home").cash, home);
  eq(`${age} 어린이집`, monthlySupport(age, "daycare").cash, cash);
  eq(`${age} 보육료`, monthlySupport(age, "daycare").voucher, voucher);
}
const birth = page("tools/birth-support-money");
has("나이별 표", birth, 'id="monthly"');
has("나이별 표", birth, "51.6만원");
const redirects = readFileSync(new URL("../dist/_redirects", import.meta.url), "utf8");
for (const [from, to] of [["birth-support-total", ""], ["baby-government-support", "#monthly"]]) {
  for (const slash of ["", "/"]) has("옛 주소 이동", redirects, `/tools/${from}${slash}  /tools/birth-support-money/${to}  301`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
