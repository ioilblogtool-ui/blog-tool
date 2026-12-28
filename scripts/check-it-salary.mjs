// IT 기업 연봉 리포트: 공시 금액·순위·문구가 맞는지, 근거 없는 옛 초봉이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-it-salary.mjs
import { existsSync, readFileSync } from "node:fs";
import * as d from "../src/data/itSalaryTop10.ts";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = "dist/reports/it-salary-top10/index.html";
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const page = readFileSync(path, "utf8");
const num = (n) => n.toLocaleString("ko-KR");
const descending = (list) => list.every((v, i) => i === 0 || list[i - 1] >= v);

// 1. 사업보고서 합계 행(만 원): 2025년, 2024년, 직원 수
expect(d.IT_PAY.length === 28 && new Set(d.IT_PAY.map((r) => r[0])).size === 28, `회사 수 ${d.IT_PAY.length}`);
expect(descending(d.IT_PAY.map((r) => r[2])), "평균 연봉 순서");
for (const [name, y2025, y2024, people] of [
  ["SK텔레콤", 16300, 16100, 5316], ["네이버", 14600, 12900, 5047], ["삼성SDS", 13800, 13400, 11219], ["크래프톤", 12900, 10900, 2118],
  ["KT", 11800, 11000, 14701], ["카카오", 10900, 10200, 3922], ["현대오토에버", 9900, 10100, 5753], ["네오위즈", 8800, 8200, 899],
]) {
  const row = d.payOf(name);
  expect(row?.[2] === y2025 && row?.[3] === y2024 && row?.[5] === people, `${name} 공시 금액`);
}
for (const row of d.IT_PAY) {
  expect(d.CATEGORIES.includes(row[1]) && row[2] > 5_000 && row[2] < 20_000 && /^2026\d{10}$/.test(row[6]), `${row[0]} 데이터`);
  expect(page.includes(row[6]) && page.includes(`${num(row[2])}만`) && page.includes(`직원 ${num(row[5])}명`), `${row[0]} 화면 표시`);
}
expect(d.rankOf(d.payOf("LG유플러스")[2]) === d.rankOf(d.payOf("엔씨소프트")[2]), "금액이 같으면 같은 순위");
expect(d.OVER_100M === 12 && page.includes("12곳이 평균 1억 원 이상"), `1억 원 이상 ${d.OVER_100M}곳`);

// 2. 신입 초봉과 월 실수령(만 원, 다른 리포트에서 손으로 검산한 값)
expect(descending(d.STARTER_ROWS.map((r) => r.pay)), "초봉 순서");
for (const row of d.STARTER_ROWS) expect(page.includes(row.name) && page.includes(`${num(row.pay)}만`) && page.includes(row.when), `${row.name} 초봉 표시`);
for (const [annual, net] of [[5000, 355], [5500, 387], [6000, 419], [8000, 540]]) expect(d.monthlyNetMan(annual) === net, `${annual}만 원 실수령`);

// 3. 등록 정보와 옛 추정값
const meta = readFileSync("src/data/reports.ts", "utf8").split(`slug: "${d.ISR_META.slug}"`)[1].split('slug: "')[0];
expect(meta.includes(`title: "${d.ISR_META.title}"`), "제목이 등록 정보와 다름");
expect(d.ISR_META.title.length <= 50 && d.ISR_META.description.length >= 80 && d.ISR_META.description.length <= 120, `제목 ${d.ISR_META.title.length}자, 설명 ${d.ISR_META.description.length}자`);
for (const old of ["블라인드", "잡플래닛", "영끌", "복지 점수", "기본급 7,000", "TOP 10", "_BOOK", "NaN", "undefined"]) {
  const body = page.split("<main")[1].split("</main>")[0];
  expect(!(body + meta).includes(old), `옛 문구 남음: ${old}`);
}

if (errors.length) { console.error(`❌ IT 기업 연봉 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log("✅ IT 기업 연봉: 공시 금액·순위·화면 표시 일치");
