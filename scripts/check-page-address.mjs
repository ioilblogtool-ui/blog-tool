// 계산기 입력값이 주소로 새지 않는지 검사한다. (빌드 뒤 실행)
// 1) pageAddress 동작  2) 스크립트가 location·history 를 직접 쓰지 않음  3) 모든 페이지에서 외부 스크립트보다 먼저 실행됨
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const source = readFileSync("src/components/PageAddress.astro", "utf8").match(/<script is:inline>([\s\S]*?)<\/script>/)[1];

function open(address, state = null) {
  const listeners = {};
  const location = {};
  const go = (next) => {
    const url = new URL(next, location.href);
    for (const key of ["href", "search", "hash", "pathname"]) location[key] = url[key];
  };
  go(address);
  location.reload = () => {};
  const history = { state, replaceState(next, _, url) { this.state = next; go(url); } };
  const window = {};
  vm.runInNewContext(source, { window, location, history, URL, Set, Array, Object, addEventListener: (type, fn) => { listeners[type] = fn; } });
  return { page: window.pageAddress, location, history, go, listeners };
}

const SALARY = "https://bigyocalc.com/tools/salary/";
{
  const { page, location, history, go, listeners } = open(`${SALARY}?sal=77777777&utm_source=kakao#faq`);
  assert.equal(location.href, `${SALARY}?utm_source=kakao#faq`, "들어오자마자 입력값을 지우고 유입 표시는 남긴다");
  assert.equal(page.search, "?sal=77777777&utm_source=kakao", "스크립트는 입력값을 읽을 수 있다");
  page.replace("?sal=88888888");
  assert.equal(location.href, SALARY, "값을 바꿔도 주소창은 그대로");
  assert.equal(page.href, `${SALARY}?sal=88888888`, "공유 주소에는 담긴다");
  assert.equal(open(location.href, history.state).page.search, "?sal=88888888", "새로고침해도 남는다");
  assert.equal(open(SALARY).page.search, "", "새로 열면 비어 있다");
  go("#guide");
  history.state = null; // 목차를 누르면 새 방문 기록이 생긴다
  listeners.hashchange();
  assert.equal(page.href, `${SALARY}?sal=88888888#guide`);
  assert.equal(location.href, `${SALARY}#guide`);
  page.replace("/tools/salary/");
  assert.equal(page.href, SALARY, "초기화하면 공유 주소도 비운다");
  page.replace("?sal=1");
  page.reset();
  page.replace("?sal=2"); // 버튼을 누른 뒤 늦게 도는 저장이 값을 되살리지 않아야 한다
  assert.equal(open(location.href, history.state).page.search, "", "다시 열면 비어 있다");
}
for (const list of ["https://bigyocalc.com/tools/?q=%EC%97%B0%EB%B4%89", "https://bigyocalc.com/tools/welfare-benefit-eligibility/?v=2&hh=4"]) {
  const { page, location } = open(list);
  assert.equal(location.href, list, "목록 검색어와 복지 자격 계산기는 그대로 둔다");
  page.replace("?year=2027");
  assert.equal(location.search, "?year=2027");
}

const direct = /history\.(replace|push)State|\blocation\??\.search\b|\blocation\.href\b(?!\s*=[^=])|\blocation\.href\s*=\s*(window\.)?location\.pathname|\blocation\.(assign|replace)\((window\.)?location\.pathname/;
for (const name of readdirSync("public/scripts").filter((f) => f.endsWith(".js") && !f.startsWith("welfare-benefit-eligibility"))) {
  const line = readFileSync(join("public/scripts", name), "utf8").split("\n").findIndex((text) => direct.test(text));
  assert.equal(line, -1, `public/scripts/${name}:${line + 1}: location·history 대신 pageAddress 를 쓰세요 (src/components/PageAddress.astro)`);
}

let count = 0;
for (const page of readdirSync("dist", { recursive: true }).filter((f) => /(^|[\\/])index\.html$/.test(f))) {
  const html = readFileSync(join("dist", page), "utf8");
  if (!html.includes("<script")) continue;
  const helper = html.indexOf("window.pageAddress =");
  const others = ["<script async src=", "clarity.ms", "/scripts/"].map((text) => html.indexOf(text)).filter((at) => at >= 0);
  assert.ok(helper > 0 && others.every((at) => helper < at), `${page}: pageAddress 가 외부 스크립트보다 먼저 와야 함`);
  count++;
}
console.log(`통과: 페이지 ${count}개에서 입력값을 주소에 남기지 않음`);
