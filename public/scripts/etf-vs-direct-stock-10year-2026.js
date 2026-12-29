const canvas = document.getElementById("evds26GrowthChart");
const { years, rows } = JSON.parse(document.getElementById("evds26Data").textContent);

const money = (value) => {
  const man = Math.round(value / 10000);
  const eok = Math.floor(man / 10000);
  const rest = man % 10000;
  return `${eok ? `${eok}억 ` : ""}${rest || !eok ? `${rest.toLocaleString("ko-KR")}만` : ""}`.trim() + "원";
};
const COLORS = { "KODEX 200": "#0f172a", "SK하이닉스": "#dc2626", "삼성전자": "#2563eb", "현대차": "#b45309", "NAVER": "#0f9f6e" };
const TICKS = [5e6, 1e7, 2e7, 5e7, 1e8, 2e8];

if (canvas && window.Chart) {
  new window.Chart(canvas, {
    type: "line",
    data: {
      labels: years.map(String),
      datasets: rows.map(({ name, kind, values }) => ({
        label: name,
        data: values,
        borderColor: COLORS[name],
        backgroundColor: COLORS[name],
        borderWidth: kind === "ETF" ? 4 : 2,
        borderDash: kind === "ETF" ? [8, 4] : [],
        pointRadius: 2,
        pointHoverRadius: 5,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "bottom" },
        tooltip: {
          itemSort: (a, b) => b.parsed.y - a.parsed.y,
          callbacks: { label: (item) => `${item.dataset.label} ${money(item.parsed.y)}` },
        },
      },
      scales: {
        y: {
          type: "logarithmic",
          min: 5e6,
          max: 3e8,
          afterBuildTicks: (axis) => { axis.ticks = TICKS.map((value) => ({ value })); },
          ticks: { callback: (value) => money(value) },
          grid: { color: "rgba(148, 163, 184, 0.22)" },
        },
        x: { grid: { display: false } },
      },
    },
  });
}
