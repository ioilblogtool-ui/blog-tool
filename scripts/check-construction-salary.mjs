// 건설사 연봉 리포트: 고정 문구가 자료와 같은지, 성과급을 두 번 더한 옛 추정값이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-construction-salary.mjs
import { existsSync, readFileSync } from "node:fs";
import * as d from "../src/data/constructionSalaryBonusComparison2026.ts";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = "dist/reports/construction-salary-bonus-comparison-2026/index.html";
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const page = readFileSync(path, "utf8");
const descending = (list) => list.every((v, i) => i === 0 || list[i - 1] >= v);
const num = (n) => n.toLocaleString("ko-KR");

// 1. 순위와 문구에 쓴 순서. 평균은 따로 보도된 금액(9,922만 원)과 같아야 한다
expect(d.PAY_AVG === 9_922, `9곳 평균 ${d.PAY_AVG}`);
expect(descending(d.PAY_ROWS.map((r) => r.y2025)), "평균 연봉 순서");
expect(d.PAY_ROWS.slice(0, 3).map((r) => r.name).join() === "현대건설,GS건설,현대엔지니어링", "상위 3곳");
expect(Math.max(...d.PAY_ROWS.map(d.payChange)) === d.payChange(d.payOf("GS건설")), "GS건설이 가장 많이 오름");
expect(d.SAMSUNG_CNT.y2025 > d.PAY_ROWS[0].y2025 && d.SAMSUNG_ENA.y2025 > d.PAY_ROWS[0].y2025, "삼성 두 회사가 더 높다는 문구");
expect(descending(d.HYUNDAI_BONUS.map((r) => r.rate)), "현대건설 직군 순서");
expect(descending(d.STAFF_ROWS.map((r) => r.years)), "근속연수 순서");
expect(d.STAFF_ROWS.reduce((sum, r) => sum + r.staff, 0) === d.STAFF_TOTAL.h2026, "직원 수 합계");

// 2. 표의 금액이 화면에 있다
for (const row of d.PAY_ROWS) expect(page.includes(row.name) && page.includes(`${num(row.y2025)}만`), `${row.name} 연봉`);
for (const row of d.CALC_ROWS) {
  const gross = d.bonusMan(d.CSB_DEFAULT_SALARY, row.rate, row.cash);
  const net = d.bonusNetMan(d.CSB_DEFAULT_SALARY, row.rate, row.cash);
  expect(net > gross * 0.5 && net < gross, `${row.name} 세후 ${net}/${gross}`);
  expect(page.includes(`data-csb-rate="${row.rate}"`) && page.includes(`${num(gross)}만 원`) && page.includes(`${num(net)}만 원`), `${row.name} 성과급`);
}

// 3. 등록 정보와 옛 추정값
const meta = readFileSync("src/data/reports.ts", "utf8").split(`slug: "${d.CSB_META.slug}"`)[1].split('slug: "')[0];
expect(meta.includes(`title: "${d.CSB_META.title}"`), "제목이 등록 정보와 다름");
expect(d.CSB_META.title.length <= 50 && d.CSB_META.description.length >= 80 && d.CSB_META.description.length <= 120, `설명 ${d.CSB_META.description.length}자`);
for (const old of ["총보상", "과장급", "시나리오", "교차 참고", "2026년 3월 기준"]) expect(!(page + meta).includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(`❌ 건설사 연봉 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log("✅ 건설사 연봉: 자료와 문구 일치");
