import { clampIncome, estimateMonthlyPension, estimateTotalContribution, premiumRateForYear } from "./national-pension-core.js?v=20261207";
import { claimRate, crossoverAge, normalPensionAge } from "./pension-claim-core.js?v=20261225b";

const configEl = document.getElementById("npcConfig");
const { defaults = {}, rules = {}, incomePresets = [] } = JSON.parse(configEl?.textContent || "{}");

const $ = (id) => document.getElementById(id);
const page = document.querySelector('[data-calculator="national-pension-calculator"]');

let compareChart = null;
let flowChart = null;

function formatManWon(value) {
  return `${Math.round(Number(value || 0)).toLocaleString("ko-KR")}만원`;
}

function formatAge(value) {
  return `${Number(value || 0).toFixed(Number(value || 0) % 1 === 0 ? 0 : 1)}세`;
}

function getNumber(id, fallback = 0) {
  const value = Number($(id)?.value);
  return Number.isFinite(value) ? value : fallback;
}

function getState() {
  const activeMode = document.querySelector(".npc-mode-tab.is-active")?.dataset.mode || defaults.incomeMode || "income";
  const activeClaim = document.querySelector(".npc-claim-tab.is-active")?.dataset.claim || defaults.claimType || "normal";
  const subscriberType = document.querySelector('[name="npcSubscriberType"]:checked')?.value || defaults.subscriberType || "employee";

  return {
    currentAge: getNumber("npcCurrentAge", defaults.currentAge),
    startYear: getNumber("npcStartYear", defaults.startYear),
    incomeMode: activeMode,
    monthlyIncome: getNumber("npcMonthlyIncome", defaults.monthlyIncome),
    monthlyPremium: getNumber("npcMonthlyPremium", defaults.monthlyPremium),
    endAge: getNumber("npcEndAge", defaults.endAge),
    subscriberType,
    claimType: activeClaim,
    deferYears: getNumber("npcDeferYears", defaults.deferYears),
    lifeExpectancy: getNumber("npcLifeExpectancy", defaults.lifeExpectancy),
    targetMonthlyExpense: getNumber("npcTargetExpense", defaults.targetMonthlyExpense),
    inflationRate: getNumber("npcInflationRate", defaults.inflationRate),
    contributionGapYears: getNumber("npcGapYears", defaults.contributionGapYears),
  };
}

function calcContribution(input) {
  const currentYear = 2026;
  const birthYear = currentYear - input.currentAge;
  const startAge = input.startYear - birthYear;
  const rawYears = input.endAge - startAge;
  const contributionYears = Math.max(0, rawYears - (input.contributionGapYears || 0));
  return {
    startAge,
    contributionYears,
    contributionMonths: contributionYears * 12,
  };
}

// 2026년 보험료 (기준소득월액 상·하한 41만~659만원 적용)
function calcMonthlyPremium(input) {
  if (input.incomeMode === "premium") return input.monthlyPremium;
  const fullPremium = clampIncome(input.monthlyIncome) * premiumRateForYear(2026);
  return input.subscriberType === "employee" ? fullPremium / 2 : fullPremium;
}

// 총 납부액: 연도별 보험료율(2025년 9% → 2033년 13%) 반영
function calcTotalContribution(input, monthlyIncome, contributionYears) {
  return Math.round(estimateTotalContribution({
    monthlyIncome,
    startYear: input.startYear,
    years: contributionYears,
    employee: input.subscriberType === "employee",
  }));
}

// 정상 수령액: 가입 연도별 소득대체율(2008년 50% → 2025년 41.5%, 2026년~ 43%) 가중
function estimateNormalPension(input, contributionYears) {
  return Math.round(estimateMonthlyPension({
    monthlyIncome: input.monthlyIncome,
    startYear: input.startYear,
    years: Math.min(contributionYears, rules.baseContributionYears),
  }));
}

