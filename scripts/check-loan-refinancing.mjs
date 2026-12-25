// 대출 갈아타기 계산기: 계산식, 회수 기간 판정, 예시표와 수수료율 표를 확인한다.
//   npm run build && node scripts/check-loan-refinancing.mjs
import { readFileSync } from 'node:fs';
import { monthlyPayment, prepaymentFee, recoveryMonths, totalInterest } from '../public/scripts/loan-refinancing-core.js';
import { interestFor } from '../public/scripts/prepayment-penalty-core.js';
import { LRC_DEFAULT_INPUT as base, LRC_EXAMPLES, LRC_PRESETS } from '../src/data/loanRefinancingCalculator.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const near = (name, a, b, gap = 1) => expect(Math.abs(a - b) <= gap, `${name}: ${a} (기대 ${b})`);
const run = (change = {}) => {
  const s = { ...base, ...change };
  const cost = prepaymentFee(s) + s.newLoanCosts;
  const net = totalInterest(s.currentBalance, s.currentAnnualRate, s.remainingMonths, s.currentRepaymentType)
    - totalInterest(s.currentBalance, s.newAnnualRate, s.newTermMonths, s.newRepaymentType) - cost;
  return { s, cost, net, months: recoveryMonths(s, cost) };
};

// 1. 총이자: 중도상환수수료 계산기의 식과 같다
for (const type of ['annuity', 'equalPrincipal', 'bullet']) {
  for (const [rate, months] of [[0.048, 240], [0.041, 1], [0, 120]]) near(`${type} ${rate} ${months}개월`, totalInterest(3e8, rate, months, type), interestFor(3e8, rate, months, type));
}

// 2. 수수료: 3억 × 1.2% × 12 ÷ 36
near('수수료', prepaymentFee(base), 1_200_000);
near('면제 금액이 잔액보다 큼', prepaymentFee({ ...base, penaltyExemptAmount: 4e8 }), 0);

// 3. 이득이면 회수되고 손해면 회수되지 않는다. 회수한 달에 처음으로 비용을 넘는다
const interestUntil = (principal, rate, months, type, until) => {
  let balance = principal; let sum = 0;
  for (let m = 1; m <= Math.min(until, months); m += 1) {
    const interest = balance * rate / 12; sum += interest;
    balance -= type === 'bullet' ? 0 : type === 'equalPrincipal' ? principal / months : monthlyPayment(principal, rate, months, type) - interest;
  }
  return sum;
};
const cases = [{}, ...LRC_PRESETS.map((p) => p.input), { newTermMonths: 180 }, { newRepaymentType: 'equalPrincipal' }, { currentRepaymentType: 'bullet' }, { newAnnualRate: 0.06 }, { newTermMonths: 480 }];
for (const change of cases) {
  const { s, cost, net, months } = run(change);
  const label = JSON.stringify(change).slice(0, 90);
  expect((months !== null) === (net > 0), `판정이 순절감액과 다름 ${label}: ${net}, ${months}`);
  if (months) {
    const saved = (m) => interestUntil(s.currentBalance, s.currentAnnualRate, s.remainingMonths, s.currentRepaymentType, m) - interestUntil(s.currentBalance, s.newAnnualRate, s.newTermMonths, s.newRepaymentType, m);
    expect(saved(months) >= cost - 1 && saved(months - 1) < cost, `회수 시점 ${label}: ${months}개월`);
  }
}
expect(run({ newTermMonths: 180 }).months !== null, '기간을 줄여 월 납입금이 늘어도 총이자가 줄면 이득이어야 함');
expect(run({ prepaymentPenaltyRate: 0, newLoanCosts: 0 }).months === 0, '비용이 없으면 바로 이득');

// 4. 예시표와 화면
const html = readFileSync('dist/tools/loan-refinancing-calculator/index.html', 'utf8');
const row = LRC_EXAMPLES.find((r) => r.balance === 3e8);
near('예시표 3억·0.7%p', row.nets[2], run().net);
expect(html.includes(`${Math.round(row.nets[2] / 1e4).toLocaleString('ko-KR')}만원`), '예시표 값이 화면에 없음');
expect(!html.includes('총 비용 ÷ 월 절감액') && !html.includes('NaN'), '옛 회수 기간 설명이 남음');

if (errors.length) { console.error(`❌ 대출 갈아타기 ${errors.length}건\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('✅ 대출 갈아타기: 계산식과 판정, 예시표 일치');
