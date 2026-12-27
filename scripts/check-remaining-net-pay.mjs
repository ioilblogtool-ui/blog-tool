// 육아휴직·KBO 연봉·부부 현금흐름 계산기의 월 실수령이 연봉 실수령 모듈(payroll-estimate-2026-core.js)과 같은지 확인한다.
// 브라우저 스크립트를 가짜 화면에서 그대로 실행해 화면에 표시되는 금액을 비교한다.
//   npm run build && node scripts/check-remaining-net-pay.mjs
import { existsSync, readFileSync } from 'node:fs';
import { estimateSalaryNet, payrollRates } from '../public/scripts/payroll-estimate-2026-core.js';
import { CMC_CONFIG } from '../src/data/coupleMonthlyCashflowCalculator.ts';

const errors = [];
const same = (name, actual, expected) => { if (actual !== expected) errors.push(`${name}: 화면 ${actual}, 모듈 ${expected}`); };
const comma = (value) => Math.round(value).toLocaleString('ko-KR');
const man = (value) => `${comma(value / 10_000)}만 원`;
const net = (annual, year = '2026') => Math.max(0, estimateSalaryNet(annual, { year }).monthlyNet);

// 선택자마다 요소 하나를 만들어 두고, 스크립트가 쓴 textContent·innerHTML을 읽는다
let run = 0;
async function runScript(file, { search = '', values = {}, texts = {} }) {
  const elements = new Map();
  const element = (key) => {
    if (!elements.has(key)) {
      elements.set(key, {
        value: values[key] ?? '', textContent: texts[key] ?? '', innerHTML: '', style: {}, dataset: {}, checked: false,
        addEventListener() {}, setAttribute() {}, appendChild() {},
        querySelector: element, querySelectorAll: () => [],
      });
    }
    return elements.get(key);
  };
  globalThis.document = { querySelector: element, querySelectorAll: () => [], getElementById: (id) => element(`#${id}`), createElement: () => ({}) };
  globalThis.location = { search, pathname: '/', href: 'http://localhost/' };
  globalThis.pageAddress = { ...globalThis.location, replace() {} };
  globalThis.window = { location: globalThis.location };
  await import(`../public/scripts/${file}?run=${run += 1}`);
  return element;
}

const salaries = [0, 100_000, 24_000_000, 36_000_000, 52_000_000, 80_000_000, 100_000_000, 140_000_000, 300_000_000, 1_000_000_000, 2_500_000_000];

