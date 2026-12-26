// 외부 링크 점검의 판정 규칙을 검사한다. 외부에 접속하지 않는다.
import assert from "node:assert/strict";
import { classify, externalLinks, inspect, report } from "./find-broken-links.mjs";

// 1. 링크 고르기: 우리 사이트와 제휴 링크는 빼고, 같은 주소는 한 번만
const html = '<a href="https://a.kr/x?b=1&amp;c=2">1</a><a class="k" href="https://a.kr/x?b=1&amp;c=2">2</a><a href="/tools/salary/">3</a><a href="https://bigyocalc.com/">4</a><a href="https://link.coupang.com/a/x">5</a><a href="https://notcoupang.com/">6</a><link href="https://fonts.com/x"><a href="http://[bad">7</a>';
assert.deepEqual([...externalLinks(html)], ["https://a.kr/x?b=1&c=2", "https://notcoupang.com/"]);

// 2. 판정: 404·410·없는 주소만 깨진 것. 거부·시간 초과·서버 오류는 알 수 없음
const at = (status, finalUrl = "https://a.kr/x") => classify("https://a.kr/x", { status, finalUrl });
assert.deepEqual([200, 404, 410, 403, 429, 500, 503].map((s) => at(s)), ["ok", "gone", "gone", "unknown", "unknown", "unknown", "unknown"]);
assert.deepEqual(["ENOTFOUND", "TimeoutError", "ECONNRESET"].map((errorCode) => classify("https://a.kr/x", { errorCode })), ["gone", "unknown", "unknown"]);
assert.equal(classify("https://a.kr/", { status: 410, finalUrl: "https://a.kr/" }), "unknown"); // 해외 접속 차단
assert.equal(at(200, "https://a.kr/"), "home");
assert.equal(at(200, "https://noti.a.kr/"), "unknown"); // 잠시 점검 중
assert.equal(at(200, "https://a.kr/new/x"), "ok");
assert.equal(at(200, "https://a.kr/?id=3"), "ok");
assert.equal(classify("https://a.kr/", { status: 200, finalUrl: "https://a.kr/main.do" }), "ok");

// 3. 같은 사이트에는 한 번에 하나씩만 요청한다
let now = 0;
let most = 0;
const ask = async (url) => {
  most = Math.max(most, ++now);
  await new Promise((resolve) => setTimeout(resolve, 1));
  now--;
  return { status: url.endsWith("2") ? 404 : 200, finalUrl: url };
};
const results = await inspect(["https://a.kr/1", "https://a.kr/2", "https://a.kr/3"], { ask, pause: 0 });
assert.equal(most, 1);
assert.deepEqual([...results.values()].map((r) => r.kind), ["ok", "gone", "ok"]);

let asked = 0;
const dead = await inspect([1, 2, 3, 4, 5].map((n) => `https://b.kr/${n}`), { ask: async () => { asked++; return { errorCode: "TimeoutError" }; }, pause: 0 });
assert.equal(asked, 2); // 막힌 사이트는 두 번만 두드린다
assert.ok(dead.size === 5 && [...dead.values()].every((r) => r.kind === "unknown"));

// 4. 알림 글
const links = new Map([...results.keys()].map((url) => [url, new Set(["/tools/salary/"])]));
const [title, ...body] = report(links, results, "2027-01").split("\n");
assert.equal(title, "[링크 점검] 2027-01 깨진 외부 링크 1개");
assert.ok(body.join("\n").includes("응답 404: <https://a.kr/2>") && body.join("\n").includes("https://bigyocalc.com/tools/salary/") && !body.join("\n").includes("undefined"));
assert.equal(report(links, new Map([["https://a.kr/1", { status: 200, kind: "ok" }]]), "2027-01"), "");
console.log("외부 링크 점검 규칙 검사 통과");
