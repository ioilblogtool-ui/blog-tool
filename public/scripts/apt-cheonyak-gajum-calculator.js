import { calcGajum } from "./apt-cheonyak-gajum-core.js?v=20261225";

const configEl = document.getElementById("cygConfig");
const { defaults = {}, regionRefLines = [] } = JSON.parse(configEl?.textContent || "{}");

const state = {
  homelessYears: defaults.homelessYears ?? 5,
  dependentsCount: defaults.dependentsCount ?? 2,
  subscriptionYears: defaults.subscriptionYears ?? 5,
  isHouseholder: defaults.isHouseholder ?? true,
  subscriptionMonths: defaults.subscriptionMonths ?? 0,
  spousePoints: defaults.spousePoints ?? 0,
  under30Single: defaults.under30Single ?? false,
};

// --- DOM refs ---
const homelessSlider = document.getElementById("cygHomelessSlider");
const homelessYearsInput = document.getElementById("cygHomelessYears");
const homelessScoreVal = document.getElementById("cygHomelessScoreVal");

const depMinusBtn = document.getElementById("cygDepMinus");
const depPlusBtn = document.getElementById("cygDepPlus");
const depCountEl = document.getElementById("cygDepCount");
const depScoreVal = document.getElementById("cygDepScoreVal");

const subYearsInput = document.getElementById("cygSubYears");
const subMonthsInput = document.getElementById("cygSubMonths");
const spouseSelect = document.getElementById("cygSpouse");
const under30Checkbox = document.getElementById("cygUnder30");
const homelessNote = document.getElementById("cygHomelessNote");
const subNote = document.getElementById("cygSubNote");
const subScoreVal = document.getElementById("cygSubScoreVal");

const householderCheckbox = document.getElementById("cygHouseholder");
const householderLabel = document.getElementById("cygHouseholderLabel");

const totalScoreEl = document.getElementById("cygTotalScore");
const scoreBadgeEl = document.getElementById("cygScoreBadge");
const homelessScoreEl = document.getElementById("cygHomelessScore");
const depScoreEl = document.getElementById("cygDepScore");
const subScoreEl = document.getElementById("cygSubScore");
const strategyListEl = document.getElementById("cygStrategyList");

const resetBtn = document.getElementById("resetCygBtn");
const copyBtn = document.getElementById("copyCygLinkBtn");

let chart = null;

function getScoreLevel(score) {
  if (score >= 60) return "top";
  if (score >= 45) return "high";
  if (score >= 30) return "mid";
  return "low";
}

const SCORE_LEVEL_LABELS = {
  top: "최상위",
  high: "높음",
  mid: "보통",
  low: "낮음",
};

function getStrategyMessages(st, result) {
  const msgs = [];
  const { totalScore, homelessScore, dependentsScore, subscriptionScore } = result;

  if (st.under30Single) {
    msgs.push("무주택기간은 만 30세가 된 날부터 셉니다. 그 전에 혼인신고를 하면 신고일부터 점수가 쌓입니다.");
  } else if (homelessScore < 20) {
    msgs.push("무주택기간은 1년에 2점씩 올라갑니다. 본인이나 배우자가 집을 사면 처분한 뒤부터 다시 셉니다.");
  }
  if (dependentsScore < 20) {
    msgs.push("부양가족 요건(배우자, 직계존속·직계비속)을 꼼꼼히 확인해 인정 가능한 인원을 파악하세요.");
  }
  if (st.spousePoints === 0 && subscriptionScore < 17) {
    msgs.push("배우자도 청약통장이 있으면 가입기간에 따라 최대 3점을 더할 수 있습니다.");
  }
  if (subscriptionScore < 10) {
    msgs.push("청약통장 가입기간은 시간이 쌓일수록 점수가 올라갑니다. 해지하지 말고 유지하는 것이 핵심입니다.");
  }
  if (!st.isHouseholder) {
    msgs.push("부모·조부모는 신청자가 세대주일 때만 부양가족으로 인정됩니다. 지금 세대원이라면 부모를 뺀 인원으로 계산하세요.");
  }
  if (totalScore < 30) {
    msgs.push("현재 점수대는 경쟁이 낮은 지방 소규모 단지나 특별공급(신혼부부·생애최초) 병행 검토를 추천합니다.");
  }
  if (msgs.length === 0) {
    msgs.push("높은 점수대입니다. 목표 지역과 공급유형 기준을 먼저 정한 뒤 모집공고문을 꼼꼼히 확인하세요.");
  }
  return msgs;
}

