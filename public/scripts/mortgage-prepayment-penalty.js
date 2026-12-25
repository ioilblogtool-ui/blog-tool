import { calculatePrepayment } from "./prepayment-penalty-core.js?v=20261225";

(function () {
  "use strict";

  const configEl = document.getElementById("mpcConfig");
  if (!configEl) return;

  const config = JSON.parse(configEl.textContent || "{}");
  const loanTypePresets = Array.isArray(config.loanTypePresets) ? config.loanTypePresets : [];
  const scenarioPresets = Array.isArray(config.scenarioPresets) ? config.scenarioPresets : [];

  const state = {
    loanType: "mortgage",
    prepaymentMode: "full",
    remainingPrincipal: 300000000,
    partialAmount: 100000000,
    penaltyRate: 0.0065,
    loanTermMonths: 360,
    elapsedMonths: 12,
    repayment: "annuity",
    annualRatePercent: 4.2,
  };

  const els = {
    remainingPrincipal: document.getElementById("mpcRemainingPrincipal"),
    partialAmount: document.getElementById("mpcPartialAmount"),
    partialAmountField: document.getElementById("mpcPartialAmountField"),
    penaltyRate: document.getElementById("mpcPenaltyRate"),
    loanTermMonths: document.getElementById("mpcLoanTermMonths"),
    elapsedMonths: document.getElementById("mpcElapsedMonths"),
    repayment: document.getElementById("mpcRepayment"),
    annualRate: document.getElementById("mpcAnnualRate"),
    loanNote: document.getElementById("mpcLoanNote"),
    resultSummary: document.getElementById("mpcResultSummary"),
    penaltyAmount: document.getElementById("mpcPenaltyAmount"),
    interestSavings: document.getElementById("mpcInterestSavings"),
    netSavings: document.getElementById("mpcNetSavings"),
    breakEvenMonths: document.getElementById("mpcBreakEvenMonths"),
    verdictBox: document.getElementById("mpcVerdictBox"),
    verdictBadge: document.getElementById("mpcVerdictBadge"),
    verdictCopy: document.getElementById("mpcVerdictCopy"),
    dPrepaymentAmount: document.getElementById("mpcDPrepaymentAmount"),
    dPenaltyRate: document.getElementById("mpcDPenaltyRate"),
    dRemainingRatio: document.getElementById("mpcDRemainingRatio"),
    dPenalty: document.getElementById("mpcDPenalty"),
    dMonthlyInterest: document.getElementById("mpcDMonthlyInterest"),
    dRemainingMonths: document.getElementById("mpcDRemainingMonths"),
    dInterestSavings: document.getElementById("mpcDInterestSavings"),
    dWaitInterest: document.getElementById("mpcDWaitInterest"),
    dNetSavings: document.getElementById("mpcDNetSavings"),
    resetBtn: document.getElementById("mpcResetBtn"),
    copyBtn: document.getElementById("mpcCopyLinkBtn"),
  };

  function parseWon(value) {
    return Math.max(0, Number(String(value || "").replace(/[^\d.-]/g, "")) || 0);
  }

  function formatInputWon(value) {
    return Math.round(value || 0).toLocaleString("ko-KR");
  }

  function fmtWon(value) {
    const rounded = Math.round(Number(value) || 0);
    return `${rounded.toLocaleString("ko-KR")}원`;
  }

  function fmtBig(value) {
    const rounded = Math.round(Number(value) || 0);
    const sign = rounded < 0 ? "-" : "";
    const abs = Math.abs(rounded);
    const eok = Math.floor(abs / 100000000);
    const man = Math.round((abs % 100000000) / 10000);
    if (eok > 0 && man > 0) return `${sign}${eok}억 ${man.toLocaleString("ko-KR")}만원`;
    if (eok > 0) return `${sign}${eok}억원`;
    if (man > 0) return `${sign}${man.toLocaleString("ko-KR")}만원`;
    return "0원";
  }

  function clampNumber(value, min, max) {
    const n = Number(value);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function getLoanPreset(type) {
    return loanTypePresets.find((preset) => preset.id === type) || loanTypePresets[0];
  }

  function readForm() {
    state.remainingPrincipal = parseWon(els.remainingPrincipal?.value);
    state.partialAmount = parseWon(els.partialAmount?.value);
    state.penaltyRate = clampNumber(Number(els.penaltyRate?.value || 0) / 100, 0, 0.1);
    state.loanTermMonths = clampNumber(Number(els.loanTermMonths?.value || 1), 1, 600);
    state.elapsedMonths = clampNumber(Number(els.elapsedMonths?.value || 0), 0, 600);
    state.repayment = els.repayment?.value || "annuity";
    state.annualRatePercent = clampNumber(Number(els.annualRate?.value || 0), 0, 30);
  }

  function calculate(s) {
    const prepaymentAmount =
      s.prepaymentMode === "full"
        ? s.remainingPrincipal
        : Math.min(s.partialAmount, s.remainingPrincipal);

    const result = calculatePrepayment({
      amount: prepaymentAmount,
      feeRate: s.penaltyRate,
      termMonths: s.loanTermMonths,
      elapsedMonths: s.elapsedMonths,
      annualRate: s.annualRatePercent / 100,
      repayment: s.repayment,
    });
    const { fee, waitInterest } = result;

    let verdict = "기다리는 편";
    let verdictMod = "bad";
    let verdictCopy = `수수료가 없어질 때까지 ${result.feeRemaining}개월 동안 낼 이자(${fmtBig(waitInterest)})가 지금 낼 수수료(${fmtBig(fee)})보다 적습니다.`;
    if (result.loanRemaining <= 0) {
      verdict = "만기 도래";
      verdictMod = "free";
      verdictCopy = "대출 기간이 이미 끝난 조건입니다. 기간을 다시 확인하세요.";
    } else if (fee <= 0) {
      verdict = "수수료 없음";
      verdictMod = "free";
      verdictCopy = "수수료 없이 갚을 수 있는 조건으로 계산됩니다. 약정서의 면제 조건을 다시 확인하세요.";
    } else if (waitInterest > fee * 1.2) {
      verdict = "지금 유리";
      verdictMod = "good";
      verdictCopy = `수수료(${fmtBig(fee)})를 내더라도 지금 갚는 편이 낫습니다. 수수료가 없어질 때까지 ${result.feeRemaining}개월 기다리면 이자로 ${fmtBig(waitInterest)}을 냅니다.`;
    } else if (waitInterest > fee) {
      verdict = "소폭 유리";
      verdictMod = "neutral";
      verdictCopy = "기다리는 동안 낼 이자가 수수료보다 조금 많습니다. 차이가 크지 않으니 비상금과 다른 자금 계획도 함께 보세요.";
    }

    return { prepaymentAmount, ...result, verdict, verdictMod, verdictCopy };
  }

  function setText(node, value) {
    if (node) node.textContent = value;
  }

  function updateVerdict(result) {
    if (!els.verdictBox || !els.verdictBadge) return;
    els.verdictBox.classList.remove(
      "mpc-verdict-box--good",
      "mpc-verdict-box--neutral",
      "mpc-verdict-box--bad",
      "mpc-verdict-box--free"
    );
    els.verdictBadge.classList.remove(
      "mpc-verdict-badge--good",
      "mpc-verdict-badge--neutral",
      "mpc-verdict-badge--bad",
      "mpc-verdict-badge--free"
    );
    els.verdictBox.classList.add(`mpc-verdict-box--${result.verdictMod}`);
    els.verdictBadge.classList.add(`mpc-verdict-badge--${result.verdictMod}`);
    setText(els.verdictBadge, result.verdict);
    setText(els.verdictCopy, result.verdictCopy);
  }

  function updateUI(result) {
    setText(els.penaltyAmount, fmtBig(result.fee));
    setText(els.interestSavings, fmtBig(result.interestSaved));
    setText(els.netSavings, `${result.netSavings >= 0 ? "+" : ""}${fmtBig(result.netSavings)}`);
    setText(
      els.breakEvenMonths,
      result.breakEvenMonths > 0 ? `약 ${result.breakEvenMonths.toFixed(1)}개월` : "즉시 또는 해당 없음"
    );
    setText(
      els.resultSummary,
      `${fmtBig(result.prepaymentAmount)} 상환 기준 · ${result.verdict} · 순 절약 ${result.netSavings >= 0 ? "+" : ""}${fmtBig(result.netSavings)}`
    );
    setText(els.dPrepaymentAmount, fmtWon(result.prepaymentAmount));
    setText(els.dPenaltyRate, `${(state.penaltyRate * 100).toFixed(3)}%`);
    setText(els.dRemainingRatio, `${result.feePeriod}개월 중 ${result.feeRemaining}개월`);
    setText(els.dPenalty, fmtWon(result.fee));
    setText(els.dMonthlyInterest, fmtWon(result.monthlyInterest));
    setText(els.dRemainingMonths, `${result.loanRemaining.toLocaleString("ko-KR")}개월`);
    setText(els.dInterestSavings, fmtWon(result.interestSaved));
    setText(els.dWaitInterest, fmtWon(result.waitInterest));
    setText(els.dNetSavings, `${result.netSavings >= 0 ? "+" : ""}${fmtWon(result.netSavings)}`);
    updateVerdict(result);
  }

  function syncActiveButtons() {
    document.querySelectorAll("[data-loan-type]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.loanType === state.loanType);
    });
    document.querySelectorAll("[data-mode]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.mode === state.prepaymentMode);
    });
    document.querySelectorAll("[data-preset-id]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.presetId === state.activePresetId);
    });
  }

  // 입력 중인 칸은 건드리지 않는다. 값을 지우거나 소수점을 찍는 도중에 바뀌면 입력할 수 없다
  function syncInputs() {
    const editing = document.activeElement;
    const setValue = (el, value) => { if (el && el !== editing) el.value = value; };
    setValue(els.remainingPrincipal, formatInputWon(state.remainingPrincipal));
    setValue(els.partialAmount, formatInputWon(Math.min(state.partialAmount, state.remainingPrincipal)));
    setValue(els.penaltyRate, (state.penaltyRate * 100).toFixed(3));
    setValue(els.loanTermMonths, String(Math.round(state.loanTermMonths)));
    setValue(els.elapsedMonths, String(Math.round(state.elapsedMonths)));
    setValue(els.repayment, state.repayment);
    setValue(els.annualRate, Number(state.annualRatePercent).toFixed(3));
    if (els.partialAmountField) els.partialAmountField.hidden = state.prepaymentMode !== "partial";
    const preset = getLoanPreset(state.loanType);
    if (els.loanNote && preset) els.loanNote.textContent = preset.note;
  }

  function syncUrlParams() {
    const params = new URLSearchParams({
      lt: state.loanType,
      pm: state.prepaymentMode,
      rp: String(Math.round(state.remainingPrincipal)),
      pa: String(Math.round(state.partialAmount)),
      pr: (state.penaltyRate * 100).toFixed(3),
      tm: String(Math.round(state.loanTermMonths)),
      em: String(Math.round(state.elapsedMonths)),
      rt: state.repayment,
      ar: Number(state.annualRatePercent).toFixed(3),
    });
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }

  function render() {
    readForm();
    if (state.partialAmount > state.remainingPrincipal) state.partialAmount = state.remainingPrincipal;
    syncInputs();
    syncActiveButtons();
    updateUI(calculate(state));
    syncUrlParams();
  }

  function onLoanTypeChange(type) {
    const preset = getLoanPreset(type);
    if (!preset) return;
    state.loanType = preset.id;
    state.penaltyRate = preset.defaultPenaltyRate;
    state.loanTermMonths = preset.defaultLoanTermMonths;
    state.elapsedMonths = preset.defaultElapsedMonths;
    state.repayment = preset.defaultRepayment;
    state.annualRatePercent = preset.defaultRatePercent;
    state.activePresetId = "";
    syncInputs();
    render();
  }

  function onModeChange(mode) {
    state.prepaymentMode = mode === "partial" ? "partial" : "full";
    state.activePresetId = "";
    syncInputs();
    render();
  }

  function applyPreset(presetId) {
    const preset = scenarioPresets.find((item) => item.id === presetId);
    if (!preset) return;
    const values = preset.values;
    state.loanType = values.loanType;
    state.remainingPrincipal = values.remainingPrincipal;
    state.penaltyRate = values.penaltyRate;
    state.loanTermMonths = values.loanTermMonths;
    state.elapsedMonths = values.elapsedMonths;
    state.repayment = values.repayment;
    state.annualRatePercent = values.annualRatePercent;
    if (values.prepaymentAmount === "full") {
      state.prepaymentMode = "full";
      state.partialAmount = Math.min(state.partialAmount, state.remainingPrincipal);
    } else {
      state.prepaymentMode = "partial";
      state.partialAmount = values.prepaymentAmount;
    }
    state.activePresetId = presetId;
    syncInputs();
    render();
  }

  function resetAll() {
    Object.assign(state, config.defaultInput || {});
    state.activePresetId = "";
    syncInputs();
    render();
  }

  function loadFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const loanTypes = loanTypePresets.map((preset) => preset.id);
    if (loanTypes.includes(params.get("lt"))) state.loanType = params.get("lt");
    if (["full", "partial"].includes(params.get("pm"))) state.prepaymentMode = params.get("pm");
    if (params.has("rp")) state.remainingPrincipal = parseWon(params.get("rp"));
    if (params.has("pa")) state.partialAmount = parseWon(params.get("pa"));
    if (params.has("pr")) state.penaltyRate = clampNumber(Number(params.get("pr")) / 100, 0, 0.1);
    if (params.has("tm")) state.loanTermMonths = clampNumber(Number(params.get("tm")), 1, 600);
    if (params.has("em")) state.elapsedMonths = clampNumber(Number(params.get("em")), 0, 600);
    // 예전 공유 링크의 rm은 수수료가 남은 개월 수다
    else if (params.has("rm")) state.elapsedMonths = Math.max(0, Math.min(state.loanTermMonths, 36) - clampNumber(Number(params.get("rm")), 0, 600));
    if (["annuity", "equalPrincipal", "bullet"].includes(params.get("rt"))) state.repayment = params.get("rt");
    if (params.has("ar")) state.annualRatePercent = clampNumber(Number(params.get("ar")), 0, 30);
  }

  function bindMoneyInput(input) {
    if (!input) return;
    input.addEventListener("focus", () => {
      input.value = String(parseWon(input.value) || "");
    });
    input.addEventListener("blur", () => {
      input.value = formatInputWon(parseWon(input.value));
      render();
    });
    input.addEventListener("input", () => {
      state.activePresetId = "";
      render();
    });
  }

  document.querySelectorAll("[data-loan-type]").forEach((button) => {
    button.addEventListener("click", () => onLoanTypeChange(button.dataset.loanType));
  });
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => onModeChange(button.dataset.mode));
  });
  document.querySelectorAll("[data-preset-id]").forEach((button) => {
    button.addEventListener("click", () => applyPreset(button.dataset.presetId));
  });

  bindMoneyInput(els.remainingPrincipal);
  bindMoneyInput(els.partialAmount);
  [els.penaltyRate, els.loanTermMonths, els.elapsedMonths, els.repayment, els.annualRate].forEach((input) => {
    if (!input) return;
    input.addEventListener("input", () => {
      state.activePresetId = "";
      render();
    });
    input.addEventListener("blur", () => setTimeout(syncInputs));
  });

  if (els.resetBtn) els.resetBtn.addEventListener("click", resetAll);
  if (els.copyBtn) {
    els.copyBtn.addEventListener("click", () => {
      syncUrlParams();
      navigator.clipboard?.writeText(window.location.href).then(() => {
        const original = els.copyBtn.textContent;
        els.copyBtn.textContent = "복사됨";
        setTimeout(() => {
          els.copyBtn.textContent = original;
        }, 1400);
      });
    });
  }

  loadFromUrl();
  syncInputs();
  render();
})();
