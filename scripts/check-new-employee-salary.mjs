// 신입 초봉 리포트: 공시 금액과 문구가 맞는지, 월 실수령이 2026년 요율 계산과 같은지, 근거 없는 옛 금액이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-new-employee-salary.mjs
import { existsSync, readFileSync } from "node:fs";
import * as d from "../src/data/newEmployeeSalary2026.ts";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = "dist/reports/new-employee-salary-2026/index.html";
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const page = readFileSync(path, "utf8");
const num = (n) => Math.round(n).toLocaleString("ko-KR");
const descending = (list) => list.every((v, i) => i === 0 || list[i - 1] >= v);

// 1. 공공기관 공시. 공기업 평균은 알리오 통계(43,467천 원)와 같아야 한다
expect(d.PUBLIC_COUNT === 353 && d.STATE_ROWS.length === 30, `기관 수 ${d.PUBLIC_COUNT}/${d.STATE_ROWS.length}`);
expect(d.STATE_AVG === 4_347 && d.PUBLIC_AVG === 4_021, `평균 ${d.STATE_AVG}/${d.PUBLIC_AVG}`);
expect(descending(d.PUBLIC_STARTING_PAY.map((r) => r[2])), "공공기관 순서");
expect(d.PUBLIC_STARTING_PAY.every((r) => r[2] > 2_500 && r[2] < 6_500 && r[3] > 2_500 && r[3] < 6_500), "공공기관 금액 범위");
expect(new Set(d.PUBLIC_STARTING_PAY.map((r) => r[0])).size === d.PUBLIC_COUNT, "기관 이름 중복");
for (const [name, y2025, y2026] of [["IBK기업은행", 5820, 6022], ["한국도로공사", 4237, 4385], ["한국철도공사(코레일)", 3917, 4051]]) {
  const row = d.publicOf(name);
  expect(row?.[2] === y2025 && row?.[3] === y2026, `${name} 공시 금액`);
}
for (const row of [...d.STATE_ROWS, ...d.PUBLIC_STARTING_PAY.slice(0, d.PUBLIC_SHOWN)]) expect(page.includes(row[0]) && page.includes(`${num(row[2])}만`), `${row[0]} 화면 표시`);

// 2. 민간기업
expect(descending(d.COMPANY_ROWS.map((r) => r.pay)), "민간기업 순서");
expect(d.COMPANY_ROWS.filter((r) => r.pay >= 5_000 && r.pay < 6_000).length > d.COMPANY_ROWS.length / 2, "대부분 5,000만 원대라는 제목");
for (const row of d.COMPANY_ROWS) expect(page.includes(row.name) && page.includes(`${num(row.pay)}만`) && page.includes(row.when), `${row.name} 화면 표시`);

// 3. 월 실수령: 설계 문서의 손 검산 값(만 원)과 9급 금액
for (const [annual, net] of Object.entries({ 3000: 224, 3500: 259, 4000: 291, 4500: 323, 5000: 355, 5500: 387, 6000: 419, 7000: 482, 8000: 540 })) {
  const row = d.NES_NET_ROWS.find((r) => r.annualMan === Number(annual));
  expect(Math.round(row.monthlyNet / 10_000) === net && d.monthlyNetMan(Number(annual)) === net, `${annual}만 원 실수령`);
  expect(page.includes(`${num(row.monthlyNet)}원`), `표에 ${annual}만 원 실수령 없음`);
}
const row6000 = d.NES_NET_ROWS.find((r) => r.annualMan === 6000);
expect([row6000.insuranceTotal, row6000.tax, Math.round(row6000.monthlyNet)].join() === "466430,344750,4188820", "6,000만 원 공제 금액");
expect(d.GRADE9_YEAR === 3_296 && d.GRADE9_NET === 236, `9급 ${d.GRADE9_YEAR}/${d.GRADE9_NET}`);

// 4. 등록 정보와 옛 추정값
const meta = readFileSync("src/data/reports.ts", "utf8").split(`slug: "${d.NES_META.slug}"`)[1].split('slug: "')[0];
expect(meta.includes(`title: "${d.NES_META.title}"`), "제목이 등록 정보와 다름");
expect(d.NES_META.title.length <= 50 && d.NES_META.description.length >= 80 && d.NES_META.description.length <= 120, `제목 ${d.NES_META.title.length}자, 설명 ${d.NES_META.description.length}자`);
for (const old of ["블라인드", "잡플래닛", "영끌", "ASML", "총보상", "70개 기업", "티어 보드", "NaN", "undefined"]) expect(!(page + meta).includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(`❌ 신입 초봉 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log("✅ 신입 초봉: 공시 금액·월 실수령·화면 표시 일치");
