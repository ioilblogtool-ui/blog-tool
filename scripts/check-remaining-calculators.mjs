// 취득세·증여세·주민세·조기 은퇴 계산식과, 3순위로 고친 계산기의 기준 문구를 확인한다.
//   npm run build && node scripts/check-remaining-calculators.mjs
import { readFileSync } from "node:fs";
import { calcAcquisitionTax } from "../public/scripts/acquisition-tax-core.js";
import { calcGiftTax } from "../public/scripts/gift-tax-core.js";
import { calcResidentTax } from "../public/scripts/resident-tax-core.js";
import { monthsToTarget } from "../public/scripts/early-retirement-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};

// 취득세 합계(취득세 + 지방교육세 + 농어촌특별세)
const reat = (o) => calcAcquisitionTax({ acquisitionType: "buy", propertyType: "housing", price: 5e8, houseCountAfter: 1, isAdjusted: false, giftAppraisalPrice: 0, area: 84, ...o }).totalTax;
eq("주택 5억 매매", reat({}), 5_500_000);
eq("상가 상속 3.16%", reat({ propertyType: "nonHousing", acquisitionType: "inherit" }), 15_800_000);
eq("농지 상속 2.56%", reat({ propertyType: "farmland", acquisitionType: "inherit" }), 12_800_000);
eq("농지 매매 3.4%", reat({ propertyType: "farmland" }), 17_000_000);
eq("상가 매매 4.6%", reat({ propertyType: "nonHousing" }), 23_000_000);
eq("비조정 3주택째 8.4%", reat({ houseCountAfter: 3 }), 42_000_000);
eq("금액이 비면 0원", reat({ price: 0 }), 0);

// 증여세: 혼인·출산 공제는 이번 증여에만 쓴다
const marriage = (o) => calcGiftTax({ deduction: 150_000_000, extraDeduction: 100_000_000, ...o });
eq("혼인 1.5억", marriage({ giftAmount: 1.5e8 }).finalTax, 0);
eq("과거 1억 뒤 혼인 1억", marriage({ giftAmount: 1e8, priorGiftAmount: 1e8 }).finalTax, 0);
eq("과거 1억 뒤 혼인 2억", marriage({ giftAmount: 2e8, priorGiftAmount: 1e8 }).calculatedTax, 20_000_000 - 5_000_000);
eq("성인 자녀 과거 1억 + 1억", calcGiftTax({ giftAmount: 1e8, priorGiftAmount: 1e8, deduction: 5e7 }).finalTax, 14_550_000);
eq("배우자 과거 2억 + 5억", calcGiftTax({ giftAmount: 5e8, priorGiftAmount: 2e8, deduction: 6e8 }).finalTax, 9_700_000);

// 주민세
const base = { taxpayerType: "individualBusiness", vatBase: 1e8, totalRevenue: 1e8, businessFloorArea: 400, last12MonthsPayroll: 0, currentMonthPayroll: 0, individualBaseTax: 4_800, capitalAmount: 0 };
eq("사업소분 400㎡ 대도시", calcResidentTax({ ...base, isLargeCity: true }).totalTax, 162_500);
eq("사업소분 400㎡ 그 외", calcResidentTax({ ...base, isLargeCity: false }).totalTax, 155_000);
eq("개인분 서울", calcResidentTax({ ...base, taxpayerType: "individual", isLargeCity: true }).totalTax, 6_000);

// 조기 은퇴
eq("저축 0원, 5%로 1억이 2억", monthsToTarget({ assets: 1e8, saving: 0, returnRate: 5, target: 2e8 }), 171, 0);
if (monthsToTarget({ assets: 1e8, saving: -1e6, returnRate: 5, target: 2e8 }) !== null) errors.push("자산이 줄어드는데 목표에 도달함");
eq("이미 달성", monthsToTarget({ assets: 3e8, saving: -1e6, returnRate: 5, target: 2e8 }), 0, 0);

const page = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
const has = (slug, text) => { if (!page(slug).includes(text)) errors.push(`${slug}: "${text}"가 없음`); };
const not = (slug, text) => { if (page(slug).includes(text)) errors.push(`${slug}: "${text}"가 남음`); };
has("real-estate-acquisition-tax", "말일부터 3개월");
has("gift-tax-calculator", "1.5억원");
not("gift-tax-calculator", "5년 내 양도 시");
not("work-incentive-calculator", "1인 가구 평탄구간");
has("national-pension-back-payment-calculator-2026", 'max="119"');
has("military-savings-calculator", "은행 한 곳당 30만원");
has("irp-pension-calculator", "연 1,800만원");

if (errors.length) {
  console.error(`계산기 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("취득세·증여세·주민세·조기 은퇴 등 계산식 검사 통과");
