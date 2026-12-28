// SI 기업 연봉 리포트: 공시 금액이 IT 기업 연봉 순위와 같은지, 화면·문구가 맞는지, 옛 추정값이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-it-si-sm-salary.mjs
import { existsSync, readFileSync } from "node:fs";
import * as d from "../src/data/itSiSmSalaryComparison2026.ts";
import { IT_PAY } from "../src/data/itCompanyPay2025.ts";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = "dist/reports/it-si-sm-salary-comparison-2026/index.html";
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const body = readFileSync(path, "utf8").split("<main")[1].split("</main>")[0];
const num = (n) => n.toLocaleString("ko-KR");

// 1. 공시 금액. 두 리포트에 함께 나오는 회사는 금액·근속·직원 수·접수번호가 같아야 한다
expect(d.SI_COMPANIES.length === 10, `회사 수 ${d.SI_COMPANIES.length}`);
expect(d.SI_COMPANIES.every((row, i) => i === 0 || d.SI_COMPANIES[i - 1].pay[0] >= row.pay[0]), "평균 연봉 순서");
let shared = 0;
for (const row of d.SI_COMPANIES) {
  const other = IT_PAY.find((r) => r[0] === row.name);
  if (other) {
    shared += 1;
    expect([row.pay[0], row.pay[1], row.tenure, row.people, row.rcpNo].join() === [...other.slice(2)].join(), `${row.name}: IT 기업 연봉 순위와 다름`);
  }
  expect(body.includes(row.rcpNo) && row.pay.every((pay) => body.includes(`${num(pay)}만`)) && body.includes(`${num(row.people)}명`), `${row.name} 급여 표시`);
  expect(row.profit.every((profit) => body.includes(`${num(profit)}억`)), `${row.name} 영업이익 표시`);
}
expect(shared === 6, `함께 나오는 회사 ${shared}곳`);
for (const [name, y2025, y2023] of [["한화시스템", 10800, 9200], ["DB", 9088, 7988], ["미라콤아이앤씨", 8900, 8400], ["아이티센엔텍", 6621, 5977]]) {
  const row = d.siOf(name);
  expect(row.pay[0] === y2025 && row.pay[2] === y2023, `${name} 공시 금액`);
}
expect(d.OVER_100M === 4 && body.includes("10곳 중 4곳이 평균 1억 원 이상"), `1억 원 이상 ${d.OVER_100M}곳`);

// 2. SI와 SM, 신입 초봉, 월 실수령
expect([d.LOTTE_SI.men, d.LOTTE_SI.women, d.LOTTE_SM.men, d.LOTTE_SM.women].join() === "9100,7800,8200,7400", "롯데이노베이트 SI·SM 금액");
expect(body.includes("SI가 SM보다 400만 원~900만 원 높습니다"), "SI·SM 차이 제목");
expect(d.monthlyNetMan(7000) === 482 && d.monthlyNetMan(5000) === 355, "월 실수령");

// 3. 본문의 실적 설명이 데이터와 맞는지
const [auto, hanwha] = ["현대오토에버", "한화시스템"].map(d.siOf);
expect(auto.profit[0] > auto.profit[1] && auto.pay[0] < auto.pay[1] && hanwha.profit[0] < hanwha.profit[1] && hanwha.pay[0] > hanwha.pay[1], "실적과 급여 설명");

// 4. 등록 정보와 옛 추정값
const meta = readFileSync("src/data/reports.ts", "utf8").split(`slug: "${d.SI_META.slug}"`)[1].split('slug: "')[0];
expect(meta.includes(`title: "${d.SI_META.title}"`), "제목이 등록 정보와 다름");
expect(d.SI_META.title.length <= 50 && d.SI_META.description.length >= 80 && d.SI_META.description.length <= 120, `제목 ${d.SI_META.title.length}자, 설명 ${d.SI_META.description.length}자`);
for (const old of ["블라인드", "잡플래닛", "체감", "벤치마크", "13,200", "11,800만", "NaN", "undefined"]) expect(!(body + meta).includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(`❌ SI 기업 연봉 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log("✅ SI 기업 연봉: 공시 금액·두 리포트 일치·화면 표시 정상");