function calcPensionByClaimType(normalPension, input) {
  const normalAge = normalPensionAge(2026 - input.currentAge);
  const at = (startAge) => ({ startAge, monthlyPension: Math.round(normalPension * claimRate(startAge, normalAge)) });
  return {
    early: at(normalAge - 5),
    normal: at(normalAge),
    deferred: at(normalAge + Math.min(rules.maxDeferYears, input.deferYears || 0)),
  };
}

function calcBreakeven(totalContribution, monthlyPension, pensionStartAge) {
  if (monthlyPension <= 0) return null;
  const monthsNeeded = totalContribution / monthlyPension;
  return Math.round((pensionStartAge + monthsNeeded / 12) * 10) / 10;
}

// 예상액은 2026년 가치다. 받을 때 통장에 찍힐 금액은 그동안 오른 물가를 곱한다.
function calcNominalPension(pension, yearsUntilPension, inflationRate) {
  const factor = Math.pow(1 + inflationRate / 100, Math.max(0, yearsUntilPension));
  return Math.round(pension * factor);
}

function calcTotalPayout(monthlyPension, pensionStartAge, lifeExpectancy) {
  const years = Math.max(0, lifeExpectancy - pensionStartAge);
  return Math.round(monthlyPension * years * 12);
}

function calcShortfall(monthlyPension, targetExpense) {
  return Math.max(0, targetExpense - monthlyPension);
}

function calculate(input) {
  const contribution = calcContribution(input);
  const monthlyPremium = calcMonthlyPremium(input);
  const incomeForEstimate = input.incomeMode === "premium"
    ? Math.round((monthlyPremium / premiumRateForYear(2026)) * (input.subscriberType === "employee" ? 2 : 1))
    : input.monthlyIncome;
  const totalContribution = calcTotalContribution(input, incomeForEstimate, contribution.contributionYears);
  const normalPension = estimateNormalPension({ ...input, monthlyIncome: incomeForEstimate }, contribution.contributionYears);
  const scenarios = calcPensionByClaimType(normalPension, input);

  return {
    contributionYears: contribution.contributionYears,
    contributionMonths: contribution.contributionMonths,
    monthlyPremium: Math.round(monthlyPremium * 10) / 10,
    totalContribution,
    normalPension,
    scenarios,
    isEligible: contribution.contributionYears >= rules.minContributionYears,
    totalPayoutByClaim: {
      early: calcTotalPayout(scenarios.early.monthlyPension, scenarios.early.startAge, input.lifeExpectancy),
      normal: calcTotalPayout(scenarios.normal.monthlyPension, scenarios.normal.startAge, input.lifeExpectancy),
      deferred: calcTotalPayout(scenarios.deferred.monthlyPension, scenarios.deferred.startAge, input.lifeExpectancy),
    },
    breakeven: {
      early: calcBreakeven(totalContribution, scenarios.early.monthlyPension, scenarios.early.startAge),
      normal: calcBreakeven(totalContribution, scenarios.normal.monthlyPension, scenarios.normal.startAge),
      deferred: calcBreakeven(totalContribution, scenarios.deferred.monthlyPension, scenarios.deferred.startAge),
    },
  };
}

function claimKey(type) {
  return type === "deferred" ? "deferred" : type;
}

function claimLabel(type, result) {
  if (type === "early") return `조기수령 ${result.scenarios.early.startAge}세 기준`;
  if (type === "deferred") return `연기수령 ${result.scenarios.deferred.startAge}세 기준`;
  return `정상수령 ${result.scenarios.normal.startAge}세 기준`;
}

