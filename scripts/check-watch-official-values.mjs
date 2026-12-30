// 확정 알림의 판정 규칙과, 감시하는 값이 사이트가 쓰는 값과 같은지 검사한다. 외부에 접속하지 않는다.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { UNEMPLOYMENT_BENEFIT_2026 } from "../src/data/unemploymentBenefitCalculator.ts";
import { PAYROLL_2026, PAYROLL_2027 } from "../public/scripts/payroll-estimate-2026-core.js";
import { UB_2027 } from "../public/scripts/unemployment-benefit-core.js";
import { Unreachable, WATCH_ITEMS, judge, main, notice, readArticle, readVersion } from "./watch-official-values.mjs";

const item = (id) => WATCH_ITEMS.find((entry) => entry.id === id);

// 1. 항목 설정
assert.equal(new Set(WATCH_ITEMS.map((entry) => entry.id)).size, WATCH_ITEMS.length);
for (const entry of WATCH_ITEMS) {
  assert.ok(entry.article ? entry.expect && !entry.since : /^\d{8}$/.test(entry.since), entry.id);
  for (const path of entry.pages) assert.ok(existsSync(`src/pages${path.slice(0, -1)}.astro`), `없는 페이지: ${path}`);
}

// 2. 사이트 값을 바꾸면 감시 기준도 함께 바꾸게 한다
const digits = (text) => Number(text.replace(/[^\d]/g, ""));
assert.equal(digits(item("unemployment-cap").expect.replace("만", "")) * 0.6, UNEMPLOYMENT_BENEFIT_2026.dailyCap);
// 공포 전이라 지금 조문은 아직 2026년 요율이다. 2027년 값은 알림 문구의 숫자와 맞춘다
const employmentWatch = item("employment-insurance-rate");
assert.equal(digits(employmentWatch.expect.split("1천분의")[1]) / 2000, PAYROLL_2026.employmentRate);
assert.ok(employmentWatch.note.includes(`${(PAYROLL_2027.employmentRate * 100).toFixed(1)}%(1천분의 ${PAYROLL_2027.employmentRate * 2000})`));
assert.ok(item("unemployment-cap").note.includes(`${UB_2027.dailyCap.toLocaleString("ko-KR")}원`));
assert.ok(Math.abs(digits(item("health-insurance-rate").expect.split("1만분의")[1]) / 20000 - PAYROLL_2026.healthRate) < 1e-9);

// 3. 화면 읽기와 판정
const law = (seq, date) => `<input  id="frm_lsiSeq" name="lsiSeq" value="${seq}" /><input  id="frm_efYd" name="efYd" value="${date}" />`;
const body = (won) => `<p>제45조(인용) 제68조에 따른다.</p><p><b>제68조(급여기초 임금일액의 상한액)</b> ① 임금일액이&nbsp;${won}을 초과하는 경우 &lt;개정 2025. 12. 23.&gt;</p><p>제69조(취업의 신고) 11만3500원</p>`;
assert.deepEqual(readVersion(law("288717", "20260918")), { seq: "288717", effective: "20260918" });
assert.deepEqual(readVersion('<input id="admRulSeq" value="21"/><input id="efYd" value="20260730"/>'), { seq: "21", effective: "20260730" });
assert.throws(() => readVersion("<html>점검 중</html>"));

const cap = item("unemployment-cap");
const before = readArticle(body("11만 3500원"), "제68조");
const after = readArticle(body("11만7600원"), "제68조");
assert.ok(before.startsWith("제68조(급여기초") && !before.includes("취업의 신고"));
assert.throws(() => readArticle("<p>제69조(취업의 신고)</p>", "제68조"));
const version = { seq: "1", effective: "20270101" };
assert.equal(judge(cap, version, before), false);
assert.equal(judge(cap, version, after), true); // 다음 조문에 옛 금액이 있어도 바뀐 것으로 본다
assert.equal(judge(item("public-pay"), { seq: "1", effective: "20261203" }, ""), false);
assert.equal(judge(item("public-pay"), version, ""), true);

// 4. 알림 문구
const [title, ...rest] = notice(cap, version, after).split("\n");
assert.equal(title, "[확정 알림] 실업급여 1일 상한액 (시행 2027-01-01)");
assert.ok(rest.join("\n").includes("11만7600원") && rest.join("\n").includes("/tools/unemployment-benefit-calculator/") && !rest.join("\n").includes("undefined"));
for (const entry of WATCH_ITEMS) assert.ok(!/undefined|null/.test(notice(entry, version, entry.article ? after : "")), entry.id);

// 5. 접속이 안 되면 멈추고 다른 서버에 넘긴다. 마지막 시도와 화면을 읽지 못한 경우만 실패로 끝낸다
const quiet = async (options) => {
  const { log, error } = console;
  console.log = console.error = () => {};
  try { return await main(undefined, options); } finally { Object.assign(console, { log, error }); }
};
const ok = async () => ({ version, article: "", changed: false });
let calls = 0;
const blocked = async () => { calls++; throw new Unreachable("fetch failed"); };
assert.deepEqual(await quiet({ read: ok }), { reached: true, failed: 0, changed: [], exitCode: 0 });
assert.deepEqual(await quiet({ read: blocked }), { reached: false, failed: 0, changed: [], exitCode: 0 });
assert.equal(calls, 1);
assert.equal((await quiet({ read: blocked, lastAttempt: true })).exitCode, 1);
const broken = await quiet({ read: async () => { throw new Error("제68조를 찾지 못함"); } });
assert.deepEqual([broken.reached, broken.failed, broken.exitCode], [true, WATCH_ITEMS.length, 1]);
console.log(`확정 알림 검사 통과: ${WATCH_ITEMS.length}개 항목`);
