import { SHORT_PAY, addDays, addMonths, buildTimeline, dayBeforeBirthday, shortWorkMaxMonths, shortWorkPay, shortWorkSchedule } from "./leave-short-work-core.js";

const $ = (id) => document.getElementById(id);

function parseConfig() {
  try {
    return JSON.parse(document.getElementById('plsw-config')?.textContent || '{}');
  } catch {
    return { defaults: {}, policy: {} };
  }
}

const CONFIG = parseConfig();
const DEFAULTS = CONFIG.defaults || {};
const POLICY = CONFIG.policy || {};
let timelineChart = null;

function formatWon(value) {
  return `${new Intl.NumberFormat('ko-KR').format(Math.round(Number(value || 0)))}원`;
}

function formatKoreanAmount(value) {
  const amount = Math.round(Number(value || 0));
  const eok = Math.floor(amount / 100000000);
  const man = Math.floor((amount % 100000000) / 10000);
  if (eok > 0 && man > 0) return `${eok}억 ${new Intl.NumberFormat('ko-KR').format(man)}만원`;
  if (eok > 0) return `${eok}억원`;
  return `${new Intl.NumberFormat('ko-KR').format(man)}만원`;
}

function formatMonths(value) {
  return `${Number(value || 0).toFixed(Number(value || 0) % 1 === 0 ? 0 : 1)}개월`;
}

function getNumber(id) {
  return Number($(id)?.value || 0);
}

function getState() {
  return {
    childBirthDate: $('plswChildBirthDate')?.value || DEFAULTS.childBirthDate,
    monthlyOrdinaryWage: getNumber('plswMonthlyWage'),
    weeklyHoursBefore: getNumber('plswWeeklyBefore'),
    weeklyHoursAfter: getNumber('plswWeeklyAfter'),
    companyPay: $('plswCompanyPayInput').value === '' ? null : Math.max(0, getNumber('plswCompanyPayInput')),
    householdType: $('plswHouseholdType')?.value || DEFAULTS.householdType,
    spouseUsedThreeMonths: Boolean($('plswSpouseUsedThreeMonths')?.checked),
    leaveUsedMonths: getNumber('plswLeaveUsedMonths'),
    shortWorkUsedMonths: getNumber('plswShortUsedMonths'),
    plannedLeaveMonths: getNumber('plswPlannedLeaveMonths'),
    scenarioMode: $('plswScenarioMode')?.value || DEFAULTS.scenarioMode,
    startDate: $('plswStartDate').value,
    endDate: $('plswEndDate').value
  };
}

function syncHints(state) {
  const wageHint = $('plswMonthlyWageHint');
  if (wageHint) wageHint.textContent = formatKoreanAmount(state.monthlyOrdinaryWage);
}

function determineLeaveMaxMonths(state) {
  if (state.householdType === 'SINGLE_PARENT' || state.householdType === 'DISABLED_CHILD') {
    return {
      months: POLICY.parentalLeaveExtendedMonths || 18,
      reason: state.householdType === 'SINGLE_PARENT' ? '한부모 가정 입력으로 18개월 연장 조건 충족' : '중증 장애아동 부모 입력으로 18개월 연장 조건 충족'
    };
  }
  if (state.spouseUsedThreeMonths) {
    return {
      months: POLICY.parentalLeaveExtendedMonths || 18,
      reason: '배우자도 같은 자녀로 3개월 이상 사용한 것으로 입력되어 18개월 조건 충족'
    };
  }
  return {
    months: POLICY.parentalLeaveDefaultMonths || 12,
    reason: '현재 입력 기준으로는 기본 12개월 한도로 계산'
  };
}

