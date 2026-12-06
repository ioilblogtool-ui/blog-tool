import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BENEFITS, AUDIENCES, CALENDAR_META, calendarSources } from '../src/data/governmentBenefitCalendar2027.ts';
import { canApply, compareSchedules, dateInKorea, scheduleStatus } from '../public/scripts/government-benefit-calendar-2027-core.js';

const work = BENEFITS.find(benefit => benefit.id === 'work-incentive');
const [halfYear, annual] = work.schedules;
assert.equal(halfYear.label.includes('2026년 하반기 근로소득'), true);
assert.deepEqual([halfYear.start, halfYear.end], ['2027-03-01', '2027-03-15']);
assert.equal(annual.kind, 'pending');
assert.equal(annual.application, undefined);
assert.equal(dateInKorea(new Date('2027-02-28T14:59:59Z')), '2027-02-28');
assert.equal(dateInKorea(new Date('2027-02-28T15:00:00Z')), '2027-03-01');

for (const [date, status, apply] of [
  ['2027-02-28', 'upcoming', false], ['2027-03-01', 'open', true],
  ['2027-03-15', 'open', true], ['2027-03-16', 'closed', false],
]) {
  assert.equal(scheduleStatus(halfYear, date), status);
  assert.equal(canApply(status), apply);
}
const rolling = BENEFITS.find(benefit => benefit.id === 'housing').schedules[0];
assert.equal(scheduleStatus(rolling, '2027-03-01'), 'rolling');
assert.ok(compareSchedules(halfYear, rolling, '2027-03-01') < 0);
assert.ok(compareSchedules(rolling, halfYear, '2027-03-16') < 0);
assert.ok(compareSchedules(annual, halfYear, '2027-03-16') < 0);

assert.equal(new Set(BENEFITS.map(benefit => benefit.id)).size, BENEFITS.length);
for (const benefit of BENEFITS) {
  assert.ok(benefit.audiences.length && benefit.audiences.every(audience => audience in AUDIENCES), benefit.id);
  assert.ok(benefit.schedules.length, benefit.id);
  for (const source of calendarSources(benefit)) assert.equal(new URL(source.href).protocol, 'https:');
  for (const schedule of benefit.schedules) {
    if (schedule.kind === 'period') {
      assert.match(schedule.start, /^\d{4}-\d{2}-\d{2}$/);
      assert.match(schedule.end, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(schedule.start <= schedule.end, benefit.id);
    }
    if (schedule.kind === 'pending') assert.equal(schedule.application, undefined, benefit.id);
    if (schedule.application) assert.equal(new URL(schedule.application.href).protocol, 'https:');
  }
  for (const link of benefit.related ?? []) assert.ok(existsSync(`src/pages${link.href.slice(0, -1)}.astro`), link.href);
}
const output = `dist/reports/${CALENDAR_META.slug}/index.html`;
if (existsSync(output)) {
  const html = readFileSync(output, 'utf8');
  assert.equal((html.match(/data-benefit-card(?=\s|>)/g) ?? []).length, BENEFITS.length);
  assert.ok(html.includes('datetime="2027-03-01"') && html.includes('datetime="2027-03-15"'));
  assert.ok(html.includes('https://bigyocalc.com/reports/government-benefit-calendar-2027/'));
  assert.ok(readFileSync('dist/reports/2026-government-welfare-benefits/index.html','utf8').includes('/reports/government-benefit-calendar-2027/'));
}
console.log('신청 캘린더 검증 통과: 한국 날짜, 접수 경계, 공고 대기, 공식 접수 링크, 정적 카드와 역방향 링크');
