// IndexNow 키 파일과 주소 확인 규칙 검사. 외부로 보내지 않는다.
import { existsSync, readFileSync } from "node:fs";
import { KEY, payload, toUrls } from "./indexnow.mjs";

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

if (errors.length) {
  console.error(`IndexNow 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("IndexNow 검사 통과");
