// 생계급여(와 같은 식을 쓰는 계산기)·자녀장려금·국가장학금 계산식을 공식 표와 대조한다.
//   npm run build && node scripts/check-welfare-calculators.mjs
import { readFileSync } from "node:fs";
import { assetIncome } from "../public/scripts/livelihood-income-core.js";
import { perChildAmount } from "../public/scripts/child-incentive-core.js";
import { bandFor, calculateBaseAmount } from "../public/scripts/work-incentive-core.js";
import { calcNationalScholarship } from "../public/scripts/national-scholarship-core.js";
import { calcNationalPensionBackPayment } from "../public/scripts/national-pension-back-payment-core.js";

const errors = [];
const eq = (name, actual, expected) => {
  if (!(Math.abs(actual - expected) <= 1)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};

// 재산의 소득환산액: 쉬운법령 예시(세종시, 주거용 1억 6,600만 + 일반 3,000만)
const asset = (o) => assetIncome({ region: "metro", ...o }).assetMonthlyIncome;
eq("세종시 공식 예시", asset({ region: "city", housingAsset: 166e6, generalAsset: 30e6 }), 50e6 * 0.0417 + 69e6 * 0.0104);
eq("서울 일반재산 1.2억", asset({ generalAsset: 120e6 }), 21e6 * 0.0417);
eq("부채는 주거용부터", asset({ housingAsset: 110e6, financialAsset: 30e6, debt: 16e6 }), 20e6 * 0.0626);
eq("생활준비금 500만원", asset({ housingAsset: 99e6, financialAsset: 5e6 }), 0);

// 자녀장려금: 시행령 별표 11의2 산정표 값
for (const [income, single, dual] of [
  [21_000_000, 1_000_000, 1_000_000], [25_500_000, 955_000, 995_000], [30_000_000, 909_000, 945_000],
  [40_000_000, 807_000, 834_000], [40_300_000, 807_000, 834_000], [50_000_000, 705_000, 723_000],
  [60_000_000, 603_000, 612_000], [69_500_000, 506_000, 506_000], [70_000_000, 0, 0],
]) {
  eq(`자녀장려금 홑벌이 ${income}`, perChildAmount(income, "single"), single);
  eq(`자녀장려금 맞벌이 ${income}`, perChildAmount(income, "dual"), dual);
}

// 근로장려금: 2026년 소득은 현행, 2027년 소득은 정부 개편안
const wi = (year, type, income) => calculateBaseAmount(income, bandFor(year, type)).baseAmount;
for (const [year, type, income, expected] of [
  [2026, "dual-earner", 17_000_000, 3_300_000], [2026, "dual-earner", 30_500_000, 1_650_000], [2026, "dual-earner", 44_000_000, 0],
  [2026, "single", 2_000_000, 825_000], [2026, "single-earner", 23_000_000, 1_425_000],
  [2027, "dual-earner", 18_000_000, 3_600_000], [2027, "dual-earner", 35_000_000, 1_800_000], [2027, "dual-earner", 52_000_000, 0],
  [2027, "single", 9_000_000, 1_800_000], [2027, "single", 25_999_999, 0], [2027, "single-earner", 14_000_000, 3_100_000], [2027, "single-earner", 37_000_000, 0],
]) eq(`근로장려금 ${year} ${type} ${income}`, wi(year, type, income), expected);

const ns = (income, status, tuition = 8_000_000) =>
  calcNationalScholarship({ householdMonthlyIncome: income, multiChildStatus: status, annualTuition: tuition }).annualAmount;
// 2027년 구간 경계: 한국장학재단 경곗값(가 4,850,920 / 나 9,008,851 / 다 13,859,770 / 라 20,789,655)
for (const [income, status, expected] of [
  [4_850_920, "NONE", 6_000_000], [4_850_921, "NONE", 4_400_000], [9_008_851, "NONE", 4_400_000], [9_008_852, "NONE", 3_600_000],
  [13_859_770, "NONE", 3_600_000], [13_859_771, "NONE", 1_000_000], [20_789_655, "NONE", 1_000_000], [20_789_656, "THIRD_OR_MORE", 0],
  [4_000_000, "SECOND", 6_100_000], [6_000_000, "SECOND", 5_050_000], [10_000_000, "SECOND", 4_650_000], [15_000_000, "SECOND", 1_350_000],
  [12_000_000, "THIRD_OR_MORE", 8_000_000], [15_000_000, "THIRD_OR_MORE", 2_000_000],
]) eq(`장학금 ${status} ${income}`, ns(income, status), expected);
eq("등록금보다 많이 받지 않음", ns(1_000_000, "NONE", 4_000_000), 4_000_000);

// 추납: 국민연금법 부칙 제3조·제4조 요율
const backPay = (payYear, monthlyIncome = 2_700_000) => calcNationalPensionBackPayment({
  payYear, monthlyIncome, missingMonths: 36, birthYear: 1981, existingEnrolledMonths: 96, expectedMonthlyPensionIncrease: 90_000,
  installmentMonths: 24, installmentAnnualRate: 2.5, lifeExpectancy: 85, discountRate: 2.5,
});
eq("추납 2027년 납부 10%", backPay(2027).totalBackPayment, 9_720_000);
eq("추납 2026년 12월 납부 9.5%", backPay(2026).totalBackPayment, 9_234_000);
eq("추납 소득 상한", backPay(2027, 9_000_000).monthlyPremium, 659_000);

const page = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
for (const text of ["180만", "310만", "360만", "예정"]) if (!page("work-incentive-calculator").includes(text)) errors.push(`근로장려금 화면에 ${text} 없음`);
if (!page("child-incentive-calculator").includes("80만 7,000원")) errors.push("자녀장려금 예시표에 80만 7,000원이 없음");
if (!page("national-scholarship-calculator-2026").includes("465만원")) errors.push("장학금 표에 465만원이 없음");
for (const slug of ["livelihood-benefit-income-recognition", "housing-benefit-income-recognition", "basic-livelihood-recipient-asset-standard"]) {
  if (!page(slug).includes("광역시·세종·창원")) errors.push(`${slug}: 지역 구분이 4개가 아님`);
}

if (errors.length) {
  console.error(`복지 계산기 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("복지 계산기 계산식 검사 통과");
