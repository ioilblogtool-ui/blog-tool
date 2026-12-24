// 전월세 전환율: 기준금리 3.25%의 상한 5.25%, 상태 판정, 주소 복원, 화면 표시를 확인한다.
//   npm run build && node scripts/check-jeonwolse-conversion.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JWC_BASE_RATE_HISTORY, JWC_DEFAULT_INPUT, JWC_RULES } from "../src/data/jeonwolseConversion.ts";
import {
  calcActualConversionRate, calcJeonseDepositFromMonthlyRent, calcLegalCapRate, calcMonthlyRentFromDeposit, getRateStatus, readNumberParam,
} from "../public/scripts/jeonwolse-core.js";

const cap = (baseRate) => calcLegalCapRate({ ...JWC_RULES, baseRate });
const pct = (rate) => `${(rate * 100).toFixed(2)}%`;
const evaluate = ([jeonse, deposit, rent, baseRate = 0.0325]) => {
  const actual = calcActualConversionRate(rent, jeonse - deposit);
  return [pct(actual), getRateStatus(actual, cap(baseRate)), Math.round(calcMonthlyRentFromDeposit(jeonse - deposit, cap(baseRate)))];
};

assert.deepEqual([JWC_RULES.baseRate, JWC_RULES.legalCapRate, JWC_DEFAULT_INPUT.baseRate, JWC_DEFAULT_INPUT.customRate], [0.0325, 0.0525, 0.0325, 0.0525]);
assert.deepEqual(evaluate([300_000_000, 50_000_000, 900_000]), ["4.32%", "withinCap", 1_093_750]);
assert.deepEqual(evaluate([400_000_000, 100_000_000, 1_300_000]), ["5.20%", "nearCap", 1_312_500]);
assert.deepEqual(evaluate([400_000_000, 100_000_000, 1_320_000]), ["5.28%", "overCap", 1_312_500]);
assert.deepEqual(evaluate([300_000_000, 50_000_000, 1_093_750]), ["5.25%", "nearCap", 1_093_750]);
assert.deepEqual(evaluate([300_000_000, 50_000_000, 900_000, 0.09]), ["4.32%", "withinCap", 2_083_333]);
assert.equal(Math.round(calcJeonseDepositFromMonthlyRent(50_000_000, 900_000, 0.0525)), 255_714_286);
assert.deepEqual(
  JWC_BASE_RATE_HISTORY.map(({ date, baseRate }) => [date, pct(cap(baseRate)), Math.floor(calcMonthlyRentFromDeposit(100_000_000, cap(baseRate)) + 1e-6)]),
  [["2025-05-29", "4.50%", 375_000], ["2026-07-16", "4.75%", 395_833], ["2026-08-27", "5.00%", 416_666], ["2026-11-26", "5.25%", 437_500]],
);

// 계산과 관계없는 주소 값이 붙어도 입력이 0이 되면 안 된다
const read = (query) => (key, fallback) => readNumberParam(new URLSearchParams(query), key, fallback);
assert.equal(read("?v=1&utm_source=x")("jd", 300_000_000), 300_000_000);
assert.deepEqual([read("?jd=400000000")("jd", 1), read("?jd=")("jd", 7), read("?jd=abc")("jd", 7), read("?jd=-5")("jd", 7), read("?jd=0")("jd", 7)], [400_000_000, 7, 7, 0, 0]);

const html = readFileSync("dist/tools/jeonwolse-conversion/index.html", "utf8");
const withoutHistory = html.replace(/<table[^>]*id="jwcCapHistory"[\s\S]*?<\/table>/, "");
assert.notEqual(withoutHistory, html, "상한 변화표가 없음");
assert.ok(withoutHistory.includes("법정 상한 5.25% 기준"));
for (const stale of ["5.3%", "4.50%", "4.5%", "2.50%\"", "2026-04-14"]) assert.ok(!withoutHistory.includes(stale), `옛 값이 남음: ${stale}`);
// 예시표의 "최대 월세"가 상한을 넘으면 안 된다
const rents = [...(html.match(/id="jwcRentTable"[\s\S]*?<\/table>/)?.[0] ?? "").matchAll(/월 ([\d,]+)원/g)].map((m) => Number(m[1].replaceAll(",", "")));
assert.deepEqual(rents, [743_750, 656_250, 437_500, 1_181_250, 1_093_750, 875_000, 1_618_750, 1_531_250, 1_312_500, 2_056_250, 1_968_750, 1_750_000]);
assert.ok(!html.includes("만원로"), "조사 오타");

for (const text of ["437,500원", "갱신하면서 보증금을 월세로 바꿀 때 적용됩니다", "/tools/jeonse-vs-wolse-calculator/"]) assert.ok(html.includes(text), `없음: ${text}`);
console.log("전월세 전환율: 상한 5.25%·상태 판정·주소 복원·화면 표시 통과");
