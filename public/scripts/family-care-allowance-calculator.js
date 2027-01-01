import { careHouseholdSize, careIncomeLimit } from "./care-support-core.js?v=20261229a";
import { familyCareResult, isMonth, monthLabel, toMonth } from "./family-care-core.js";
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
    city: "",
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

  function calculate(s) {
    return familyCareResult({
      region: s.region,
      city: s.city,
      birth: toMonth(s.childBirthYear, s.childBirthMonth),
      apply: toMonth(s.applyYear, s.applyMonth),
      childCount: s.childCount,
      hours: s.monthlyCareHours,
      hasCareGap: s.careGapReason !== "none",
      isDualIncome: s.careGapReason === "dual_income",
      fee: s.healthInsuranceFee,
    }, cfg.rules[s.region], (year) => careIncomeLimit(cfg.incomeThreshold, { year, householdSize: s.householdSize, insuranceType: s.insuranceType }));
  }

  function judgementLabel(r) {
    if (r.area === "excluded") return "신청할 수 없는 시·군";
    if (r.area === "past") return "접수가 끝난 사업";
    if (r.area === "future") return "2028년 공고 전";
    if (r.level === "partial") return "일부 조건 미충족";
    if (r.level === "check") return "확인 필요";
    return r.area === "check" ? "가능성 높음 (지역 참여 여부는 별도 확인)" : "가능성 높음";
  }

  function areaLabel(r) {
    if (r.area === "open") return state.region === "seoul" ? "서울 전체" : "접수하는 시·군";
    return { later: `${monthLabel(r.apply)}부터 접수`, choose: "시·군을 고르세요", excluded: "2027년 미참여", past: "지난 사업", future: "공고 전", check: "확인 필요" }[r.area];
  }

  /** 받침에 맞춰 "은" 또는 "는"을 붙인다 */
  const withTopic = (name) => name + ((name.charCodeAt(name.length - 1) - 0xac00) % 28 ? "은" : "는");

  function noteText(r) {
    if (r.area === "excluded") return `${withTopic(state.city)} 2027년 경기 아이키움지원금에 참여하지 않습니다. 시·군이 따로 하는 돌봄 지원이 있는지 확인해 보세요.`;
    if (r.area === "past") return "경기도의 2027년 사업은 2026년 12월부터 신청을 받았습니다. 신청 달을 2026년 12월 이후로 바꿔 보세요.";
    if (r.area === "future") return "2027년 12월에 신청하면 2028년 돌봄입니다. 2028년 사업은 아직 공고가 없어 계산하지 않습니다.";
    const parts = [];
    if (r.months > 0) parts.push(`돌봄 기간은 ${monthLabel(r.first)}부터 ${monthLabel(r.last)}까지입니다.`);
    if (r.area === "later") parts.push(`${withTopic(state.city)} ${monthLabel(r.apply)}부터 접수해 그때 신청하는 것으로 계산했습니다.`);
    if (state.region === "gyeonggi" && r.months > 0) parts.push("2027년 12월까지만 더한 금액이며, 12월은 20일까지 돌본 시간만 인정합니다. 다음 해에는 새로 신청해야 합니다.");
    if (r.income === "discount") parts.push("보험료는 기준을 넘지만 맞벌이 소득 25% 경감을 적용하면 대상이 될 수 있습니다. 정부 아이돌봄서비스 소득 유형으로 확인하세요.");
    return parts.join(" ");
  }

  function readState() {
    state.region = $('[data-fcac="region"]')?.value || "seoul";
    const cityEl = $('[data-fcac="city"]');
    const isGyeonggi = state.region === "gyeonggi";
    $("[data-fcac-city-field]")?.toggleAttribute("hidden", !isGyeonggi);
    if (cityEl && !isGyeonggi) cityEl.value = "";
    state.city = cityEl?.value || "";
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

  function render(r) {
    const set = (key, text) => { $(`[data-fcac-result="${key}"]`).textContent = text; };
    const rule = cfg.rules[state.region];
    const blocked = r.level === "blocked";
    const prefix = r.level === "likely" ? "" : "조건 충족 시 ";

    set("judgement", judgementLabel(r));
    set("ageLabel", `대상 연령(${rule.minAge}~${rule.maxAge}개월)`);
    set("ageCheck", r.ageOk ? "충족" : "미충족");
    set("incomeCheck", { unknown: "보험료 입력 필요", ok: "충족", discount: "맞벌이 경감 확인 필요", over: "미충족" }[r.income]);
    set("incomeBadge", `${r.incomeYear}년 ${careHouseholdSize(state.householdSize)}인 ${cfg.labels.insurance[state.insuranceType].slice(0, 2)} 기준 ${won(r.incomeLimit)} (참고)`);
    set("hoursLabel", `돌봄시간(월 ${rule.minHours}시간↑)`);
    set("careHoursCheck", r.hoursOk ? "충족" : "미충족");
    set("regionCheck", areaLabel(r));
    set("monthlyAmount", blocked ? "계산하지 않음" : prefix + won(r.monthly));
    if (blocked) set("maxTotal", "계산하지 않음");
    else if (r.noMonthsReason === "old") set("maxTotal", "대상 연령이 지났습니다");
    else if (r.noMonthsReason === "young") set("maxTotal", "2027년 안에 24개월이 되지 않습니다");
    else set("maxTotal", `${prefix}${won(r.total)} (${r.months}개월)`);
    set("note", noteText(r));
  }

  function refresh() {
    readState();
    if (!isMonth(state.childBirthMonth) || !isMonth(state.applyMonth)) {
      $$("[data-fcac-result]").forEach((el) => { if (!/Label$/.test(el.dataset.fcacResult)) el.textContent = "-"; });
      $('[data-fcac-result="judgement"]').textContent = "출생 월과 신청 월을 1~12로 입력하세요";
      return;
    }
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
