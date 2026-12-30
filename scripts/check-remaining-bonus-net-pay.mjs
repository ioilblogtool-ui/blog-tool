// LG·포스코 성과급, 성과급 ETF 투자, 회사 성과급 여력 점수 계산기의 세후 성과급이
// 공용 모듈(payroll-estimate-2026-core.js)과 같고, 성과급이 늘 때 세후 금액이 줄지 않는지 확인한다.
//   npm run build && node scripts/check-remaining-bonus-net-pay.mjs
import { existsSync, readFileSync } from 'node:fs';
import { estimateBonusNet } from '../public/scripts/payroll-estimate-2026-core.js';

const errors = [];
const same = (name, actual, expected) => { if (actual !== expected) errors.push(`${year} ${name}: 화면 ${actual}, 모듈 ${expected}`); };
const comma = (value) => value.toLocaleString('ko-KR');
let year = '2026';
const net = (annualSalary, bonus) => estimateBonusNet({ annualSalary, bonus, year }).net;

const slugs = ['lg-bonus', 'posco-bonus-calculator', 'bonus-etf-investment-calculator', 'company-bonus-capacity-score-calculator'];
const pages = {};
for (const slug of slugs) {
  const path = `dist/tools/${slug}/index.html`;
  if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
  pages[slug] = readFileSync(path, 'utf8');
  if (!pages[slug].includes(`/scripts/${slug}.js?v=`)) errors.push(`${slug}: 스크립트 주소에 ?v= 없음`);
  if (/간이세율|단순화 누진세율/.test(pages[slug])) errors.push(`${slug}: 옛 설명이 남아 있음`);
}
const config = (slug, id) => pages[slug].match(new RegExp(`<script id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1];

// 가짜 화면: 선택자마다 요소 하나를 두고, 등록된 이벤트를 직접 부른다
async function runScript(slug, { values = {}, texts = {} } = {}) {
  const elements = new Map();
  const element = (key) => {
    if (!elements.has(key)) {
      const handlers = {};
      elements.set(key, {
        value: values[key] ?? '', textContent: texts[key] ?? '', innerHTML: '', style: {}, dataset: {},
        classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {}, getAttribute: () => null,
        querySelector: element, querySelectorAll: () => [],
        addEventListener: (type, handler) => { handlers[type] = handler; },
        fire: (type) => handlers[type](),
      });
    }
    return elements.get(key);
  };
  globalThis.document = { addEventListener() {}, querySelector: element, querySelectorAll: () => [], getElementById: (id) => element(`#${id}`) };
  globalThis.location = { search: `?year=${year}`, pathname: '/', href: 'http://localhost/' };
  globalThis.window = { location: globalThis.location };
  globalThis.pageAddress = { ...globalThis.location, replace() {} };
  await import(`../public/scripts/${slug}.js?run=${Math.random()}`);
  return element;
}

const eokMan = (value) => {
  const amount = Math.round(value);
  const [eok, man] = [Math.floor(amount / 1e8), Math.floor((amount % 1e8) / 1e4)];
  return eok > 0 ? `${eok}억${man > 0 ? ` ${comma(man)}만` : ''}원` : `${comma(man)}만원`;
};
const toMan = (text) => { // "1억 2,345만원" → 12345
  const eok = text.match(/([\d,]+)억/)?.[1] ?? '0';
  const man = text.match(/([\d,]+)만/)?.[1] ?? '0';
  return Number(eok.replaceAll(',', '')) * 10_000 + Number(man.replaceAll(',', ''));
};
const rising = (name, amounts) => amounts.forEach((amount, i) => {
  if (i > 0 && amount < amounts[i - 1]) errors.push(`${name}: 성과급이 늘었는데 세후가 ${amounts[i - 1]}만원 → ${amount}만원으로 줄어듦`);
});

for (year of ['2026', '2027']) {
// 1. LG(임협 타결금으로 총액 조절), 포스코(직접 입력 지급률로 총액 조절): 모든 직급
{
  const text = config('lg-bonus', 'lgCompensationConfig');
  const { lgRankPresets, lgDivisions } = JSON.parse(text);
  const page = await runScript('lg-bonus', { texts: { '#lgCompensationConfig': text } });
  const { low, high } = lgDivisions[0];
  const rate = (low + high) / 2; // 처음 화면: 첫 사업본부의 가운데 지급률
  for (const rank of lgRankPresets) {
    page('#lgRankSelect').value = rank.code;
    page('#lgRankSelect').fire('change');
    const amounts = [];
    for (let union = 0; union <= 20_000; union += 250) {
      page('#lgUnionBonusInput').value = String(union);
      page('#lgUnionBonusInput').fire('input');
      const shown = page('#lgTotalPiNet').textContent;
      same(`LG ${rank.label} 타결금 ${union}만`, shown, eokMan(net(rank.defaultAnnualSalary, (rank.defaultMonthlyBase * rate) / 100 + union * 10_000)));
      amounts.push(toMan(shown));
    }
    rising(`LG ${rank.label}`, amounts);
    const inTable = eokMan(net(rank.defaultAnnualSalary, (rank.defaultMonthlyBase * rate) / 100));
    if (!page('#lgRankTableBody').innerHTML.includes(`<td>${inTable}</td>`)) errors.push(`LG 직급표 ${rank.label}: ${inTable} 없음`);
  }
}
{
  const text = config('posco-bonus-calculator', 'poscoBonusConfig');
  const { poscoRankPresets } = JSON.parse(text);
  const page = await runScript('posco-bonus-calculator', { texts: { '#poscoBonusConfig': text } });
  page('input[name="poscoRateMode"]:checked').value = 'CUSTOM';
  for (const rank of poscoRankPresets) {
    page('#poscoRankSelect').value = rank.code;
    page('#poscoRankSelect').fire('change');
    const amounts = [];
    for (let rate = 10; rate <= 800; rate += 10) {
      page('#poscoCustomRateInput').value = String(rate);
      page('#poscoCustomRateInput').fire('input');
      const shown = page('#poscoTotalNet').textContent;
      const expected = eokMan(net(rank.defaultAnnualSalary, (rank.defaultMonthlyBase * rate) / 100));
      same(`포스코 ${rank.label} ${rate}%`, shown, expected);
      if (!page('#poscoRankTableBody').innerHTML.includes(`<td>${expected}</td>`)) errors.push(`포스코 직급표 ${rank.label} ${rate}%: ${expected} 없음`);
      amounts.push(toMan(shown));
    }
    rising(`포스코 ${rank.label}`, amounts);
  }
}

// 2. 성과급 ETF: 세금 + 세후 = 성과급. 1억 아래 금액으로 본다
for (const salary of [4000, 6000, 8800, 15_000]) {
  const page = await runScript('bonus-etf-investment-calculator', { values: { '#beic-bonus': '1000', '#beic-salary': String(salary) } });
  const amounts = [];
  for (let bonus = 100; bonus <= 9900; bonus += 100) {
    page('#beic-bonus').value = String(bonus);
    page('#beic-bonus').fire('input');
    const shown = page('#beic-net-bonus').textContent;
    same(`ETF 연봉 ${salary}만 성과급 ${bonus}만`, shown, `${comma(Math.round(net(salary * 1e4, bonus * 1e4) / 1e4))}만원`);
    if (Math.abs(toMan(shown) + toMan(page('#beic-tax-amount').textContent) - bonus) > 1) errors.push(`ETF 성과급 ${bonus}만: 세금과 세후의 합이 다름`);
    amounts.push(toMan(shown));
  }
  rising(`ETF 연봉 ${salary}만`, amounts);
}

// 3. 회사 성과급 여력 점수: 화면에 나온 세전 금액의 세후와 비교
{
  const text = config('company-bonus-capacity-score-calculator', 'cbc-data');
  const key = (name) => `[data-cbc="${name}"]`;
  const page = await runScript('company-bonus-capacity-score-calculator', {
    texts: { '#cbc-data': text }, values: { [key('annualSalary')]: '7000', [key('baseSalaryRatio')]: '70' },
  });
  // 화면은 만원 단위로 반올림되므로 1만원 차이까지 허용한다
  const [gross, shownNet] = ['grossBonus', 'netBonus'].map((name) => toMan(page(`[data-cbc-result="${name}"]`).textContent));
  const expected = net(70e6, gross * 1e4) / 1e4;
  if (gross <= 0 || Math.abs(shownNet - expected) > 1) errors.push(`회사 여력 점수: 세전 ${gross}만, 세후 화면 ${shownNet}만, 모듈 ${expected.toFixed(1)}만`);
}
}

if (errors.length > 0) {
  console.error(`성과급 세후 검사 실패 ${errors.length}건`);
  errors.slice(0, 20).forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log('LG·포스코·성과급 ETF·회사 여력 점수 세후 검사 통과 (공용 모듈과 같고, 성과급이 늘어도 줄지 않음)');
