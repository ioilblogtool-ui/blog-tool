import { gyeonggiYouthEligibility } from "./care-support-core.js?v=20261226a";

(() => {
  const root = document.querySelector(".gyws-page");
  const configEl = document.getElementById("gyws-data");
  if (!root || !configEl) return;

  const { companyTypes, incomeLimit } = JSON.parse(configEl.textContent || "{}");

  const $ = (sel) => root.querySelector(sel);

  let state = {
    age: 27,
    livesInGyeonggi: true,
    companyType: "sme",
    weeklyHours: 40,
    tenureMonths: 12,
    monthlyIncome: 3_000_000,
  };

  const won = (n) => `${Math.round(n).toLocaleString("ko-KR")}원`;

  function getCompany(type) {
    return companyTypes.find((c) => c.value === type) || companyTypes[0];
  }

  function reasonFor(result, companyOk, companyMessage) {
    if (!result.ageOk) return "만 19~39세가 아닙니다";
    if (!result.residenceOk) return "경기도 거주 요건을 충족하지 않습니다";
    if (!companyOk) return companyMessage;
    if (!result.hoursOk) return "주 36시간 이상 근무 요건을 충족하지 않습니다";
    if (!result.tenureOk) return "6개월 이상 재직 요건을 충족하지 않습니다";
    if (!result.incomeOk) return "월급여 385만원 소득기준을 초과합니다";
    return "2026년 조건을 충족합니다. 지금은 다음 공고를 기다려야 합니다";
  }

  function render() {
    const company = getCompany(state.companyType);
    const result = gyeonggiYouthEligibility(state, company, incomeLimit);

    $("#gywsWelfarePointResult").textContent = result.welfarePoint ? "조건 충족 · 연 120만원" : "대상 아님";
    $("#gywsWelfarePointReason").textContent = reasonFor(result, company.welfarePointEligible, "대상 기업 형태가 아닙니다");
    $("#gywsWorkerSupportResult").textContent = result.workerSupport ? "조건 충족 · 2년 480만원" : "대상 아님";
    $("#gywsWorkerSupportReason").textContent = reasonFor(result, company.workerSupportEligible, "중소기업 재직자만 대상입니다");

    // 경기도는 청년 노동자 사업끼리의 중복 참여를 제한하므로 합산하지 않고 더 큰 하나를 보여준다.
    $("#gywsTotalResult").textContent = result.workerSupport
      ? `${won(2_400_000)} (청년노동자 지원사업)`
      : result.welfarePoint
        ? `${won(1_200_000)} (청년 복지포인트)`
        : "해당 없음";

    syncURL();
  }

  function bindInputs() {
    root.querySelectorAll("[data-gyws]").forEach((el) => {
      const key = el.dataset.gyws;
      if (el.type === "checkbox") {
        el.addEventListener("change", () => {
          state[key] = el.checked;
          render();
        });
      } else {
        const eventName = el.tagName === "SELECT" ? "change" : "input";
        el.addEventListener(eventName, () => {
          const raw = el.value.replace(/,/g, "");
          state[key] = el.type === "number" || el.inputMode === "numeric" ? Number(raw) || 0 : raw;
          render();
        });
      }
    });
  }

  function syncURL() {
    const p = new URLSearchParams({
      age: state.age,
      gyeonggi: state.livesInGyeonggi ? "1" : "0",
      company: state.companyType,
      hours: state.weeklyHours,
      tenure: state.tenureMonths,
      income: state.monthlyIncome,
    });
    history.replaceState(null, "", `?${p.toString()}`);
  }

  function restoreFromURL() {
    const p = new URLSearchParams(location.search);
    if (p.has("age")) state.age = Number(p.get("age"));
    if (p.has("gyeonggi")) state.livesInGyeonggi = p.get("gyeonggi") === "1";
    if (p.has("company")) state.companyType = p.get("company");
    if (p.has("hours")) state.weeklyHours = Number(p.get("hours"));
    if (p.has("tenure")) state.tenureMonths = Number(p.get("tenure"));
    if (p.has("income")) state.monthlyIncome = Number(p.get("income"));
  }

  function syncInputsFromState() {
    root.querySelectorAll("[data-gyws]").forEach((el) => {
      const key = el.dataset.gyws;
      if (el.type === "checkbox") {
        el.checked = !!state[key];
      } else if (el.tagName === "SELECT") {
        el.value = state[key];
      } else if (el.inputMode === "numeric") {
        el.value = Number(state[key]).toLocaleString("ko-KR");
      } else {
        el.value = state[key];
      }
    });
  }

  document.getElementById("gywsResetBtn")?.addEventListener("click", () => {
    state = { age: 27, livesInGyeonggi: true, companyType: "sme", weeklyHours: 40, tenureMonths: 12, monthlyIncome: 3_000_000 };
    syncInputsFromState();
    render();
  });

  document.getElementById("gywsCopyBtn")?.addEventListener("click", () => {
    syncURL();
    navigator.clipboard?.writeText(location.href).catch(() => {});
  });

  restoreFromURL();
  syncInputsFromState();
  bindInputs();
  render();
})();
