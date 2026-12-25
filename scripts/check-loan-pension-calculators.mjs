// 구매 가능 집값·내집마련 자금(대출 규제)과 국민연금 수령 시기 계산식을 기준값·손계산과 대조한다.
//   npm run build && node scripts/check-loan-pension-calculators.mjs
import { readFileSync } from "node:fs";
import { acquisitionTax, affordable, brokerageFee, dsrLoanLimit, fundsFor, monthlyPayment, regionKey } from "../public/scripts/home-loan-core.js";
import { claimRate, claimScenarios, crossoverAge, cumulative, normalPensionAge } from "../public/scripts/pension-claim-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const loan = (price, region, ownership) => fundsFor(price, { region, ownership }).maxLoan;
eq("규제지역 무주택 10억", loan(1e9, "regulated", "none"), 4e8);
eq("규제지역 생애최초 10억은 총액 한도", loan(1e9, "regulated", "first"), 6e8);
eq("규제지역 1주택 추가", loan(1e9, "regulated", "one"), 0);
eq("규제지역 20억", loan(2e9, "regulated", "none"), 4e8);
eq("규제지역 30억", loan(3e9, "regulated", "none"), 2e8);
eq("수도권 비규제 5억", loan(5e8, "metro", "none"), 3.5e8);
eq("지방 1주택 5억", loan(5e8, "local", "one"), 3e8);
if (regionKey("overheated") !== "regulated" || regionKey("unregulated") !== "local") errors.push("예전 공유 링크의 지역값을 못 읽음");
eq("취득세 6억", acquisitionTax(6e8, "none", "local"), 6_600_000);
eq("취득세 7.5억", acquisitionTax(7.5e8, "none", "local"), 16_500_000);
eq("취득세 생애최초 6억", acquisitionTax(6e8, "first", "local"), 4_600_000);
eq("취득세 규제지역 2주택째", acquisitionTax(1e9, "one", "regulated"), 84_000_000);
eq("취득세 규제지역 3주택째", acquisitionTax(1e9, "two_plus", "regulated"), 124_000_000);
eq("중개보수 9억", brokerageFee(9e8), 4_500_000);
const dsr = { income: 6e7, dsr: 0.4, rate: 4, term: 30 };
eq("DSR 수도권은 7%로 심사", monthlyPayment(dsrLoanLimit({ ...dsr, region: "regulated" }), 7, 30), 2_000_000);
eq("DSR 지방은 4.75%로 심사", monthlyPayment(dsrLoanLimit({ ...dsr, region: "local" }), 4.75, 30), 2_000_000);
eq("수도권 40년은 30년으로", dsrLoanLimit({ ...dsr, term: 40, region: "metro" }), dsrLoanLimit({ ...dsr, region: "metro" }));
const buy = affordable({ ...dsr, cash: 1.5e8, region: "regulated", ownership: "none" });
eq("현금을 다 쓰는 매매가", buy.requiredCash, 1.5e8, 20_000);
if (affordable({ ...dsr, cash: 0, region: "regulated", ownership: "none" }).price !== 0) errors.push("현금 0원인데 살 수 있는 집값이 나옴");

[[1952, 60], [1956, 61], [1960, 62], [1964, 63], [1968, 64], [1969, 65]].forEach(([year, age]) => eq(`${year}년생 개시연령`, normalPensionAge(year), age, 0));
eq("5년 조기", claimRate(60, 65), 0.7, 1e-9);
eq("5년 연기", claimRate(70, 65), 1.36, 1e-9);
eq("조기 60세와 정상 65세 교차", crossoverAge(60, 0.7, 65, 1), 76.667, 0.01);
eq("정상 65세와 연기 68세 교차", crossoverAge(65, 1, 68, 1.216), 81.889, 0.01);
eq("교차 나이의 누적액은 같다", cumulative(70, 60, 76 + 2 / 3), cumulative(100, 65, 76 + 2 / 3), 0.01);
const base = { birthYear: 1970, currentAge: 55, normalMonthly: 1_200_000, healthAge: 82, lifeAge: 90 };
const ages = claimScenarios(base).map((s) => s.startAge).join();
if (ages !== "60,61,62,63,64,65,66,67,68,69,70") errors.push(`1970년생 선택지: ${ages}`);
if (claimScenarios({ ...base, birthYear: 1964 })[0].startAge !== 58) errors.push("1964년생은 58세부터 조기수령이 나와야 함");
const best = (o) => claimScenarios({ ...base, ...o }).sort((a, b) => b.toHealth - a.toHealth)[0].startAge;
eq("개인연금이 있어도 추천이 같다", best({ otherMonthly: 3_000_000 }), best({}), 0);

const page = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
for (const slug of ["income-home-affordability", "home-purchase-fund"]) {
  if (!page(slug).includes("LTV 40%")) errors.push(`${slug}: 규제지역 무주택 LTV 40%가 없음`);
  if (/무주택 LTV 50%|2026년 3월 기준|1\.5%p/.test(page(slug))) errors.push(`${slug}: 옛 대출 기준이 남음`);
}
if (page("national-pension-calculator").includes('min="37"')) errors.push("국민연금: 옛 소득 하한 37만원이 남음");

if (errors.length) {
  console.error(`대출·연금 계산기 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("대출 규제와 연금 수령 시기 계산식 검사 통과");
