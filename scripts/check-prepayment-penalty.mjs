// 중도상환수수료 계산식과, 입력 도중 값이 바뀌지 않게 하는 처리를 확인한다.
//   npm run build && node scripts/check-prepayment-penalty.mjs
import { readFileSync } from "node:fs";
import { calculatePrepayment, interestFor } from "../public/scripts/prepayment-penalty-core.js";

const errors = [];
const near = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const base = { amount: 300_000_000, feeRate: 0.014, termMonths: 360, elapsedMonths: 12, annualRate: 0.042, repayment: "annuity" };

// 부과 기간은 대출 기간이 아니라 최대 3년: 3억 × 1.4% × 24 ÷ 36
near("30년 대출 1년 뒤", calculatePrepayment(base).fee, 2_800_000);
near("대출 직후", calculatePrepayment({ ...base, elapsedMonths: 0 }).fee, 4_200_000);
near("3년 경과", calculatePrepayment({ ...base, elapsedMonths: 36 }).fee, 0);
near("2년 대출은 24개월로 나눔", calculatePrepayment({ ...base, termMonths: 24, elapsedMonths: 18 }).fee, 1_050_000);

// 이자: 원리금균등은 월 납입금 공식, 만기일시와 원금균등은 등차수열로 검산
const r = 0.042 / 12;
near("원리금균등 총이자", interestFor(3e8, 0.042, 348, "annuity"), ((3e8 * r) / (1 - (1 + r) ** -348)) * 348 - 3e8);
near("만기일시 총이자", interestFor(3e8, 0.042, 24, "bullet"), 3e8 * r * 24);
near("원금균등 총이자", interestFor(3e8, 0.042, 120, "equalPrincipal"), (3e8 * r * 121) / 2);
near("무이자", interestFor(3e8, 0, 120, "annuity"), 0);
near("만기 뒤", calculatePrepayment({ ...base, elapsedMonths: 400 }).interestSaved, 0);
near("기다릴 때 이자(만기일시)", calculatePrepayment({ ...base, repayment: "bullet" }).waitInterest, 3e8 * r * 24);

const html = readFileSync("dist/tools/mortgage-prepayment-penalty/index.html", "utf8");
if (!html.includes("93.3만원")) errors.push("예시표: 1억원·1.4%·12개월 지남 = 93.3만원이 없음");

for (const name of [
  "loan-refinancing-calculator", "mortgage-prepayment-penalty", "apartment-holding-tax",
  "retirement-lump-sum-interim-settlement-tax-calculator", "silson-insurance-refund-calculator",
]) {
  if (!readFileSync(`public/scripts/${name}.js`, "utf8").includes("document.activeElement")) errors.push(`${name}: 입력 중인 칸을 건너뛰는 처리가 없음`);
}

if (errors.length) {
  console.error(`중도상환수수료 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("중도상환수수료 검사 통과");
