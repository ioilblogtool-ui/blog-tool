import { buildDefaultOptions } from "./chart-config.js";

const dataEl = document.getElementById("bitcoinGoldSp5002026Data");
const seed = dataEl ? JSON.parse(dataEl.textContent || "{}") : null;

if (!seed || !window.Chart) {
  console.warn("Asset comparison report data or Chart.js not available.");
}

const $ = (id) => document.getElementById(id);

const state = {
  compareMode: seed?.calculatorDefaults?.compareMode || "growth",
  investmentAmount: seed?.calculatorDefaults?.investmentAmount || 1000000,
};

let primaryChart;

const chartDescriptions = {
  growth: "2016년 말을 100으로 놓은 원화 가치입니다. 차이가 커서 세로 눈금은 10배씩 커집니다.",
  drawdown: "가장 비쌌던 날부터 가장 많이 떨어진 날까지의 하락률입니다.",
  recovery: "고점을 다시 넘을 때까지 걸린 달입니다. 회복 전인 금과 코스피는 지금까지 지난 달을 표시했습니다.",
  real: "물가 상승률을 빼면 실제로 늘어난 구매력을 볼 수 있습니다. 세로 눈금은 10배씩 커집니다.",
};

function formatWon(value) {
  const safe = Math.round(Number(value) || 0);
  if (safe < 100000) return `${safe.toLocaleString("ko-KR")}원`;
  const man = Math.round(safe / 10000);
  const eok = Math.floor(man / 10000);
  const rest = man % 10000;
  return eok ? `${eok.toLocaleString("ko-KR")}억${rest ? ` ${rest.toLocaleString("ko-KR")}만` : ""} 원` : `${man.toLocaleString("ko-KR")}만 원`;
}

function calcOutcome(amount, asset) {
  const safeAmount = Math.max(Number(amount) || 0, 0);
  const { multiple } = asset;
  const finalAmount = Math.round(safeAmount * multiple);
  return {
    finalAmount,
    profitAmount: finalAmount - safeAmount,
    multiple,
  };
}

function syncQuery() {
  const url = new URL(window.location.href);
  url.searchParams.set("mode", state.compareMode);
  url.searchParams.set("amount", String(state.investmentAmount));
  window.history.replaceState({}, "", url);
}

const powerOfTen = (value) => (Number.isInteger(Math.log10(value)) ? value.toLocaleString("ko-KR") : "");

function getPrimaryConfig() {
  const labels = seed.growthSeries.map((item) => String(item.year));

  if (state.compareMode === "growth") {
    return {
      type: "line",
      data: {
        labels,
        datasets: seed.snapshots.map((asset) => ({
          label: asset.label,
          data: seed.growthSeries.map((item) => item[asset.id]),
          borderColor: asset.color,
          backgroundColor: `${asset.color}22`,
          borderWidth: 2,
          tension: 0,
        })),
      },
      options: buildDefaultOptions({
        plugins: {
          legend: { display: true, position: "bottom" },
        },
        scales: {
          y: {
            type: "logarithmic",
            min: 50,
            title: { display: true, text: "2016년 말 = 100" },
            ticks: { callback: powerOfTen },
          },
        },
      }),
    };
  }

  if (state.compareMode === "drawdown") {
    return {
      type: "bar",
      data: {
        labels: seed.snapshots.map((asset) => asset.label),
        datasets: [
          {
            label: "최대 하락폭",
            data: seed.snapshots.map((asset) => asset.mdd),
            backgroundColor: seed.snapshots.map((asset) => asset.color),
            borderRadius: 4,
          },
        ],
      },
      options: buildDefaultOptions({
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: { ticks: { autoSkip: false } },
          y: {
            max: 0,
            title: { display: true, text: "하락률 (%)" },
          },
        },
      }),
    };
  }

  if (state.compareMode === "recovery") {
    return {
      type: "bar",
      data: {
        labels: seed.snapshots.map((asset) => (asset.recoveredAt ? asset.label : [asset.label, "(회복 전)"])),
        datasets: [
          {
            label: "회복 기간(개월)",
            data: seed.snapshots.map((asset) => asset.recoveryMonths),
            backgroundColor: seed.snapshots.map((asset) => (asset.recoveredAt ? asset.color : `${asset.color}66`)),
            borderRadius: 4,
          },
        ],
      },
      options: buildDefaultOptions({
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: { ticks: { autoSkip: false } },
          y: {
            beginAtZero: true,
            title: { display: true, text: "개월" },
          },
        },
      }),
    };
  }

  return {
    type: "bar",
    data: {
      labels: seed.snapshots.map((asset) => asset.label),
      datasets: [
        {
          label: "수익률",
          data: seed.snapshots.map((asset) => asset.totalReturn),
          backgroundColor: "#257de0",
          borderRadius: 4,
        },
        {
          label: "물가 뺀 수익률",
          data: seed.snapshots.map((asset) => asset.realReturn),
          backgroundColor: "#f47230",
          borderRadius: 4,
        },
      ],
    },
      options: buildDefaultOptions({
      plugins: {
        legend: { display: true, position: "bottom" },
      },
      scales: {
        x: { ticks: { autoSkip: false } },
        y: {
          type: "logarithmic",
          min: 10,
          title: { display: true, text: "수익률 (%)" },
          ticks: { callback: powerOfTen },
        },
      },
    }),
  };
}

