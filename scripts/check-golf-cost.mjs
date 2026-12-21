// 골프 비용 계산기: 월 유지비, 회원권 손익분기, 취미 비교 검증 (빌드 후 실행)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculateMonthlyCost, compareMembership, hobbyTotal } from "../public/scripts/golf-cost-core.js";

const html = readFileSync("dist/tools/golf-monthly-cost-calculator/index.html", "utf8");
const { monthly, membership, hobbies } = JSON.parse(html.match(/id="gmcConfig" type="application\/json">(.*?)<\/script>/s)[1]);

// 기본값 수기 계산: 라운딩 2회 × 28.2만 + 연습 15만 + 장비 7.1667만 + 웨어 2.5만 + 스크린 4만
const base = calculateMonthlyCost(monthly);
assert.equal(base.perRound, 282_000);
assert.equal(Math.round(base.total), 850_667);
assert.equal(calculateMonthlyCost({ ...monthly, hasCaddy: false, hasCart: false }).perRound, 220_000);
assert.equal(Math.round(calculateMonthlyCost({ ...monthly, practiceType: "none" }).total), 700_667);
assert.equal(Math.round(calculateMonthlyCost({ ...monthly, practiceType: "session" }).total), 780_667);
assert.equal(calculateMonthlyCost({ ...monthly, roundingCount: 0 }).allInPerRound, null);

// 회원권: 고정비 연회비 100만 + 이자 90만 + 매각 손실 100만 = 290만, 1회 절약 10.6만 → 28회
const member = compareMembership(membership);
assert.equal(member.rounds, 40);
assert.equal(member.publicGreenFee, 186_000);
assert.equal(member.breakEvenRounds, 28);
assert.equal(member.saving, 6_700_000);
assert.equal(member.years[0].member, 5_000_000 + 40 * 142_000 + 1_900_000);

// 손익분기 횟수 앞뒤에서 실제 승패가 바뀌어야 한다
const at = (rounds, scenario) => compareMembership({ ...membership, roundingPerMonth: rounds, activeMonths: 1 }, scenario);
for (const scenario of ["base", "noLoss", "loss30"]) {
  const limit = compareMembership(membership, scenario).breakEvenRounds;
  assert.ok(at(limit, scenario).saving >= 0, scenario);
  assert.ok(at(limit - 1, scenario).saving < 0, scenario);
}
assert.equal(compareMembership({ ...membership, memberGreenFee: 200_000 }).breakEvenRounds, null);
assert.equal(compareMembership({ ...membership, resalePrice: 60_000_000 }).breakEvenRounds, 0);

// 취미 비교: 골프는 계산기 기본값과 같고 가장 비싸다
const golf = hobbies.find((hobby) => hobby.isGolf);
assert.equal(golf.monthlyAvg, base.total);
assert.equal(hobbies.length, 10);
assert.ok(hobbies.every((hobby) => hobby.isGolf || hobby.monthlyAvg < golf.monthlyAvg));
assert.equal(hobbyTotal(hobbies.find((hobby) => hobby.name === "테니스"), 10), 14_800_000);
assert.equal(hobbyTotal(golf, 5), base.total * 60);

// 설명 문구의 숫자
for (const text of ["약 57만원", "약 85만원", "약 141만원", "1년에 28회 이상"]) assert.ok(html.includes(text), text);
console.log("골프 비용 계산기 검사 통과");