function guideMessages(state, result, activeMonthlyPension) {
  const messages = [];
  if (result.contributionYears < 20) {
    messages.push("가입기간이 아직 짧은 편이라 예상 연금이 낮게 나옵니다. 납입 종료 나이를 늘리는 효과를 먼저 확인해보세요.");
  }
  if (result.contributionYears >= 20) {
    messages.push(`현재 입력 기준 가입기간은 ${result.contributionYears}년입니다. 가입기간이 길수록 연금 추정치는 안정적으로 커집니다.`);
  }
  if (state.claimType === "early") {
    messages.push("조기수령은 빨리 받기 시작하는 대신 월수령액이 줄어듭니다. 현금흐름이 급한 경우에 적합한 선택지입니다.");
  }
  if (state.claimType === "deferred") {
    messages.push("연기수령은 월수령액을 키우는 데 유리하지만, 실제로 오래 받을 가능성과 다른 소득원이 있는지 함께 봐야 합니다.");
  }
  const shortfall = calcShortfall(activeMonthlyPension, state.targetMonthlyExpense);
  if (shortfall > 100) {
    messages.push(`목표 생활비 대비 ${formatManWon(shortfall)} 부족으로 추정됩니다. IRP나 개인연금 같은 추가 축을 같이 준비하는 것이 현실적입니다.`);
  }
  if (state.subscriberType === "regional") {
    messages.push("지역가입자는 보험료를 본인이 전액 부담하므로, 같은 소득이어도 체감 납입 부담이 더 큽니다.");
  }
  return messages;
}

function ensureChart(chartRef, canvasId, config) {
  const canvas = $(canvasId);
  if (!canvas || typeof Chart === "undefined") return chartRef;
  if (chartRef) {
    chartRef.data = config.data;
    chartRef.options = config.options;
    chartRef.update();
    return chartRef;
  }
  return new Chart(canvas, config);
}

function updateCharts(result) {
  compareChart = ensureChart(compareChart, "npcCompareChart", {
    type: "bar",
    data: {
      labels: ["조기수령", "정상수령", "연기수령"],
      datasets: [{
        data: [
          result.scenarios.early.monthlyPension,
          result.scenarios.normal.monthlyPension,
          result.scenarios.deferred.monthlyPension,
        ],
        backgroundColor: ["#df6f65", "#1d9e75", "#3f78d0"],
        borderRadius: 10,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${formatManWon(ctx.parsed.y)} (추정)`,
          },
        },
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => `${value.toLocaleString("ko-KR")}만`,
          },
          grid: { color: "#efeae2" },
        },
        x: {
          grid: { display: false },
          ticks: {
            autoSkip: false,
            maxRotation: 0,
            minRotation: 0,
          },
        },
      },
    },
  });

  flowChart = ensureChart(flowChart, "npcFlowChart", {
    type: "bar",
    data: {
      labels: ["총 납입액", "평생 총 수령액"],
      datasets: [{
        data: [result.totalContribution, result.activeTotalPayout],
        backgroundColor: ["#c7bfb1", "#1d9e75"],
        borderRadius: 10,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${formatManWon(ctx.parsed.y)} (추정)`,
          },
        },
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => `${value.toLocaleString("ko-KR")}만`,
          },
          grid: { color: "#efeae2" },
        },
        x: {
          grid: { display: false },
          ticks: {
            autoSkip: false,
            maxRotation: 0,
            minRotation: 0,
          },
        },
      },
    },
  });
}

function updateQuery(state) {
  const params = new URLSearchParams();
  params.set("age", String(state.currentAge));
  params.set("sy", String(state.startYear));
  params.set("mode", state.incomeMode);
  params.set("inc", String(state.monthlyIncome));
  params.set("prm", String(state.monthlyPremium));
  params.set("ea", String(state.endAge));
  params.set("sub", state.subscriberType);
  params.set("ct", state.claimType);
  params.set("dy", String(state.deferYears));
  params.set("le", String(state.lifeExpectancy));
  params.set("te", String(state.targetMonthlyExpense));
  params.set("inf", String(state.inflationRate));
  params.set("gap", String(state.contributionGapYears));
  history.replaceState(null, "", `${location.pathname}?${params.toString()}`);
}

