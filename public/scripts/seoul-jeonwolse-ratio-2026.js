import { buildDefaultOptions } from "./chart-config.js";

const seed = JSON.parse(document.getElementById("seoulJeonwolseRatio2026Data")?.textContent || "null");
const $ = (id) => document.getElementById(id);
const pct = (value) => `${value.toFixed(1)}%`;

function renderDistrict() {
  // districtRows는 2026년 월세 비중이 높은 순으로 정렬돼 있다
  const index = seed.districtRows.findIndex((row) => row.name === $("sjrDistrict").value);
  const row = seed.districtRows[index];
  if (!row) return;
  $("sjrNow").textContent = pct(row.y2026);
  $("sjrRank").textContent = `25개 구 중 ${index + 1}위`;
  $("sjrChange").textContent = `${row.change > 0 ? "+" : ""}${row.change.toFixed(1)}%p`;
  $("sjrPast").textContent = `2016년 ${pct(row.y2016)}, 2021년 ${pct(row.y2021)}`;
  $("sjrRent").textContent = `월세 ${row.count.rent.toLocaleString("ko-KR")}건`;
  $("sjrJeonse").textContent = `전세 ${row.count.jeonse.toLocaleString("ko-KR")}건`;
}

function sortRows(button) {
  const key = button.dataset.sort;
  document.querySelectorAll("[data-sort]").forEach((item) => {
    item.classList.toggle("is-active", item === button);
    item.setAttribute("aria-pressed", String(item === button));
  });
  const body = $("sjrRows");
  body.append(...[...body.rows].sort((a, b) => Number(b.dataset[key]) - Number(a.dataset[key])));
}

function makeChart() {
  const canvas = $("sjrCityChart");
  if (!window.Chart || !canvas) return;
  const last = seed.cityRows.length - 1;
  const base = buildDefaultOptions({
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, max: 60, title: { display: true, text: "월세 비중(%)" } },
    },
  });
  new window.Chart(canvas, {
    type: "bar",
    data: {
      labels: seed.cityRows.map((row) => String(row.year)),
      datasets: [{
        data: seed.cityRows.map((row) => row.rentShare),
        backgroundColor: seed.cityRows.map((_, index) => (index === last ? "#b45309" : "#b4530980")),
        borderRadius: 4,
        maxBarThickness: 44,
      }],
    },
    options: { ...base, plugins: { ...base.plugins, legend: { display: false } } },
  });
}

if (seed) {
  $("sjrDistrict")?.addEventListener("change", renderDistrict);
  document.querySelectorAll("[data-sort]").forEach((button) => button.addEventListener("click", () => sortRows(button)));
  renderDistrict();
  makeChart();
}
