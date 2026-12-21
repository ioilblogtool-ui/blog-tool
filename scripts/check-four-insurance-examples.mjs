// 4대보험 계산기 예시표 검증. 기대값은 설계 문서의 손계산 값
import assert from "node:assert/strict";
import { fourInsuranceExamples } from "../src/data/fourInsuranceExamples.ts";

const flat = (s) => [s.pension, s.health, s.care, s.total];
const actual = fourInsuranceExamples().map((e) => [e.gross, flat(e.before), flat(e.after), e.employmentCurrent, e.employmentProposal]);
assert.deepEqual(actual, [
  [3_000_000, [133_000, 100_660, 13_220, 246_880], [140_000, 100_660, 13_990, 254_650], 25_200, 28_000],
  [4_000_000, [180_500, 136_610, 17_950, 335_060], [190_000, 136_610, 18_980, 345_590], 34_200, 38_000],
  [5_000_000, [228_000, 172_560, 22_670, 423_230], [240_000, 172_560, 23_980, 436_540], 43_200, 48_000],
  [7_000_000, [313_025, 244_460, 32_120, 589_605], [329_500, 244_460, 33_970, 607_930], 61_200, 68_000],
]);
console.log("4대보험 예시표 검증 통과");
