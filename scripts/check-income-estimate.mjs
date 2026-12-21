// 가구 실수령 추정(income-estimate.js)이 연봉 실수령 모듈(payroll-estimate-2026-core.js)과 맞는지 확인한다.
//   npm run build && node scripts/check-income-estimate.mjs
import { existsSync, readFileSync } from 'node:fs';
import { DEDUCTION_PRESETS, estimateCoupleTakeHome, estimateEarnedTakeHome, estimateOtherTakeHome } from '../public/scripts/income-estimate.js';
import { childTaxCredit, estimateSalaryNet, PAYROLL_2026 } from '../public/scripts/payroll-estimate-2026-core.js';
import { INSURANCE_RATES_2026 } from '../src/data/employeeTaxInsuranceRates2026.ts';
import { deductionPresets } from '../src/data/householdIncome.ts';

const errors = [];
const check = (name, ok, detail = '') => { if (!ok) errors.push(`${name} ${detail}`.trim()); };
const same = (a, b) => Math.abs(a - b) < 0.01;
const read = (path) => {
  if (existsSync(path)) return readFileSync(path, 'utf8');
  errors.push(`${path} 없음. 먼저 npm run build 를 실행하세요.`);
  return '';
};

// 1. 같은 조건(식대 비과세, 부양가족 0명)이면 모든 연봉에서 두 모듈이 같다
let last = 0;
for (let annual = 10_000_000; annual <= 500_000_000; annual += 500_000) {
  const net = estimateEarnedTakeHome(annual);
  if (!same(net, estimateSalaryNet(annual).monthlyNet * 12)) { check('두 모듈의 실수령이 같음', false, `연봉 ${annual}`); break; }
  if (!(net > last && net < annual)) { check('연봉이 늘면 실수령도 늚', false, `연봉 ${annual}`); break; }
  last = net;
}
for (const [man, monthly] of [[4000, 291], [6000, 419], [8000, 540], [12_000, 773], [16_100, 972]]) {
  check('월 실수령(만 원)', Math.round(estimateEarnedTakeHome(man * 10_000) / 120_000) === monthly, `${man} → ${estimateEarnedTakeHome(man * 10_000) / 120_000}`);
}

// 2. 손으로 계산한 값: 연봉 6,000만, 과세 월 480만
//    보험료 228,000 + 172,560 + 22,670 + 43,200 = 466,430원(월)
//    과표 5,760만 - 근로소득공제 1,263만 - 본인 150만 - 보험료 5,597,160 = 37,872,840원
//    세액 4,420,926원 - 근로소득세액공제 660,000원 = 3,760,926원 → 월 313,410원 + 지방세 31,340원
check('연봉 6,000만 검산', same(estimateEarnedTakeHome(60_000_000), (5_000_000 - 466_430 - 313_410 - 31_340) * 12), String(estimateEarnedTakeHome(60_000_000) / 12));

// 3. 입력 옵션이 결과에 반영되는지
const won = (options) => estimateEarnedTakeHome(60_000_000, options);
const near = (a, b) => Math.abs(a - b) <= 300; // 월 10원 단위 절사
check('식대 비과세를 끄면 줄어듦', won({ includeNonTaxable: false }) < won());
check('끄면 급여 전체에 국민연금', estimateSalaryNet(60_000_000, { mealNonTaxable: false }).pension === 237_500);
for (const n of [1, 2, 3]) {
  // 과표가 15% 구간 안에서 줄어드는 만큼(지방세 포함 16.5%) 늘어난다
  check('부양가족 공제', near(won({ dependents: n }) - won(), n * 1_500_000 * 0.165), `${n}명`);
  check('자녀세액공제', near(won({ dependents: n, deductionPreset: 'FAMILY' }) - won({ dependents: n }), childTaxCredit(n) * 1.1), `${n}명`);
}
check('자녀세액공제 금액', [0, 1, 2, 3, 4].map(childTaxCredit).join() === '0,250000,550000,950000,1350000');
check('본인 공제만', won({ dependents: 3, deductionPreset: 'NONE' }) === won());
check('잘못된 부양가족 수', won({ dependents: -2 }) === won() && won({ dependents: NaN }) === won() && won({ dependents: 1.9 }) === won({ dependents: 1 }));
check('소득이 없거나 아주 적을 때', [0, -1, NaN].every((v) => estimateEarnedTakeHome(v) === 0) && estimateEarnedTakeHome(100_000) >= 0);
check('기타 보상', estimateOtherTakeHome(3_000_000) === 2_880_000 && estimateOtherTakeHome(3_000_000, false) === 2_700_000 && estimateOtherTakeHome(0) === 0);

// 4. 부부는 각자 계산해 더하고, 부양가족은 소득이 많은 쪽에 한 번만
const options = { dependents: 2, deductionPreset: 'FAMILY' };
check('부부 합산', same(estimateCoupleTakeHome(95_000_000, 80_000_000), estimateEarnedTakeHome(95_000_000) + estimateEarnedTakeHome(80_000_000)));
check('부양가족은 한 번만', same(estimateCoupleTakeHome(30_000_000, 58_000_000, options), estimateEarnedTakeHome(58_000_000, options) + estimateEarnedTakeHome(30_000_000)));
check('본인·배우자 순서와 무관', estimateCoupleTakeHome(30e6, 58e6, options) === estimateCoupleTakeHome(58e6, 30e6, options));
check('외벌이', estimateCoupleTakeHome(60_000_000, 0) === won());

// 5. 요율 원본과 화면 문구
const P = PAYROLL_2026;
const R = INSURANCE_RATES_2026;
check('요율 원본과 같음', P.pensionRate === R.nationalPensionEmployee && P.healthRate === R.healthInsuranceEmployee && P.longTermCareOnHealth === R.longTermCareRateOnHealth && P.employmentRate === R.employmentInsuranceEmployee);
check('공제 옵션 코드', deductionPresets.map((p) => p.code).join() === Object.keys(DEDUCTION_PRESETS).join());

const household = read('dist/tools/household-income/index.html');
const couple = read('dist/tools/couple-salary-rank-calculator/index.html');
const pct = (rate) => `${+(rate * 100).toFixed(4)}%`;
for (const rate of [P.pensionRate, P.healthRate, P.longTermCareOnHealth, P.employmentRate]) check('가구 소득 페이지의 요율', household.includes(pct(rate)), pct(rate));
check('기본 공제 옵션', /<option value="SIMPLE" selected/.test(household));
for (const [name, html] of [['가구 소득', household], ['맞벌이', couple]]) check('이전 설명이 남지 않음', !/실수령 추정은 단순 추정|비과세 일부 반영|소득세를 단순화/.test(html), name);
for (const file of ['household-income.js', 'couple-salary-rank-calculator.js', 'income-estimate.js']) check('옛 요율이 남지 않음', !/0\.045|0\.03545|0\.1295|280_?000\b/.test(read(`dist/scripts/${file}`).replace(/"\d+"/g, '')), file);

if (errors.length > 0) {
  console.error(`가구 실수령 추정 검사 실패 ${errors.length}건`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log('가구 실수령 추정 검사 통과 (연봉 1,000만~5억 원에서 연봉 실수령 모듈과 같음)');
