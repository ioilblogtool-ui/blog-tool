// 퇴직연금 DB·DC 비교와 신혼집 전세 vs 매매 계산식을 손계산 값과 대조한다.
//   npm run build && node scripts/check-pension-housing-calculators.mjs
import { readFileSync } from "node:fs";
import { calcDb, calcDc, formatManwon } from "../public/scripts/retirement-dc-db-core.js";
import { acquisitionCost, calculateRentVsBuy, loanSchedule } from "../public/scripts/newlywed-rent-vs-buy-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const same = (name, actual, expected) => {
  if (actual !== expected) errors.push(`${name}: ${actual} (기대 ${expected})`);
};

eq("DB 6,000만·20년·3.5%", calcDb(6000, 20, 3.5), 19_225);
eq("DB 1년은 인상 없음", calcDb(6000, 1, 5), 500);
eq("DC 1년", calcDc(6000, 1, 5, 8), 500);
// 운용 수익률과 인상률이 같으면 두 제도의 결과가 같아야 한다
eq("수익률 = 인상률", calcDc(6000, 20, 3.5, 3.5), calcDb(6000, 20, 3.5), 0.01);
same("금액 표기", formatManwon(19_225.3), "1억 9,225만원");
same("반올림 자리올림", formatManwon(19_999.7), "2억원");
same("음수 표기", formatManwon(-350), "-350만원");
same("0원 표기", formatManwon(0), "0만원");

eq("취득 비용 5억", acquisitionCost(5e8), 5_500_000 + 2_000_000);
eq("취득 비용 8억(취득세 2.333% + 지방교육세)", acquisitionCost(8e8), 20_533_333 + 3_200_000);
eq("취득 비용 10억", acquisitionCost(1e9), 33_000_000 + 4_000_000);
eq("만기일시 이자", loanSchedule(3e8, 0.04, "bullet", 1).rows[0].interest, 12_000_000);
eq("원금균등 첫해 이자", loanSchedule(3.6e8, 0.04, "equal-principal", 1).rows[0].interest, 14_400_000 - (1_000_000 * 66 * 0.04) / 12);
eq("원리금균등 30년 뒤 잔액", loanSchedule(3e8, 0.04, "equal-payment", 30).rows[29].balance, 0);
eq("원리금균등 첫 달 상환액", loanSchedule(3e8, 0.04, "equal-payment", 1).firstPayment, 1_432_246);

const base = {
  jeonseDeposit: 5e8, jeonseLoan: 3e8, jeonseLoanRate: 0.04, buyPrice: 5e8, buyLoan: 3e8, buyLoanRate: 0.04, loanType: "bullet",
  livingYears: 5, housePriceGrowthRate: 0, depositReturnRate: 0.04, includeAcquisitionTax: false, isSpecialLoan: false, specialLoanRate: 0.03,
};
// 가격·대출·금리가 같고 집값이 그대로면 전세와 매매의 순비용도 같아야 한다
eq("같은 조건이면 같은 비용", calculateRentVsBuy(base).finalDiff, 0);
same("같은 조건 판정", calculateRentVsBuy(base).betterOption, "SAME");
eq("집값 2% 상승분만큼 매매 유리", calculateRentVsBuy({ ...base, housePriceGrowthRate: 0.02 }).finalDiff, 5e8 * (1.02 ** 5 - 1));
eq("집값 2% 하락", calculateRentVsBuy({ ...base, housePriceGrowthRate: -0.02 }).finalDiff, 5e8 * (0.98 ** 5 - 1));
eq("특례대출 이자 절감", calculateRentVsBuy(base).specialLoanSaving, 3e8 * 0.01 * 5);

if (!readFileSync("dist/tools/retirement-dc-db-calculator/index.html", "utf8").includes("1억 9,225만원")) errors.push("DB 기본값 1억 9,225만원이 없음");
if (/천만만|만만원/.test(readFileSync("dist/tools/retirement-dc-db-calculator/index.html", "utf8"))) errors.push("금액 표기가 깨짐");
if (!readFileSync("dist/tools/newlywed-rent-vs-buy/index.html", "utf8").includes("data-nrb-example")) errors.push("전세 vs 매매 예시표가 없음");

if (errors.length) {
  console.error(`연금·주거 계산기 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("퇴직연금 DB·DC, 전세 vs 매매 계산식 검사 통과");
