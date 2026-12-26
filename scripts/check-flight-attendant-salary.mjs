// 승무원 연봉 리포트: 자료 순서와 고정 문구가 맞는지, 화면에 자료가 나오는지, 옛 추정값이 남지 않았는지 확인한다.
//   npm run build && node scripts/check-flight-attendant-salary.mjs
import { existsSync, readFileSync } from 'node:fs';
import * as d from '../src/data/flightAttendantSalary2026.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const file = 'dist/reports/flight-attendant-salary-2026/index.html';
if (!existsSync(file)) { console.error(`${file} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const html = readFileSync(file, 'utf8').replace(/&nbsp;|\u00a0/g, ' ');

// 1. 항공사: 높은 순서, 여성 평균은 전 직원 평균보다 낮음, 화면에 표시
const rows = d.AIRLINE_ROWS;
expect(rows.length === 6 && rows[0] === d.KAL, '항공사 6곳, 대한항공이 첫째');
expect(rows.every((a, i) => i === 0 || rows[i - 1].women2025 >= a.women2025), '항공사 순서');
for (const a of rows) {
  expect(a.women2025 < a.all2025 && a.women2025 >= a.women2024, `${a.name} 금액 관계`);
  for (const v of [d.formatMan(a.women2025), d.formatMan(a.all2025).replace(' 원', '')]) expect(html.includes(v), `${a.name} ${v} 화면에 없음`);
  expect(html.includes(a.rcpNo), `${a.name} 공시 링크 없음`);
}
// 본문 "저비용항공사는 5~8년 정도", "근속연수가 대한항공과 비슷한데도"
expect(d.LCC_ROWS.length === 4 && d.LCC_ROWS.every((a) => a.womenYears >= 5 && a.womenYears <= 8), 'LCC 근속연수');
expect(Math.abs(d.KAL.womenYears - d.AAR.womenYears) < 2, '대한항공·아시아나 근속연수');

// 2. 정부 조사 금액이 등록 정보와 같고, "두 배 넘게" 차이 난다
expect(d.CREW_MOEL.annual > d.CREW_SURVEY.mid * 2, '조사별 차이 두 배');
const meta = readFileSync('src/data/reports.ts', 'utf8').split('slug: "flight-attendant-salary-2026"')[1].split('slug: "')[0];
expect(meta.includes(d.formatMan(d.CREW_MOEL.annual)), '등록 정보의 평균 연봉');
expect(meta.includes(`title: "${d.FA_META.title}"`), '등록 정보의 제목');
expect(d.FA_META.title.length <= 50 && d.FA_META.description.length >= 80 && d.FA_META.description.length <= 120, `제목·설명 길이 ${d.FA_META.title.length}/${d.FA_META.description.length}`);

// 3. 실수령
const nets = d.NET_EXAMPLES.map(d.monthlyNetMan);
expect(nets.every((n, i) => n < d.NET_EXAMPLES[i] / 12 && (i === 0 || n > nets[i - 1])), '월 실수령 순서');
for (const n of nets) expect(html.includes(`${n.toLocaleString('ko-KR')}만 원`), `월 실수령 ${n} 화면에 없음`);

// 4. 근거 없던 옛 문구
for (const old of ['3,500~4,200', '8,500만', '$5~8', '$70', '외모 기준', '낮은 경쟁률', '합병 과도기', '수석 사무장', '스탠바이', '내부 연결', '완전 비교']) {
  expect(!(html + meta).includes(old), `옛 문구 남음: ${old}`);
}

if (errors.length) { console.error(`❌ 승무원 연봉 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('✅ 승무원 연봉: 자료와 문구 일치');
