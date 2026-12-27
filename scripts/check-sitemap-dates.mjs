// 사이트맵 날짜 검사 도구(sitemap-dates.mjs)가 바뀐 본문만 골라내는지 확인한다.
import assert from "node:assert/strict";
import { changedPages, contentLines, staleDates } from "./sitemap-dates.mjs";

const page = (body, title = "제목") => `<html><head><title>${title}</title></head><body><header>메뉴</header><main>${body}</main><footer>아래</footer></body></html>`;
assert.deepEqual([...contentLines(page('<p>월 <strong>10</strong>만원</p><a href="/">링크</a><script>1</script><script type="application/json">{"rate":3}</script>'))], ["제목", "월 10 만원", '{"rate":3}']);

const changed = (before, after) => [...changedPages(new Map(Object.entries(before)), new Map(Object.entries(after))).keys()];
assert.deepEqual(changed({ "/tools/a/": page("<p>10원</p>") }, { "/tools/a/": page("<p>20원</p>") }), ["/tools/a/"], "숫자 하나만 바뀌어도 찾는다");
assert.deepEqual(changed({ "/tools/a/": page("<p>글</p>") }, { "/tools/a/": page('<div class="new"><p>글</p></div><script src="/x.js"></script>') }), [], "모양만 바뀐 것은 넘어간다");
assert.deepEqual(changed({ "/tools/a/": page('<a href="/b/">옛 이름</a>') }, { "/tools/a/": page('<a href="/b/">새 이름</a>') }), [], "링크 글자는 넘어간다");
assert.deepEqual(changed({}, { "/tools/new/": page("<p>글</p>") }), [], "새 페이지는 check-seo 가 본다");
const many = (text) => Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`/tools/${i}/`, page(`<p>${i}번 글</p><p>${text}</p>`)]));
assert.deepEqual(changed(many("공통 안내"), many("새 공통 안내")), [], "여러 페이지의 공통 문구는 넘어간다");
const added = (text) => changed({ "/tools/a/": page("<p>글</p>") }, { "/tools/a/": page(`<p>글</p><p>${text}</p>`) }).length;
assert.equal(added('세금은 <a href="/b/">계산기</a>에서 확인하세요.'), 0, "안내 문장 하나를 더한 것은 넘어간다");
assert.equal(added("한도는 400만 원입니다."), 1, "숫자가 있으면 한 줄이라도 찾는다");
assert.deepEqual(changed({ "/tools/": page("<p>10개</p>") }, { "/tools/": page("<p>11개</p>") }), [], "목록 페이지는 보지 않는다");

const xml = (date) => `<url><loc>https://bigyocalc.com/a/</loc>${date && `<lastmod>${date}</lastmod>`}</url>`;
const stale = (before, after, today = "2026-12-27") => staleDates(new Map([["/a/", ["글"]]]), xml(before), xml(after), today).length;
assert.equal(stale("2026-12-20", "2026-12-20"), 1, "날짜가 그대로");
assert.equal(stale("", ""), 1, "날짜가 없음");
assert.equal(stale("2026-12-20", "2026-12-26"), 0, "날짜를 고침");
assert.equal(stale("2026-12-27", "2026-12-27"), 0, "오늘 이미 알림");
console.log("통과: 사이트맵 날짜 검사 도구");
