// 연봉 티어·최저임금·6+6·영유아 지원 계산식 검사.   npm run build && node scripts/check-pay-family-calculators.mjs
import { readFileSync } from "node:fs";
import { tierOf, topPercent } from "../public/scripts/salary-tier-core.js";
import { calculateMinimumWage2026 } from "../public/scripts/minimum-wage-2026-core.js";
import { calcSixPlusSix } from "../public/scripts/six-plus-six-core.js";
import { monthlySupportTotal } from "../public/scripts/baby-support-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const config = (html, id) => JSON.parse(html.match(new RegExp(`<script id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1]);
const has = (name, html, text) => html.includes(text) || errors.push(`${name}: "${text}" 문구가 없음`);
const hasNot = (name, html, text) => html.includes(text) && errors.push(`${name}: 옛 문구 "${text}"가 남음`);

// 연봉 티어: 높을수록 상위 %가 작고, 티어가 기업 목록 분류와 같다
const { data } = config(page("tools/salary-tier"), "salaryTierData");
const salaries = data.map((c) => c.sal);
eq("3,000만원", topPercent(3000, salaries), 100, 0);
eq("9,000만원", topPercent(9000, salaries), 12, 0);
data.filter((c) => tierOf(c.sal).toLowerCase() !== c.tier).forEach((c) => errors.push(`${c.name} 티어가 목록과 다름`));

// 최저임금
const wage = (o) => calculateMinimumWage2026({ hourlyWage: 10_320, weeklyHours: 40, dailyHours: 8, includeHoliday: true, deductionMode: "estimated", customRate: 0, isTrainee: false, ...o });
eq("주 40시간 월급", wage({}).monthlyGross, 2_156_880, 0);
if (!(wage({ hourlyWage: 25_000 }).incomeTax > 300_000)) errors.push("시급 25,000원에 소득세가 거의 없음");
eq("국민연금 상한", wage({ hourlyWage: 40_000 }).nationalPension, 313_020, 5);
eq("주 10시간 국민연금", wage({ weeklyHours: 10, includeHoliday: false }).nationalPension, 0);
let previous = 0;
for (let hourly = 10_320; hourly <= 40_000; hourly += 100) {
  const net = wage({ hourlyWage: hourly }).monthlyNet;
  if (net < previous) errors.push(`시급 ${hourly}원에서 실수령이 줄어듦`);
  previous = net;
}
if (!wage({ hourlyWage: 10_320 * 0.9, isTrainee: true }).isCompliant) errors.push("수습 90%를 미달로 판정");

// 6+6: 특례는 함께 채운 개월 수까지, 하한 70만원
const six = (o) => calcSixPlusSix({ motherWage: 5e6, fatherWage: 5e6, motherMonths: 6, fatherMonths: 6, childAgeMonths: 0, ...o });
eq("6+6 통상임금 500만", six({}).motherSpecial.total, 20_000_000);
eq("엄마 6 아빠 1", six({ fatherMonths: 1 }).motherSpecial.total, 13_500_000);
eq("엄마 6 아빠 3", six({ fatherMonths: 3 }).motherSpecial.total, 14_000_000);
eq("하한", six({ motherWage: 800_000, motherMonths: 12, fatherMonths: 12 }).motherNormal.total, 9_000_000);

// 영유아 지원
const rules = config(page("tools/baby-government-support"), "bgsConfig");
const support = (age, care, region = "서울") => monthlySupportTotal({ age, care, region }, rules);
eq("0세 가정", support("age0", "home"), 1_100_000);
eq("0세 어린이집", support("age0", "daycare"), 1_100_000);
eq("1세 가정", support("age1", "home"), 600_000);
eq("1세 어린이집", support("age1", "daycare"), 615_000);
eq("2세 가정", support("age2", "home"), 200_000);
eq("0세 유치원은 가정양육과 같음", support("age0", "kindergarten"), support("age0", "home"));
eq("비수도권 0세 가정", support("age0", "home", "부산"), 1_105_000);
eq("9세 이상", support("age9plus", "home"), 0);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
