// 교사 월급 계산기 검증. 기대값은 설계 문서의 값(독립 검산 완료)
import assert from "node:assert/strict";
import { calculateTeacherPay, estimateTeacherMonthlyNet, teacherAllowanceItems } from "../public/scripts/teacher-net-core.js";
import { TSC_ALLOWANCES as allowances, TSC_DEFAULT_INPUT as defaults, TSC_FAQ, TSC_PRESETS, TSC_STEPS } from "../src/data/teacherSalaryCalculator.ts";

const pay = (input) => calculateTeacherPay({ ...defaults, ...input }, TSC_STEPS[(input.step ?? defaults.step) - 1].monthlyBase, allowances);

for (const [input, monthlyNet, annualGross, annualNet] of [
  [{}, 2_720_520, 41_161_920, 34_867_920],
  [{ classTeacher: false }, 2_568_950, 38_761_920, 33_087_600],
  [{ step: 19, careerUnder5: false }, 3_348_650, 52_407_840, 43_145_040],
  [{ step: 21, classTeacher: false, position: true, careerUnder5: false }, 3_487_780, 54_969_240, 45_025_200],
  [{ step: 8, fixedTerm: true }, 2_789_830, 40_937_520, 35_767_680],
  [{ step: 8 }, 2_707_910, 40_937_520, 34_701_360],
]) {
  const result = pay(input);
  assert.deepEqual([result.monthlyNet, result.annualGross, result.annualNet], [monthlyNet, annualGross, annualNet], JSON.stringify(input));
}

// 교원연구비: 5년 미만 75,000원, 5년 이상과 보직교사는 60,000원
const research = (input) => teacherAllowanceItems({ ...defaults, ...input }, allowances).find((item) => item.name === "교원연구비").amount;
assert.deepEqual([research({}), research({ careerUnder5: false }), research({ position: true })], [75_000, 60_000, 60_000]);

// 기간제 국민연금은 기준소득월액 상한 659만원까지만: 과세 급여 6,925,700원의 세후
assert.equal(estimateTeacherMonthlyNet(6_925_700, 220_000, { fixedTerm: true }), 5_746_500);

// 기간제 예시만 기간제 공제를 쓴다
assert.deepEqual(TSC_PRESETS.filter((preset) => preset.input.fixedTerm).map((preset) => preset.id), ["fixed-term"]);
assert.ok(TSC_PRESETS.every((preset) => typeof preset.input.fixedTerm === "boolean"));

// FAQ 금액이 계산 결과와 같아야 한다
const faq = TSC_FAQ.map((item) => item.answer).join("\n");
const man = (won) => `약 ${Math.round(won / 10_000)}만원`;
for (const input of [{}, { step: 8, fixedTerm: true }, { step: 8 }]) assert.ok(faq.includes(man(pay(input).monthlyNet)), man(pay(input).monthlyNet));
console.log("교사 월급 계산기: 정규·기간제 세후, 교원연구비, FAQ 통과");
