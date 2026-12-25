import { readParam, writeParams } from "./url-state.js";
import { calcSeptember, fairMarketRatio } from "./property-tax-september-core.js?v=20261225";

(() => {
  const root = document.querySelector(".property-tax-september-page");
  const dataEl = document.getElementById("ptsp-data");
  if (!root || !dataEl) return;

  const cfg = JSON.parse(dataEl.textContent || "{}");
  const $ = (selector) => root.querySelector(selector);
  const $$ = (selector) => Array.from(root.querySelectorAll(selector));

  function num(value, fallback = 0) {
    const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsed) ? Math.max(parsed, 0) : fallback;
  }

  // 빈칸은 null: 자동 계산
  function optional(key) {
    const raw = $(`[data-ptsp-input="${key}"]`)?.value ?? "";
    return raw.trim() === "" ? null : num(raw);
  }

  function won(value) {
    return `${Math.round(value).toLocaleString("ko-KR")}원`;
  }

  function readState() {
    const d = cfg.defaultInput;
    return {
      mode: root.dataset.ptspMode || d.mode,
      julyHousingAmount: num($('[data-ptsp-input="julyHousingAmount"]')?.value, d.julyHousingAmount),
      julyInputBasis: $('[data-ptsp-input="julyInputBasis"]')?.value || d.julyInputBasis,
      paidAllInJuly: Boolean($('[data-ptsp-input="paidAllInJuly"]')?.checked),
      includeLandTax: Boolean($('[data-ptsp-input="includeLandTax"]')?.checked),
      landTaxType: $('[data-ptsp-input="landTaxType"]')?.value || d.landTaxType,
      landTaxBase: num($('[data-ptsp-input="landTaxBase"]')?.value, d.landTaxBase),
      housingPublicPrice: num($('[data-ptsp-input="housingPublicPrice"]')?.value, d.housingPublicPrice),
      fairMarketValueRatio: optional("fairMarketValueRatio"),
      useSingleHomeSpecialRate: Boolean($('[data-ptsp-input="useSingleHomeSpecialRate"]')?.checked),
      localEducationTax: optional("localEducationTax"),
      includeUrbanTax: Boolean($('[data-ptsp-input="includeUrbanTax"]')?.checked),
      regionalResourceFacilityTax: num($('[data-ptsp-input="regionalResourceFacilityTax"]')?.value, d.regionalResourceFacilityTax),
      manualHousingTax: num($('[data-ptsp-input="manualHousingTax"]')?.value, d.manualHousingTax),
      manualLandTax: num($('[data-ptsp-input="manualLandTax"]')?.value, d.manualLandTax),
      taxCreditAmount: num($('[data-ptsp-input="taxCreditAmount"]')?.value, d.taxCreditAmount),
    };
  }

  function setInput(partial) {
    Object.entries(partial).forEach(([key, value]) => {
      const el = $(`[data-ptsp-input="${key}"]`);
      if (!el) return;
      if (el.type === "checkbox") {
        el.checked = Boolean(value);
      } else {
        el.value = typeof value === "number" ? value.toLocaleString("ko-KR") : value;
      }
    });
  }

  const MODE_LABELS = {
    july: "7월 고지액 기준",
    house: "공시가격 기준 추정",
    land: "토지 과세표준 기준",
    manual: "직접 입력 합산",
  };

  function calc(input) {
    const result = calcSeptember(input);
    return {
      ...result,
      julyComparisonAmount: result.septemberTotal - input.julyHousingAmount,
      modeLabel: MODE_LABELS[input.mode],
      estimateLevel: input.mode === "manual" ? "manual" : "estimated",
      insight: buildInsight(input, result),
    };
  }

  function buildInsight(input, result) {
    if (input.mode === "july" && input.paidAllInJuly) return "7월에 주택분이 일시부과된 경우 9월 주택분 고지서가 없을 수 있습니다. 토지분이나 다른 부가세목이 있는지는 고지서를 확인해야 합니다.";
    if (input.mode === "july") return `7월 주택분 입력액 기준 9월 주택 2기분은 약 ${won(result.septemberHousingTax)}으로 예상됩니다. 토지분이 있으면 9월 납부액은 더 커질 수 있습니다.`;
    if (input.mode === "house") {
      const notes = ["공정시장가액비율·세율·도시지역분·지방교육세를 적용한 추정액입니다. 과세표준상한과 세부담 상한, 감면, 공동명의는 반영하지 않습니다."];
      if (input.useSingleHomeSpecialRate && !result.specialRateApplied) notes.push("공시가격이 9억 원을 넘어 1주택 특례세율 대신 일반세율을 적용했습니다.");
      if (result.annualHousingTax <= 200_000) notes.push("주택분 세액이 작아 지자체 조례에 따라 7월에 한 번에 부과됐을 수 있습니다.");
      return notes.join(" ");
    }
    if (input.mode === "land") return "토지분 재산세는 토지 과세 유형 선택이 중요합니다. 종합합산·별도합산·분리과세 구분은 고지서나 지자체 안내를 기준으로 확인하세요.";
    return "직접 입력 모드는 고지서 항목을 예산표처럼 합산합니다. 실제 납부는 위택스·이택스 또는 지방자치단체 고지서 기준으로 확인하세요.";
  }

  function updateVisibility(mode) {
    root.dataset.ptspMode = mode;
    $$("[data-ptsp-group]").forEach((el) => {
      const groups = el.dataset.ptspGroup.split(",");
      if (el.dataset.ptspGroup === "land") {
        el.hidden = false;
        $('[data-ptsp-land-toggle]')?.toggleAttribute("hidden", mode === "land");
        return;
      }
      el.hidden = !groups.includes(mode);
    });
    $$("[data-ptsp-mode]").forEach((button) => button.classList.toggle("is-active", button.dataset.ptspMode === mode));
  }

  function renderBadges(result) {
    const badges = [
      result.estimateLevel === "manual" ? { tone: "info", text: "직접 입력" } : { tone: "warn", text: "추정 · 고지서 확인 필요" },
      { tone: "neutral", text: "납부기간 9월 16일~9월 30일" },
    ];
    if (result.landPropertyTax > 0) badges.push({ tone: "info", text: "토지분 포함" });
    $('[data-ptsp-result="badges"]').innerHTML = badges.map((b) => `<span class="augcalc-badge augcalc-badge--${b.tone}">${b.text}</span>`).join("");
  }

  function renderFormula(input, result) {
    const rows = [];
    if (input.mode === "july") {
      rows.push(["주택 2기분", input.paidAllInJuly ? "7월 일시부과 선택으로 0원" : `${won(input.julyHousingAmount)} × 1 = ${won(result.septemberHousingTax)}`]);
    } else if (input.mode === "house") {
      rows.push(["주택 과세표준", `${won(input.housingPublicPrice)} × ${result.ratio}% = ${won(result.housingTaxBase)}`]);
      rows.push(["주택 연세액", won(result.annualHousingTax)]);
      rows.push(["9월 주택 2기분", `${won(result.annualHousingTax)} ÷ 2 = ${won(result.septemberHousingTax)}`]);
    } else if (input.mode === "land") {
      rows.push(["토지 과세표준", won(input.landTaxBase)]);
      rows.push(["토지분 재산세", won(result.landPropertyTax)]);
    } else {
      rows.push(["주택 2기분 직접 입력", won(input.manualHousingTax)]);
      rows.push(["토지분 직접 입력", won(input.manualLandTax)]);
    }
    if (result.landPropertyTax > 0 && input.mode !== "land" && input.mode !== "manual") rows.push(["토지분", won(result.landPropertyTax)]);
    if (result.urbanTax > 0) rows.push(["도시지역분 (과세표준 × 0.14%)", won(result.urbanTax)]);
    if (result.educationTax > 0) rows.push([input.localEducationTax === null ? "지방교육세 (재산세의 20%)" : "지방교육세 직접 입력", won(result.educationTax)]);
    if (input.regionalResourceFacilityTax > 0) rows.push(["지역자원시설세", won(input.regionalResourceFacilityTax)]);
    if (input.taxCreditAmount > 0) rows.push(["공제", `- ${won(input.taxCreditAmount)}`]);
    rows.push(["9월 예상 납부액", won(result.septemberTotal)]);
    $('[data-ptsp-result="formula"]').innerHTML = rows.map(([label, value]) => `<div class="augcalc-formula__row"><span>${label}</span><strong>${value}</strong></div>`).join("");
  }

  function render() {
    const state = readState();
    updateVisibility(state.mode);
    const result = calc(state);
    const ratioInput = $('[data-ptsp-input="fairMarketValueRatio"]');
    if (ratioInput) ratioInput.placeholder = `자동 ${fairMarketRatio(state.housingPublicPrice, state.useSingleHomeSpecialRate)}`;
    $('[data-ptsp-result="modeLabel"]').textContent = result.modeLabel;
    $('[data-ptsp-result="septemberTotal"]').textContent = won(result.septemberTotal);
    $('[data-ptsp-result="septemberHousingTax"]').textContent = won(result.septemberHousingTax);
    $('[data-ptsp-result="landPropertyTax"]').textContent = won(result.landPropertyTax);
    $('[data-ptsp-result="extraTax"]').textContent = won(result.extraTax);
    $('[data-ptsp-result="julyComparisonAmount"]').textContent = state.mode === "july" ? won(result.julyComparisonAmount) : "-";
    $('[data-ptsp-result="insight"]').textContent = result.insight;
    renderBadges(result);
    renderFormula(state, result);
    writeParams({
      mode: state.mode,
      july: state.julyHousingAmount,
      basis: state.julyInputBasis,
      paidAll: state.paidAllInJuly ? 1 : 0,
      land: state.includeLandTax ? 1 : 0,
      lt: state.landTaxType,
      lb: state.landTaxBase,
      pp: state.housingPublicPrice,
      ratio: state.fairMarketValueRatio ?? "",
      urban: state.includeUrbanTax ? 1 : 0,
      single: state.useSingleHomeSpecialRate ? 1 : 0,
      eduTax: state.localEducationTax ?? "",
      res: state.regionalResourceFacilityTax,
      mh: state.manualHousingTax,
      ml: state.manualLandTax,
      credit: state.taxCreditAmount,
    });
  }

  $$("[data-ptsp-input]").forEach((el) => el.addEventListener("input", render));
  $$("[data-ptsp-input]").forEach((el) => el.addEventListener("change", render));
  $$("[data-ptsp-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      updateVisibility(button.dataset.ptspMode);
      render();
    });
  });

  document.getElementById("ptspResetBtn")?.addEventListener("click", () => { window.location.href = window.location.pathname; });
  document.getElementById("ptspCopyBtn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(window.location.href); } catch {}
  });

  function restoreFromUrl() {
    const mode = readParam("mode", "");
    if (!mode) {
      updateVisibility(cfg.defaultInput.mode);
      return;
    }
    updateVisibility(mode);
    setInput({
      julyHousingAmount: num(readParam("july", ""), cfg.defaultInput.julyHousingAmount),
      julyInputBasis: readParam("basis", cfg.defaultInput.julyInputBasis),
      paidAllInJuly: readParam("paidAll", "0") === "1",
      includeLandTax: readParam("land", "0") === "1",
      landTaxType: readParam("lt", cfg.defaultInput.landTaxType),
      landTaxBase: num(readParam("lb", ""), cfg.defaultInput.landTaxBase),
      housingPublicPrice: num(readParam("pp", ""), cfg.defaultInput.housingPublicPrice),
      fairMarketValueRatio: readParam("ratio", ""),
      useSingleHomeSpecialRate: readParam("single", "1") === "1",
      localEducationTax: readParam("eduTax", ""),
      includeUrbanTax: readParam("urban", "1") === "1",
      regionalResourceFacilityTax: num(readParam("res", ""), cfg.defaultInput.regionalResourceFacilityTax),
      manualHousingTax: num(readParam("mh", ""), cfg.defaultInput.manualHousingTax),
      manualLandTax: num(readParam("ml", ""), cfg.defaultInput.manualLandTax),
      taxCreditAmount: num(readParam("credit", ""), cfg.defaultInput.taxCreditAmount),
    });
  }

  restoreFromUrl();
  render();
})();
