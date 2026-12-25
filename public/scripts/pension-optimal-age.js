import { claimScenarios, crossoverAge, normalPensionAge } from "./pension-claim-core.js?v=20261225b";

(() => {
  const TYPE_LABEL = { early: '조기수령', normal: '정상수령', delayed: '연기수령' };

  // ─── 초기 상태 ──────────────────────────────────────────────
  let state = {
    currentAge: 55,
    birthYear: 1970,
    normalMonthly: 1200000,
    privateMonthly: 500000,
    retirementMonthly: 700000,
    healthLifeAge: 82,
    expectedLifeAge: 90,
    realRate: 1.0,
  };

  // ─── 유틸 ───────────────────────────────────────────────────
  function q(id) { return document.getElementById(id); }

  function sanitize(val, fallback = 0, min = 0) {
    const n = parseFloat(String(val).replace(/,/g, ''));
    return isNaN(n) || n < min ? fallback : n;
  }

  function wonStr(v) {
    if (v <= 0) return '0원';
    if (v >= 100000000) {
      const okBillion = (v / 100000000).toFixed(1);
      return `${okBillion}억 원`;
    }
    return `${Math.round(v / 10000).toLocaleString('ko-KR')}만 원`;
  }

  function monthlyStr(v) {
    return `${Math.round(v / 10000).toLocaleString('ko-KR')}만 원`;
  }

  // ─── 추천 ───────────────────────────────────────────────────
  function recommend(scenarios, s) {
    // 국민연금 누적액만 비교한다. 개인·퇴직연금은 받는 시기를 따로 정할 수 있다.
    const best = scenarios.reduce((a, b) => (b.toHealth > a.toHealth ? b : a));
    const earliest = scenarios[0];
    const normal = scenarios.find((sc) => sc.type === 'normal');
    const latest = scenarios[scenarios.length - 1];
    const cross = (a, b) => (a && b && a.startAge < b.startAge ? crossoverAge(a.startAge, a.national, b.startAge, b.national) : null);
    const breakEven = cross(earliest, normal);
    const deferBreakEven = cross(normal, latest);
    let msg = `국민연금을 ${s.healthLifeAge}세까지 받는다면 ${best.startAge}세 ${TYPE_LABEL[best.type]}의 누적액이 가장 많습니다.`;
    if (breakEven) msg += ` ${normal.startAge}세 정상수령은 약 ${breakEven.toFixed(1)}세부터 ${earliest.startAge}세 조기수령을 앞섭니다.`;
    if (deferBreakEven) msg += ` ${latest.startAge}세까지 연기하면 약 ${deferBreakEven.toFixed(1)}세를 넘겨 받아야 정상수령보다 유리합니다.`;
    msg += ' 이 결과는 참고용 추정이며, 건강보험료·세금은 포함되지 않습니다.';
    return { best, breakEven, msg };
  }

  // ─── 렌더링 ─────────────────────────────────────────────────
  function renderKpi(scenarios, rec, s) {
    if (!rec) return;

    const { best, breakEven, msg } = rec;
    const earliest = scenarios[0];
    const latest = scenarios[scenarios.length - 1];

    setText('poaRecommended', `${best.startAge}세 ${TYPE_LABEL[best.type]}`);
    setText('poaRecommendedType', `건강수명(${s.healthLifeAge}세) 기준 국민연금 누적액 최대`);

    if (breakEven) {
      setText('poaBreakEven', `약 ${breakEven.toFixed(1)}세`);
    } else {
      setText('poaBreakEven', '비교 불가');
    }

    setText('poaMaxCumulative', wonStr(best.toHealth));
    setText('poaMaxCumulativeType', `${best.startAge}세 시작 기준`);

    if (earliest) {
      setText('poaEarlyMonthly', monthlyStr(earliest.national));
      setText('poaEarlyLabel', `${earliest.startAge}세 시작 · 지급률 ${(earliest.rate * 100).toFixed(1)}%`);
    }

    if (latest) {
      setText('poaDelayedMonthly', monthlyStr(latest.national));
      setText('poaDelayedLabel', `${latest.startAge}세 시작 · 지급률 ${(latest.rate * 100).toFixed(1)}%`);
    }

    setText('poaMessage', msg);
  }

  function renderTable(scenarios, rec) {
    const tbody = q('poaScenarioBody');
    if (!tbody || !scenarios.length) return;

    const recommendedAge = rec?.best?.startAge;

    tbody.innerHTML = scenarios.map(sc => {
      const isRec = sc.startAge === recommendedAge;
      const rateClass = sc.type === 'early' ? ' class="poa-rate"' : sc.type === 'delayed' ? ' class="poa-rate"' : '';
      const rowClass = isRec ? ' class="is-recommended"' : sc.type === 'early' ? ' class="is-early"' : sc.type === 'delayed' ? ' class="is-delayed"' : '';

      return `<tr${rowClass}>
        <td><strong>${sc.startAge}세</strong>${isRec ? ' <span class="poa-rec-badge">추천</span>' : ''}</td>
        <td>${TYPE_LABEL[sc.type]}</td>
        <td${rateClass}>${(sc.rate * 100).toFixed(1)}%</td>
        <td>${monthlyStr(sc.national)}</td>
        <td>${monthlyStr(sc.total)}</td>
        <td>${sc.toHealth > 0 ? wonStr(sc.toHealth) : '<span style="color:#aaa">—</span>'}</td>
        <td>${sc.toLife > 0 ? wonStr(sc.toLife) : '<span style="color:#aaa">—</span>'}</td>
        <td>${sc.discounted > 0 ? wonStr(sc.discounted) : '<span style="color:#aaa">—</span>'}</td>
      </tr>`;
    }).join('');
  }

  function setText(id, text) {
    const el = q(id);
    if (el) el.textContent = text;
  }

  function updateNormalAgeHint() {
    const hint = q('poaNormalAgeHint');
    if (!hint) return;
    const normalAge = normalPensionAge(state.birthYear);
    hint.innerHTML = `정상 수급개시연령: <strong>${normalAge}세</strong> / 조기수령 가능: <strong>${normalAge - 5}세~</strong>`;
  }

  // ─── 입력 읽기 ──────────────────────────────────────────────
  function readInputs() {
    state.currentAge      = sanitize(q('poaCurrentAge')?.value, 55, 40);
    state.birthYear       = sanitize(q('poaBirthYear')?.value, 1970, 1950);
    state.normalMonthly   = sanitize(q('poaNational')?.value, 0, 0);
    state.privateMonthly  = sanitize(q('poaPrivate')?.value, 0, 0);
    state.retirementMonthly = sanitize(q('poaRetirement')?.value, 0, 0);
    state.healthLifeAge   = sanitize(q('poaHealthLife')?.value, 82, 65);
    state.expectedLifeAge = sanitize(q('poaExpectedLife')?.value, 90, 65);
    state.realRate        = sanitize(q('poaRealRate')?.value, 1.0, 0);

  }

  // ─── 전체 업데이트 ──────────────────────────────────────────
  function update() {
    readInputs();
    updateNormalAgeHint();
    const scenarios = claimScenarios({
      birthYear: state.birthYear, currentAge: state.currentAge, normalMonthly: state.normalMonthly,
      otherMonthly: state.privateMonthly + state.retirementMonthly,
      healthAge: state.healthLifeAge, lifeAge: Math.max(state.healthLifeAge, state.expectedLifeAge), realRate: state.realRate,
    });
    const rec = recommend(scenarios, state);
    renderKpi(scenarios, rec, state);
    renderTable(scenarios, rec);
    syncUrl();
  }

  // ─── URL 동기화 ─────────────────────────────────────────────
  function syncUrl() {
    try {
      const params = new URLSearchParams({
        age: state.currentAge,
        birth: state.birthYear,
        national: state.normalMonthly,
        prv: state.privateMonthly,
        retire: state.retirementMonthly,
        health: state.healthLifeAge,
        expect: state.expectedLifeAge,
        real: state.realRate,
      });
      const url = `${location.pathname}?${params.toString()}`;
      history.replaceState(null, '', url);
    } catch (_) {}
  }

  function restoreFromUrl() {
    try {
      const params = new URLSearchParams(location.search);
      if (params.has('age'))       state.currentAge         = sanitize(params.get('age'), 55, 40);
      if (params.has('birth'))     state.birthYear          = sanitize(params.get('birth'), 1970, 1950);
      if (params.has('national'))  state.normalMonthly      = sanitize(params.get('national'), 0, 0);
      if (params.has('prv'))       state.privateMonthly     = sanitize(params.get('prv'), 0, 0);
      if (params.has('retire'))    state.retirementMonthly  = sanitize(params.get('retire'), 0, 0);
      if (params.has('health'))    state.healthLifeAge      = sanitize(params.get('health'), 82, 65);
      if (params.has('expect'))    state.expectedLifeAge    = sanitize(params.get('expect'), 90, 65);
      if (params.has('real'))      state.realRate           = sanitize(params.get('real'), 1.0, 0);

      // 복원된 값을 DOM에 반영
      const setVal = (id, val) => { const el = q(id); if (el) el.value = val; };
      setVal('poaCurrentAge', state.currentAge);
      setVal('poaBirthYear', state.birthYear);
      setVal('poaNational', state.normalMonthly);
      setVal('poaPrivate', state.privateMonthly);
      setVal('poaRetirement', state.retirementMonthly);
      setVal('poaHealthLife', state.healthLifeAge);
      setVal('poaExpectedLife', state.expectedLifeAge);
      setVal('poaRealRate', state.realRate);
    } catch (_) {}
  }

  // ─── 리셋 ───────────────────────────────────────────────────
  function resetAll() {
    state = {
      currentAge: 55, birthYear: 1970,
      normalMonthly: 1200000, privateMonthly: 500000, retirementMonthly: 700000,
      healthLifeAge: 82, expectedLifeAge: 90, realRate: 1.0,
    };
    const setVal = (id, val) => { const el = q(id); if (el) el.value = val; };
    setVal('poaCurrentAge', 55); setVal('poaBirthYear', 1970);
    setVal('poaNational', 1200000); setVal('poaPrivate', 500000); setVal('poaRetirement', 700000);
    setVal('poaHealthLife', 82); setVal('poaExpectedLife', 90); setVal('poaRealRate', 1.0);
    update();
  }

  // ─── 링크 복사 ──────────────────────────────────────────────
  function copyLink() {
    syncUrl();
    navigator.clipboard?.writeText(location.href).catch(() => {});
  }

  // ─── 이벤트 바인딩 ──────────────────────────────────────────
  function bindEvents() {
    const inputs = ['poaCurrentAge','poaBirthYear','poaNational','poaPrivate',
                    'poaRetirement','poaHealthLife','poaExpectedLife','poaRealRate'];
    inputs.forEach(id => {
      const el = q(id);
      if (el) el.addEventListener('input', update);
    });

    const resetBtn = q('poaResetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetAll);

    const copyBtn = q('poaCopyLinkBtn');
    if (copyBtn) copyBtn.addEventListener('click', copyLink);
  }

  // ─── 초기화 ─────────────────────────────────────────────────
  restoreFromUrl();
  bindEvents();
  update();
})();