function restoreQuery() {
  const params = new URLSearchParams(location.search);
  const mappings = [
    ["age", "npcCurrentAge"],
    ["sy", "npcStartYear"],
    ["inc", "npcMonthlyIncome"],
    ["prm", "npcMonthlyPremium"],
    ["ea", "npcEndAge"],
    ["dy", "npcDeferYears"],
    ["le", "npcLifeExpectancy"],
    ["te", "npcTargetExpense"],
    ["inf", "npcInflationRate"],
    ["gap", "npcGapYears"],
  ];
  mappings.forEach(([param, id]) => {
    const value = params.get(param);
    if (value !== null && $(id)) $(id).value = value;
  });

  const mode = params.get("mode");
  if (mode) {
    document.querySelectorAll(".npc-mode-tab").forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.mode === mode);
    });
  }

  const claim = params.get("ct");
  if (claim) {
    document.querySelectorAll(".npc-claim-tab").forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.claim === claim);
    });
  }

  const sub = params.get("sub");
  if (sub) {
    document.querySelectorAll('[name="npcSubscriberType"]').forEach((radio) => {
      radio.checked = radio.value === sub;
    });
  }
}

function syncModeVisibility() {
  const state = getState();
  $("npcIncomeField")?.classList.toggle("is-hidden", state.incomeMode !== "income");
  $("npcPremiumField")?.classList.toggle("is-hidden", state.incomeMode !== "premium");
  $("npcDeferControl").hidden = state.claimType !== "deferred";
  $("npcEndAgeDisplay").textContent = `${state.endAge}세`;
  const normalAge = normalPensionAge(2026 - state.currentAge);
  $("npcEarlyLabel").textContent = `${normalAge - 5}세`;
  $("npcNormalLabel").textContent = `${normalAge}세`;
  $("npcDeferredLabel").textContent = `${normalAge + state.deferYears}세`;
}

function render() {
  const state = getState();
  syncModeVisibility();
  const result = calculate(state);
  const activeKey = claimKey(state.claimType);
  const activeScenario = result.scenarios[activeKey];
  const activeMonthlyPension = activeScenario.monthlyPension;
  const activeBreakeven = result.breakeven[activeKey];
  const activeTotalPayout = result.totalPayoutByClaim[activeKey];
  const shortfall = calcShortfall(activeMonthlyPension, state.targetMonthlyExpense);
  const yearsUntilActive = Math.max(0, activeScenario.startAge - state.currentAge);
  const activeNominalPension = calcNominalPension(activeMonthlyPension, yearsUntilActive, state.inflationRate);
  const enrichedResult = { ...result, activeTotalPayout };

  $("npcIneligibleNotice").hidden = result.isEligible;
  $("npcMonthlyPension").textContent = formatManWon(activeMonthlyPension);
  $("npcRealPension").textContent = formatManWon(activeNominalPension);
  $("npcTotalContribution").textContent = formatManWon(result.totalContribution);
  $("npcContributionYears").textContent = String(result.contributionYears);
  $("npcBreakevenAge").textContent = activeBreakeven ? formatAge(activeBreakeven) : "계산 불가";
  // 두 수령 방식의 누적액이 같아지는 나이. 연기를 골랐으면 정상과, 아니면 조기와 정상을 비교한다.
  const { early, normal, deferred } = result.scenarios;
  const [first, second] = state.claimType === "deferred" ? [normal, deferred] : [early, normal];
  const rateOf = (scenario) => claimRate(scenario.startAge, normal.startAge);
  const crossAge = crossoverAge(first.startAge, rateOf(first), second.startAge, rateOf(second));
  $("npcCrossAge").textContent = crossAge ? formatAge(Math.round(crossAge * 10) / 10) : "계산 불가";
  $("npcCrossNote").textContent = `이 나이보다 오래 받으면 ${second.startAge}세가 ${first.startAge}세보다 유리`;
  $("npcTotalPayout").textContent = formatManWon(activeTotalPayout);
  $("npcLifeLabel").textContent = `${state.lifeExpectancy}세`;
  $("npcClaimLabel").textContent = claimLabel(state.claimType, result);

  $("npcTargetDisplay").textContent = formatManWon(state.targetMonthlyExpense);
  $("npcPensionDisplay").textContent = formatManWon(activeMonthlyPension);
  $("npcShortfallDisplay").textContent = shortfall > 0 ? formatManWon(shortfall) : "충분";

  const guideList = $("npcGuideList");
  if (guideList) {
    guideList.innerHTML = guideMessages(state, result, activeMonthlyPension)
      .map((message) => `<li class="npc-guide-item">${message}</li>`)
      .join("");
  }

  updateCharts(enrichedResult);
  updateQuery(state);
}