function calculate(state) {
  const leaveInfo = determineLeaveMaxMonths(state);
  const leaveMaxMonths = leaveInfo.months;
  const leaveUsedMonths = Math.min(Math.max(state.leaveUsedMonths, 0), leaveMaxMonths);
  const leaveRemainingMonths = Math.max(leaveMaxMonths - leaveUsedMonths, 0);

  const shortMaxMonths = shortWorkMaxMonths(leaveUsedMonths);
  const shortUsedMonths = Math.min(Math.max(state.shortWorkUsedMonths, 0), shortMaxMonths);
  const shortRemainingMonths = Math.max(shortMaxMonths - shortUsedMonths, 0);

  const shortPay = shortWorkPay({ wage: state.monthlyOrdinaryWage, before: state.weeklyHoursBefore, after: state.weeklyHoursAfter, companyPay: state.companyPay });
  const leaveExpiry = dayBeforeBirthday(state.childBirthDate, 9);
  const shortExpiry = dayBeforeBirthday(state.childBirthDate, 13);

  let warning = '';
  if (state.weeklyHoursAfter < (POLICY.weeklyHoursMinAfterReduction || 15) || state.weeklyHoursAfter > (POLICY.weeklyHoursMaxAfterReduction || 35)) {
    warning = '단축 후 근로시간은 주 15시간 이상 35시간 이하 기준으로 보는 것이 맞습니다.';
  }

  return {
    leaveMaxMonths,
    leaveUsedMonths,
    leaveRemainingMonths,
    shortMaxMonths,
    shortUsedMonths,
    shortRemainingMonths,
    leaveExpiry,
    shortExpiry,
    shortPay,
    leaveInfo,
    warning
  };
}

const SCENARIOS = [
  { code: 'LEAVE_FIRST', label: '휴직 우선', insight: '돌봄 시간을 먼저 확보하고 이후 단축근무로 이어가는 흐름' },
  { code: 'SHORT_FIRST', label: '단축 우선', insight: '월수입을 지키면서 휴직은 나중으로 남겨두는 흐름' },
  { code: 'MIXED', label: '혼합 사용', insight: '계획한 휴직의 절반만 쓰고 단축근무로 옮겨가는 흐름' },
];

function buildScenarios(state, result) {
  const canShorten = result.shortPay.reducedHours > 0;
  const rows = SCENARIOS.map((scenario) => {
    const timeline = buildTimeline({
      code: scenario.code,
      wage: state.monthlyOrdinaryWage,
      householdType: state.householdType,
      leaveUsed: result.leaveUsedMonths,
      leaveRemaining: result.leaveRemainingMonths,
      shortUsed: result.shortUsedMonths,
      plannedLeave: state.plannedLeaveMonths,
      shortPay: canShorten ? result.shortPay : null
    });
    const count = (status) => timeline.filter((row) => row.status === status).length;
    const leaveMonths = count('육아휴직');
    const shortMonths = count('단축근무');
    return {
      ...scenario,
      timeline,
      monthly: timeline.reduce((sum, row) => sum + row.total, 0) / timeline.length,
      leave: leaveMonths > 0 ? `${leaveMonths}개월 사용` : result.leaveRemainingMonths > 0 ? `쓰지 않고 ${formatMonths(result.leaveRemainingMonths)} 남김` : '남은 휴직 없음',
      short: shortMonths > 0 ? `${shortMonths}개월 사용` : '사용 안 함'
    };
  });

  const autoRow = rows.reduce((best, row) => (row.monthly > best.monthly ? row : best));
  const bestCode = state.scenarioMode === 'AUTO' ? autoRow.code : state.scenarioMode;
  return { rows, bestCode, bestRow: rows.find((row) => row.code === bestCode) || autoRow, autoRow };
}