for (const year of ['2026', '2027']) for (const annual of salaries) {
  const search = `?year=${year}`;
  // 1. 육아휴직: 복직 후 월 실수령, 실수령률
  const leave = await runScript('parental-leave.js', { search, values: { '#leaveAfterAnnual': String(annual) } });
  same(`육아휴직 ${year} ${annual}`, leave('#leaveAfterMonthlyNet').textContent, `${comma(net(annual, year))}원`);
  const rate = `${Math.max(0, estimateSalaryNet(annual, { year }).netRate).toFixed(1)}%`;
  if (!leave('#leaveTable').innerHTML.includes(`<td>복직 후 실수령률</td><td>${rate}</td>`)) errors.push(`육아휴직 ${annual}: 실수령률 ${rate} 없음`);

  // 2. KBO: 공제 항목별 금액과 합계 (연봉은 근로소득으로 봄)
  const kbo = await runScript('kbo-salary-calculator.js', { search, values: { '[data-ksc-input="salary"]': String(annual) }, texts: { '#kscConfig': '{}' } });
  const out = (key) => kbo(`[data-ksc-output="${key}"]`);
  const expected = estimateSalaryNet(annual, { year });
  const amounts = [...out('breakdown').innerHTML.matchAll(/ksc-bd-monthly">([^<]+)</g)].map((match) => match[1]);
  same(`KBO 공제 내역 ${annual}`, amounts.join(), ['pension', 'health', 'longTermCare', 'employment', 'incomeTax', 'localTax'].map((key) => `${comma(expected[key])}원`).join());
  same(`KBO 공제 합계 ${annual}`, out('totalMonthlyDeduction').textContent, `${comma(expected.deductions)}원`);
  const monthlyNet = net(annual, year);
  const eok = Math.round(monthlyNet) / 100_000_000;
  same(`KBO 월 실수령 ${annual}`, out('monthlyNet').textContent, monthlyNet === 0 ? '0원' : eok >= 1 ? `${eok.toFixed(eok % 1 === 0 ? 0 : 1)}억원` : `${comma(monthlyNet / 10_000)}만원`);
  const P = payrollRates(year);
  if (annual === 0) for (const r of [P.pensionRate, P.healthRate, P.longTermCareOnHealth, P.employmentRate]) {
    if (!out('breakdown').innerHTML.includes(`${+(r * 100).toFixed(r === P.longTermCareOnHealth ? 2 : 4)}%`)) errors.push(`KBO 공제 기준에 ${r} 없음`);
  }
}

// 3. 부부: 각자 계산해 더하고, 성과급은 받은 사람의 연봉에 합친다
for (const year of ['2026', '2027']) for (const [husbandSalary, wifeSalary, husbandBonus, wifeBonus] of [
  [60e6, 50e6, 0, 0], [80e6, 0, 0, 0], [0, 80e6, 0, 0], [60e6, 50e6, 20e6, 0], [60e6, 50e6, 0, 20e6], [150e6, 90e6, 50e6, 10e6], [100_000, 0, 0, 0], [0, 0, 0, 0],
]) {
  const input = { ...CMC_CONFIG.defaultInput, husbandSalary, wifeSalary, husbandBonus, wifeBonus, otherMonthlyIncome: 300_000 };
  const couple = await runScript('couple-monthly-cashflow-calculator.js', { search: `?year=${year}`, texts: { '#cmc-data': JSON.stringify({ ...CMC_CONFIG, defaultInput: input }) } });
  const out = (key) => couple(`[data-cmc-result="${key}"]`).textContent;
  const name = `부부 ${year} ${[husbandSalary, wifeSalary, husbandBonus, wifeBonus].join('/')}`;
  const [husband, wife] = [net(husbandSalary + husbandBonus, year), net(wifeSalary + wifeBonus, year)];
  same(`${name} 남편`, out('husbandMonthlyNet'), man(husband));
  same(`${name} 아내`, out('wifeMonthlyNet'), man(wife));
  same(`${name} 합계`, out('totalMonthlyNet'), man(husband + wife + 300_000));
}

// 4. 본문 예시 금액(2027년 요율), 옛 요율
const pages = {
  'parental-leave': [`약 ${comma(Math.floor(net(52e6, '2027') / 10_000))}만 원`, `약 ${comma(Math.floor((net(52e6, '2027') - 1.5e6) / 10_000))}만 원`],
  'kbo-salary-calculator': [`약 ${comma(net(100e6, '2027') / 10_000)}만 원`],
  'couple-monthly-cashflow-calculator': ['부부를 각자 계산해 더한 추정값'],
};
for (const [slug, texts] of Object.entries(pages)) {
  const path = `dist/tools/${slug}/index.html`;
  if (!existsSync(path)) { errors.push(`${path} 없음. 먼저 npm run build 를 실행하세요.`); continue; }
  const html = readFileSync(path, 'utf8');
  for (const text of texts) if (!html.includes(text)) errors.push(`${slug}: 본문에 "${text}" 없음`);
  if (/650만~700만|간이 추정 기준|단순화한/.test(html)) errors.push(`${slug}: 옛 설명이 남아 있음`);
  if (!html.includes(`/scripts/${slug}.js?v=`)) errors.push(`${slug}: 스크립트 주소에 ?v= 없음`);
  if (/0\.045\b|0\.03545|0\.1295|280_?000\b|2_?817_?000/.test(readFileSync(`public/scripts/${slug}.js`, 'utf8'))) errors.push(`${slug}: 옛 요율이 남아 있음`);
}

if (errors.length > 0) {
  console.error(`실수령 계산 검사 실패 ${errors.length}건`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log('육아휴직·KBO·부부 현금흐름 실수령 검사 통과 (화면 금액이 연봉 실수령 모듈과 같음)');
