// 약사 연봉 리포트·계산기: 고정 문구가 자료와 같은지, 옛 추정값이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-pharmacist-salary.mjs
import { existsSync, readFileSync } from "node:fs";
import * as d from "../src/data/pharmacistSalary2026.ts";
import { PSC_DEFAULT, PSC_META, PSC_OPTIONS } from "../src/data/pharmacistSalaryCalculator.ts";
import { OTHER_JOBS_2023 } from "../src/data/doctorSalary2026.ts";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const read = (path) => {
  if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
  return readFileSync(path, "utf8").replace(/&nbsp;|\u00a0/g, " ");
};
const report = read("dist/reports/pharmacist-salary-2026/index.html");
const tool = read("dist/tools/pharmacist-salary-calculator/index.html");
const descending = (list) => list.every((v, i) => i === 0 || list[i - 1] >= v);
const range = (list) => [Math.min(...list), Math.max(...list)].join("~");

// 1. 평균: 다른 페이지와 같은 값, 고용노동부 월급 × 12
expect(OTHER_JOBS_2023.find((j) => j.name === "약사").annual === d.PHARMACIST_AVG_2023, "의사 리포트의 약사 평균과 다름");
expect(d.EMPLOYED_2025.annual === 6_292 && d.EMPLOYED_2025.monthly === 524, "월급 받는 약사 2025년");

// 2. 병원 공고: 순서, 지방·수도권 범위(FAQ 와 제목의 근거), 화면 표시
const metro = d.HOSPITAL_POSTINGS.filter((p) => p.metro).map((p) => p.annual);
const local = d.HOSPITAL_POSTINGS.filter((p) => !p.metro).map((p) => p.annual);
expect(descending(d.HOSPITAL_POSTINGS.map((p) => p.annual)), "공고 순서");
expect(range(metro) === "6400~7177" && range(local) === "7000~8700", "FAQ 의 수도권·지방 범위");
expect(d.HOSPITAL_POSTINGS.length === 8, "병원 8곳 문구");
for (const p of d.HOSPITAL_POSTINGS) {
  expect(p.source in d.PH_SOURCES, `${p.name} 출처`);
  for (const [name, html] of [["리포트", report], ["계산기", tool]]) expect(html.includes(p.name) && html.includes(d.formatMan(p.annual)), `${name}에 ${p.name} 없음`);
}

// 3. 약국 소득: 순서, 2023년 대비 1.67% 감소, 지역 10곳
expect(descending(d.OWNER_REGIONS.map((r) => r.income)) && d.OWNER_REGIONS.length === 10, "지역 순서와 개수");
expect(((1 - d.OWNER_2024.average / d.OWNER_2024.previous) * 100).toFixed(2) === "1.67", "2023년 대비 감소율");

// 4. 경력: 19% 차이, 근무처: 약국 80.8%
expect(Math.round((514.2 / 432.5 - 1) * 100) === 19 && d.CAREER_ROWS[0].monthly === 432.5 && d.CAREER_ROWS.at(-1).monthly === 514.2, "경력별 차이");
expect(((d.WORKPLACE_ROWS[0].people / d.WORKPLACE_TOTAL) * 100).toFixed(1) === "80.8", "약국 근무 비율");
expect(d.WORKPLACE_ROWS.reduce((sum, w) => sum + w.people, 0) <= d.WORKPLACE_TOTAL, "근무처 합계가 전체보다 많음");

// 5. 계산기 기본값
expect(PSC_OPTIONS.hospital.some((o) => o.id === PSC_DEFAULT.option), "계산기 기본 병원");

// 6. 등록 정보와 옛 추정값
const meta = (file, slug) => readFileSync(file, "utf8").split(`slug: "${slug}"`)[1].split('slug: "')[0];
const reportMeta = meta("src/data/reports.ts", "pharmacist-salary-2026");
const toolMeta = meta("src/data/tools.ts", "pharmacist-salary-calculator");
expect(reportMeta.includes(`title: "${d.PH_META.title}"`), "리포트 제목이 등록 정보와 다름");
expect(toolMeta.includes(d.formatMan(d.PHARMACIST_AVG_2023)), "계산기 등록 정보의 평균 연봉");
for (const { description } of [d.PH_META, { description: PSC_META.seoDescription }]) expect(description.length >= 80 && description.length <= 120, `설명 ${description.length}자`);
for (const old of ["1억 5,000만", "5억~15억", "약 5,000만~1억", "3억~10억", "대한약사회 실태조사", "추정하는 페이지", "처방전당"]) {
  expect(!(report + tool + reportMeta + toolMeta).includes(old), `옛 문구 남음: ${old}`);
}

if (errors.length) { console.error(`❌ 약사 연봉 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log("✅ 약사 연봉: 자료와 문구 일치");