function flashButton(button, label) {
  if (!button) return;
  const original = button.textContent;
  button.textContent = label;
  setTimeout(() => {
    button.textContent = original;
  }, 1600);
}

function resetForm() {
  $("npcCurrentAge").value = String(defaults.currentAge);
  $("npcStartYear").value = String(defaults.startYear);
  $("npcMonthlyIncome").value = String(defaults.monthlyIncome);
  $("npcMonthlyPremium").value = String(defaults.monthlyPremium);
  $("npcEndAge").value = String(defaults.endAge);
  $("npcDeferYears").value = String(defaults.deferYears);
  $("npcLifeExpectancy").value = String(defaults.lifeExpectancy);
  $("npcTargetExpense").value = String(defaults.targetMonthlyExpense);
  $("npcInflationRate").value = String(defaults.inflationRate);
  $("npcGapYears").value = String(defaults.contributionGapYears);

  document.querySelectorAll(".npc-mode-tab").forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.mode === defaults.incomeMode);
  });
  document.querySelectorAll(".npc-claim-tab").forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.claim === defaults.claimType);
  });
  document.querySelectorAll('[name="npcSubscriberType"]').forEach((radio) => {
    radio.checked = radio.value === defaults.subscriberType;
  });
  render();
  history.replaceState(null, "", location.pathname);
}

function bindEvents() {
  document.querySelectorAll(".npc-mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".npc-mode-tab").forEach((item) => item.classList.remove("is-active"));
      tab.classList.add("is-active");
      render();
    });
  });

  document.querySelectorAll(".npc-claim-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".npc-claim-tab").forEach((item) => item.classList.remove("is-active"));
      tab.classList.add("is-active");
      render();
    });
  });

  document.querySelectorAll('[name="npcSubscriberType"]').forEach((radio) => {
    radio.addEventListener("change", render);
  });

  [
    "npcCurrentAge",
    "npcStartYear",
    "npcMonthlyIncome",
    "npcMonthlyPremium",
    "npcEndAge",
    "npcDeferYears",
    "npcLifeExpectancy",
    "npcTargetExpense",
    "npcInflationRate",
    "npcGapYears",
  ].forEach((id) => {
    $(id)?.addEventListener("input", render);
    $(id)?.addEventListener("change", render);
  });

  incomePresets.forEach((preset) => {
    document.querySelector(`.npc-preset-btn[data-value="${preset.value}"]`)?.addEventListener("click", () => {
      $("npcMonthlyIncome").value = String(preset.value);
      render();
    });
  });

  $("npcAdvancedToggle")?.addEventListener("click", () => {
    const expanded = $("npcAdvancedToggle").getAttribute("aria-expanded") === "true";
    $("npcAdvancedToggle").setAttribute("aria-expanded", expanded ? "false" : "true");
    $("npcAdvancedToggle").textContent = expanded ? "고급 설정 열기" : "고급 설정 닫기";
    $("npcAdvancedPanel").hidden = expanded;
  });

  $("resetNpcBtn")?.addEventListener("click", () => {
    resetForm();
    flashButton($("resetNpcBtn"), "초기화됨");
  });

  $("copyNpcLinkBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      flashButton($("copyNpcLinkBtn"), "링크 복사됨");
    } catch {
      flashButton($("copyNpcLinkBtn"), "복사 실패");
    }
  });
}

if (page) {
  restoreQuery();
  bindEvents();
  render();
}
