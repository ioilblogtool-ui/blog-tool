// 간호사 연봉 리포트·계산기: 고정 문구가 자료와 같은지, 옛 추정값이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-nurse-salary.mjs
import { existsSync, readFileSync } from "node:fs";
import * as d from "../src/data/nurseSalary2026.ts";
import { NSC_META, NSC_OPTIONS } from "../src/data/nurseSalaryCalculator.ts";
import { OTHER_JOBS_2023 } from "../src/data/doctorSalary2026.ts";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const read = (path) => {
  if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
  return readFileSync(path, "utf8").replace(/&nbsp;|\u00a0/g, " ");
};
const report = read("dist/reports/nurse-salary-2026/index.html");
const tool = read("dist/tools/nurse-salary-calculator/index.html");
const descending = (list) => list.every((v, i) => i === 0 || list[i - 1] >= v);

// 1. 평균: 의사 리포트와 같은 값, 고용노동부 월급 × 12
expect(OTHER_JOBS_2023.find((j) => j.name === "간호사").annual === d.NURSE_AVG_2023, "의사 리포트의 간호사 평균과 다름");
expect(d.NURSE_2025.annual === 5_392 && d.NURSE_2025.monthly === 449, "2025년 간호사 월급");

// 2. 제목에 쓴 순서: 큰 병원 초봉, 병원 종류별 연봉과 이직률, 지역, 20년차
expect(d.NEW_HIRE_ROWS[1].four - d.NEW_HIRE_ROWS[0].four === 1_587, "규모별 초봉 차이");
expect(d.NEW_HIRE_ROWS.every((r) => r.four >= d.NEW_HIRE_MIN && r.four <= d.NEW_HIRE_MAX), "초봉 범위");
expect(descending(d.HOSPITAL_ROWS.map((h) => h.annual)) && descending(d.HOSPITAL_ROWS.map((h) => -h.turnover)), "병원 종류별 순서");
expect(descending(d.REGION_ROWS.map((r) => r.annual)) && d.REGION_ROWS.length === 10, "지역 순서와 개수");
expect(descending(d.YEAR20_ROWS.map((r) => r.annual)) && d.YEAR20_ROWS.at(-1).name === "서울대병원", "20년차 순서");
expect(descending(d.NATIONAL_NEW_HIRE.map((r) => r.annual)) && d.NATIONAL_NEW_HIRE[0].name === "서울대병원", "국립병원 초임 순서");

// 3. 경력: 기사에 나온 62% 차이, 나이트 예시: 15,000원 × 50% × 7시간
expect(d.CAREER_RISE === 62 && descending(d.CAREER_ROWS.map((r) => -r.monthly)), "경력별 차이");
expect(d.NIGHT_EXAMPLES[1].perShift === 52_500, "나이트 수당 예시");

// 4. 표의 모든 금액이 화면에 있다
for (const row of [...d.NATIONAL_NEW_HIRE, ...d.HOSPITAL_ROWS, ...d.YEAR20_ROWS, ...d.REGION_ROWS]) expect(report.includes(row.name) && report.includes(d.formatMan(row.annual)), `리포트에 ${row.name} 없음`);
for (const option of [...NSC_OPTIONS.newhire, ...NSC_OPTIONS.career, ...NSC_OPTIONS.hospital]) expect(tool.includes(d.formatMan(Math.round(option.annual / 10_000))), `계산기 표에 ${option.label} 없음`);

// 5. 등록 정보와 옛 추정값
const meta = (file, slug) => readFileSync(file, "utf8").split(`slug: "${slug}"`)[1].split('slug: "')[0];
const reportMeta = meta("src/data/reports.ts", "nurse-salary-2026");
const toolMeta = meta("src/data/tools.ts", "nurse-salary-calculator");
expect(reportMeta.includes(`title: "${d.NS_META.title}"`), "리포트 제목이 등록 정보와 다름");
expect(toolMeta.includes(d.formatMan(d.NEW_HIRE_AVG)), "계산기 등록 정보의 신규 초봉");
for (const description of [d.NS_META.description, NSC_META.seoDescription]) expect(description.length >= 80 && description.length <= 120, `설명 ${description.length}자`);
for (const old of ["4,800만", "현직자 제보", "편집 기준", "워라밸", "범위형", "추정하는 페이지", "성장성"]) {
  expect(!(report + tool + reportMeta + toolMeta).includes(old), `옛 문구 남음: ${old}`);
}

if (errors.length) { console.error(`❌ 간호사 연봉 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log("✅ 간호사 연봉: 자료와 문구 일치");
