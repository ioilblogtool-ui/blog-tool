// 지원금·위약금 계산기 검사.   npm run build && node scripts/check-support-penalty-calculators.mjs
import { readFileSync } from "node:fs";
import { careAllowanceMonths, gyeonggiYouthEligibility, highOilPerPerson } from "../public/scripts/care-support-core.js";
import { discountReturn, discountReturnRate, installFeeReturn } from "../public/scripts/internet-penalty-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const has = (name, html, text) => html.includes(text) || errors.push(`${name}: "${text}" 문구가 없음`);
const hasNot = (name, html, text) => html.includes(text) && errors.push(`${name}: 옛 문구 "${text}"가 남음`);

// 할인반환금: 13개월 사용, 누적 할인 328,900원이면 270,167원(3년 약정, SK브로드밴드 안내 예시)
eq("13개월 반환금", discountReturn(25_300, { contractMonths: 36, usedMonths: 13, graceMonths: 8 }), 270_168);
eq("1개월", discountReturn(13_200, { contractMonths: 36, usedMonths: 1, graceMonths: 8 }), 13_200);
eq("0개월", discountReturn(13_200, { contractMonths: 36, usedMonths: 0, graceMonths: 8 }), 0);
eq("약정 만료", discountReturnRate({ contractMonths: 36, usedMonths: 36, graceMonths: 8 }), 0);
eq("KT 12개월", discountReturnRate({ contractMonths: 36, usedMonths: 12, graceMonths: 6 }), 0.8, 0.001);
eq("만료 후 설치비", installFeeReturn({ contractMonths: 36, usedMonths: 36, installFeeReturn: 27_500 }), 0);

const care = { minAgeMonths: 24, maxAgeMonths: 36, maxMonths: 13 };
eq("24개월 신청", careAllowanceMonths(24, care), 13, 0);
eq("36개월 신청", careAllowanceMonths(36, care), 1, 0);
eq("37개월 신청", careAllowanceMonths(37, care), 0, 0);
eq("경기 29개월 신청", careAllowanceMonths(29, { ...care, maxMonths: 12 }), 8, 0);

const rules = { baseAmounts: { "basic-livelihood-recipient": 550_000 }, regionalExtraAmount: 50_000, generalAmounts: { capital: 100_000, depopSpecial: 250_000 } };
eq("비수도권 기초수급", highOilPerPerson("basic-livelihood-recipient", "nonCapital", rules), 600_000);
eq("소득 하위 70% 특별지역", highOilPerPerson("income-70", "depopSpecial", rules), 250_000);
has("고유가", page("tools/high-oil-support-payment-calculator"), "신청 종료");
hasNot("고유가", page("tools/high-oil-support-payment-calculator"), "신청 준비 가능");

const youth = (o) => gyeonggiYouthEligibility({ age: 27, livesInGyeonggi: true, weeklyHours: 40, tenureMonths: 12, monthlyIncome: 3e6, ...o }, { welfarePointEligible: true, workerSupportEligible: true }, 3_850_000);
if (!youth({ monthlyIncome: 3_850_000 }).workerSupport) errors.push("월 385만원이 소득기준 초과로 나옴");
if (youth({ monthlyIncome: 6e6 }).workerSupport) errors.push("월 600만원이 대상으로 나옴");
if (youth({ tenureMonths: 5 }).welfarePoint) errors.push("5개월 재직이 대상으로 나옴");

hasNot("임신 검진", page("tools/pregnancy-checkup-cost"), "140만");
hasNot("임신 검진 리포트", page("reports/pregnancy-checkup-cost-2026"), "140만");
has("한 명만 육아휴직", readFileSync(new URL("../public/scripts/single-parental-leave-total.js", import.meta.url), "utf8"), "parental-leave-pay-core.js");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
