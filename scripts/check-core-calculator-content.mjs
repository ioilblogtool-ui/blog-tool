/**
 * 야근수당·전세 vs 월세·취득세 본문 보강 검사 — 빌드 후 실행. 기대값은 손으로 계산한 값이다.
 * - 통상임금에 고정수당과 정기상여가 들어가는지, 월세 세액공제 한도(2026년 1,000만원, 2027년 1,400만원)가 맞는지
 * - 손익분기 월세를 다시 넣으면 전세와 비용이 같은지
 * - 본문에 적은 금액이 계산과 같은지, 공식 자료 링크가 있고 눌러도 이동하지 않는 링크가 없는지
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calcOvertimePay } from "../public/scripts/overtime-pay-core.js";
import { RENT_CREDITS, compareJeonseWolse, yearlyRentCredit } from "../public/scripts/jeonse-vs-wolse-core.js";

const near = (name, actual, expected, gap = 1) => assert.ok(Math.abs(actual - expected) <= gap, `${name}: ${actual} (기대 ${expected})`);
const html = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
const has = (slug, ...texts) => texts.forEach((text) => assert.ok(html(slug).includes(text), `${slug}: 없음 "${text}"`));

// 야근수당
const ot = (input) => calcOvertimePay({ basePay: 3_000_000, overtimeHours: 20, ...input });
near("기본급만", ot({}).totalGross, 430_622);
near("고정수당 20만", ot({ fixedAllowance: 200_000 }).totalGross, 459_330);
near("고정수당 + 상여 600만", ot({ fixedAllowance: 200_000, annualBonus: 6_000_000 }).totalGross, 531_100);
near("야간 겹침 2배", ot({ nightHours: 20 }).totalGross, 574_163);
near("휴일 이틀 8시간", ot({ overtimeHours: 0, holidayUnder8: 16 }).totalGross, 344_498);
near("휴일 8시간 초과", ot({ overtimeHours: 0, holidayOver8: 2 }).totalGross, 57_416);
near("5인 미만은 가산 없음", ot({ nightHours: 20, isUnder5: true }).totalGross, 287_081);
assert.equal(ot({ overtimeHours: 60 }).weeklyOvertimeWarning, true);
assert.equal(ot({ overtimeHours: 60, isUnder5: true }).weeklyOvertimeWarning, false);

assert.notEqual(ot({ year: "2027" }).totalNet, ot({ year: "2026" }).totalNet, "세후 금액에 보험료율 연도가 반영되지 않음");

// 월세 세액공제
near("월 80만 17%", yearlyRentCredit(800_000, RENT_CREDITS.y27r17), 1_632_000);
near("2026년 한도", yearlyRentCredit(1_200_000, RENT_CREDITS.y26r17), 1_700_000);
near("2027년 한도", yearlyRentCredit(1_200_000, RENT_CREDITS.y27r17), 2_380_000);
const base = { jeonseDeposit: 3e8, jeonseLoan: 2e8, loanRate: 4, wolseDeposit: 5e7, rent: 800_000, returnRate: 3, months: 24 };
near("공제 넣은 차이", compareJeonseWolse({ ...base, credit: RENT_CREDITS.y27r17 }).diff, 3_064_000);
near("보증료 더하기", compareJeonseWolse({ ...base, guaranteeFee: 500_000 }).jeonseTotal, 22_500_000);
for (const [key, credit] of Object.entries(RENT_CREDITS)) {
  for (const jeonseDeposit of [3e8, 6e8, 9e8]) {
    const { breakevenRent } = compareJeonseWolse({ ...base, jeonseDeposit, credit });
    near(`손익분기 ${key} ${jeonseDeposit}`, compareJeonseWolse({ ...base, jeonseDeposit, credit, rent: breakevenRent }).diff, 0);
  }
}

// 본문 금액
has("overtime-pay-calculator", "14,354원", "17,703원", "430,622원", "531,100원", "재직자에게만 주는 상여금도 통상임금인가요?");
has("jeonse-vs-wolse-calculator", "953,815원", "2,380,000원", "1,001,667원", "약 326만원", "약 306만원");
has("real-estate-acquisition-tax", "생애최초 (최대 200만원)", "0원</td>", "세율 8%, 5,040만원", "세율 12%, 7,440만원", "화성 동탄, 구리");
// 생애최초 감면: 2027년 취득분부터 40세 미만 300만원, 오피스텔 포함 (의안 2224184, 2026-12-29 본회의 통과)
has("real-estate-acquisition-tax", "2027년부터 40세 미만 생애최초 (최대 300만원)", "2027년 1월 1일 이후 취득", "2026년 12월 29일 국회 본회의를 통과", "오피스텔도 생애최초 감면을 받을 수 있나요?");
assert.ok(!html("real-estate-acquisition-tax").includes("본회의 통과를 확인하지 못했"), "취득세: 본회의 통과 전 문구가 남음");
const reliefTable = html("real-estate-acquisition-tax").match(/id="reatReliefTable"[\s\S]*?<\/table>/)[0];
const reliefCells = [...reliefTable.matchAll(/<tr[^>]*>((?:\s*<td[^>]*>[^<]*<\/td>)+)\s*<\/tr>/g)].map((row) => [...row[1].matchAll(/<td[^>]*>([^<]*)</g)].map((cell) => cell[1]));
assert.deepEqual(reliefCells.slice(1, 3), [["3억원", "300만원", "100만원", "0원", "0원"], ["5억원", "500만원", "300만원", "200만원", "0원"]], "취득세 감면표 금액");
const CHECKED_AT = { "real-estate-acquisition-tax": "2026-12-30" };
for (const slug of ["overtime-pay-calculator", "jeonse-vs-wolse-calculator", "real-estate-acquisition-tax", "capital-gains-tax-calculator", "apt-cheonyak-gajum-calculator"]) {
  has(slug, 'id="sources"', "기준을 확인한 공식 자료", `확인한 날: ${CHECKED_AT[slug] ?? "2026-12-27"}`);
  assert.ok(!html(slug).includes('href="#"'), `${slug}: 이동하지 않는 링크`);
}
console.log("핵심 계산기 본문 보강 검사 통과");