function calculate() {
  const score = calcGajum(state);
  const result = {
    totalScore: score.total,
    homelessScore: score.homeless,
    dependentsScore: score.dependents,
    subscriptionScore: score.subscription,
    ownSubscriptionScore: score.ownSubscription,
  };
  return { ...result, scoreLevel: getScoreLevel(score.total), strategyMessages: getStrategyMessages(state, result) };
}

function updateUI(result) {
  const { totalScore, homelessScore, dependentsScore, subscriptionScore, ownSubscriptionScore, scoreLevel, strategyMessages } = result;

  // KPI cards
  if (totalScoreEl) totalScoreEl.textContent = String(totalScore);
  if (homelessScoreEl) homelessScoreEl.textContent = String(homelessScore);
  if (depScoreEl) depScoreEl.textContent = String(dependentsScore);
  if (subScoreEl) subScoreEl.textContent = String(subscriptionScore);

  // Score badge
  if (scoreBadgeEl) {
    scoreBadgeEl.textContent = SCORE_LEVEL_LABELS[scoreLevel];
    scoreBadgeEl.className = `cyg-score-badge cyg-score-badge--${scoreLevel}`;
  }

  // Score previews in aside
  if (homelessScoreVal) homelessScoreVal.textContent = String(homelessScore);
  if (depScoreVal) depScoreVal.textContent = String(dependentsScore);
  if (subScoreVal) subScoreVal.textContent = String(subscriptionScore);

  if (homelessNote) homelessNote.hidden = !state.under30Single;
  if (subNote) subNote.textContent = `/ 17점 (본인 ${ownSubscriptionScore} + 배우자 ${state.spousePoints})`;

  // Strategy messages
  if (strategyListEl) {
    strategyListEl.innerHTML = strategyMessages
      .map((msg) => `<li>${msg}</li>`)
      .join("");
  }

  // Chart
  updateChart(totalScore);
}

function updateChart(myScore) {
  const canvas = document.getElementById("cygRegionChart");
  if (!canvas) return;

  const labels = ["내 점수", ...regionRefLines.map((r) => r.label)];
  const myData = [myScore, null, null, null, null];
  const refData = [null, ...regionRefLines.map((r) => r.minScore)];
  const refRangeData = [null, ...regionRefLines.map((r) => r.maxScore - r.minScore)];

  if (chart) {
    chart.data.datasets[0].data = myData;
    chart.data.datasets[1].data = refData;
    chart.data.datasets[2].data = refRangeData;
    chart.update();
    return;
  }

  chart = new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "내 점수",
          data: myData,
          backgroundColor: "#1a56db",
          borderRadius: 6,
          barThickness: 20,
        },
        {
          label: "참고선 하한",
          data: refData,
          backgroundColor: "rgba(0,0,0,0)",
          borderColor: "rgba(0,0,0,0)",
          barThickness: 20,
        },
        {
          label: "참고선 범위",
          data: refRangeData,
          backgroundColor: "rgba(107,114,128,0.25)",
          borderRadius: 6,
          barThickness: 20,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(ctx) {
              if (ctx.datasetIndex === 0) return `내 점수: ${ctx.raw}점`;
              if (ctx.datasetIndex === 1) return null;
              const idx = ctx.dataIndex - 1;
              if (regionRefLines[idx]) {
                const r = regionRefLines[idx];
                return `참고선: ${r.minScore}~${r.maxScore}점 (${r.note})`;
              }
              return null;
            },
          },
          filter(item) {
            return item.datasetIndex !== 1;
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          min: 0,
          max: 84,
          ticks: { font: { size: 11 } },
        },
        y: {
          stacked: true,
          ticks: { font: { size: 12 } },
        },
      },
    },
  });
}

const clampInt = (value, max) => Math.max(0, Math.min(max, Math.floor(Number(value) || 0)));

function readAndRecalc() {
  state.homelessYears = clampInt(homelessYearsInput?.value, 30);
  state.subscriptionYears = clampInt(subYearsInput?.value, 20);
  state.subscriptionMonths = clampInt(subMonthsInput?.value, 11);
  state.spousePoints = clampInt(spouseSelect?.value, 3);
  state.under30Single = under30Checkbox?.checked ?? false;
  state.isHouseholder = householderCheckbox?.checked ?? true;
  syncUnder30();
  updateUI(calculate());
  syncUrlParams();
}

