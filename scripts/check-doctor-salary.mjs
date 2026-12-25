// 의사 연봉 리포트·계산기: 자료끼리 맞는지, 고정 문구가 자료와 같은지, 계산이 맞는지 확인한다.
//   npm run build && node scripts/check-doctor-salary.mjs
import { existsSync, readFileSync } from 'node:fs';
import * as d from '../src/data/doctorSalary2026.ts';
import { DSC_PRESETS, DSC_SPECIALTIES } from '../src/data/doctorSalaryCalculator.ts';
import { fromGross, fromNet, maxNetMan, MAX_ANNUAL_MAN } from '../public/scripts/doctor-salary-core.js';
import { estimateSalaryNet } from '../public/scripts/payroll-estimate-2026-core.js';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const read = (path) => {
  if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
  return readFileSync(path, 'utf8').replace(/&nbsp;|\u00a0/g, ' ');
};
const report = read('dist/reports/doctor-salary-2026/index.html');
const tool = read('dist/tools/doctor-salary-calculator/index.html');
const spec = (name) => d.SPECIALTY_ROWS.find((s) => s.name === name);

// 1. 병원별: 제목 "중소병원이 가장 높습니다", 본문 "상급종합병원이 가장 적었고"
const sorted = [...d.HOSPITAL_ROWS].sort((a, b) => b.annual - a.annual);
expect(d.HOSPITAL_ROWS.every((h, i) => h === sorted[i]) && sorted[0].id === 'hospital' && sorted.at(-1).id === 'tertiary', '병원별 연봉 순서');
expect(d.DOCTOR_AVG_2023 > sorted.at(-1).annual && d.DOCTOR_AVG_2023 < sorted[0].annual, '전체 평균이 병원별 범위 밖');
for (const h of d.HOSPITAL_ROWS) expect(report.includes(d.formatMan(h.annual)), `${h.name} 연봉이 화면에 없음`);

// 2. 전공과: 2020년 의원 순서, 2022년은 여섯 과, FAQ 의 1~3위
const clinic = d.SPECIALTY_ROWS.filter((s) => s.clinic2020);
expect(clinic.every((s, i) => i === 0 || clinic[i - 1].clinic2020 >= s.clinic2020), '전공과 순서');
expect(clinic[0].name === '흉부외과', '2020년 의원 1위');
const y2022 = d.SPECIALTY_ROWS.filter((s) => s.clinic2022).sort((a, b) => b.clinic2022 - a.clinic2022);
expect(y2022.length === 6 && y2022.slice(0, 3).map((s) => s.name).join() === '안과,정형외과,이비인후과', '2022년 의원 1~3위와 과 개수');
expect(spec('안과').specialist2020 === Math.max(...d.SPECIALTY_ROWS.map((s) => s.specialist2020 ?? 0)), '전문의 1위');
for (const s of DSC_SPECIALTIES) expect(tool.includes(d.formatMan(s.annual)), `계산기에 ${s.name} 없음`);

// 3. 개원의·봉직의, 남녀 (보도자료의 63.0%, 69.6%)
expect(Math.abs(d.EMPLOYED_2020 / d.OWNER_2020 - 0.63) < 0.001 && Math.abs(d.FEMALE_2020 / d.MALE_2020 - 0.696) < 0.001, '개원의·봉직의, 남녀 비율');

// 4. 전공의: 최저임금의 1.23배, 인턴이 가장 낮음
expect((d.RESIDENT_HOURLY_AVG_2026 / d.MINIMUM_WAGE_2026).toFixed(2) === '1.23', '전공의 시급 배수');
expect(d.RESIDENT_ROWS.every((r, i) => i === 0 || r.hourly2026 > d.RESIDENT_ROWS[i - 1].hourly2026), '전공의 시급 순서');

// 5. 계산: 공용 식과 같고, 네트 → 세전 → 네트가 되돌아온다
for (const annual of [4_800, 19_976, 28_518, MAX_ANNUAL_MAN]) {
  expect(fromGross(annual).monthlyNet === estimateSalaryNet(annual * 10_000).monthlyNet, `연봉 ${annual} 실수령`);
}
for (const family of [{}, { dependents: 3, children: 2 }]) {
  for (const net of [1, 398, 1_000, 1_500, 3_000, maxNetMan(family)]) {
    const r = fromNet(net, family);
    expect(r.monthlyNet >= net * 10_000 && fromGross(r.annual / 10_000 - 1, family).monthlyNet < net * 10_000, `네트 ${net} 역산 ${r.annual}`);
  }
}
expect(fromGross(20_000, { dependents: 2, children: 1 }).monthlyNet > fromGross(20_000).monthlyNet, '부양가족 공제');
expect(DSC_PRESETS.length === 6 && DSC_PRESETS[0].amount === d.DOCTOR_AVG_2023, '계산기 기본값');

// 6. 등록 정보의 평균 연봉과 옛 추정값
const meta = [['src/data/tools.ts', 'doctor-salary-calculator'], ['src/data/reports.ts', 'doctor-salary-2026']]
  .map(([file, slug]) => readFileSync(file, 'utf8').split(`slug: "${slug}"`)[1].split('slug: "')[0]);
for (const text of meta) expect(text.includes(d.formatMan(d.DOCTOR_AVG_2023)), '등록 정보의 평균 연봉');
expect(meta[1].includes(`title: "${d.DR_META.title}"`), '리포트 제목이 등록 정보와 다름');
for (const old of ['억억', '1.2억', '10억+', '4,000~7,000만', '졸업 후 최소', '1.5억~2.5억', '추정하는 페이지']) {
  expect(!(report + tool + meta.join('')).includes(old), `옛 문구 남음: ${old}`);
}

if (errors.length) { console.error(`❌ 의사 연봉 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('✅ 의사 연봉: 자료와 문구, 계산 일치');
