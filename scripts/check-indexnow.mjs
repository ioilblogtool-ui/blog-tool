// IndexNow 키 파일과 주소 확인 규칙 검사. 외부로 보내지 않는다.
import { existsSync, readFileSync } from "node:fs";
import { KEY, changedEntries, isDeployed, payload, sitemapEntries, toUrls } from "./indexnow.mjs";

const errors = [];
const check = (name, ok) => { if (!ok) errors.push(name); };
const fails = (arg) => { try { toUrls([arg]); return false; } catch { return true; } };

check("키 형식", /^[a-zA-Z0-9-]{8,128}$/.test(KEY));
for (const file of [`public/${KEY}.txt`, `dist/${KEY}.txt`]) {
  if (file.startsWith("dist") && !existsSync("dist")) continue;
  check(`${file} 내용이 키와 같음`, existsSync(file) && readFileSync(file, "utf8") === KEY);
}
check("경로를 전체 주소로 바꾸고 중복 제거", JSON.stringify(toUrls(["/tools/salary/", "https://bigyocalc.com/tools/salary/"])) === '["https://bigyocalc.com/tools/salary/"]');
for (const bad of ["https://example.com/", "//example.com/", "http://bigyocalc.com/", "/tools/salary", "/tools/salary/?a=1", "/tools/salary/#a"]) check(`거절: ${bad}`, fails(bad));
check("키 위치", payload([]).keyLocation === `https://bigyocalc.com/${KEY}.txt`);

// 자동 알림: 새 주소와 lastmod 가 늦어진 주소만 고른다
const xml = (rows) => `<urlset>${rows.map(([url, date]) => `<url>\n<loc>${url}</loc>${date ? `\n<lastmod>${date}</lastmod>` : ""}\n</url>`).join("")}</urlset>`;
const before = xml([["a"], ["b", "2026-12-01"], ["c", "2026-12-20"], ["gone", "2026-12-01"]]);
const after = xml([["a"], ["b", "2026-12-26"], ["c", "2026-12-20"], ["new", "2026-12-26"], ["new2"]]);
const changed = changedEntries(before, after);
check("바뀐 주소만 고름", [...changed.keys()].join() === "b,new,new2");
check("바뀐 것이 없으면 비어 있음", changedEntries(after, after).size === 0);
check("날짜가 앞으로 돌아가면 알리지 않음", changedEntries(after, xml([["b", "2026-12-01"]])).size === 0);
check("옛 사이트맵이 비면 멈춤", (() => { try { changedEntries("", after); return false; } catch { return true; } })());
check("배포 전에는 기다림", !isDeployed(changed, before));
check("배포 뒤에는 보냄", isDeployed(changed, after));
check("뒤이은 배포로 날짜가 더 늦어도 보냄", isDeployed(changed, xml([["b", "2026-12-27"], ["new", "2026-12-26"], ["new2"]])));
check("실제 sitemap 을 읽음", sitemapEntries(readFileSync("public/sitemap.xml", "utf8")).size > 300);

if (errors.length) {
  console.error(`IndexNow 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("IndexNow 검사 통과");
