// 육아휴직 급여와 육아기 단축근무 계산식을 손계산과 대조하고, 합친 주소의 이동 자리를 확인한다.
//   npm run build && node scripts/check-parental-leave.mjs
// 기준: 고용보험법 시행령 §95①(일반), §95의3①(6+6)·③(한부모), §104의2(단축). 기준이 바뀌면 함께 고친다.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { childSupportForAge, estimateLeavePay, householdFlow, shortLeaveMonth } from "../public/scripts/parental-leave-pay-core.js";
import { calcSixPlusSix } from "../public/scripts/six-plus-six-core.js";
import { addMonths, shortWorkPay, shortWorkSchedule } from "../public/scripts/leave-short-work-core.js";

const near = (actual, expected, name) => assert.ok(Math.abs(actual - expected) < 1, `${name}: ${actual} (기대 ${expected})`);

near(estimateLeavePay(4e6, 12).total, 23_100_000, "일반 12개월"); // 250×3 + 200×3 + 160×6
near(estimateLeavePay(4e6, 12, true).total, 24_600_000, "한부모 12개월"); // 300×3 + 200×3 + 160×6
near(estimateLeavePay(2.8e6, 3, true).total, 8_400_000, "한부모 상한 아래");
near(estimateLeavePay(8e5, 12).total, 9_000_000, "하한 70만원"); // 80×6 + 70×6

const six = (o) => calcSixPlusSix({ motherWage: 4e6, fatherWage: 4e6, motherMonths: 6, fatherMonths: 6, childAgeMonths: 0, ...o });
near(six({}).motherSpecial.total, 19_500_000, "6+6 통상임금 400만원"); // 250+250+300+350+400+400
assert.equal(six({ childAgeMonths: 17 }).specialEligible, true, "생후 17개월은 6+6 대상");
assert.equal(six({ childAgeMonths: 18 }).specialEligible, false, "생후 18개월이 되면 6+6 대상이 아님");

near(shortLeaveMonth(3e6, 7).change, -(700_000 - 2_500_000 * 7 / 30), "1주 단기 휴직");
near(shortLeaveMonth(8e5, 14, 6).leavePay, 700_000 * 14 / 30, "단기 휴직 하한");
near(shortLeaveMonth(3e6, 7, 6).leavePay, 1_600_000 * 7 / 30, "7개월차 단기 휴직");

assert.deepEqual([0, 11, 12, 23, 24].map(childSupportForAge), [1_100_000, 1_100_000, 600_000, 600_000, 100_000]);
const home = (o) => householdFlow({ wage: 2.5e6, takerNet: 2.2e6, spouseNet: 3e6, leaveMonths: 12, includeSupport: false, savings: 5e6, ...o });
near(home({}).shortfall, 200_000 * 3 + 600_000 * 6, "휴직 부족분"); // 1~3개월 250만은 남음, 4~6개월 20만, 7~12개월 60만 부족
assert.equal(home({}).savingsMonths, 12, "모아 둔 돈 500만원이면 끝까지");
assert.equal(home({ savings: 1e6 }).savingsMonths, 6, "100만원이면 6개월차까지"); // 60만 쓰고 40만 남아 7개월차 60만을 못 냄
near(home({ includeSupport: true }).total - home({}).total, 1_100_000 * 12 + 600_000 * 12, "24개월 지원금");

const work = (wage, after, companyPay) => shortWorkPay({ wage, before: 40, after, companyPay });
near(work(3e6, 30).estimatedMonthlyTotal, 2_875_000, "40→30시간"); // 225만 + 250만×10/40
near(work(3e6, 20).governmentSupport, 1_025_000, "40→20시간"); // 62.5만 + 160만×10/40
near(work(3e6, 30, 2_600_000).governmentSupport, 400_000, "합계가 통상임금을 넘으면 급여에서 뺌");
near(work(0, 30).governmentSupport, 0, "월급이 없으면 0원");

// 신청 기한: 남녀고용평등법 시행령 §15①(30일 전), 고용보험법 §73조의2②(1개월 뒤 ~ 끝난 뒤 12개월)
const plan = (start, end, birth = "2020-05-10") => shortWorkSchedule({ start, end, birth });
assert.deepEqual(plan("2027-03-01", "2027-08-31"), {
  days: 184, companyDeadline: "2027-01-30", claimFrom: "2027-04-01", claimUntil: "2028-08-31", oneMonth: true, enoughForBenefit: true, childAgeOk: true,
});
assert.equal(addMonths("2027-01-31", 1), "2027-02-28");
assert.equal(addMonths("2028-02-29", 12), "2029-02-28");
const february = plan("2027-02-01", "2027-02-28"); // 1개월이지만 28일이라 급여 조건에 못 미친다
assert.deepEqual([february.oneMonth, february.enoughForBenefit], [true, false]);
assert.deepEqual([plan("2027-04-01", "2027-04-29").oneMonth, plan("2027-04-01", "2027-04-30").oneMonth], [false, true]);
assert.equal(plan("2027-04-01", "2027-04-30").enoughForBenefit, true);
assert.equal(plan("2027-05-09", "2027-08-31", "2014-05-10").childAgeOk, true, "13세 생일 전날");
assert.equal(plan("2027-05-10", "2027-08-31", "2014-05-10").childAgeOk, false, "13세 생일");
assert.equal(plan("2027-05-10", "2027-05-09"), null);
assert.equal(plan("", "2027-05-09"), null);

const read = (path) => readFileSync(path, "utf8");
const redirects = read("public/_redirects");
const page = (slug) => read(`dist/tools/${slug}/index.html`);
for (const [slug, target] of Object.entries({
  "parental-leave": "parental-leave-pay/#household",
  "single-parental-leave-total": "parental-leave-pay/#household",
  "six-plus-six": "parental-leave-pay/#six-plus-six",
  "short-term-parental-leave-calculator": "parental-leave-pay/#short-leave",
  "childcare-short-time-pay-calculator": "parental-leave-short-work-calculator/",
})) {
  for (const end of ["/", ""]) assert.ok(redirects.includes(`/tools/${slug}${end}  /tools/${target}  301`), `이동 규칙 없음: ${slug}${end}`);
}
// 화면 스크립트가 찾는 칸이 모두 있는지
for (const slug of ["parental-leave-pay", "parental-leave-short-work-calculator"]) {
  const html = page(slug);
  const ids = [...read(`public/scripts/${slug}.js`).matchAll(/(?:\$|num|setText|getNumber)\(['"]([\w-]+)['"]/g)].map(([, id]) => id);
  for (const id of new Set(ids)) assert.ok(html.includes(`id="${id}"`), `${slug}: 화면에 ${id} 칸이 없음`);
}
assert.ok(page("parental-leave-pay").includes("첫 3개월 상한 300만원"), "한부모 상한 안내가 없음");
for (const text of ["나도 신청할 수 있을까", "합쳐서 180일 이상", "시작하는 날의 30일 전", "단축이 끝나고 12개월 안"]) assert.ok(page("parental-leave-short-work-calculator").includes(text), `단축근무 신청 조건 없음: ${text}`);
console.log("육아휴직·단축근무 검사 통과");
