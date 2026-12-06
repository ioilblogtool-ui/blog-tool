const koreaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
});

export const statusLabels = {
  open: '접수 중', upcoming: '신청 예정', rolling: '상시 신청', pending: '공고 확인 중', closed: '접수 종료',
};

const statusOrder = Object.keys(statusLabels);

export function dateInKorea(now = new Date()) {
  const parts = Object.fromEntries(koreaDate.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function scheduleStatus(schedule, today) {
  if (schedule.kind !== 'period') return schedule.kind;
  if (today < schedule.start) return 'upcoming';
  if (today > schedule.end) return 'closed';
  return 'open';
}

export function compareSchedules(first, second, today) {
  const status = scheduleStatus(first, today);
  const rank = statusOrder.indexOf(status) - statusOrder.indexOf(scheduleStatus(second, today));
  if (rank || first.kind !== 'period' || second.kind !== 'period') return rank;
  if (status === 'open') return first.end.localeCompare(second.end);
  if (status === 'upcoming') return first.start.localeCompare(second.start);
  return second.end.localeCompare(first.end);
}

export function canApply(status) {
  return status === 'rolling' || status === 'open';
}
