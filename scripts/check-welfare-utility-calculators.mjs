// 장기요양·전기요금·실손 청구·청약통장 전환 검사.   npm run build && node scripts/check-welfare-utility-calculators.mjs
import { readFileSync } from "node:fs";
import { calcElectricityBill } from "../public/scripts/aircon-electricity-core.js";
import { calcMedicalClaim, lostNoClaimDiscount } from "../public/scripts/medical-claim-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const config = (html, id) => JSON.parse(html.match(new RegExp(`<script id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1]);
const has = (name, html, text) => html.includes(text) || errors.push(`${name}: "${text}" 문구가 없음`);
const hasNot = (name, html, text) => html.includes(text) && errors.push(`${name}: 옛 문구 "${text}"가 남음`);

// 전기요금: 여름 450kWh 85,740원은 2026년 보도된 청구액과 같다
const { rates } = config(page("tools/aircon-electricity-cost"), "accConfig");
const bill = (kwh, summer = true) => calcElectricityBill(kwh, summer, rates);
eq("여름 450kWh", bill(450).total, 85_740, 0);
eq("여름 200kWh에 144kWh 추가", bill(344).total - bill(200).total, 27_220, 30);
eq("여름 440kWh 기본요금", bill(440).basic, 1_600, 0);
eq("겨울 440kWh 기본요금", bill(440, false).basic, 7_300, 0);
eq("여름 1,100kWh 초과 단가", bill(1100).energy - bill(1000).energy, 73_620);

// 실손
const { generations } = config(page("tools/medical-expense-claim-worth-calculator"), "meccConfig");
const claim = (id, o) => {
  const gen = generations.find((g) => g.id === id);
  return calcMedicalClaim({ visitType: "outpatient", hospitalType: "clinic", coveredFee: 0, nonCoveredFee: 0, medicineFee: 0, coveredRate: gen.coveredCoPayRate, nonCoveredRate: gen.nonCoveredCoPayRate, ...o }, gen).totalRefund;
};
eq("4세대 비급여 5만", claim("gen4", { nonCoveredFee: 50_000 }), 20_000);
eq("4세대 급여 5만", claim("gen4", { coveredFee: 50_000 }), 5_000);
eq("4세대 급여·비급여 각각 공제", claim("gen4", { coveredFee: 50_000, nonCoveredFee: 50_000 }), 25_000);
eq("3세대 급여 10만", claim("gen3", { coveredFee: 100_000 }), 20_000);
eq("3세대 비급여 1만", claim("gen3", { nonCoveredFee: 10_000 }), 0);
eq("3세대 약값 1만", claim("gen3", { medicineFee: 10_000 }), 2_000);
eq("1세대 합산 5천원", claim("gen1", { coveredFee: 50_000, medicineFee: 5_000 }), 15_000);
eq("5세대 급여 본인부담 20만(40%)", claim("gen5", { hospitalType: "hospital", coveredFee: 500_000 }), 120_000);
eq("4세대 입원 비급여 100만", claim("gen4", { visitType: "inpatient", nonCoveredFee: 1e6 }), 700_000);
eq("방금 청구한 뒤 잃는 할인", lostNoClaimDiscount({ monthlyPremium: 60_000, discountRate: 0.1, monthsElapsed: 0 }, 24), 0);
eq("2년 채운 뒤 잃는 할인", lostNoClaimDiscount({ monthlyPremium: 60_000, discountRate: 0.1, monthsElapsed: 24 }, 24), 144_000);

// 장기요양 2026년 금액(보건복지부 2025-11-04 결정)
const ltci = page("tools/ltci-grade-benefit-calculator-2026");
[["1", 2_512_900, 93_070], ["2", 2_331_200, 86_340], ["3", 1_528_200, 81_540], ["4", 1_409_700, 81_540], ["5", 1_208_900, 81_540], ["인지지원", 676_320, 0]].forEach(([grade, limit, rate]) =>
  has(`장기요양 ${grade}`, ltci, `data-grade="${grade}" data-home-limit="${limit}" data-facility-rate="${rate}"`));
has("요양원 리포트", page("reports/nursing-home-vs-home-care-cost-2026"), "229,230원");

// 청약통장 전환 기한
const sacc = page("tools/subscription-account-conversion-calculator");
has("청약통장", sacc, "2027년 9월 30일");
hasNot("청약통장", sacc, "2026년 9월 30일");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
