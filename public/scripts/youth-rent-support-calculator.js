import { evaluateYouthRent } from "./youth-rent-core.js?v=20261225c";
import { readParam, writeParams } from "./url-state.js";

(() => {
  const root = document.querySelector(".yrsc-page");
  const dataEl = document.getElementById("yrsc-data");
  if (!root || !dataEl) return;

  const cfg = JSON.parse(dataEl.textContent || "{}");
  const $ = (selector) => root.querySelector(selector);
  const $$ = (selector) => Array.from(root.querySelectorAll(selector));

  const moneyKeys = ["monthlyIncome", "originMonthlyIncome", "youthAsset", "originAsset", "monthlyRent"];

  const initialState = {
    age: 26,
    isHomeless: true,
    livesSeparately: true,
    hasLeaseContract: true,
    isIndependent: false,
    monthlyIncome: 1300000,
    originHouseholdSize: 4,
    originMonthlyIncome: 4000000,
    youthAsset: 30000000,
    originAsset: 200000000,
    monthlyRent: 350000,
    excludedReason: "none",
  };
  let state = { ...initialState };

  function num(value, fallback = 0) {
    const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsed) ? Math.max(parsed, 0) : fallback;
  }
  function won(value) {
    return `${Math.round(value).toLocaleString("ko-KR")}원`;
  }

  function judgementLabel(level) {
    if (level === "excluded") return "제외 대상";
    if (level === "likely") return "가능성 높음";
    return "일부 조건 미충족";
  }

  function readState() {
    state.age = num($('[data-yrsc="age"]')?.value, initialState.age);
    state.isHomeless = $('[data-yrsc="isHomeless"]')?.checked ?? true;
    state.livesSeparately = $('[data-yrsc="livesSeparately"]')?.checked ?? true;
    state.hasLeaseContract = $('[data-yrsc="hasLeaseContract"]')?.checked ?? true;
    state.isIndependent = $('[data-yrsc="isIndependent"]')?.checked ?? false;
    state.monthlyIncome = num($('[data-yrsc="monthlyIncome"]')?.value);
    state.originHouseholdSize = num($('[data-yrsc="originHouseholdSize"]')?.value, 4);
    state.originMonthlyIncome = num($('[data-yrsc="originMonthlyIncome"]')?.value);
    state.youthAsset = num($('[data-yrsc="youthAsset"]')?.value);
    state.originAsset = num($('[data-yrsc="originAsset"]')?.value);
    state.monthlyRent = num($('[data-yrsc="monthlyRent"]')?.value);
    state.excludedReason = $('[data-yrsc="excludedReason"]')?.value || "none";
  }

  function setControl(key, value) {
    const el = $(`[data-yrsc="${key}"]`);
    if (!el) return;
    if (el.type === "checkbox") el.checked = Boolean(value);
    else if (moneyKeys.includes(key)) el.value = Number(value || 0).toLocaleString("ko-KR");
    else el.value = String(value);
  }

  function render(result) {
    $('[data-yrsc-result="judgement"]').textContent = judgementLabel(result.judgement);
    const { checks } = result;
    const mark = (key, ok, text) => { $(`[data-yrsc-result="${key}"]`).textContent = text || (ok ? "충족" : "미충족"); };
    mark("ageCheck", checks.age);
    mark("basicCheck", checks.basic);
    mark("youthIncomeCheck", checks.youthIncome);
    mark("originIncomeCheck", checks.originIncome, result.originExempt ? "보지 않음" : "");
    mark("youthAssetCheck", checks.youthAsset);
    mark("originAssetCheck", checks.originAsset, result.originExempt ? "보지 않음" : "");
    $('[data-yrsc-result="excludedCheck"]').textContent = result.isExcluded ? "제외 사유 있음" : "해당 없음";
    $('[data-yrsc-result="monthlyAmount"]').textContent = won(result.monthlyAmount);
    $('[data-yrsc-result="maxTotal"]').textContent = won(result.monthlyAmount * cfg.maxMonths);
    const notes = [`본인 소득은 30%를 뺀 ${won(result.youthEvaluated)}으로 봅니다.`];
    if (result.judgement === "partial") notes.push(`조건을 모두 채우면 월 ${won(result.monthlyIfMet)}을 받을 수 있습니다.`);
    if (!checks.youthIncome) notes.push(result.youthIncome2027
      ? "본인 소득은 2027년 예정 기준(월 274만 원, 공제 없음)으로는 충족합니다."
      : "본인 소득은 2027년 예정 기준(월 274만 원, 공제 없음)으로도 넘습니다.");
    $('[data-yrsc-result="note"]').textContent = notes.join(" ");
  }

  function refresh() {
    readState();
    render(evaluateYouthRent(state, cfg));
    writeParams(Object.fromEntries(Object.entries(state).map(([key, value]) => [key, typeof value === "boolean" ? Number(value) : value])));
  }

  $$("[data-yrsc]").forEach((el) => {
    el.addEventListener("input", refresh);
    el.addEventListener("change", refresh);
  });

  $$("[data-yrsc-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      const preset = cfg.presets.find((item) => item.id === button.dataset.yrscPreset);
      if (!preset) return;
      state = { ...initialState, ...preset.input };
      Object.entries(state).forEach(([key, value]) => setControl(key, value));
      refresh();
    });
  });

  $("#yrscResetBtn")?.addEventListener("click", () => {
    state = { ...initialState };
    Object.entries(state).forEach(([key, value]) => setControl(key, value));
    refresh();
  });

  $("#yrscCopyBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pageAddress.href);
      $("#yrscCopyBtn").textContent = "링크 복사 완료";
      setTimeout(() => { $("#yrscCopyBtn").textContent = "링크 복사"; }, 1600);
    } catch {
      $("#yrscCopyBtn").textContent = "복사 실패";
    }
  });

  // 공유 링크 복원
  Object.keys(initialState).forEach((key) => {
    const raw = readParam(key, "");
    if (raw === "") return;
    const kind = typeof initialState[key];
    setControl(key, kind === "boolean" ? raw === "1" : kind === "number" ? num(raw) : raw);
  });
  if ($('[data-yrsc="excludedReason"]')?.selectedIndex === -1) setControl("excludedReason", "none");
  refresh();
})();