function updateSummary(state, result, scenarios) {
  $('plswLeaveMaxSummary').textContent = formatMonths(result.leaveMaxMonths);
  $('plswLeaveRemainSummary').textContent = formatMonths(result.leaveRemainingMonths);
  $('plswShortMaxSummary').textContent = formatMonths(result.shortMaxMonths);
  $('plswShortRemainSummary').textContent = formatMonths(result.shortRemainingMonths);
  $('plswShortPaySummary').textContent = formatKoreanAmount(result.shortPay.estimatedMonthlyTotal);
  $('plswBestStrategySummary').textContent = scenarios.bestRow.label;
  $('plswLeaveExpirySummary').textContent = result.leaveExpiry;
  $('plswShortExpirySummary').textContent = result.shortExpiry;

  $('plswEligibilityValue').textContent = `${result.leaveMaxMonths}개월`;
  $('plswEligibilityReason').textContent = result.leaveMaxMonths === 18 ? '연장 조건 충족' : '기본 한도 적용';
  $('plswShortTotalValue').textContent = formatMonths(result.shortMaxMonths);
  $('plswShortReason').textContent = result.shortMaxMonths > 12 ? '기본 1년 중 미사용분 2배 가산' : '기본 12개월 기준';
  $('plswEligibilityNote').textContent = result.warning || `${result.leaveInfo.reason} · 단축근무는 12개월에 기본 육아휴직 1년 중 쓰지 않은 ${formatMonths(Math.max(12 - result.leaveUsedMonths, 0))}의 2배를 더했습니다.`;

  $('plswCompanyPay').textContent = formatKoreanAmount(result.shortPay.companyPay);
  $('plswCompanyNote').textContent = state.companyPay === null ? '단축 후 근로시간 비율 반영' : '회사 안내 금액';
  $('plswGovernmentSupport').textContent = formatKoreanAmount(result.shortPay.governmentSupport);
  $('plswEstimatedTotal').textContent = formatKoreanAmount(result.shortPay.estimatedMonthlyTotal);
  $('plswDeltaCopy').textContent = Math.abs(result.shortPay.deltaVsOriginal) < 1 ? '기존 월급과 같음' : result.shortPay.deltaVsOriginal >= 0
    ? `기존 월급 대비 ${formatKoreanAmount(result.shortPay.deltaVsOriginal)} 증가`
    : `기존 월급 대비 ${formatKoreanAmount(Math.abs(result.shortPay.deltaVsOriginal))} 감소`;
  const firstTenNote = result.shortPay.firstTenHours > 0 ? `최초 ${result.shortPay.firstTenHours}시간: ${formatKoreanAmount(result.shortPay.supportFirst)}${result.shortPay.supportFirstHitCap ? ' (상한 적용)' : ' (상한 미도달)'}` : '최초 10시간 구간 없음';
  const extraNote = result.shortPay.extraHours > 0 ? `추가 ${result.shortPay.extraHours}시간: ${formatKoreanAmount(result.shortPay.supportExtra)}${result.shortPay.supportExtraHitCap ? ' (상한 적용)' : ' (상한 미도달)'}` : '추가 단축분 없음';
  $('plswPayNote').textContent = `회사 지급 ${formatKoreanAmount(result.shortPay.companyPay)} + 정부 지원 ${formatKoreanAmount(result.shortPay.governmentSupport)} 구조 · ${firstTenNote} · ${extraNote}`;
  $('plswReducedHoursLabel').textContent = `주 ${result.shortPay.reducedHours}시간 단축`;

  const reductionNote = result.shortPay.supportReduction >= 1
    ? ` 회사 지급액과 지원금의 합이 월 통상임금을 넘어 초과분 ${formatWon(result.shortPay.supportReduction)}을 지원금에서 뺐습니다.`
    : '';
  const firstFormulaValue = $('plswFormulaFirstValue');
  const firstFormulaCode = $('plswFormulaFirstCode');
  const extraFormulaValue = $('plswFormulaExtraValue');
  const extraFormulaCode = $('plswFormulaExtraCode');
  const formulaNote = $('plswFormulaNote');

  if (firstFormulaValue) {
    firstFormulaValue.textContent = result.shortPay.firstTenHours > 0
      ? formatKoreanAmount(result.shortPay.supportFirst)
      : '해당 없음';
  }

  if (firstFormulaCode) {
    firstFormulaCode.textContent = result.shortPay.firstTenHours > 0
      ? `${formatKoreanAmount(result.shortPay.supportFirstBase)}(통상임금 100%, 상한 ${formatKoreanAmount(SHORT_PAY.firstTenCap)}·하한 ${formatKoreanAmount(SHORT_PAY.minBase)}) × ${result.shortPay.firstTenHours}/${state.weeklyHoursBefore}`
      : '최초 10시간 구간 없음';
  }

  if (extraFormulaValue) {
    extraFormulaValue.textContent = result.shortPay.extraHours > 0
      ? formatKoreanAmount(result.shortPay.supportExtra)
      : '해당 없음';
  }

  if (extraFormulaCode) {
    extraFormulaCode.textContent = result.shortPay.extraHours > 0
      ? `${formatKoreanAmount(result.shortPay.supportExtraBase)}(통상임금 80%, 상한 ${formatKoreanAmount(SHORT_PAY.extraCap)}·하한 ${formatKoreanAmount(SHORT_PAY.minBase)}) × ${result.shortPay.extraHours}/${state.weeklyHoursBefore}`
      : '추가 단축분 없음';
  }

  if (formulaNote) {
    formulaNote.textContent = result.shortPay.reducedHours > 0
      ? `최초 10시간 구간은 월 통상임금 100%에 250만원 상한을 먼저 비교하고, 추가 단축분은 월 통상임금 80%에 160만원 상한을 먼저 비교합니다. 두 구간 모두 기준액 하한은 50만원이며, 여기에 단축 전 주 근로시간 비율을 곱해 계산합니다.${reductionNote} 현재 입력 기준 총 정부 지원금은 ${formatKoreanAmount(result.shortPay.governmentSupport)}입니다.`
      : '단축시간이 없어서 정부 지원금 계산식이 적용되지 않습니다.';
  }

  const firstRatio = result.shortPay.reducedHours > 0 ? (result.shortPay.firstTenHours / result.shortPay.reducedHours) * 100 : 0;
  const extraRatio = result.shortPay.reducedHours > 0 ? (result.shortPay.extraHours / result.shortPay.reducedHours) * 100 : 0;
  const firstBar = $('plswFirstTenBar');
  const extraBar = $('plswExtraBar');
  if (firstBar) firstBar.style.flex = String(Math.max(firstRatio, result.shortPay.reducedHours > 0 ? 1 : 0));
  if (extraBar) extraBar.style.flex = String(Math.max(extraRatio, result.shortPay.extraHours > 0 ? 1 : 0));

  $('plswScenarioNote').textContent = `앞으로 12개월 월수입 평균이 가장 높은 것은 ${scenarios.autoRow.label}입니다. 현재 선택은 ${scenarios.bestRow.label}입니다.`;
}

