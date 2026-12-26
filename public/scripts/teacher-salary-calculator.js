import { calculateTeacherPay, estimateTeacherMonthlyNet } from "./teacher-net-core.js?v=20261226";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const configNode = document.getElementById("tscConfig");

if (!configNode) {
  throw new Error("teacher salary calculator config is missing");
}

const { steps, allowances, defaultInput, presets } = JSON.parse(configNode.textContent || "{}");

// 공유 주소에 담는 조건 (호봉은 step)
const SHARED_FLAGS = ["classTeacher", "position", "specialEducation", "careerUnder5", "fixedTerm"];
const state = { ...defaultInput };
const numberFormatter = new Intl.NumberFormat("ko-KR");

function formatWon(value) {
  return `${numberFormatter.format(Math.round(Number(value || 0)))}원`;
}

function formatMan(value) {
  const totalMan = Math.round(Number(value || 0) / 10000);
  const eok = Math.floor(totalMan / 10000);
  const man = totalMan % 10000;

  if (eok > 0 && man > 0) return `${eok}억 ${numberFormatter.format(man)}만원`;
  if (eok > 0) return `${eok}억원`;
  return `${numberFormatter.format(man)}만원`;
}

function setText(selector, value) {
  const element = $(selector);
  if (element) element.textContent = value;
}

function getStepRow(step) {
  return steps.find((s) => s.step === step) || steps[0];
}

function calculate(input) {
  const row = getStepRow(input.step);
  return { row, ...calculateTeacherPay(input, row.monthlyBase, allowances) };
}

function getNearbySteps(step) {
  const result = [];
  for (let s = step - 3; s <= step + 3; s++) {
    if (s < 1 || s > 40) continue;
    result.push(getStepRow(s));
  }
  return result;
}

function renderAllowanceTable(result) {
  const target = $("#tscAllowanceRows");
  if (!target) return;

  target.innerHTML = result.allowanceItems.map((item) => `
    <tr class="${item.applied ? "" : "tsc-row--inactive"}">
      <td>${item.name}</td>
      <td>${item.applied ? formatWon(item.amount) : "미적용"}</td>
      <td>${item.condition}</td>
    </tr>
  `).join("");
}

function renderNearbyTable(step) {
  const target = $("#tscNearbyRows");
  if (!target) return;

  target.innerHTML = getNearbySteps(step).map((row) => `
    <tr class="${row.step === step ? "is-selected" : ""}">
      <td><strong>${row.step}호봉</strong></td>
      <td>${formatWon(row.monthlyBase)}</td>
      <td>${formatWon(row.annualGross)}</td>
      <td>${formatWon(state.fixedTerm ? Math.round(estimateTeacherMonthlyNet(row.monthlyBase, 0, { fixedTerm: true }) / 1000) * 1000 : row.monthlyNetEstimate)}</td>
    </tr>
  `).join("");
}

function syncInputsFromState() {
  const stepInput = $('[data-tsc="step"]');
  const stepRange = $('[data-tsc="stepRange"]');
  if (stepInput) stepInput.value = String(state.step);
  if (stepRange) stepRange.value = String(state.step);

  $$('[data-tsc]').forEach((input) => {
    const key = input.dataset.tsc;
    if (!key || key === "step" || key === "stepRange") return;
    if (input.type === "checkbox") input.checked = Boolean(state[key]);
  });
}

function clampStep(value) {
  const n = Math.round(Number(value) || 1);
  return Math.min(40, Math.max(1, n));
}

function readInputs() {
  $$('[data-tsc]').forEach((input) => {
    const key = input.dataset.tsc;
    if (!key) return;

    if (input.type === "checkbox") {
      state[key] = input.checked;
    }
  });
}

function render() {
  readInputs();
  syncInputsFromState();

  const result = calculate(state);

  setText("#tscMonthlyNet", formatWon(result.monthlyNet));
  setText("#tscMonthlyBase", formatWon(result.row.monthlyBase));
  setText("#tscAllowanceSum", formatWon(result.allowanceSum));
  setText("#tscAnnualGross", formatWon(result.annualGross));
  setText("#tscAnnualNet", formatWon(result.annualNet));
  setText("#tscStepLabel", String(state.step));
  setText(
    "#tscSummaryText",
    `${state.step}호봉${state.fixedTerm ? " 기간제" : ""} 기준 월 실수령은 약 ${formatMan(result.monthlyNet)}, 연봉은 약 ${formatMan(result.annualGross)}으로 추정됩니다.`
  );

  renderAllowanceTable(result);
  renderNearbyTable(state.step);
}

function applyPreset(id) {
  const preset = presets.find((item) => item.id === id);
  if (!preset) return;

  Object.assign(state, preset.input);
  syncInputsFromState();

  $$(".tsc-preset-btn").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.preset === id);
  });

  render();
}

function applyQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const step = params.get("step");
  if (step) state.step = clampStep(step);
  SHARED_FLAGS.forEach((key) => {
    if (params.get(key) !== null) state[key] = params.get(key) === "true";
  });
}

function init() {
  applyQueryParams();
  syncInputsFromState();

  const stepInput = $('[data-tsc="step"]');
  const stepRange = $('[data-tsc="stepRange"]');

  if (stepInput) {
    stepInput.addEventListener("input", () => {
      state.step = clampStep(stepInput.value);
      render();
    });
  }

  if (stepRange) {
    stepRange.addEventListener("input", () => {
      state.step = clampStep(stepRange.value);
      render();
    });
  }

  $$('[data-tsc]').forEach((input) => {
    const key = input.dataset.tsc;
    if (key === "step" || key === "stepRange") return;
    input.addEventListener("input", render);
    input.addEventListener("change", render);
  });

  $$(".tsc-preset-btn").forEach((button) => {
    button.addEventListener("click", () => applyPreset(button.dataset.preset));
  });

  const resetBtn = document.getElementById("tscResetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      Object.keys(state).forEach((key) => delete state[key]);
      Object.assign(state, defaultInput);
      syncInputsFromState();

      $$(".tsc-preset-btn").forEach((button, index) => {
        button.classList.toggle("is-active", index === 0);
      });

      render();
    });
  }

  const copyBtn = document.getElementById("tscCopyBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const url = new URL(window.location.href);
      url.searchParams.set("step", String(state.step));
      SHARED_FLAGS.forEach((key) => url.searchParams.set(key, String(Boolean(state[key]))));
      await navigator.clipboard?.writeText(url.toString());
      copyBtn.textContent = "링크 복사됨";
      setTimeout(() => { copyBtn.textContent = "링크 복사"; }, 1600);
    });
  }

  render();
}

init();
