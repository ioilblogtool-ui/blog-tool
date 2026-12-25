import { GUARD_DEFAULTS, GUARD_PATTERNS, calcGuardPay, normalizeBreaks } from "./security-guard-pay-core.js?v=20261225-2027";

(() => {
  const root = document.querySelector(".sgsc-page");
  if (!root) return;

  const $ = (selector) => root.querySelector(selector);
  const field = (name) => $(`[data-sgsc="${name}"]`);
  const won = (value) => `${Math.round(value).toLocaleString("ko-KR")}원`;
  const minus = (value) => (Math.round(value) > 0 ? `-${won(value)}` : won(0));
  const hours = (value) => `${Number(value.toFixed(1)).toLocaleString("ko-KR")}시간`;
  const AGE_BANDS = ["under60", "60to64", "65plus"];

  function num(value, fallback) {
    const text = String(value ?? "").replace(/[^\d.]/g, "");
    const parsed = Number(text);
    return text !== "" && Number.isFinite(parsed) ? parsed : fallback;
  }

  function readForm() {
    const pattern = $('input[name="sgscPattern"]:checked')?.value ?? GUARD_DEFAULTS.pattern;
    return {
      pattern,
      hourlyWage: num(field("hourlyWage").value, 0),
      ...normalizeBreaks({ pattern: "ALTERNATE_DAY", breakHours: num(field("breakHours").value, 0), nightBreakHours: num(field("nightBreakHours").value, 0) }),
      approved: field("approved").checked,
      deduct: field("deduct").checked,
      ageBand: field("ageBand").value,
    };
  }

  function writeForm(state) {
    root.querySelectorAll('input[name="sgscPattern"]').forEach((el) => { el.checked = el.value === state.pattern; });
    field("hourlyWage").value = Math.round(state.hourlyWage).toLocaleString("ko-KR");
    field("breakHours").value = String(state.breakHours);
    field("nightBreakHours").value = String(state.nightBreakHours);
    field("approved").checked = state.approved;
    field("deduct").checked = state.deduct;
    field("ageBand").value = state.ageBand;
  }

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    const state = { ...GUARD_DEFAULTS };
    if (Object.hasOwn(GUARD_PATTERNS, params.get("p") ?? "")) state.pattern = params.get("p");
    state.hourlyWage = num(params.get("w"), state.hourlyWage);
    state.breakHours = num(params.get("b"), state.breakHours);
    state.nightBreakHours = num(params.get("nb"), state.nightBreakHours);
    if (/^[01]$/.test(params.get("ap") ?? "")) state.approved = params.get("ap") === "1";
    if (/^[01]$/.test(params.get("d") ?? "")) state.deduct = params.get("d") === "1";
    if (AGE_BANDS.includes(params.get("age"))) state.ageBand = params.get("age");
    return { ...state, ...normalizeBreaks({ ...state, pattern: "ALTERNATE_DAY" }) };
  }

  function writeUrl(state) {
    const url = new URL(window.location.href);
    const values = { p: state.pattern, w: state.hourlyWage, b: state.breakHours, nb: state.nightBreakHours, ap: Number(state.approved), d: Number(state.deduct), age: state.ageBand };
    for (const [key, value] of Object.entries(values)) url.searchParams.set(key, String(value));
    window.history.replaceState(null, "", url);
  }

  function render() {
    const state = readForm();
    const r = calcGuardPay(state);
    const set = (key, value) => {
      const el = $(`[data-sgsc-result="${key}"]`);
      if (el) el.textContent = value;
    };
    set("netPay", won(r.netPay));
    set("grossPay", won(r.grossPay));
    set("nightPremium", won(r.nightPremium));
    set("monthlyHours", hours(r.monthlyHours));
    set("basePay", won(r.basePay));
    set("nightDetail", won(r.nightPremium));
    set("nightHours", hours(r.nightHours));
    set("overtimePremium", state.approved ? "없음 (승인 사업장)" : won(r.overtimePremium));
    set("weeklyHolidayPay", state.approved ? "없음 (승인 사업장)" : won(r.weeklyHolidayPay));
    set("insurance", state.deduct ? minus(r.insurance) : "빼지 않음");
    set("tax", state.deduct ? minus(r.tax) : "빼지 않음");
    $("[data-sgsc-breaks]").hidden = state.pattern !== "ALTERNATE_DAY";
    $("[data-sgsc-warning]").hidden = state.approved || r.weeklyHours <= 52;
    writeUrl(state);
  }

  writeForm(readUrl());
  root.querySelectorAll("[data-sgsc], input[name='sgscPattern']").forEach((el) => {
    el.addEventListener(el.type === "text" || el.type === "number" ? "input" : "change", render);
    // 입력을 마치면 허용 범위로 고친 값을 보여준다
    if (el.type === "text" || el.type === "number") el.addEventListener("change", () => { writeForm(readForm()); render(); });
  });
  document.getElementById("sgscResetBtn")?.addEventListener("click", () => { writeForm(GUARD_DEFAULTS); render(); });
  document.getElementById("sgscCopyBtn")?.addEventListener("click", () => { navigator.clipboard?.writeText(window.location.href).catch(() => {}); });

  render();
})();