// 같은 월급으로 주 35~15시간을 나란히 본다. 회사 안내 금액은 고른 시간에만 맞으므로 여기서는 시간 비례로 계산한다.
const HOURS = [35, 30, 25, 20, 15];

function renderHours(state) {
  const { monthlyOrdinaryWage: wage, weeklyHoursBefore: before } = state;
  $('plswHoursNote').textContent = `월 통상임금 ${formatKoreanAmount(wage)}, 주 ${before}시간에서 줄일 때 (추정)`;
  $('plswHoursTable').innerHTML = HOURS.filter((after) => after < before).map((after) => {
    const pay = shortWorkPay({ wage, before, after });
    const less = Math.max(0, -pay.deltaVsOriginal);
    return `
    <tr class="${after === state.weeklyHoursAfter ? 'is-highlight' : ''}">
      <td><strong>주 ${after}시간</strong></td>
      <td><strong>${formatWon(pay.estimatedMonthlyTotal)}</strong></td>
      <td>${less < 1 ? '차이 없음' : `−${formatWon(less)}`}</td>
      <td>${formatWon(pay.companyPay)}</td>
      <td>${formatWon(pay.governmentSupport)}</td>
    </tr>`;
  }).join('');
}

function renderScenarioTable(scenarios) {
  const tbody = $('plswScenarioTable');
  if (!tbody) return;
  tbody.innerHTML = scenarios.rows.map((row) => `
    <tr class="${row.code === scenarios.bestCode ? 'is-highlight' : ''}">
      <td><strong>${row.label}</strong></td>
      <td>${formatKoreanAmount(row.monthly)}</td>
      <td>${row.leave}</td>
      <td>${row.short}</td>
      <td>${row.insight}</td>
    </tr>
  `).join('');
}

