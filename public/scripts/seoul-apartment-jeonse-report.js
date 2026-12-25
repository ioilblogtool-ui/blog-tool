import { buildDefaultOptions } from "./chart-config.js";

const seed = JSON.parse(document.getElementById("seoulApartmentJeonseReportData")?.textContent || "null");
const $ = (id) => document.getElementById(id);

function formatManwon(value) {
  const rounded = Math.round(value);
  const eok = Math.floor(rounded / 10000);
  const man = rounded % 10000;
  if (eok === 0) return `${man.toLocaleString("ko-KR")}만 원`;
  return man === 0 ? `${eok}억 원` : `${eok}억 ${man.toLocaleString("ko-KR")}만 원`;
}

const man1 = (value) =>
  `${value.toLocaleString("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}만 원`;

function makeBarChart(id, labels, values, { color, unit, max, highlight }) {
  const canvas = $(id);
  if (!canvas || !window.Chart) return;
  const base = buildDefaultOptions({
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, max, title: { display: true, text: unit } },
    },
  });
  new window.Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: values.map((_, index) => (index === highlight ? color : `${color}80`)),
        borderRadius: 4,
        maxBarThickness: 44,
      }],
    },
    options: { ...base, plugins: { ...base.plugins, legend: { display: false } } },
  });
}

function renderLoan() {
  const read = (id) => Math.max(0, Number($(id)?.value) || 0);
  const loan = Math.max(0, read("jrDeposit") - read("jrCash"));
  const rate = read("jrRate");
  const monthly = (loan * rate) / 100 / 12;
  const diff = monthly - (loan * seed.lowRate) / 100 / 12;

  $("jrLoanAmount").textContent = formatManwon(loan);
  $("jrMonthly").textContent = man1(monthly);
  $("jrYearly").textContent = `1년에 ${formatManwon(monthly * 12)}`;
  $("jrDiff").textContent = Math.abs(diff) < 0.05 ? "차이 없음" : `월 ${diff > 0 ? "+" : "-"}${man1(Math.abs(diff))}`;
}

if (seed) {
  // "2026년 11월" → ["2026년", "11월"], "2026년(1~9월)" → ["2026년", "(1~9월)"]
  const split = (label) => label.replace(/년 ?(?=.)/, "년|").replace("까지", "").split("|");
  const { kbPoints, rentShare } = seed;
  makeBarChart("jrPriceChart", kbPoints.map((p) => split(p.label)), kbPoints.map((p) => p.manwon / 10000), {
    color: "#0f766e", unit: "억 원", highlight: kbPoints.length - 1,
  });
  makeBarChart("jrShareChart", rentShare.map((p) => split(p.label)), rentShare.map((p) => p.rentShare), {
    color: "#b45309", unit: "월세 비중(%)", max: 60, highlight: rentShare.length - 1,
  });
  ["jrDeposit", "jrCash", "jrRate"].forEach((id) => $(id)?.addEventListener("input", renderLoan));
  renderLoan();
}
