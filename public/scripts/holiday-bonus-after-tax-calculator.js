import { calcHolidayBonus } from "./holiday-bonus-core.js?v=20261226b";

(() => {
  const root = document.querySelector(".hbc-page");
  const dataEl = document.getElementById("hbc-data");
  if (!root || !dataEl) return;

  const DATA = JSON.parse(dataEl.textContent || "{}");
  const presets = DATA.presets || [];
  const defaultInput = DATA.defaultInput || {};
  let state = { ...defaultInput };

  const $ = (selector) => root.querySelector(selector);
  const $$ = (selector) => Array.from(root.querySelectorAll(selector));

  function num(value, fallback = 0) {
    if (value === null) return fallback; // 주소에 없는 값
    const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsed) ? Math.max(0, parsed) : fallback;
  }

  function won(value) {
    return `${Math.round(value || 0).toLocaleString("ko-KR")}원`;
  }

  function setText(selector, value) {
    const el = $(selector);
    if (el) el.textContent = value;
  }

  function readInputs() {
    state.bonusGrossAmount = num($('[data-hbc-input="bonusGrossAmount"]')?.value, state.bonusGrossAmount);
    state.annualSalary = num($('[data-hbc-input="annualSalary"]')?.value, state.annualSalary);
    state.taxYear = $('[data-hbc-input="taxYear"]')?.value === "2026" ? "2026" : "2027";
    state.includeLocalIncomeTax = Boolean($('[data-hbc-input="includeLocalIncomeTax"]')?.checked);
    state.pensionHealthReflection = $('[data-hbc-input="pensionHealthReflection"]')?.value || state.pensionHealthReflection;
  }

  // force: 예시·초기화 버튼을 누르면 입력칸에 커서가 남아 있어도 값을 바꾼다
  function syncInputs(force = false) {
    const el = (name) => $(`[data-hbc-input="${name}"]`);
    if (el("bonusGrossAmount") && (force || document.activeElement !== el("bonusGrossAmount"))) {
      el("bonusGrossAmount").value = Math.round(state.bonusGrossAmount).toLocaleString("ko-KR");
    }
    if (el("annualSalary") && (force || document.activeElement !== el("annualSalary"))) {
      el("annualSalary").value = Math.round(state.annualSalary).toLocaleString("ko-KR");
    }
    if (el("taxYear")) el("taxYear").value = state.taxYear;
    if (el("includeLocalIncomeTax")) el("includeLocalIncomeTax").checked = state.includeLocalIncomeTax;
    if (el("pensionHealthReflection")) el("pensionHealthReflection").value = state.pensionHealthReflection;
  }

  function render() {
    readInputs();
    const result = calcHolidayBonus(state);

    setText('[data-hbc-result="bracketLabel"]', `${state.taxYear}년, 연봉 ${Math.round(state.annualSalary / 10000).toLocaleString("ko-KR")}만 원에 상여를 더했을 때 늘어나는 세금 기준`);
    setText('[data-hbc-result="netAmount"]', won(result.netAmount));
    setText('[data-hbc-result="netRate"]', `실수령률 ${result.netRate.toFixed(1)}%`);
    setText('[data-hbc-result="grossAmount"]', won(state.bonusGrossAmount));
    setText('[data-hbc-result="totalDeduction"]', won(result.totalDeduction));
    setText('[data-hbc-result="incomeTax"]', won(result.incomeTax));
    setText('[data-hbc-result="localIncomeTax"]', won(result.localIncomeTax));
    setText('[data-hbc-result="nationalPension"]', won(result.nationalPension));
    setText('[data-hbc-result="healthInsurance"]', won(result.healthInsurance));
    setText('[data-hbc-result="longTermCareInsurance"]', won(result.longTermCareInsurance));
    setText('[data-hbc-result="employmentInsurance"]', won(result.employmentInsurance));
    setText('[data-hbc-result="scenarioTaxOnly"]', won(result.scenarioTaxOnly));
    setText('[data-hbc-result="scenarioTaxPlusEmployment"]', won(result.scenarioTaxPlusEmployment));
    setText('[data-hbc-result="scenarioAllImmediate"]', won(result.scenarioAllImmediate));

    $$("[data-hbc-preset]").forEach((button) => {
      const preset = presets.find((item) => item.id === button.dataset.hbcPreset);
      const isActive = preset && preset.input.bonusGrossAmount === state.bonusGrossAmount && preset.input.annualSalary === state.annualSalary;
      button.classList.toggle("is-active", Boolean(isActive));
    });

    syncInputs();
    syncUrl();
  }

  function syncUrl() {
    const params = new URLSearchParams();
    params.set("bonus", String(Math.round(state.bonusGrossAmount)));
    params.set("salary", String(Math.round(state.annualSalary)));
    params.set("year", state.taxYear);
    if (!state.includeLocalIncomeTax) params.set("local", "0");
    params.set("insurance", state.pensionHealthReflection);
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }

  // 공유 주소에 쓰는 이름. 광고·유입 추적 값(utm_source 등)만 붙은 주소는 복원하지 않는다.
  const SHARE_KEYS = ["bonus", "salary", "year", "local", "insurance"];

  function restoreFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (!SHARE_KEYS.some((key) => params.has(key))) return;
    state.bonusGrossAmount = num(params.get("bonus"), state.bonusGrossAmount);
    state.annualSalary = num(params.get("salary"), state.annualSalary);
    // 연도 선택이 생기기 전의 공유 주소는 2026년으로 계산한 것이다
    state.taxYear = params.get("year") === "2027" ? "2027" : "2026";
    if (params.get("insurance")) state.pensionHealthReflection = params.get("insurance") === "immediate" ? "immediate" : "notReflected";
    state.includeLocalIncomeTax = params.get("local") !== "0";
    syncInputs();
  }

  function bindEvents() {
    $$("[data-hbc-input]").forEach((input) => {
      input.addEventListener("input", render);
      input.addEventListener("change", render);
      input.addEventListener("blur", () => {
        if (["bonusGrossAmount", "annualSalary"].includes(input.dataset.hbcInput)) {
          input.value = num(input.value).toLocaleString("ko-KR");
        }
        render();
      });
    });

    $$("[data-hbc-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        const preset = presets.find((item) => item.id === button.dataset.hbcPreset);
        if (!preset) return;
        state = { ...state, ...preset.input };
        syncInputs(true);
        render();
      });
    });

    document.getElementById("hbcResetBtn")?.addEventListener("click", () => {
      state = { ...defaultInput };
      syncInputs(true);
      render();
    });

    document.getElementById("hbcCopyBtn")?.addEventListener("click", async () => {
      const btn = document.getElementById("hbcCopyBtn");
      try {
        await navigator.clipboard.writeText(window.location.href);
        if (btn) {
          const original = btn.textContent;
          btn.textContent = "링크 복사됨";
          setTimeout(() => {
            btn.textContent = original;
          }, 1600);
        }
      } catch {
        if (btn) btn.textContent = "복사 실패";
      }
    });
  }

  restoreFromUrl();
  bindEvents();
  render();
})();