function initOrUpdateChart(rows) {
  const canvas = $('plsw-timeline-chart');
  if (!canvas || !window.Chart) return;
  const labels = rows.map((row) => `${row.month}개월차`);
  const company = rows.map((row) => Math.round(row.companyPay / 10000));
  const support = rows.map((row) => Math.round(row.support / 10000));

  if (timelineChart) {
    timelineChart.data.labels = labels;
    timelineChart.data.datasets[0].data = company;
    timelineChart.data.datasets[1].data = support;
    timelineChart.update();
    return;
  }

  timelineChart = new window.Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: '회사 지급',
          data: company,
          backgroundColor: '#B4B2A9',
          borderRadius: 4,
          borderSkipped: false,
          stack: 'cash'
        },
        {
          label: '지원금',
          data: support,
          backgroundColor: '#1D9E75',
          borderRadius: 4,
          borderSkipped: false,
          stack: 'cash'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}만원`
          }
        }
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { color: '#888780', font: { size: 10 } }
        },
        y: {
          stacked: true,
          ticks: { callback: (value) => `${value}만`, color: '#888780', font: { size: 10 } },
          grid: { color: '#F0EFED' }
        }
      }
    }
  });
}

function renderTimeline(rows, scenarios) {
  const tbody = $('plswTimelineTable');
  if (tbody) {
    tbody.innerHTML = rows.map((row) => `
      <tr>
        <td>${row.month}개월차</td>
        <td>${row.status}</td>
        <td>${formatWon(row.companyPay)}</td>
        <td>${formatWon(row.support)}</td>
        <td>${formatWon(row.total)}</td>
      </tr>
    `).join('');
  }
  $('plswTimelineNote').textContent = `${scenarios.bestRow.label} 기준으로 앞으로 12개월 현금흐름을 단순화해 정리한 표입니다.`;
  initOrUpdateChart(rows);
}

const formatDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일`;
};

/** 기본값: 지금 신청해도 30일 전 기한을 지킬 수 있는 다음 달 1일부터 6개월 */
function setDefaultDates() {
  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10);
  const earliest = addDays(today, 30);
  const start = earliest.endsWith('-01') ? earliest : addMonths(`${earliest.slice(0, 7)}-01`, 1);
  $('plswStartDate').value = start;
  $('plswEndDate').value = addDays(addMonths(start, 6), -1);
}

function renderSchedule(state) {
  const schedule = shortWorkSchedule({ start: state.startDate, end: state.endDate, birth: state.childBirthDate });
  const show = (id, text) => { $(id).textContent = text; };
  show('plswCompanyDeadline', schedule ? `${formatDate(schedule.companyDeadline)}까지` : '—');
  show('plswClaimFrom', schedule ? `${formatDate(schedule.claimFrom)}부터` : '—');
  show('plswClaimUntil', schedule ? `${formatDate(schedule.claimUntil)}까지` : '—');
  const notes = [];
  if (!schedule) notes.push('시작일과 종료일을 확인하세요. 종료일은 시작일보다 빠를 수 없습니다.');
  else {
    if (schedule.childAgeOk === false) notes.push('시작하는 날 아이가 만 13세 이상입니다. 초등학교 6학년 이하일 때만 신청할 수 있습니다.');
    if (!schedule.oneMonth) notes.push('단축은 한 번에 1개월 이상 써야 합니다. 근로계약이 1개월 안에 끝나는 기간제 근로자는 남은 계약기간만큼 쓸 수 있습니다.');
    if (!schedule.enoughForBenefit) notes.push(`단축 기간이 ${schedule.days}일입니다. 급여를 받으려면 30일 이상이어야 합니다.`);
  }
  $('plswScheduleNote').textContent = notes.join(' ');
  $('plswScheduleNote').hidden = notes.length === 0;
}

function applyQueryState() {
  const params = new URLSearchParams(pageAddress.search);
  const mapping = {
    birth: 'plswChildBirthDate',
    wage: 'plswMonthlyWage',
    wh: 'plswWeeklyBefore',
    rwh: 'plswWeeklyAfter',
    company: 'plswCompanyPayInput',
    type: 'plswHouseholdType',
    leaveUsed: 'plswLeaveUsedMonths',
    shortUsed: 'plswShortUsedMonths',
    plan: 'plswPlannedLeaveMonths',
    scenario: 'plswScenarioMode',
    from: 'plswStartDate',
    to: 'plswEndDate'
  };

  Object.entries(mapping).forEach(([key, id]) => {
    const value = params.get(key);
    if (value !== null && $(id)) $(id).value = value;
  });

  if (params.has('spouse3') && $('plswSpouseUsedThreeMonths')) {
    $('plswSpouseUsedThreeMonths').checked = params.get('spouse3') === '1';
  }
}

