// 서울 아파트 전세 리포트의 문구 속 숫자가 데이터로 계산한 값과 같은지 확인한다.
//   npm run build && node scripts/check-seoul-jeonse-report.mjs
import { existsSync, readFileSync } from 'node:fs';
import { seoulApartmentJeonseReport as r, formatManwon, monthlyInterest } from '../src/data/seoulApartmentJeonseReport.ts';
import { LIRC_BASE_RATE } from '../src/data/loanInterestRateChangeCalculator.ts';

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const path = `dist/reports/${r.meta.slug}/index.html`;
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const html = readFileSync(path, 'utf8');
const faq = r.faq.map((item) => item.answer).join(' ');
const { reb, rates } = r;

// 1. 전셋값: 상승액·상승률·전세가율이 원래 금액과 맞다
const rise = ((reb.jeonseManwon / reb.jeonseYearAgoManwon - 1) * 100).toFixed(1);
for (const text of [r.meta.description, faq]) {
  expect(text.includes(formatManwon(reb.jeonseManwon)) && text.includes(`${rise}%`), `평균 전셋값·상승률(${rise}%)이 문구에 없음`);
}
expect(faq.includes(`${(reb.jeonseManwon - reb.jeonseYearAgoManwon).toLocaleString('ko-KR')}만 원`), 'FAQ 상승액이 다름');
// 발표 전세가율은 단지별로 계산해 평균 금액의 비율과 다를 수 있어 크게 벗어나는지만 본다
expect(Math.abs((reb.jeonseManwon / reb.saleManwon) * 100 - reb.jeonseRatio) < 6, '전세가율이 평균 금액과 크게 다름');

// 2. KB 흐름: 설명 문구의 비율이 맞다
const kb = Object.fromEntries(r.kbPoints.map((p) => [p.label, p]));
const pct = (a, b) => ((kb[b].manwon / kb[a].manwon - 1) * 100).toFixed(1);
expect(kb['2025년 10월'].note.includes(`${pct('2023년 7월', '2025년 10월')}%`), 'KB 저점 대비 상승률이 다름');
expect(kb['2026년 11월'].note.includes(`${(kb['2026년 11월'].manwon / kb['2015년 12월'].manwon).toFixed(1)}배`), 'KB 배수가 다름');
expect(faq.includes(formatManwon(kb['2026년 11월'].manwon)), 'FAQ에 KB 11월 값 없음');

// 3. 거래량으로 계산한 월세 비중과 증감률이 표와 같다
const row = Object.fromEntries(r.yearOnYear.map((x) => [x.label, x]));
const num = (s) => { const m = s.match(/^(?:(\d+)만 ?)?([\d,]+)?/); return Number(m[1] ?? 0) * 10000 + Number((m[2] ?? '0').replace(/,/g, '')); };
const change = (x) => ((num(x.now) / num(x.before) - 1) * 100).toFixed(1);
for (const key of ['전세 거래', '월세 거래', '전세 매물']) expect(row[key].change === `${change(row[key]) > 0 ? '+' : ''}${change(row[key])}%`, `${key} 증감률 ${change(row[key])}%`);
const share = (when) => ((num(row['월세 거래'][when]) / (num(row['월세 거래'][when]) + num(row['전세 거래'][when]))) * 100).toFixed(1);
expect(row['월세 비중'].before === `${share('before')}%` && row['월세 비중'].now === `${share('now')}%`, `월세 비중 ${share('before')} → ${share('now')}`);
expect(r.rentShare.at(-1).rentShare.toFixed(1) === share('now') && faq.includes(`${share('now')}%`), '최근 월세 비중이 표와 다름');

// 4. 대출 이자
const m = monthlyInterest(10000, rates.jeonseLoan);
const low = monthlyInterest(10000, rates.low);
const chun = (v) => `약 ${Math.floor(v.toFixed(1))}만 ${Math.round((Number(v.toFixed(1)) % 1) * 10)}천 원`;
expect(faq.includes(`${Math.round(m * 12)}만 원`) && faq.includes(chun(m)) && faq.includes(chun(m - low)), `1억 원 이자 ${chun(m)}, 차이 ${chun(m - low)}`);
expect(rates.history.at(-1).jeonseLoan === rates.jeonseLoan && rates.history.some((h) => h.label === rates.lowLabel && h.jeonseLoan === rates.low), '금리 표와 대표 금리가 다름');
expect(LIRC_BASE_RATE.current === rates.baseRate, '기준금리가 대출 금리 변동 계산기와 다름');

// 5. 옛 추정값이 남지 않았다
for (const old of ['5.8억', '11.2억', '2026-02-26', '전세 비중 43%', '참고금리', '1,810만원']) expect(!html.includes(old), `옛 문구 남음: ${old}`);

if (errors.length) { console.error(errors.map((e) => `❌ ${e}`).join('\n')); process.exit(1); }
console.log('✅ 서울 아파트 전세 리포트: 문구와 계산값 일치');
