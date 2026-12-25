// 아파트 보유세 계산기 화면. 계산식은 apartment-holding-tax-core.js에 있다.
import { calculateHoldingTax, compareSpouseJoint, getResidentShare } from "./apartment-holding-tax-core.js?v=20261225c";

(() => {
  const root = document.querySelector("[data-aht-root]");
  const configNode = document.getElementById("ahtConfig");
  if (!root || !configNode) return;

  const config = JSON.parse(configNode.textContent || "{}");
  const state = { ...(config.defaultInput || {}) };
  const won = new Intl.NumberFormat("ko-KR");

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const input = (name) => root.querySelector(`[data-aht="${name}"]`);
  const output = (name) => document.querySelector(`[data-aht-output="${name}"]`);

  function parseNumber(value) {
    return Number(String(value ?? "").replace(/[^\d.-]/g, "")) || 0;
  }

  function formatWon(value) {
    return `${won.format(Math.round(Number(value || 0)))}원`;
  }

  function formatEok(value) {
    const amount = Math.round(Number(value || 0));
    const sign = amount < 0 ? "-" : "";
    const abs = Math.abs(amount);
    const eok = Math.floor(abs / 100000000);
    const man = Math.floor((abs % 100000000) / 10000);
    if (eok > 0 && man > 0) return `${sign}${eok}억 ${won.format(man)}만원`;
    if (eok > 0) return `${sign}${eok}억원`;
    return `${sign}${won.format(man)}만원`;
  }

  function formatPercent(value, digits = 1) {
    return `${Number(value || 0).toFixed(digits)}%`;
  }

  function setText(name, value) {
    const el = output(name);
    if (el) el.textContent = value;
  }

  function getYearConfig(year) {
    return (config.yearConfigs || []).find((item) => item.year === Number(year)) || config.yearConfigs?.[0];
  }

  function getHomeCountLabel(value) {
    return { one: "1주택", two: "2주택", threePlus: "3주택 이상" }[value] || "1주택";
  }

  function calculate(currentState) {
    return calculateHoldingTax(currentState, getYearConfig(currentState.taxYear));
  }

  function buildWarnings(currentState, result) {
    const { yearConfig, comprehensiveBase, capApplied } = result;
    const warnings = ["모든 결과는 공시가격 기준 간이 추정입니다. 실제 고지세액은 지자체와 국세청 산정 결과가 우선합니다."];
    if (currentState.officialPrice <= 0) warnings.push("공시가격을 0원보다 크게 입력해야 계산이 의미 있습니다.");
    if (currentState.ownershipShareRate <= 0) warnings.push("지분율이 0% 이하이면 보유세 계산이 불가능합니다.");
    if (result.isSpouseJoint && currentState.ownershipShareRate >= 100) warnings.push("부부 공동명의인데 본인 지분율이 100%입니다. 실제 지분(예: 50%)을 입력하세요.");
    if (result.isSpouseJoint) warnings.push("부부 공동명의 1주택을 각자 내면 1세대 1주택 공제금액과 고령자·장기 세액공제를 받지 않습니다. 한 사람이 1세대 1주택자로 내려면 9월 16일~30일에 신청해야 합니다.");
    else if (currentState.ownershipType !== "single") warnings.push("공동명의는 납세자별 합산과 1세대 1주택 판단에 따라 실제 결과가 달라질 수 있습니다.");
    if (currentState.homeCountType !== "one" && currentState.isOneHouseholdOneHome) warnings.push("주택 수가 2주택 이상이면 1세대 1주택 공제를 적용하지 않는 것이 일반적입니다.");
    if (currentState.homeCountType !== "one") warnings.push("재산세는 원래 주택마다 따로 계산합니다. 여기서는 합산 공시가격을 한 채로 보고 계산하므로 재산세가 실제보다 크게 나올 수 있습니다.");
    if (currentState.regionType === "regulated") warnings.push("조정대상지역 여부는 향후 정책과 다주택 중과 판단에 영향을 줄 수 있어 최신 고시 확인이 필요합니다.");
    if (!comprehensiveBase) warnings.push("현재 입력값에서는 종부세 과세표준이 0원으로 추정됩니다.");
    if (yearConfig.residenceRule) {
      if (!comprehensiveBase && result.shareOfficialPrice > result.deduction) {
        warnings.push(`공제금액 ${formatEok(result.deduction)}보다 공시가격이 높아도 납세의무 기준 ${formatEok(result.comprehensiveThreshold)}을 넘지 않으면 종부세를 내지 않습니다.`);
      }
      if (result.creditAmountCapped) warnings.push(`1세대 1주택 세액공제가 연간 한도 ${formatEok(yearConfig.oneHomeCreditLimitAmount)}에 걸렸습니다.`);
      if (currentState.homeCountType !== "one" && currentState.isResident && !currentState.residentHomePrice) {
        warnings.push("거주 중인 주택의 공시가격이 비어 있어 종부세 공제를 최소 금액인 4억원으로 계산했습니다.");
      }
    }
    if (result.propertyTaxCapReduction > 0) warnings.push(`재산세가 전년도 대비 상한을 넘어 ${formatWon(result.propertyTaxCapReduction)} 줄였습니다.`);
    if (result.comprehensiveTaxCapReduction > 0) warnings.push(`재산세와 종부세의 합계가 전년도의 ${yearConfig.comprehensiveTaxBurdenCapRate}%를 넘어 종부세를 ${formatWon(result.comprehensiveTaxCapReduction)} 줄였습니다.`);
    if (capApplied) warnings.push("실제 세부담상한은 올해 보유한 주택에 전년도 법을 적용한 세액으로 따지므로, 집을 사고팔았거나 1세대 1주택 여부가 바뀌었다면 고지서와 다를 수 있습니다.");
    if (currentState.applyTaxBurdenCap && !(currentState.previousYearPropertyTax > 0)) warnings.push("세부담상한을 적용하려면 고급 기준에 전년도 재산세를 입력하세요.");
    yearConfig.notes.forEach((note) => warnings.push(note));
    return warnings;
  }

  function buildScenarios(currentState) {
    const changes = [-10, 0, 5, 10, 20, 30];
    // 공시가격이 바뀌어도 거주 주택이 차지하는 비중은 그대로라고 본다.
    const residentShare = getResidentShare(currentState);
    const base = calculate(currentState).totalHoldingTax;
    return changes.map((change) => {
      const nextState = {
        ...currentState,
        officialPrice: Math.max(currentState.officialPrice * (1 + change / 100), 0),
        residentShare,
      };
      const result = calculate(nextState);
      return {
        change,
        officialPrice: nextState.officialPrice,
        totalHoldingTax: result.totalHoldingTax,
        comprehensiveTax: result.comprehensiveTax,
        diff: result.totalHoldingTax - base,
      };
    });
  }

  function findOfficialPriceForTargetTax(currentState, targetTax) {
    if (!targetTax || targetTax <= 0) return null;
    const residentShare = getResidentShare(currentState);
    let low = 0;
    let high = 10_000_000_000;
    for (let i = 0; i < 60; i += 1) {
      const mid = (low + high) / 2;
      const result = calculate({ ...currentState, officialPrice: mid, residentShare });
      if (result.totalHoldingTax < targetTax) low = mid;
      else high = mid;
    }
    return Math.ceil(high / 100000) * 100000;
  }

  function readInputs() {
    $$("[data-aht]").forEach((el) => {
      const key = el.dataset.aht;
      if (!key) return;
      if (el.type === "checkbox") {
        state[key] = el.checked;
      } else if (el.dataset.type === "number" || el.dataset.format === "money") {
        const parsed = parseNumber(el.value);
        state[key] = el.value.trim() === "" && ["propertyTaxFairMarketRatio", "comprehensiveTaxFairMarketRatio", "comprehensiveTaxDeductionOverride", "previousYearPropertyTax", "previousYearComprehensiveTax", "targetHoldingTax", "residentHomePrice"].includes(key)
          ? null
          : parsed;
      } else {
        state[key] = el.value;
      }
    });

    if (state.homeCountType !== "one") state.isOneHouseholdOneHome = false;
  }

  function setInputValue(name, value) {
    const el = input(name);
    // 입력 중인 칸은 건드리지 않는다. 지우거나 소수점을 찍는 도중에 바뀌면 입력할 수 없다
    if (!el || el === document.activeElement) return;
    if (el.type === "checkbox") {
      el.checked = Boolean(value);
    } else if (value === null || value === undefined) {
      el.value = "";
    } else if (el.dataset.format === "money") {
      el.value = won.format(Math.round(Number(value || 0)));
    } else {
      el.value = String(value);
    }
  }

  function toggleField(name, visible) {
    const el = root.querySelector(`[data-aht-field="${name}"]`);
    if (el) el.hidden = !visible;
  }

  function syncInputs() {
    Object.entries(state).forEach(([key, value]) => setInputValue(key, value));
    const oneHomeToggle = input("isOneHouseholdOneHome");
    if (oneHomeToggle) oneHomeToggle.disabled = state.homeCountType !== "one";

    const usesResidence = Boolean(getYearConfig(state.taxYear)?.residenceRule);
    const isOneHomeOwner = state.homeCountType === "one" && state.isOneHouseholdOneHome;
    toggleField("residence", usesResidence);
    toggleField("residenceYears", usesResidence && isOneHomeOwner && state.ownershipType !== "spouseJoint");
    toggleField("residentHomePrice", usesResidence && state.homeCountType !== "one" && state.isResident);
  }

  function isRatioAssumed(result) {
    return Boolean(result.yearConfig.residenceRule) && !(state.comprehensiveTaxFairMarketRatio > 0);
  }

  function renderJointNote(result) {
    const el = output("jointNote");
    if (!el) return;
    const joint = compareSpouseJoint(state, result.yearConfig);
    el.hidden = !joint;
    if (!joint) return;
    const { separate, single } = joint;
    const choice = separate === single
      ? "두 방식의 금액이 같습니다."
      : `${separate < single ? "각자 내는" : "한 사람이 내는"} 쪽이 ${formatWon(Math.abs(separate - single))} 적습니다.`;
    el.textContent = `부부 전체 종부세(농어촌특별세 포함)는 각자 내면 ${formatWon(separate)}, 한 사람이 1세대 1주택자로 내면 ${formatWon(single)}입니다. ${choice} 위 금액은 각자 낼 때 본인 몫입니다.${result.capApplied ? " 이 비교에는 세부담상한을 적용하지 않았습니다." : ""}`;
  }

  function renderBreakdown(result) {
    const body = output("breakdownRows");
    if (!body) return;
    const share = state.ownershipShareRate;
    const shareText = share < 100 ? ` · 전체 세액 중 지분 ${share}%` : "";
    const duplicateText = result.propertyTaxDeduction > 0 ? ` · 재산세 중복분 ${formatWon(result.propertyTaxDeduction)} 차감` : "";
    const capText = (amount) => (amount > 0 ? ` · 세부담상한 초과분 ${formatWon(amount)} 차감` : "");
    const rows = [
      ["재산세", result.propertyTax, `과세표준 ${formatEok(result.propertyTaxBase)}${shareText} · ${result.propertyRatioInfo.label}${capText(result.propertyTaxCapReduction)}`],
      ["지방교육세", result.localEducationTax, `재산세 × ${formatPercent(result.yearConfig.localEducationTaxRate, 0)}`],
      ["종합부동산세", result.comprehensiveTax, `과세표준 ${formatEok(result.comprehensiveBase)} · 비율 ${formatPercent(result.comprehensiveRatio, 0)}${isRatioAssumed(result) ? " 가정" : ""}${duplicateText} · 세액공제 후${capText(result.comprehensiveTaxCapReduction)}`],
      ["농어촌특별세", result.ruralSpecialTax, `종부세 × ${formatPercent(result.yearConfig.ruralSpecialTaxRate, 0)}`],
      ["연간 보유세 합계", result.totalHoldingTax, result.capApplied ? "세목 합산 · 세부담상한 적용" : "세목 합산"],
    ];
    body.innerHTML = rows.map((row, index) => `
      <tr class="${index === rows.length - 1 ? "aht-total-row" : ""}">
        <td>${row[0]}</td>
        <td>${formatWon(row[1])}</td>
        <td>${row[2]}</td>
      </tr>
    `).join("");
  }

  function renderCredit(result) {
    setText("seniorCreditRate", formatPercent(result.seniorCredit.rate, 0));
    setText("holdingCreditRate", formatPercent(result.holdingCredit.rate, 0));
    setText("totalCreditRate", formatPercent(result.totalCreditRate, 0));
    setText("creditSavingAmount", formatWon(result.creditSavingAmount));
    setText("beforeCreditTax", formatWon(result.noCreditTotal));
    setText("afterCreditTax", formatWon(result.totalHoldingTax));
  }

  function renderScenarios(currentState) {
    const body = output("scenarioRows");
    if (!body) return;
    body.innerHTML = buildScenarios(currentState).map((item) => `
      <tr>
        <td>${item.change > 0 ? `+${item.change}%` : `${item.change}%`}</td>
        <td>${formatEok(item.officialPrice)}</td>
        <td>${formatWon(item.totalHoldingTax)}</td>
        <td>${formatWon(item.comprehensiveTax)}</td>
        <td>${item.diff >= 0 ? "+" : ""}${formatWon(item.diff)}</td>
      </tr>
    `).join("");
  }

  function renderWarnings(result) {
    const list = output("warnings");
    if (!list) return;
    list.innerHTML = buildWarnings(state, result).map((warning) => `<li>${warning}</li>`).join("");
  }

  function render() {
    readInputs();
    syncInputs();

    const result = calculate(state);
    const propertyAreaTax = result.propertyTax + result.localEducationTax;
    const comprehensiveAreaTax = result.comprehensiveTax + result.ruralSpecialTax;
    const targetPrice = findOfficialPriceForTargetTax(state, state.targetHoldingTax);

    setText("totalHoldingTax", `${formatWon(result.totalHoldingTax)} 추정`);
    setText("propertyAreaTax", formatWon(propertyAreaTax));
    setText("comprehensiveAreaTax", formatWon(comprehensiveAreaTax));
    setText("creditSaving", formatWon(result.creditSavingAmount));
    setText("entryPrice", formatEok(result.comprehensiveEntryPrice));
    setText("targetPrice", targetPrice ? formatEok(targetPrice) : "-");
    setText("effectiveRate", formatPercent(result.effectiveTaxRate, 3));
    setText("summaryText", `${result.yearConfig.year}년 · ${getHomeCountLabel(state.homeCountType)} · 공시가격 ${formatEok(state.officialPrice)} 기준 연간 보유세는 약 ${formatWon(result.totalHoldingTax)}로 추정됩니다.`);
    setText("comprehensiveStatus", result.isComprehensiveTaxTarget ? "종부세 과세표준 발생" : "종부세 비과세 추정");
    setText("deductionAmount", formatEok(result.deduction));
    setText("shareOfficialPrice", formatEok(result.shareOfficialPrice));

    renderJointNote(result);
    renderBreakdown(result);
    renderCredit(result);
    renderScenarios(state);
    renderWarnings(result);
  }

  function applyPreset(id) {
    const preset = (config.presets || []).find((item) => item.id === id);
    if (!preset) return;
    Object.assign(state, preset.input);
    $$(".aht-preset-btn").forEach((button) => button.classList.toggle("is-active", button.dataset.preset === id));
    syncInputs();
    render();
  }

  function init() {
    syncInputs();
    $$(".aht-preset-btn").forEach((button) => {
      button.addEventListener("click", () => applyPreset(button.dataset.preset));
    });

    $$("[data-aht]").forEach((el) => {
      el.addEventListener("input", render);
      el.addEventListener("change", render);
      el.addEventListener("blur", () => setTimeout(syncInputs));
    });

    const resetButton = document.getElementById("resetAhtBtn");
    if (resetButton) {
      resetButton.addEventListener("click", () => {
        Object.keys(state).forEach((key) => delete state[key]);
        Object.assign(state, config.defaultInput || {});
        $$(".aht-preset-btn").forEach((button, index) => button.classList.toggle("is-active", index === 0));
        syncInputs();
        render();
      });
    }

    const copyButton = document.getElementById("copyAhtLinkBtn");
    if (copyButton) {
      copyButton.addEventListener("click", async () => {
        const url = new URL(window.location.href);
        url.searchParams.set("price", String(state.officialPrice));
        url.searchParams.set("year", String(state.taxYear));
        url.searchParams.set("resident", state.isResident ? "1" : "0");
        url.searchParams.set("homes", String(state.homeCountType));
        await navigator.clipboard?.writeText(url.toString());
        copyButton.textContent = "링크 복사됨";
        setTimeout(() => { copyButton.textContent = "링크 복사"; }, 1600);
      });
    }

    const params = new URLSearchParams(window.location.search);
    const price = parseNumber(params.get("price"));
    if (price > 0) state.officialPrice = price;
    const year = Number(params.get("year"));
    if ((config.yearConfigs || []).some((item) => item.year === year)) state.taxYear = year;
    if (params.has("resident")) state.isResident = params.get("resident") !== "0";
    if (params.get("homes")) state.homeCountType = params.get("homes");
    syncInputs();
    render();
  }

  init();
})();
