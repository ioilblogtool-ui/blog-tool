import { buildDefaultOptions } from "./chart-config.js";

const $ = (id) => document.getElementById(id);
const data = JSON.parse($("salaryAsset2016Vs2026Data").textContent);

function money(value) {
  const rounded = Math.round(value);
  const eok = Math.floor(rounded / 10000);
  const man = rounded % 10000;
  if (eok === 0) return `${man.toLocaleString("ko-KR")}만 원`;
  return man === 0 ? `${eok.toLocaleString("ko-KR")}억 원` : `${eok.toLocaleString("ko-KR")}억 ${man.toLocaleString("ko-KR")}만 원`;
}

const income = $("salaryAssetIncomeInput");
const rate = $("salaryAssetSavingRateInput");

function render() {
  const pay = Number(income.value);
  const percent = Number(rate.value);
  $("salaryAssetSavingRateValue").textContent = `${percent}%`;
  if (!(pay > 0)) {
    ["salaryAssetDiff", "salaryAssetSaving", "salaryAssetHomeYears", "salaryAssetJeonseYears"].forEach((id) => {
      $(id).textContent = "연봉을 넣어 주세요";
    });
    $("salaryAssetHomeMultiple").textContent = "";
    return;
  }
  const yearly = (pay * percent) / 100;
  const diff = Math.round(pay - data.averagePay);
  $("salaryAssetDiff").textContent = diff === 0 ? "평균과 같음" : `${money(Math.abs(diff))} ${diff > 0 ? "많음" : "적음"}`;
  $("salaryAssetSaving").textContent = money(yearly * 10);
  $("salaryAssetHomeYears").textContent = `${(data.sale / yearly).toFixed(1)}년`;
  $("salaryAssetHomeMultiple").textContent = `연봉의 ${(data.sale / pay).toFixed(1)}배`;
  $("salaryAssetJeonseYears").textContent = `${(data.jeonse / yearly).toFixed(1)}년`;
}

income.addEventListener("input", render);
rate.addEventListener("input", render);
render();

if (window.Chart) {
  const options = (scales) => {
    const base = buildDefaultOptions({ scales });
    const legend = { display: true, position: "top", labels: { usePointStyle: true, boxHeight: 8 } };
    return { ...base, plugins: { ...base.plugins, legend } };
  };
  const line = (label, key, color) => ({
    label,
    data: data.indexSeries.map((item) => item[key]),
    borderColor: color,
    backgroundColor: color,
    borderWidth: 2,
    pointRadius: 3,
    tension: 0,
  });
  new window.Chart($("salaryAssetPrimaryChart"), {
    type: "line",
    data: {
      labels: data.indexSeries.map((item) => String(item.year)),
      datasets: [
        line("서울 아파트값", "home", "#b45309"),
        line("가구 평균 자산", "asset", "#0f766e"),
        line("월급 중앙값", "wage", "#2563eb"),
      ],
    },
    options: options({ y: { min: 50, title: { display: true, text: "2016년 = 100" } } }),
  });

  const bar = (label, key, color) => ({
    label,
    data: data.ageAssets.map((item) => item[key] / 10000),
    backgroundColor: color,
    borderRadius: 4,
  });
  new window.Chart($("salaryAssetAgeChart"), {
    type: "bar",
    data: {
      labels: data.ageAssets.map((item) => item.label),
      datasets: [bar("2016년", "y2016", "#94a3b8"), bar("2026년", "y2026", "#0f766e")],
    },
    options: options({ y: { beginAtZero: true, title: { display: true, text: "억 원" } } }),
  });
}
