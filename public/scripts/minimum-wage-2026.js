import { calculateMinimumWage2026 } from "./minimum-wage-2026-core.js?v=20261225f";

(function () {
  const root = document.querySelector(".mwc-page");
  const configNode = document.getElementById("mwcConfig");
  if (!root || !configNode) return;

  const config = JSON.parse(configNode.textContent || "{}");
  const minimumWage = Number(config.minimumWage) || 10320;
  const presets = config.presets || [];
  const formatter = new Intl.NumberFormat("ko-KR");

  const q = (selector) => root.querySelector(selector);
  const qa = (selector) => Array.from(root.querySelectorAll(selector));
  const parseNum = (value) => Number(String(value ?? "").replace(/[^\d.]/g, "")) || 0;
  const fmt = (value) => `${formatter.format(Math.round(value || 0))}원`;
  const setText = (selector, value) => {
    qa(selector).forEach((element) => {
      element.textContent = value;
    });
  };

  function toggleField(selector, visible) {
    const element = q(selector);
    if (element) element.hidden = !visible;
  }

  function readState() {
    const hourlyMode = q("[data-mwc-hourly-mode]")?.value || "auto";
    const manualWage = parseNum(q("[data-mwc-hourly-wage]")?.value);
    const isManual = hourlyMode === "manual";
    const isTrainee = Boolean(q("[data-mwc-trainee]")?.checked);
    const weeklyHours = Math.max(0, Math.min(40, parseNum(q("[data-mwc-weekly-hours]")?.value) || 40));
    const dailyHours = Math.max(0, parseNum(q("[data-mwc-daily-hours]")?.value) || 8);
    const weeklyDays = Math.max(1, Math.min(7, parseNum(q("[data-mwc-weekly-days]")?.value) || 5));
    const includeHoliday = Boolean(q("[data-mwc-include-holiday]")?.checked);
    const deductionMode = q("[data-mwc-deduction-mode]")?.value || "estimated";
    const customRate = parseNum(q("[data-mwc-custom-rate]")?.value) / 100;
    const baseHourlyWage = isManual ? manualWage : minimumWage;
    const hourlyWage = isManual && isTrainee ? baseHourlyWage * 0.9 : baseHourlyWage;

    return {
      hourlyMode,
      hourlyWage,
      baseHourlyWage,
      weeklyHours,
      dailyHours,
      weeklyDays,
      includeHoliday,
      deductionMode,
      customRate,
      isTrainee: isManual && isTrainee,
      isManual,
    };
  }

  function render(state, result) {
    setText("[data-mwc-monthly-net]", fmt(result.monthlyNet));
    setText("[data-mwc-monthly-gross]", fmt(result.monthlyGross));
    setText("[data-mwc-effective-hourly]", fmt(result.effectiveHourly));
    setText("[data-mwc-daily-gross]", fmt(result.dailyGross));
    setText("[data-mwc-weekly-gross]", fmt(result.weeklyGross));
    setText("[data-mwc-annual-gross]", fmt(result.annualGross));
    setText("[data-mwc-annual-net]", fmt(result.annualNet));
    setText("[data-mwc-holiday-week]", fmt(result.weeklyHolidayPayWeek));
    setText("[data-mwc-holiday-month]", fmt(result.monthlyHolidayPay));
    setText("[data-mwc-national-pension]", fmt(result.nationalPension));
    setText("[data-mwc-health-insurance]", fmt(result.healthInsurance));
    setText("[data-mwc-long-term-care]", fmt(result.longTermCare));
    setText("[data-mwc-employment-insurance]", fmt(result.employmentInsurance));
    setText("[data-mwc-income-tax]", fmt(result.incomeTax + result.localTax));
    setText("[data-mwc-total-deduction]", fmt(result.totalDeduction));
    setText("[data-mwc-deficit-amount]", fmt(result.monthlyDeficit));
    setText("[data-mwc-holiday-status]", result.isHolidayEligible ? "발생 가능" : "미발생");

    const badge = q("[data-mwc-compliance-badge]");
    if (badge) {
      badge.textContent = result.isCompliant ? (state.isTrainee ? "충족(수습 90%)" : "충족") : "미달";
      badge.className = result.isCompliant ? "mwc-badge mwc-badge--ok" : "mwc-badge mwc-badge--warn";
    }

    const insuranceNote = q("[data-mwc-insurance-note]");
    if (insuranceNote) insuranceNote.hidden = !result.isShortTime;

    const holidayNote = q("[data-mwc-holiday-note]");
    if (holidayNote) {
      holidayNote.textContent = result.isHolidayEligible
        ? `주 ${state.weeklyHours}시간 기준 주휴수당 발생 가능`
        : "주 15시간 미만 - 주휴수당 미발생";
    }

    const deficitBanner = q("[data-mwc-deficit-banner]");
    if (deficitBanner) {
      deficitBanner.hidden = !(state.isManual && !result.isCompliant);
    }

    toggleField("[data-mwc-hourly-field]", state.isManual);
    toggleField("[data-mwc-trainee-field]", state.isManual);
    toggleField("[data-mwc-custom-rate-field]", state.deductionMode === "custom");
    toggleField("[data-mwc-compliance-section]", state.isManual);
  }

  // 공유 링크: 입력칸 값을 주소에 담고, 열 때 되돌린다.
  const URL_FIELDS = {
    mode: "[data-mwc-hourly-mode]", wage: "[data-mwc-hourly-wage]", hours: "[data-mwc-weekly-hours]", daily: "[data-mwc-daily-hours]",
    days: "[data-mwc-weekly-days]", holiday: "[data-mwc-include-holiday]", ded: "[data-mwc-deduction-mode]", rate: "[data-mwc-custom-rate]", trainee: "[data-mwc-trainee]",
  };

  function syncUrl() {
    const params = new URLSearchParams();
    Object.entries(URL_FIELDS).forEach(([key, selector]) => {
      const el = q(selector);
      if (el) params.set(key, el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value);
    });
    history.replaceState(null, "", `${location.pathname}?${params}`);
  }

  function restoreFromUrl() {
    const params = new URLSearchParams(location.search);
    Object.entries(URL_FIELDS).forEach(([key, selector]) => {
      const el = q(selector);
      if (!el || !params.has(key)) return;
      const value = params.get(key);
      if (el.type === "checkbox") el.checked = value === "1";
      else if (el.tagName === "SELECT") { if ([...el.options].some((option) => option.value === value)) el.value = value; }
      else if (value !== "" && Number.isFinite(Number(value))) el.value = value;
    });
    if (![...params.keys()].some((key) => key in URL_FIELDS)) return;
    qa("[data-mwc-preset]").forEach((button) => button.classList.remove("is-active"));
  }

  // 1일 시간이나 근무일수를 바꾸면 주 소정근로시간(최대 40시간)을 맞춘다.
  function syncWeeklyHours() {
    const daily = parseNum(q("[data-mwc-daily-hours]")?.value);
    const days = parseNum(q("[data-mwc-weekly-days]")?.value);
    const weekly = q("[data-mwc-weekly-hours]");
    if (daily > 0 && days > 0 && weekly) weekly.value = String(Math.min(40, daily * days));
  }

  function update() {
    const state = readState();
    render(state, calculateMinimumWage2026(state));
    syncUrl();
  }

  function applyPreset(id) {
    const preset = presets.find((item) => item.id === id);
    if (!preset) return;

    const hourlyMode = q("[data-mwc-hourly-mode]");
    const hourlyWage = q("[data-mwc-hourly-wage]");
    const weeklyHours = q("[data-mwc-weekly-hours]");
    const dailyHours = q("[data-mwc-daily-hours]");
    const weeklyDays = q("[data-mwc-weekly-days]");
    const includeHoliday = q("[data-mwc-include-holiday]");

    if (hourlyMode) hourlyMode.value = preset.hourlyMode;
    if (hourlyWage) hourlyWage.value = preset.hourlyWage;
    if (weeklyHours) weeklyHours.value = preset.weeklyHours;
    if (dailyHours) dailyHours.value = preset.dailyHours;
    if (weeklyDays) weeklyDays.value = preset.weeklyDays;
    if (includeHoliday) includeHoliday.checked = Boolean(preset.includeWeeklyHoliday);

    qa("[data-mwc-preset]").forEach((button) => {
      button.classList.toggle("is-active", button.getAttribute("data-mwc-preset") === id);
    });

    update();
  }

  function reset() {
    applyPreset("fulltime");
    const deductionMode = q("[data-mwc-deduction-mode]");
    const customRate = q("[data-mwc-custom-rate]");
    const trainee = q("[data-mwc-trainee]");
    if (deductionMode) deductionMode.value = "estimated";
    if (customRate) customRate.value = "9.8";
    if (trainee) trainee.checked = false;
    update();
  }

  function copyLink() {
    const text = window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  }

  ["[data-mwc-daily-hours]", "[data-mwc-weekly-days]"].forEach((selector) => q(selector)?.addEventListener("input", syncWeeklyHours));
  root.addEventListener("input", update);
  root.addEventListener("change", update);
  qa("[data-mwc-preset]").forEach((button) => {
    button.addEventListener("click", () => applyPreset(button.getAttribute("data-mwc-preset")));
  });
  document.getElementById("mwcResetBtn")?.addEventListener("click", reset);
  document.getElementById("mwcCopyLinkBtn")?.addEventListener("click", copyLink);

  restoreFromUrl();
  update();
})();
