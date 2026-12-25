import { buildDefaultOptions } from "./chart-config.js";

const seed = JSON.parse(document.getElementById("seoulHousing2016Vs2026Data")?.textContent || "null");
const $ = (id) => document.getElementById(id);

function makeCharts() {
  const price = $("housingPriceChart");
  const pir = $("housingPirChart");
  if (!window.Chart || !price || !pir) return;

  const line = (label, key, color) => ({
    label,
    data: seed.prices.map((item) => item[key] / 10000),
    borderColor: color,
    backgroundColor: color,
    borderWidth: 2,
    pointRadius: 3,
  });
  const axes = (text) => ({
    x: { grid: { display: false } },
    y: { beginAtZero: true, title: { display: true, text } },
  });

  const priceBase = buildDefaultOptions({ scales: axes("억 원") });
  new window.Chart(price, {
    type: "line",
    data: {
      labels: seed.prices.map((item) => String(item.year)),
      datasets: [line("평균 매매가", "saleManwon", "#b45309"), line("평균 전셋값", "jeonseManwon", "#0f766e")],
    },
    options: { ...priceBase, plugins: { ...priceBase.plugins, legend: { display: true, position: "top", labels: { usePointStyle: true, boxHeight: 8 } } } },
  });

  const base = buildDefaultOptions({ scales: axes("배") });
  new window.Chart(pir, {
    type: "bar",
    data: {
      labels: seed.pir.map((item) => String(item.year)),
      datasets: [{ label: "PIR", data: seed.pir.map((item) => item.pir), backgroundColor: "#0f766e", borderRadius: 4, maxBarThickness: 40 }],
    },
    options: { ...base, plugins: { ...base.plugins, legend: { display: false } } },
  });
}

function renderIncome() {
  const income = Number($("housingSalaryInput")?.value) || 0;
  const multiple = (value) => (income > 0 ? `${(value / income).toFixed(1)}배` : "연봉을 넣어 주세요");
  $("housingFeelSale2016").textContent = multiple(seed.sale2016);
  $("housingFeelSale2026").textContent = multiple(seed.sale2026);
  $("housingFeelJeonse2026").textContent = multiple(seed.jeonse2026);
  $("housingFeelRent2026").textContent =
    income > 0 ? `연봉의 ${Math.round((seed.rentYear / income) * 100).toLocaleString("ko-KR")}%` : "연봉을 넣어 주세요";
}

if (seed) {
  makeCharts();
  $("housingSalaryInput")?.addEventListener("input", renderIncome);
  renderIncome();
}