function syncQuery(state) {
  const params = new URLSearchParams();
  params.set('birth', state.childBirthDate);
  params.set('wage', String(Math.round(state.monthlyOrdinaryWage)));
  params.set('wh', String(state.weeklyHoursBefore));
  params.set('rwh', String(state.weeklyHoursAfter));
  if (state.companyPay !== null) params.set('company', String(state.companyPay));
  params.set('type', state.householdType);
  params.set('spouse3', state.spouseUsedThreeMonths ? '1' : '0');
  params.set('leaveUsed', String(state.leaveUsedMonths));
  params.set('shortUsed', String(state.shortWorkUsedMonths));
  params.set('plan', String(state.plannedLeaveMonths));
  params.set('scenario', state.scenarioMode);
  params.set('from', state.startDate);
  params.set('to', state.endDate);
  const next = `${window.location.pathname}?${params.toString()}`;
  pageAddress.replace(next);
}

function render() {
  const state = getState();
  syncHints(state);
  const result = calculate(state);
  const scenarios = buildScenarios(state, result);
  updateSummary(state, result, scenarios);
  renderHours(state);
  renderSchedule(state);
  renderScenarioTable(scenarios);
  renderTimeline(scenarios.bestRow.timeline, scenarios);
  syncQuery(state);
}

function resetForm() {
  $('plswChildBirthDate').value = DEFAULTS.childBirthDate;
  $('plswCompanyPayInput').value = '';
  $('plswMonthlyWage').value = String(DEFAULTS.monthlyOrdinaryWage);
  $('plswWeeklyBefore').value = String(DEFAULTS.weeklyHoursBefore);
  $('plswWeeklyAfter').value = String(DEFAULTS.weeklyHoursAfter);
  $('plswHouseholdType').value = DEFAULTS.householdType;
  $('plswSpouseUsedThreeMonths').checked = Boolean(DEFAULTS.spouseUsedThreeMonths);
  $('plswLeaveUsedMonths').value = String(DEFAULTS.leaveUsedMonths);
  $('plswShortUsedMonths').value = String(DEFAULTS.shortWorkUsedMonths);
  $('plswPlannedLeaveMonths').value = String(DEFAULTS.plannedLeaveMonths);
  $('plswScenarioMode').value = DEFAULTS.scenarioMode;
  setDefaultDates();
  render();
}

function flashButton(button, label) {
  if (!button) return;
  const original = button.textContent;
  button.textContent = label;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1600);
}

const page = document.querySelector('[data-calculator]')?.dataset.calculator;
if (page === 'parental-leave-short-work-calculator') {
  setDefaultDates();
  applyQueryState();

  [
    'plswChildBirthDate',
    'plswCompanyPayInput',
    'plswMonthlyWage',
    'plswWeeklyBefore',
    'plswWeeklyAfter',
    'plswHouseholdType',
    'plswLeaveUsedMonths',
    'plswShortUsedMonths',
    'plswPlannedLeaveMonths',
    'plswScenarioMode',
    'plswStartDate',
    'plswEndDate'
  ].forEach((id) => {
    const element = $(id);
    element?.addEventListener('input', render);
    element?.addEventListener('change', render);
  });

  $('plswSpouseUsedThreeMonths')?.addEventListener('change', render);
  $('calcPlswBtn')?.addEventListener('click', render);
  $('resetPlswBtn')?.addEventListener('click', () => {
    resetForm();
    flashButton($('resetPlswBtn'), '초기화됨');
  });
  $('copyPlswLinkBtn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pageAddress.href);
      flashButton($('copyPlswLinkBtn'), '링크 복사됨');
    } catch {
      flashButton($('copyPlswLinkBtn'), '복사 실패');
    }
  });

  render();
}





