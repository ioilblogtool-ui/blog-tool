import { canApply, compareSchedules, dateInKorea, scheduleStatus, statusLabels } from './government-benefit-calendar-2027-core.js';

const calendar = document.querySelector('[data-benefit-calendar]');

if (calendar) {
  const list = calendar.querySelector('[data-calendar-list]');
  const filters = calendar.querySelector('[data-calendar-filters]');
  const count = calendar.querySelector('[data-calendar-count]');
  const empty = calendar.querySelector('[data-calendar-empty]');
  const audienceButtons = [...filters.querySelectorAll('[data-audience]')];
  const statusFilter = filters.querySelector('select');
  const cards = [...list.querySelectorAll('[data-benefit-card]')].map(card => ({
    card,
    audiences: card.dataset.audiences.split(' '),
    schedules: [...card.querySelectorAll('[data-schedule]')].map(row => ({
      row, kind: row.dataset.kind, start: row.dataset.start, end: row.dataset.end,
    })),
  }));

  let selectedAudience = 'all';
  let today;

  function render() {
    today = dateInKorea();
    const filter = statusFilter.value;
    const visible = [];
    const hidden = [];

    for (const item of cards) {
      for (const schedule of item.schedules) {
        const status = scheduleStatus(schedule, today);
        schedule.row.hidden = filter !== "all" && status !== filter;
        const badge = schedule.row.querySelector('[data-status]');
        badge.dataset.status = status;
        badge.textContent = statusLabels[status];
        const application = schedule.row.querySelector('[data-application]');
        if (application) application.hidden = !canApply(status);
      }

      const matching = item.schedules.filter(schedule => filter === 'all' || scheduleStatus(schedule, today) === filter);
      item.card.hidden = !matching.length || (selectedAudience !== 'all' && !item.audiences.includes(selectedAudience));
      if (item.card.hidden) {
        hidden.push(item.card);
        continue;
      }
      matching.sort((first, second) => compareSchedules(first, second, today));
      visible.push({ card: item.card, schedule: matching[0] });
    }

    visible.sort((first, second) => compareSchedules(first.schedule, second.schedule, today));
    const ordered = [...visible.map(item => item.card), ...hidden];
    ordered.forEach((card, index) => {
      if (list.children[index] !== card) list.insertBefore(card, list.children[index] ?? null);
    });
    const label = `${visible.length}개 사업`;
    if (count.textContent !== label) count.textContent = label;
    empty.hidden = visible.length !== 0;
  }

  function selectAudience(audience) {
    selectedAudience = audience;
    audienceButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.audience === audience)));
  }

  audienceButtons.forEach(button => button.addEventListener('click', () => {
    selectAudience(button.dataset.audience);
    render();
  }));
  statusFilter.addEventListener('change', render);
  empty.querySelector('button').addEventListener('click', () => {
    selectAudience('all');
    statusFilter.value = 'all';
    render();
    audienceButtons[0].focus();
  });
  filters.hidden = false;
  render();
  window.setInterval(() => { if (today !== dateInKorea()) render(); }, 60_000);
  window.addEventListener('pageshow', () => { if (today !== dateInKorea()) render(); });
}
