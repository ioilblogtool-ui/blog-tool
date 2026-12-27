const seedElement = document.getElementById("babyCost2016Vs2026Data");

if (seedElement) {
  const seed = JSON.parse(seedElement.textContent || "{}");

  const stageSelect = document.getElementById("babyCostStageSelect");
  const feedingSelect = document.getElementById("babyCostFeedingSelect");
  const careSelect = document.getElementById("babyCostCareSelect");

  const outputs = {
    cost: document.getElementById("babyCostMonthly"),
    support: document.getElementById("babyCostSupport"),
    supportNote: document.getElementById("babyCostSupportNote"),
    net: document.getElementById("babyCostNetBurden"),
    netNote: document.getElementById("babyCostNetNote"),
    largest: document.getElementById("babyCostLargestItem"),
  };

  const syncQuery = (stageMode, feedingMode, childcareMode) => {
    const url = new URL(pageAddress.href);
    url.searchParams.set("stage", stageMode);
    url.searchParams.set("feeding", feedingMode);
    url.searchParams.set("care", childcareMode);
    pageAddress.replace(url);
  };

  const render = () => {
    const stageMode = stageSelect?.value || "newborn";
    const feedingMode = feedingSelect?.value || "formula";
    const childcareMode = careSelect?.value || "home";
    const result = seed.results?.[`${stageMode}-${feedingMode}-${childcareMode}`];
    if (!result) return;

    Object.entries(outputs).forEach(([key, element]) => {
      if (element) element.textContent = result[key];
    });

    syncQuery(stageMode, feedingMode, childcareMode);
  };

  const applyInitialQuery = () => {
    const params = new URLSearchParams(pageAddress.search);
    const stage = params.get("stage");
    const feeding = params.get("feeding");
    const care = params.get("care");

    if (stage && stageSelect?.querySelector(`option[value="${stage}"]`)) stageSelect.value = stage;
    if (feeding && feedingSelect?.querySelector(`option[value="${feeding}"]`)) feedingSelect.value = feeding;
    if (care && careSelect?.querySelector(`option[value="${care}"]`)) careSelect.value = care;
  };

  const initChart = () => {
    const canvas = document.getElementById("babyCostDemographicChart");
    const annualRows = Array.isArray(seed.annualRows) ? seed.annualRows : [];
    if (!canvas || !annualRows.length || !window.Chart) return;

    const labels = annualRows.map((row) => `${row.year}`);
    const births = annualRows.map((row) => Number(row.births || 0));
    const fertilityRates = annualRows.map((row) => Number(row.fertilityRate || 0));

    new window.Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            type: "bar",
            label: "출생아 수",
            data: births,
            yAxisID: "yBirths",
            backgroundColor: "rgba(192, 86, 33, 0.78)",
            borderRadius: 8,
            maxBarThickness: 34,
          },
          {
            type: "line",
            label: "합계출산율",
            data: fertilityRates,
            yAxisID: "yRate",
            borderColor: "#315b9a",
            backgroundColor: "#315b9a",
            borderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 4,
            tension: 0.28,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false,
        },
        plugins: {
          legend: {
            position: "top",
            labels: {
              boxWidth: 12,
              color: "#625d56",
              usePointStyle: true,
            },
          },
          tooltip: {
            callbacks: {
              label(context) {
                const value = context.raw;
                if (context.dataset.yAxisID === "yBirths") {
                  return `${context.dataset.label}: ${Number(value).toLocaleString("ko-KR")}명`;
                }
                return `${context.dataset.label}: ${Number(value).toFixed(3)}명`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              color: "#7b756e",
            },
          },
          yBirths: {
            position: "left",
            beginAtZero: true,
            grid: {
              color: "rgba(219, 212, 202, 0.55)",
            },
            ticks: {
              color: "#7b756e",
              callback(value) {
                return `${(Number(value) / 10000).toFixed(0)}만`;
              },
            },
          },
          yRate: {
            position: "right",
            beginAtZero: true,
            suggestedMax: 1.3,
            grid: {
              drawOnChartArea: false,
            },
            ticks: {
              color: "#315b9a",
              callback(value) {
                return `${Number(value).toFixed(1)}`;
              },
            },
          },
        },
      },
    });
  };

  applyInitialQuery();
  render();
  initChart();

  [stageSelect, feedingSelect, careSelect].forEach((element) => {
    element?.addEventListener("change", render);
  });
}