function syncUnder30() {
  if (homelessSlider) homelessSlider.disabled = state.under30Single;
  if (homelessYearsInput) homelessYearsInput.disabled = state.under30Single;
}

// --- Slider sync ---
if (homelessSlider && homelessYearsInput) {
  homelessSlider.addEventListener("input", () => {
    homelessYearsInput.value = homelessSlider.value;
    readAndRecalc();
  });
  homelessYearsInput.addEventListener("input", () => {
    const v = Math.max(0, Math.min(30, Number(homelessYearsInput.value) || 0));
    homelessSlider.value = String(v);
    readAndRecalc();
  });
}

// --- Stepper ---
if (depMinusBtn && depPlusBtn && depCountEl) {
  depMinusBtn.addEventListener("click", () => {
    state.dependentsCount = Math.max(0, state.dependentsCount - 1);
    depCountEl.textContent = String(state.dependentsCount);
    const result = calculate();
    updateUI(result);
    syncUrlParams();
  });
  depPlusBtn.addEventListener("click", () => {
    state.dependentsCount = Math.min(6, state.dependentsCount + 1);
    depCountEl.textContent = String(state.dependentsCount);
    const result = calculate();
    updateUI(result);
    syncUrlParams();
  });
}

// --- Sub years & householder ---
subYearsInput?.addEventListener("input", readAndRecalc);
subMonthsInput?.addEventListener("input", readAndRecalc);
spouseSelect?.addEventListener("change", readAndRecalc);
under30Checkbox?.addEventListener("change", readAndRecalc);
householderCheckbox?.addEventListener("change", () => {
  state.isHouseholder = householderCheckbox.checked;
  if (householderLabel) {
    householderLabel.textContent = state.isHouseholder ? "세대주" : "세대원";
  }
  readAndRecalc();
});

// --- URL params ---
function syncUrlParams() {
  const url = new URL(window.location.href);
  url.searchParams.set("hy", String(state.homelessYears));
  url.searchParams.set("dc", String(state.dependentsCount));
  url.searchParams.set("sy", String(state.subscriptionYears));
  url.searchParams.set("sm", String(state.subscriptionMonths));
  url.searchParams.set("sp", String(state.spousePoints));
  url.searchParams.set("u30", state.under30Single ? "1" : "0");
  url.searchParams.set("hh", state.isHouseholder ? "1" : "0");
  window.history.replaceState(null, "", url.toString());
}

function restoreFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (params.has("hy")) state.homelessYears = clampInt(params.get("hy"), 30);
  if (params.has("dc")) state.dependentsCount = clampInt(params.get("dc"), 6);
  if (params.has("sy")) state.subscriptionYears = clampInt(params.get("sy"), 20);
  if (params.has("sm")) state.subscriptionMonths = clampInt(params.get("sm"), 11);
  if (params.has("sp")) state.spousePoints = clampInt(params.get("sp"), 3);
  if (params.has("u30")) state.under30Single = params.get("u30") === "1";
  if (params.has("hh")) state.isHouseholder = params.get("hh") === "1";
  syncDom();
}

function syncDom() {
  if (homelessSlider) homelessSlider.value = String(state.homelessYears);
  if (homelessYearsInput) homelessYearsInput.value = String(state.homelessYears);
  if (depCountEl) depCountEl.textContent = String(state.dependentsCount);
  if (subYearsInput) subYearsInput.value = String(state.subscriptionYears);
  if (subMonthsInput) subMonthsInput.value = String(state.subscriptionMonths);
  if (spouseSelect) spouseSelect.value = String(state.spousePoints);
  if (under30Checkbox) under30Checkbox.checked = state.under30Single;
  if (householderCheckbox) householderCheckbox.checked = state.isHouseholder;
  if (householderLabel) householderLabel.textContent = state.isHouseholder ? "세대주" : "세대원";
  syncUnder30();
}

// --- Reset ---
resetBtn?.addEventListener("click", () => {
  Object.assign(state, defaults);
  syncDom();
  updateUI(calculate());
  syncUrlParams();
});

// --- Copy link ---
copyBtn?.addEventListener("click", () => {
  navigator.clipboard?.writeText(window.location.href).then(() => {
    const original = copyBtn.textContent;
    copyBtn.textContent = "복사됨!";
    setTimeout(() => { copyBtn.textContent = original; }, 1500);
  });
});

// --- Init ---
restoreFromUrl();
const initialResult = calculate();
updateUI(initialResult);
