// 한국은행 기준금리 자료와 기준금리를 쓰는 화면 3개를 검사한다. (빌드 후 실행)   node scripts/check-base-rate.mjs
import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { BASE_RATE_CHANGES, BASE_RATE_CHANGE_TEXT, BASE_RATE_CHECKED_AT, BASE_RATE_LABEL } from "../src/data/baseRate.ts";
import { checkRates, parseRates, render } from "./update-base-rate.mjs";

checkRates(BASE_RATE_CHANGES, BASE_RATE_CHECKED_AT);

// 표 읽기
const row = (y, d, r) => `<tr>\n<td class="fb">${y}</td>\n<td>${d}</td>\n<td>${r}</td>\n</tr>`;
const table = (rows) => `<table class="fixed">\n<caption>한국은행 기준금리 추이</caption><thead><tr><th colspan="2">변경일자</th><th>기준금리</th></tr></thead><tbody>${rows}</tbody></table>`;
assert.deepEqual(parseRates(table(row(2026, "11월 26일", "3.25") + row(2026, "08월 27일", "3.00"))), [["2026-08-27", 3], ["2026-11-26", 3.25]]);
assert.throws(() => parseRates("<p>점검 중</p>"), /표를 찾지/);
assert.throws(() => parseRates(table(row(2026, "11월 26일", "-"))), /읽지 못함/);

// 이상하면 저장하지 않고 멈춘다
const good = BASE_RATE_CHANGES.slice(-4);
assert.throws(() => checkRates(good.slice(1), "2027-01-15"), /3개뿐/);
assert.throws(() => checkRates([...good, ["2027-01-14", 33.5]], "2027-01-15"), /이상함/);
assert.throws(() => checkRates([...good, ["2027-01-14", 4.5]], "2027-01-15"), /변경 폭/);
assert.throws(() => checkRates([...good, ["2027-01-14", 3.5]], "2027-01-13"), /오지 않은/);
assert.throws(() => checkRates(good, "2027-01-15", [...good, ["2027-01-14", 3.5]]), /받은 표에 없음/);

// 다음 결정 뒤를 가정: 인상, 인하, 동결, 상한 10%
const known = BASE_RATE_CHANGES.filter(([date]) => date <= "2026-11-26");
async function assume(rows, today) {
  const dir = mkdtempSync(join(tmpdir(), "base-rate-"));
  try {
    writeFileSync(join(dir, "package.json"), '{"type":"module"}');
    writeFileSync(join(dir, "baseRate.ts"), render(rows, today));
    for (const name of ["jeonwolseConversion", "loanInterestRateChangeCalculator"]) copyFileSync(`src/data/${name}.ts`, join(dir, `${name}.ts`));
    const load = (name) => import(pathToFileURL(join(dir, `${name}.ts`)).href);
    return { ...(await load("jeonwolseConversion")), ...(await load("loanInterestRateChangeCalculator")) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const up = await assume([...known, ["2027-01-14", 3.5]], "2027-01-15");
assert.ok(up.JWC_PAGE_META.title.includes("5.50%") && up.JWC_PAGE_META.title.length <= 50);
assert.deepEqual([up.JWC_RULES.baseRate, up.JWC_RULES.legalCapRate, up.JWC_DEFAULT_INPUT.customRate], [0.035, 0.055, 0.055]);
assert.ok(up.JWC_FAQ[0].answer.includes("2027년 1월 14일부터 3.50%이므로 지금 상한은 연 5.50%입니다. 보증금 1억 원을 월세로 돌리면 월 45만 8,333원이"));
assert.deepEqual(up.LIRC_BASE_RATE.lastChange, { date: "2027-01-14", from: 3.25, to: 3.5, action: "인상" });
assert.equal(up.LIRC_BASE_RATE.lastReviewedMeeting, "2027-01-14");
const down = await assume([...known, ["2027-01-14", 3]], "2027-01-15");
assert.ok(down.LIRC_INTRO.at(-1).startsWith("한국은행 기준금리는 2027년 1월 14일에 3.25%에서 3.00%로 내렸지만,"));
assert.ok(down.jwcRentExample(130).endsWith("5.20%로 상한을 넘습니다"));
assert.equal(down.LIRC_BASE_RATE.lastChange.action, "인하");
const hold = await assume(known, "2027-01-15");
assert.deepEqual([hold.LIRC_BASE_RATE.current, hold.LIRC_BASE_RATE.lastReviewedMeeting], [3.25, "2027-01-14"]);
const sameDay = await assume(known, "2027-01-14"); // 회의 날 아침에는 결과가 없을 수 있다
assert.equal(sameDay.LIRC_BASE_RATE.lastReviewedMeeting, "2026-11-26");
assert.equal((await assume([...known, ["2027-01-14", 4.25], ["2027-02-25", 5.25], ["2027-04-09", 6.25], ["2027-05-27", 7.25], ["2027-07-15", 8.25]], "2027-07-16")).JWC_CAP_LABEL, "10.00%");

// 화면
const page = (path) => readFileSync(`dist/${path}/index.html`, "utf8").replace(/<!-- -->/g, "");
const jwc = page("tools/jeonwolse-conversion");
assert.match(jwc, new RegExp(`id="jwcBaseRate"[^>]*value="${BASE_RATE_LABEL.slice(0, -1)}"`));
assert.ok(jwc.includes(`기준금리가 ${BASE_RATE_CHANGE_TEXT}고`), "전월세 전환율: 최근 변경 문장 없음");
assert.ok(page("tools/loan-interest-rate-change-calculator").includes(`연 ${BASE_RATE_LABEL}`), "대출이자: 기준금리 없음");
assert.ok(page("reports/seoul-apartment-jeonse-report").includes(`기준금리는 ${BASE_RATE_CHANGE_TEXT}습니다`), "전세 리포트: 최근 변경 문장 없음");
console.log(`기준금리 검사 통과 (${BASE_RATE_LABEL}, ${BASE_RATE_CHECKED_AT} 확인)`);
