// 보험사 연봉 리포트: 고정 문구가 자료와 같은지, 성과급을 두 번 더한 옛 추정값이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-insurance-salary.mjs
import { existsSync, readFileSync } from "node:fs";
import * as d from "../src/data/insuranceSalaryBonusComparison2026.ts";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = "dist/reports/insurance-salary-bonus-comparison-2026/index.html";
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const page = readFileSync(path, "utf8");
const descending = (list) => list.every((v, i) => i === 0 || list[i - 1] >= v);
const num = (n) => n.toLocaleString("ko-KR");

// 1. 순위와 문구에 쓴 순서
expect(descending(d.PAY_ROWS.map((r) => r.y2025)), "평균 연봉 순서");
expect(d.PAY_ROWS.slice(0, 4).map((r) => r.name).join() === "코리안리,삼성화재,삼성생명,메리츠화재", "상위 4곳");
expect(descending(d.BONUS_ROWS.map((r) => r.rate)) && d.BONUS_ROWS.at(-1).name === "현대해상", "성과급 순서");
expect(descending(d.HALF_ROWS.map((r) => r.h2026)), "상반기 순서");
expect(descending(d.GENDER_ROWS.map((r) => r.male)), "남녀 표 순서");
const changes = d.PAY_ROWS.map(d.payChange);
expect(Math.max(...changes) === d.ISB_NOTES.dbRise && d.ISB_NOTES.dbRise === 1_400, "DB손해보험이 가장 많이 오름");
expect(Math.min(...changes) === -d.ISB_NOTES.hyundaiDrop && d.ISB_NOTES.hyundaiDrop === 800, "현대해상이 가장 많이 줄어듦");
expect(d.LIFE_AVG > d.NONLIFE_AVG && d.payOf("삼성화재") > d.payOf("롯데손해보험") * 2, "생명보험·손해보험 비교 문구");

// 2. 표의 금액이 화면에 있다
for (const row of d.PAY_ROWS) expect(page.includes(row.name) && page.includes(`${num(row.y2025)}만`), `${row.name} 연봉`);
for (const row of d.BONUS_ROWS) expect(page.includes(`data-isb-rate="${row.rate}"`), `${row.name} 성과급`);
const half = d.bonusNetMan(d.ISB_DEFAULT_SALARY, 50);
expect(half > 1_700 && half < 3_500 && page.includes(`${num(half)}만 원`), "성과급 세후 예시");

// 3. 등록 정보와 옛 추정값
const meta = readFileSync("src/data/reports.ts", "utf8").split(`slug: "${d.ISB_META.slug}"`)[1].split('slug: "')[0];
expect(meta.includes(`title: "${d.ISB_META.title}"`), "제목이 등록 정보와 다름");
expect(d.ISB_META.title.length <= 50 && d.ISB_META.description.length >= 80 && d.ISB_META.description.length <= 120, `설명 ${d.ISB_META.description.length}자`);
for (const old of ["총보상", "과장급", "시나리오", "교차 참고", "2026년 3월 기준"]) expect(!(page + meta).includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(`❌ 보험사 연봉 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log("✅ 보험사 연봉: 자료와 문구 일치");
