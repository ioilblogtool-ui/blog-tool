// 업종별 성과급 비교 10종과 명절 상여의 세후 계산 검사.   npm run build && node scripts/check-bonus-net-calculators.mjs
import { readFileSync } from "node:fs";
import { bonusAfterTax } from "../public/scripts/bonus-net-core.js";
import { bankBonus, estimateBase } from "../public/scripts/bank-bonus-core.js";
import { AS_OF, BANK_PLANS, BANK_ROWS, FBC_META } from "../src/data/financeBonusComparison2026.ts";
import { lgDivisions, lgRateLabel, LG_RATE_HISTORY } from "../src/data/lgCompensation.ts";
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

// 은행 성과급: 언론 추산(평균 연봉 1억 2,300만 원, 520% → 약 4,000만 원)과 맞고, 표와 계산기의 지급률이 같다
eq("신한은행 520% 추산", bankBonus({ base: estimateBase(123e6), rate: 520 }), 4e7, 5e5);
eq("정액 더하기", bankBonus({ base: 4e6, rate: 200, flat: 5e6 }), 13e6, 0);
const bankPage = page("tools/finance-bonus-comparison");
has("은행 성과급 기준일", bankPage, AS_OF);
for (const row of BANK_ROWS) {
  const plan = BANK_PLANS.find((p) => p.id === row.id);
  if (!row.rate.includes(`${plan.rate}%`)) errors.push(`${row.name}: 표 ${row.rate}, 계산기 ${plan.rate}%`);
  if (!`${row.rate} ${row.extra}`.includes(`${plan.flat}만 원`)) errors.push(`${row.name}: 정액 ${plan.flat}만 원이 표에 없음`);
  has(row.name, bankPage, row.rate);
}
if (FBC_META.seoTitle.length > 50) errors.push("은행 성과급 제목이 50자를 넘음");
for (const old of ["연봉 대비 성과급 %", "재직자 후기·임협 보도", "국책은행 분위기"]) hasNot("은행 성과급", bankPage, old);

// LG전자: 계산기·리포트·3년 표의 최근 지급률이 같고, 근거 없던 반기 PI 문구가 남지 않는다
for (const slug of ["tools/lg-bonus", "reports/lg-bonus-2026"]) {
  const html = page(slug);
  for (const d of lgDivisions) has(`${slug} ${d.code}`, html, lgRateLabel(d));
  for (const old of ["PI 100%", "Outperformance Bonus", "상반기 PI", "하반기 PI"]) hasNot(slug, html, old);
}
for (const [area, code] of [["생활가전", "HS"], ["TV·오디오", "MS"], ["전장", "VS"], ["냉난방공조", "ES"]]) {
  const [row, d] = [LG_RATE_HISTORY.find((r) => r.area === area), lgDivisions.find((item) => item.code === code)];
  if (row.y2025 !== lgRateLabel(d)) errors.push(`LG전자 ${area}: 3년 표 ${row.y2025}, 계산기 ${lgRateLabel(d)}`);
}

const holiday = (o) => calcHolidayBonus({ bonusGrossAmount: 500_000, annualSalary: 45_000_000, includeLocalIncomeTax: true, pensionHealthReflection: "notReflected", ...o });
eq("명절 상여 소득세+지방세", holiday({}).incomeTax + holiday({}).localIncomeTax, 65_620, 10);
eq("월급이 상한을 넘으면 국민연금 0", holiday({ annualSalary: 9e7, bonusGrossAmount: 5e6, pensionHealthReflection: "immediate" }).nationalPension, 0);
eq("상여 20만원 국민연금", holiday({ annualSalary: 4e7, bonusGrossAmount: 2e5, pensionHealthReflection: "immediate" }).nationalPension, 9_500, 10);
eq("상여 0원", holiday({ bonusGrossAmount: 0, pensionHealthReflection: "immediate" }).totalDeduction, 0);
// 2027년 요율: 국민연금만 4.75% → 5%. 기본값은 2027년이고 화면·표·설명의 금액이 계산식과 같아야 한다
eq("2027 상여 50만원 국민연금", holiday({ taxYear: "2027", pensionHealthReflection: "immediate" }).nationalPension, 25_000, 10);
eq("2026 상여 50만원 국민연금", holiday({ taxYear: "2026", pensionHealthReflection: "immediate" }).nationalPension, 23_750, 10);
const holidayPage = page("tools/holiday-bonus-after-tax-calculator");
const won = (value) => `${Math.round(value).toLocaleString("ko-KR")}원`;
has("명절 상여 기본 결과", holidayPage, `data-hbc-result="netAmount">${won(holiday({ taxYear: "2027" }).netAmount)}<`);
has("명절 상여 설명", holidayPage, `빠져 ${won(holiday({ taxYear: "2027" }).netAmount)}`);
for (const annualSalary of [3e7, 4e7, 5e7, 6e7, 8e7, 1e8]) {
  for (const bonusGrossAmount of [2e5, 5e5, 1e6, 2e6, 3e6]) has("명절 상여 표", holidayPage, `>${won(holiday({ taxYear: "2027", annualSalary, bonusGrossAmount }).netAmount)}</td>`);
}
has("명절 상여 제목", holidayPage, "<title>명절 상여금 계산기 2027 |");
for (const old of ["보수적 모드", "고정된 세율을 적용하는 것은 이 계산기", "운영 방식에 따라 판단", "추석 떡값 세금·4대보험"]) hasNot("명절 상여", holidayPage, old);
has("명절 상여 공유 주소", readFileSync(new URL("../public/scripts/holiday-bonus-after-tax-calculator.js", import.meta.url), "utf8"), 'params.set("year", state.taxYear)');

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
