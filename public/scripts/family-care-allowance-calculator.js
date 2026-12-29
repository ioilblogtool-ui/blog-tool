import { careAllowanceMonths, careHouseholdSize, careIncomeLimit } from "./care-support-core.js?v=20261229a";
import { shareFormUrl } from "./form-share-url.js?v=20261226a";

(() => {
  const root = document.querySelector(".fcac-page");
  const dataEl = document.getElementById("fcac-data");
  if (!root || !dataEl) return;

  const cfg = JSON.parse(dataEl.textContent || "{}");
  const $ = (selector) => root.querySelector(selector);
  const $$ = (selector) => Array.from(root.querySelectorAll(selector));

  const initialState = {
    region: "seoul",
    childBirthYear: 2025,
    childBirthMonth: 3,
    applyYear: 2027,
    applyMonth: 3,
    childCount: 1,
    householdSize: 3,
    healthInsuranceFee: 270000,
    insuranceType: "employee",
    careGapReason: "dual_income",
    monthlyCareHours: 40,
  };
  let state = { ...initialState };

  function num(value, fallback = 0) {
    const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsed) ? Math.max(parsed, 0) : fallback;
  }

  function won(value) {
    return `${Math.round(value).toLocaleString("ko-KR")}원`;
  }

  function calcAgeMonths(s) {
    return (s.applyYear - s.childBirthYear) * 12 + (s.applyMonth - s.childBirthMonth);
  }

  function calculate(s) {
    const ageMonths = calcAgeMonths(s);
    const isAgeEligible = ageMonths >= cfg.minAgeMonths && ageMonths <= cfg.maxAgeMonths;
    const isCareGapEligible = s.careGapReason !== "none";
    const isCareHoursEligible = s.monthlyCareHours >= cfg.minCareHours;

    const incomeLimit = careIncomeLimit(cfg.incomeThreshold, { year: s.applyYear, householdSize: s.householdSize, insuranceType: s.insuranceType });
    const isIncomeKnown = s.healthInsuranceFee > 0;
    const isIncomeEligible = isIncomeKnown && s.healthInsuranceFee <= incomeLimit;

    const childCountKey = Math.min(Math.max(s.childCount, 1), 3);
    const monthlyAmount = cfg.monthlyAmountByChild[childCountKey] || 0;
    const maxMonths = cfg.maxMonthsByRegion[s.region] || 12;
    const payableMonths = careAllowanceMonths(ageMonths, { minAgeMonths: cfg.minAgeMonths, maxAgeMonths: cfg.maxAgeMonths, maxMonths });
    const maxTotalAmount = monthlyAmount * payableMonths;

    const coreEligible = isAgeEligible && isCareGapEligible && isCareHoursEligible && isIncomeEligible;
    const judgement = coreEligible ? "likely" : "partial";

    return {
      ageMonths,
      isAgeEligible,
      isCareGapEligible,
      isCareHoursEligible,
      isIncomeKnown,
      isIncomeEligible,
      incomeLimit,
      monthlyAmount,
      maxMonths,
      payableMonths,
      maxTotalAmount,
      judgement,
    };
  }

  function judgementLabel(level) {
    if (level === "likely") return "가능성 높음 (지역 참여 여부는 별도 확인)";
    return "일부 조건 미충족";
  }

  function readState() {
    state.region = $('[data-fcac="region"]')?.value || "seoul";
    state.childBirthYear = num($('[data-fcac="childBirthYear"]')?.value, initialState.childBirthYear);
    state.childBirthMonth = num($('[data-fcac="childBirthMonth"]')?.value, initialState.childBirthMonth);
    state.applyYear = num($('[data-fcac="applyYear"]')?.value, initialState.applyYear);
    state.applyMonth = num($('[data-fcac="applyMonth"]')?.value, initialState.applyMonth);
    state.childCount = num($('[data-fcac="childCount"]')?.value, 1);
    state.householdSize = num($('[data-fcac="householdSize"]')?.value, 3);
    state.healthInsuranceFee = num($('[data-fcac="healthInsuranceFee"]')?.value);
    state.insuranceType = $('[data-fcac="insuranceType"]')?.value || "employee";
    state.careGapReason = $('[data-fcac="careGapReason"]')?.value || "none";
    state.monthlyCareHours = num($('[data-fcac="monthlyCareHours"]')?.value);
  }

  function setControl(key, value) {
    const el = $(`[data-fcac="${key}"]`);
    if (!el) return;
    if (key === "healthInsuranceFee") el.value = Number(value || 0).toLocaleString("ko-KR");
    else el.value = String(value);
  }

  function render(result) {
    $('[data-fcac-result="judgement"]').textContent = judgementLabel(result.judgement);
    $('[data-fcac-result="ageCheck"]').textContent = result.isAgeEligible ? "충족" : "미충족";
    $('[data-fcac-result="incomeCheck"]').textContent = !result.isIncomeKnown ? "보험료 입력 필요" : result.isIncomeEligible ? "충족" : "미충족";
    $('[data-fcac-result="incomeBadge"]').textContent = `${state.applyYear}년 ${careHouseholdSize(state.householdSize)}인 ${cfg.labels.insurance[state.insuranceType].slice(0, 2)} 기준 ${won(result.incomeLimit)} (참고)`;
    $('[data-fcac-result="careHoursCheck"]').textContent = result.isCareHoursEligible ? "충족" : "미충족";
    $('[data-fcac-result="regionCheck"]').textContent = "확인 필요";
    $('[data-fcac-result="monthlyAmount"]').textContent = result.judgement === "likely" ? won(result.monthlyAmount) : "조건 충족 시 " + won(result.monthlyAmount);
    $('[data-fcac-result="maxTotal"]').textContent = result.payableMonths === 0
      ? "대상 연령이 지났습니다"
      : `${result.judgement === "likely" ? "" : "조건 충족 시 "}${won(result.maxTotalAmount)} (${result.payableMonths}개월)`;
  }

  function refresh() {
    readState();
    render(calculate(state));
  }

  $$("[data-fcac]").forEach((el) => {
    el.addEventListener("input", refresh);
    el.addEventListener("change", refresh);
  });

  $$("[data-fcac-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      const preset = cfg.presets.find((item) => item.id === button.dataset.fcacPreset);
      if (!preset) return;
      state = { ...initialState, ...preset.input };
      Object.entries(state).forEach(([key, value]) => setControl(key, value));
      refresh();
    });
  });

  $("#fcacResetBtn")?.addEventListener("click", () => {
    state = { ...initialState };
    Object.entries(state).forEach(([key, value]) => setControl(key, value));
    refresh();
  });

  $("#fcacCopyBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pageAddress.href);
      $("#fcacCopyBtn").textContent = "링크 복사 완료";
      setTimeout(() => { $("#fcacCopyBtn").textContent = "링크 복사"; }, 1600);
    } catch {
      $("#fcacCopyBtn").textContent = "복사 실패";
    }
  });

  const syncUrl = shareFormUrl(root, "fcac");
  $$("[data-fcac-preset]").forEach((button) => button.addEventListener("click", syncUrl));
  $("#fcacResetBtn")?.addEventListener("click", syncUrl);
  refresh();
})();
