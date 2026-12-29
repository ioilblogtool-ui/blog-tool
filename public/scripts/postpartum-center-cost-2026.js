(function () {
  "use strict";

  const seed = document.getElementById("pcChartData");
  if (!seed || typeof Chart === "undefined") return;
  const { region, trend } = JSON.parse(seed.textContent);

  const won = (value) => `${Number(value).toLocaleString("ko-KR")}만원`;
  const options = (extra) => ({
    responsive: true,
    maintainAspectRatio: false,
    ...extra,
    plugins: {
      legend: { display: false },
      ...extra.plugins,
    },
  });

  const regionCanvas = document.getElementById("pc-region-chart");
  if (regionCanvas) {
    new Chart(regionCanvas, {
      type: "bar",
      data: {
        labels: region.map((row) => row.label),
        datasets: [
          {
            label: "일반실 2주 평균",
            data: region.map((row) => row.value),
            backgroundColor: region.map((row) => (row.label === "전국" ? "#8a5a44" : "#d48c5b")),
            borderRadius: 4,
            maxBarThickness: 22,
          },
        ],
      },
      options: options({
        indexAxis: "y",
        plugins: { tooltip: { callbacks: { label: (context) => won(context.raw) } } },
        scales: {
          x: { beginAtZero: true, ticks: { maxTicksLimit: 6, callback: (value) => `${value}만` } },
          y: { grid: { display: false } },
        },
      }),
    });
  }

  const trendCanvas = document.getElementById("pc-trend-chart");
  if (trendCanvas) {
    const line = (label, key, color) => ({
      label,
      data: trend.map((row) => row[key]),
      borderColor: color,
      backgroundColor: color,
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
    });
    new Chart(trendCanvas, {
      type: "line",
      data: {
        labels: trend.map((row) => row.period),
        datasets: [line("특실", "suite", "#8a5a44"), line("일반실", "general", "#d48c5b")],
      },
      options: options({
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: true, position: "bottom" },
          tooltip: { callbacks: { label: (context) => `${context.dataset.label} ${won(context.raw)}` } },
        },
        scales: { y: { beginAtZero: true, ticks: { callback: (value) => `${value}만` } } },
      }),
    });
  }
})();