function renderPrimaryChart() {
  const canvas = $("assetComparisonPrimaryChart");
  if (!canvas || !window.Chart) return;

  if (primaryChart) {
    primaryChart.destroy();
  }

  const config = getPrimaryConfig();
  primaryChart = new window.Chart(canvas.getContext("2d"), config);
  const desc = $("assetComparisonChartDesc");
  if (desc) desc.textContent = chartDescriptions[state.compareMode];
}

function renderSimulation() {
  const tbody = $("assetComparisonSimulationBody");
  if (!tbody) return;

  const rows = seed.snapshots
    .map((asset) => ({ asset, ...calcOutcome(state.investmentAmount, asset) }))
    .sort((a, b) => b.finalAmount - a.finalAmount);

  tbody.innerHTML = rows
    .map(
      ({ asset, finalAmount, profitAmount, multiple }) => `
        <tr>
          <td>${asset.label}</td>
          <td class="is-current">${formatWon(finalAmount)}</td>
          <td>${formatWon(profitAmount)}</td>
          <td>${multiple.toFixed(1)}배</td>
        </tr>`,
    )
    .join("");

  const top = rows[0];
  $("assetComparisonTopAsset").textContent = top.asset.label;
  $("assetComparisonTopValue").textContent = formatWon(top.finalAmount);
  $("assetComparisonTopProfit").textContent = formatWon(top.profitAmount);
}

function bindModeTabs() {
  document.querySelectorAll("[data-compare-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      state.compareMode = button.dataset.compareMode;
      document.querySelectorAll("[data-compare-mode]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      renderPrimaryChart();
      syncQuery();
    });
  });
}

function bindAmountControls() {
  const amountInput = $("assetComparisonAmountInput");
  if (amountInput) {
    amountInput.addEventListener("input", () => {
      state.investmentAmount = Math.max(Number(amountInput.value) || 0, 0);
      document.querySelectorAll("[data-amount]").forEach((button) => {
        button.classList.toggle("is-active", Number(button.dataset.amount) === state.investmentAmount);
      });
      renderSimulation();
      syncQuery();
    });
  }

  document.querySelectorAll("[data-amount]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextAmount = Number(button.dataset.amount) || 0;
      state.investmentAmount = nextAmount;
      if (amountInput) amountInput.value = String(nextAmount);
      document.querySelectorAll("[data-amount]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      renderSimulation();
      syncQuery();
    });
  });
}

function readQuery() {
  const url = new URL(window.location.href);
  const mode = url.searchParams.get("mode");
  const amount = Number(url.searchParams.get("amount"));

  if (["growth", "drawdown", "recovery", "real"].includes(mode)) {
    state.compareMode = mode;
  }
  if (Number.isFinite(amount) && amount > 0) {
    state.investmentAmount = amount;
  }
  document.querySelectorAll("[data-compare-mode]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.compareMode === state.compareMode);
  });
  document.querySelectorAll("[data-amount]").forEach((button) => {
    button.classList.toggle("is-active", Number(button.dataset.amount) === state.investmentAmount);
  });
  if ($("assetComparisonAmountInput")) {
    $("assetComparisonAmountInput").value = String(state.investmentAmount);
  }
}

if (seed && window.Chart) {
  readQuery();
  bindModeTabs();
  bindAmountControls();
  renderPrimaryChart();
  renderSimulation();
}
