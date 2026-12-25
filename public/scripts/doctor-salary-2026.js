// 의사 연봉 리포트: 전공과별 의원 의사 연봉 그래프
(function () {
  "use strict";
  const canvas = document.getElementById("dr-specialty-chart");
  if (!canvas || typeof Chart === "undefined") return;

  const formatMan = (man) => {
    const eok = Math.floor(man / 10000);
    const rest = man % 10000;
    return (eok ? eok + "억 " : "") + (rest ? rest.toLocaleString("ko-KR") + "만 " : "") + "원";
  };

  new Chart(canvas, {
    type: "bar",
    data: {
      labels: JSON.parse(canvas.dataset.labels),
      datasets: [{ label: "2020년 의원 의사 연봉", data: JSON.parse(canvas.dataset.values), backgroundColor: "#1D9E75", borderRadius: 4, maxBarThickness: 16 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: "y",
      interaction: { mode: "nearest", axis: "y", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => " " + formatMan(ctx.parsed.x) } },
      },
      scales: {
        x: { beginAtZero: true, ticks: { stepSize: 10000, callback: (v) => (v ? v / 10000 + "억" : "0") }, grid: { color: "#E6ECE9" } },
        y: { ticks: { autoSkip: false, font: { size: 12 } }, grid: { display: false } },
      },
    },
  });
})();
