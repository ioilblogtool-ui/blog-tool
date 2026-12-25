// 육아휴직+단축근무, 청년월세, 기초연금 계산식을 기준값·손계산과 대조한다.
//   npm run build && node scripts/check-leave-youth-pension.mjs
import { readFileSync } from "node:fs";
import { buildTimeline, dayBeforeBirthday, leavePay, shortWorkMaxMonths } from "../public/scripts/leave-short-work-core.js";
import { convertAssets, evaluateIncome, judge } from "../public/scripts/basic-pension-core.js";
import { evaluateYouthRent } from "../public/scripts/youth-rent-core.js";

const errors = [];
const eq = (name, actual, expected) => {
  const same = typeof expected === "number" ? Math.abs(actual - expected) <= 1 : actual === expected;
  if (!same) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
const config = (slug, id) => JSON.parse(page(slug).match(new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1]);

// 육아휴직 + 단축근무
[[0, 36], [3, 30], [6, 24], [12, 12], [15, 12]].forEach(([used, months]) => eq(`휴직 ${used}개월 사용 뒤 단축 한도`, shortWorkMaxMonths(used), months));
eq("만 8세 이하 기한", dayBeforeBirthday("2025-10-01", 9), "2034-09-30");
eq("만 12세 이하 기한", dayBeforeBirthday("2025-03-01", 13), "2038-02-28");
eq("한부모 첫 달 상한", leavePay(4e6, 1, "SINGLE_PARENT"), 3e6);
const flow = { wage: 3.2e6, householdType: "GENERAL", leaveUsed: 3, leaveRemaining: 15, shortUsed: 0, plannedLeave: 6, shortPay: { companyPay: 2.56e6, governmentSupport: 5e5 } };
const leaveTotal = (o) => buildTimeline({ ...flow, ...o }).filter((r) => r.status === "육아휴직").reduce((s, r) => s + r.total, 0);
eq("3개월 쓴 뒤 6개월 휴직", leaveTotal({ code: "LEAVE_FIRST" }), 10_800_000);
eq("남은 휴직이 없으면 휴직 급여 없음", leaveTotal({ code: "LEAVE_FIRST", leaveUsed: 18, leaveRemaining: 0 }), 0);
eq("단축 한도를 다 쓰면 정상근무", buildTimeline({ ...flow, code: "SHORT_FIRST", shortUsed: 28 })[2].status, "정상근무");

// 청년월세
const youth = config("youth-rent-support-calculator", "yrsc-data");
const person = { age: 26, isHomeless: true, livesSeparately: true, hasLeaseContract: true, isIndependent: false, monthlyIncome: 2e6, originHouseholdSize: 3, originMonthlyIncome: 7.6e6, youthAsset: 3e7, originAsset: 2e8, monthlyRent: 350_000, excludedReason: "none" };
const rent = (o) => evaluateYouthRent({ ...person, ...o }, youth);
eq("월급 200만원 청년", rent({}).judgement, "likely");
eq("월급 219만원", rent({ monthlyIncome: 2_190_000 }).checks.youthIncome, true);
eq("월급 220만원", rent({ monthlyIncome: 2_200_000 }).checks.youthIncome, false);
eq("월급 220만원은 2027년 예정 기준 충족", rent({ monthlyIncome: 2_200_000 }).youthIncome2027, true);
eq("원가구 3인 770만원", rent({ originMonthlyIncome: 7.7e6 }).judgement, "partial");
eq("조건 미충족이면 지원금 0원", rent({ originMonthlyIncome: 7.7e6 }).monthlyAmount, 0);
eq("31세는 원가구를 보지 않음", rent({ age: 31, originMonthlyIncome: 9e6 }).judgement, "likely");
eq("2027년 본인 소득 기준", youth.youthIncomeLimit2027, 2_736_041);

// 기초연금
const bp = config("basic-pension-eligibility-calculator", "bpec-data");
const income = (earned, other = 0) => evaluateIncome({ earned, other, deduction: bp.workIncomeDeduction, rate: bp.workIncomeRate });
eq("맞벌이 각 150만원", income([1.5e6, 1.5e6]), 476_000);
eq("사업소득 150만원", income([0], 1.5e6), 1_500_000);
eq("대도시 재산 3억+금융 5천만", convertAssets({ general: 3e8, financial: 5e7, debt: 0, basicDeduction: 135e6, financialDeduction: 2e7, annualRate: 0.04 }).monthly, 650_000);
eq("기준과 같으면 대상", judge(2_470_000, 2_470_000).startsWith("경계"), true);
eq("기준 초과", judge(2_470_001, 2_470_000).startsWith("기준 초과"), true);

for (const [slug, stale] of [["youth-rent-support-calculator", /연중 언제든/], ["parental-leave-short-work-calculator", /미사용 육아휴직 2배를 가산/]]) {
  if (stale.test(page(slug))) errors.push(`${slug}: 옛 설명이 남음`);
}
if (errors.length) {
  console.error(`휴직·청년월세·기초연금 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("육아휴직+단축근무·청년월세·기초연금 계산식 검사 통과");
