import { calcTripCost } from "./hometown-trip-core.js?v=20261227a";

(() => {
  const root = document.querySelector(".htc-page");
  const dataEl = document.getElementById("htc-data");
  if (!root || !dataEl) return;

  const DATA = JSON.parse(dataEl.textContent || "{}");
  const routes = DATA.routes || [];
  const carDefaults = DATA.carDefaults || {};
  const trafficScenarios = DATA.trafficScenarios || {};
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

  function durationLabel(minutes) {
    return `${Math.floor(minutes / 60)}시간 ${Math.round(minutes % 60)}분`;
  }

  function getRoute() {
    return routes.find((r) => r.id === state.routeId) || routes[0];
  }

  function calculate() {
    const route = getRoute();
    return { route, ...calcTripCost(route, state, trafficScenarios) };
  }

  function setText(selector, value) {
    const el = $(selector);
    if (el) el.textContent = value;
  }

  function readInputs() {
    state.adultCount = Math.min(Math.max(num($('[data-htc-input="adultCount"]')?.value, state.adultCount), 1), 8);
    state.childCount = Math.min(Math.max(num($('[data-htc-input="childCount"]')?.value, state.childCount), 0), 6);
    state.homeToStationMinutes = num($('[data-htc-input="homeToStationMinutes"]')?.value, state.homeToStationMinutes);
    state.homeToStationCost = num($('[data-htc-input="homeToStationCost"]')?.value, state.homeToStationCost);
    state.stationToDestMinutes = num($('[data-htc-input="stationToDestMinutes"]')?.value, state.stationToDestMinutes);
    state.stationToDestCost = num($('[data-htc-input="stationToDestCost"]')?.value, state.stationToDestCost);
    state.busTier = $('[data-htc-input="busTier"]')?.value || state.busTier;
    const carTypeEl = $('[data-htc-input="carType"]');
    if (carTypeEl) {
      state.carType = carTypeEl.value;
      state.fuelEfficiencyKmPerLiter = carDefaults[state.carType]?.fuelEfficiencyKmPerLiter ?? state.fuelEfficiencyKmPerLiter;
    }
    state.fuelPricePerLiter = num($('[data-htc-input="fuelPricePerLiter"]')?.value, state.fuelPricePerLiter);
    state.parkingCost = num($('[data-htc-input="parkingCost"]')?.value, state.parkingCost);
    state.trafficScenario = $('[data-htc-input="trafficScenario"]')?.value || state.trafficScenario;
    state.tollFreeAssumption = Boolean($('[data-htc-input="tollFreeAssumption"]')?.checked);
    state.includeVehicleMaintenance = Boolean($('[data-htc-input="includeVehicleMaintenance"]')?.checked);
    state.maintenanceCostPerKm = num($('[data-htc-input="maintenanceCostPerKm"]')?.value, state.maintenanceCostPerKm);
  }

  function syncInputs() {
    const el = (name) => $(`[data-htc-input="${name}"]`);
    // 입력 중인 칸은 다시 쓰지 않는다
    const put = (name, value) => { if (el(name) && document.activeElement !== el(name)) el(name).value = value; };
    put("adultCount", state.adultCount);
    put("childCount", state.childCount);
    put("homeToStationMinutes", state.homeToStationMinutes);
    if (el("homeToStationCost") && document.activeElement !== el("homeToStationCost")) el("homeToStationCost").value = Math.round(state.homeToStationCost).toLocaleString("ko-KR");
    put("stationToDestMinutes", state.stationToDestMinutes);
    if (el("stationToDestCost") && document.activeElement !== el("stationToDestCost")) el("stationToDestCost").value = Math.round(state.stationToDestCost).toLocaleString("ko-KR");
    if (el("busTier")) el("busTier").value = state.busTier;
    if (el("carType")) el("carType").value = state.carType;
    if (el("fuelPricePerLiter") && document.activeElement !== el("fuelPricePerLiter")) el("fuelPricePerLiter").value = Math.round(state.fuelPricePerLiter).toLocaleString("ko-KR");
    if (el("parkingCost") && document.activeElement !== el("parkingCost")) el("parkingCost").value = Math.round(state.parkingCost).toLocaleString("ko-KR");
    if (el("trafficScenario")) el("trafficScenario").value = state.trafficScenario;
    if (el("tollFreeAssumption")) el("tollFreeAssumption").checked = state.tollFreeAssumption;
    if (el("includeVehicleMaintenance")) el("includeVehicleMaintenance").checked = state.includeVehicleMaintenance;
    put("maintenanceCostPerKm", state.maintenanceCostPerKm);

    const maintenanceField = $("[data-htc-maintenance-field]");
    if (maintenanceField) maintenanceField.hidden = !state.includeVehicleMaintenance;
  }

  function render() {
    readInputs();
    const result = calculate();

    setText('[data-htc-result="routeLabel"]', `${result.route.label} · 비용은 왕복, 시간은 편도`);

    const ktxCard = $('[data-htc-mode="KTX"]');
    if (ktxCard) {
      ktxCard.hidden = !result.ktx;
      if (result.ktx) {
        setText('[data-htc-result="ktx.totalCost"]', won(result.ktx.totalCost));
        setText('[data-htc-result="ktx.perPersonCost"]', `1인당 ${won(result.ktx.perPersonCost)}`);
        setText('[data-htc-result="ktx.totalDurationMin"]', `문전 편도 ${durationLabel(result.ktx.totalDurationMin)}`);
      }
    }
    const srtCard = $('[data-htc-mode="SRT"]');
    if (srtCard) {
      srtCard.hidden = !result.srt;
      if (result.srt) {
        setText('[data-htc-result="srt.totalCost"]', won(result.srt.totalCost));
        setText('[data-htc-result="srt.perPersonCost"]', `1인당 ${won(result.srt.perPersonCost)}`);
        setText('[data-htc-result="srt.totalDurationMin"]', `문전 편도 ${durationLabel(result.srt.totalDurationMin)}`);
      }
    }
    setText('[data-htc-result="bus.totalCost"]', won(result.bus.totalCost));
    setText('[data-htc-result="bus.perPersonCost"]', `1인당 ${won(result.bus.perPersonCost)}`);
    setText('[data-htc-result="bus.totalDurationMin"]', `문전 편도 ${durationLabel(result.bus.totalDurationMin)}`);
    setText('[data-htc-result="car.totalCost"]', won(result.car.totalCost));
    setText('[data-htc-result="car.perPersonCost"]', `1인당 ${won(result.car.perPersonCost)}`);
    setText('[data-htc-result="car.duration"]', `편도 ${durationLabel(result.car.durationMinLow)} ~ ${durationLabel(result.car.durationMinHigh)}`);
    setText('[data-htc-result="sourceNote"]', result.route.sourceNote);
    setText(
      '[data-htc-result="breakeven"]',
      result.breakevenPassengers
        ? `성인 ${result.breakevenPassengers}명 이상이면 자가용이 대중교통보다 저렴해질 수 있습니다.`
        : "현재 조건에서는 인원이 늘어도 자가용이 더 저렴해지지 않습니다."
    );

    $$("[data-htc-mode]").forEach((card) => {
      card.classList.toggle("is-cheapest", card.dataset.htcMode === result.cheapestLabel);
      card.classList.toggle("is-fastest", card.dataset.htcMode === result.fastestLabel);
    });

    $$("[data-htc-route]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.htcRoute === state.routeId);
    });

    syncInputs();
    syncUrl();
  }

  function syncUrl() {
    const params = new URLSearchParams();
    params.set("route", state.routeId);
    params.set("adults", String(state.adultCount));
    params.set("children", String(state.childCount));
    params.set("bus", state.busTier);
    params.set("car", state.carType);
    params.set("traffic", state.trafficScenario);
    EXTRA_KEYS.forEach((key) => {
      if (state[key] !== defaultInput[key]) params.set(key, String(state[key]));
    });
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }

  // 처음 값과 다를 때만 주소에 담는 칸
  const EXTRA_KEYS = ["homeToStationMinutes", "homeToStationCost", "stationToDestMinutes", "stationToDestCost", "fuelPricePerLiter", "parkingCost", "maintenanceCostPerKm", "tollFreeAssumption", "includeVehicleMaintenance"];

  // 공유 주소에 쓰는 이름. 광고·유입 추적 값(utm_source 등)만 붙은 주소는 복원하지 않는다.
  const SHARE_KEYS = ["route", "adults", "children", "bus", "car", "traffic", ...EXTRA_KEYS];

  function restoreFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (!SHARE_KEYS.some((key) => params.has(key))) return;
    const routeId = params.get("route");
    if (routeId && routes.some((r) => r.id === routeId)) state.routeId = routeId;
    state.adultCount = num(params.get("adults"), state.adultCount);
    state.childCount = num(params.get("children"), state.childCount);
    if (params.get("bus")) state.busTier = params.get("bus");
    const carType = params.get("car");
    if (carType && carDefaults[carType]) {
      state.carType = carType;
      state.fuelEfficiencyKmPerLiter = carDefaults[carType].fuelEfficiencyKmPerLiter;
    }
    if (params.get("traffic") && trafficScenarios[params.get("traffic")]) state.trafficScenario = params.get("traffic");
    EXTRA_KEYS.forEach((key) => {
      if (params.has(key)) state[key] = typeof defaultInput[key] === "boolean" ? params.get(key) === "true" : num(params.get(key), state[key]);
    });
    syncInputs();
  }

  function bindEvents() {
    $$("[data-htc-input]").forEach((input) => {
      input.addEventListener("input", render);
      input.addEventListener("change", render);
      input.addEventListener("blur", () => {
        if (["homeToStationCost", "stationToDestCost", "fuelPricePerLiter", "parkingCost"].includes(input.dataset.htcInput)) {
          input.value = num(input.value).toLocaleString("ko-KR");
        }
        render();
      });
    });

    $$("[data-htc-route]").forEach((button) => {
      button.addEventListener("click", () => {
        state.routeId = button.dataset.htcRoute;
        syncInputs();
        render();
      });
    });

    document.getElementById("htcResetBtn")?.addEventListener("click", () => {
      state = { ...defaultInput };
      syncInputs();
      render();
    });

    document.getElementById("htcCopyBtn")?.addEventListener("click", async () => {
      const btn = document.getElementById("htcCopyBtn");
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
