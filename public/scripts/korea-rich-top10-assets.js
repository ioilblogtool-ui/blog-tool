const dataNode = document.getElementById("koreaRichTop10Data");
const historyNode = document.getElementById("koreaRichTop10HistoryData");
const select = document.getElementById("koreaRichProfileSelect");
const resetButton = document.getElementById("resetKoreaRichProfileBtn");
const copyButton = document.getElementById("copyKoreaRichProfileLinkBtn");

if (dataNode && historyNode && select) {
  const seed = JSON.parse(dataNode.textContent || "{}");
  const historyEntries = JSON.parse(historyNode.textContent || "[]");
  const entries = Array.isArray(seed.entries) ? seed.entries : [];
  const defaultConfig = seed.conversionDefaults || {};
  const defaultSlug = entries[0]?.slug || "";
  const totalUsdB = entries.reduce((sum, entry) => sum + entry.netWorthUsdB, 0);

  let overviewChartInstance = null;
  let historyChartInstance = null;

  const els = {
    rateInput: document.getElementById("usdKrwRateInput"),
    seoulInput: document.getElementById("seoul84PriceInput"),
    grandeurInput: document.getElementById("grandeurPriceInput"),
    name: document.getElementById("koreaProfileName"),
    nameEn: document.getElementById("koreaProfileNameEn"),
    rank: document.getElementById("koreaProfileRank"),
    krwValue: document.getElementById("koreaProfileKrwValue"),
    usdValue: document.getElementById("koreaProfileUsdValue"),
    seoulCount: document.getElementById("koreaProfileSeoulCount"),
    grandeurCount: document.getElementById("koreaProfileGrandeurCount"),
    source: document.getElementById("koreaProfileSource"),
    sector: document.getElementById("koreaProfileSector"),
    wealthType: document.getElementById("koreaProfileWealthType"),
    tags: document.getElementById("koreaProfileTags"),
    summary: document.getElementById("koreaProfileSummary"),
    historyName: document.getElementById("koreaHistoryName")
  };

  const wealthTypeMap = seed.wealthTypeLabels || {};

  const wealthColors = {
    "self-made": { bg: "rgba(15, 110, 86, 0.88)", soft: "rgba(15, 110, 86, 0.16)", border: "rgba(15, 110, 86, 1)" },
    inherited: { bg: "rgba(37, 99, 235, 0.82)", soft: "rgba(37, 99, 235, 0.16)", border: "rgba(37, 99, 235, 1)" }
  };

  function toNumber(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  }

  function getConfig() {
    return {
      usdKrwRate: toNumber(els.rateInput?.value, defaultConfig.usdKrwRate),
      seoul84PriceKrw: toNumber(els.seoulInput?.value, defaultConfig.seoul84PriceKrw),
      grandeurPriceKrw: toNumber(els.grandeurInput?.value, defaultConfig.grandeurPriceKrw)
    };
  }

  function usdBillionToKrw(netWorthUsdB, usdKrwRate) {
    return Number(netWorthUsdB) * 1000000000 * Number(usdKrwRate);
  }

  function formatKrwLarge(value) {
    const totalEok = Math.round(value / 100000000);
    const jo = Math.floor(totalEok / 10000);
    const eok = totalEok % 10000;
    if (jo === 0) return `${eok.toLocaleString("ko-KR")}억원`;
    return eok === 0 ? `${jo.toLocaleString("ko-KR")}조원` : `${jo.toLocaleString("ko-KR")}조 ${eok.toLocaleString("ko-KR")}억원`;
  }

  function formatUsdB(value) {
    return `${(Math.round(value * 100) / 10).toLocaleString("ko-KR")}억 달러`;
  }

  function formatReadableCount(value, unit) {
    return `약 ${Math.round(value).toLocaleString("ko-KR")}${unit}`;
  }

  function updateUrl(slug) {
    const url = new URL(window.location.href);
    if (slug && slug !== defaultSlug) {
      url.searchParams.set("profile", slug);
    } else {
      url.searchParams.delete("profile");
    }
    window.history.replaceState({}, "", url);
  }

  function renderTags(tags) {
    if (!els.tags) return;
    els.tags.innerHTML = "";
    tags.forEach((tag) => {
      const chip = document.createElement("span");
      chip.textContent = tag;
      els.tags.appendChild(chip);
    });
  }

  function renderOverviewChart(selectedSlug, config) {
    const canvas = document.getElementById("koreaOverviewCanvas");
    if (!canvas || !window.Chart) return;

    if (overviewChartInstance) {
      overviewChartInstance.destroy();
      overviewChartInstance = null;
    }

    const backgroundColors = entries.map((entry) => {
      const palette = wealthColors[entry.wealthType];
      return entry.slug === selectedSlug ? palette.bg : palette.soft;
    });
    const borderColors = entries.map((entry) => {
      const palette = wealthColors[entry.wealthType];
      return palette.border;
    });

    overviewChartInstance = new window.Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: entries.map((entry) => `${entry.rank}위 ${entry.name}`),
        datasets: [
          {
            data: entries.map((entry) => {
              const krw = usdBillionToKrw(entry.netWorthUsdB, config.usdKrwRate);
              return Math.round((krw / 1000000000000) * 10) / 10;
            }),
            backgroundColor: backgroundColors,
            borderColor: borderColors,
            borderWidth: 1.5,
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 26
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            displayColors: false,
            callbacks: {
              label(context) {
                const entry = entries[context.dataIndex];
                const krw = usdBillionToKrw(entry.netWorthUsdB, config.usdKrwRate);
                const share = Math.round((entry.netWorthUsdB / totalUsdB) * 100);
                return [formatKrwLarge(krw), formatUsdB(entry.netWorthUsdB), `${entry.sector}`, `TOP 10 합계의 약 ${share}%`];
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: "rgba(148, 163, 184, 0.15)" },
            ticks: { callback: (value) => `${value}조` }
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 12 } }
          }
        },
        onHover(event, elements) {
          canvas.style.cursor = elements.length > 0 ? "pointer" : "default";
        },
        onClick(event, elements) {
          if (!elements.length) return;
          const nextEntry = entries[elements[0].index];
          if (!nextEntry) return;
          select.value = nextEntry.slug;
          renderAll();
        }
      }
    });
  }

  function renderHistoryChart(entry, config) {
    const canvas = document.getElementById("koreaHistoryCanvas");
    if (!canvas || !window.Chart || !entry) return;

    if (historyChartInstance) {
      historyChartInstance.destroy();
      historyChartInstance = null;
    }

    const history = historyEntries.find((item) => item.slug === entry.slug);
    if (!history || !Array.isArray(history.history)) return;

    const points = history.history;

    historyChartInstance = new window.Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels: points.map((point) => String(point.year)),
        datasets: [
          {
            data: points.map((point) => Math.round(point.netWorthUsdB * 100) / 10),
            backgroundColor: "rgba(37, 99, 235, 0.78)",
            borderColor: "rgba(37, 99, 235, 1)",
            borderWidth: 1.5,
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 30
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            displayColors: false,
            callbacks: {
              title(items) {
                return `${items[0].label}년`;
              },
              label(context) {
                const point = points[context.dataIndex];
                return [formatUsdB(point.netWorthUsdB), `입력한 환율로 ${formatKrwLarge(usdBillionToKrw(point.netWorthUsdB, config.usdKrwRate))}`];
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 12 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: "rgba(148, 163, 184, 0.15)" },
            ticks: { callback: (value) => `${value}억 달러` }
          }
        }
      }
    });
  }

  function renderProfile(entry, config) {
    if (!entry) return;

    const krwValue = usdBillionToKrw(entry.netWorthUsdB, config.usdKrwRate);
    const seoulCount = krwValue / config.seoul84PriceKrw;
    const grandeurCount = krwValue / config.grandeurPriceKrw;

    if (els.name) els.name.textContent = entry.name;
    if (els.nameEn) els.nameEn.textContent = entry.nameEn || "";
    if (els.rank) els.rank.textContent = `${entry.rank}위`;
    if (els.krwValue) els.krwValue.textContent = formatKrwLarge(krwValue);
    if (els.usdValue) els.usdValue.textContent = formatUsdB(entry.netWorthUsdB);
    if (els.seoulCount) els.seoulCount.textContent = formatReadableCount(seoulCount, "채");
    if (els.grandeurCount) els.grandeurCount.textContent = formatReadableCount(grandeurCount, "대");
    if (els.source) els.source.textContent = entry.sourceOfWealth;
    if (els.sector) els.sector.textContent = entry.sector;
    if (els.wealthType) els.wealthType.textContent = wealthTypeMap[entry.wealthType] || entry.wealthType;
    if (els.summary) els.summary.textContent = entry.summary;
    if (els.historyName) els.historyName.textContent = entry.name;

    renderTags(entry.tags || []);
    renderOverviewChart(entry.slug, config);
    renderHistoryChart(entry, config);
    updateUrl(entry.slug);
  }

  function renderAll() {
    const config = getConfig();
    const selected = entries.find((entry) => entry.slug === select.value) || entries[0];
    renderProfile(selected, config);
  }

  function resetInputs() {
    if (els.rateInput) els.rateInput.value = String(defaultConfig.usdKrwRate);
    if (els.seoulInput) els.seoulInput.value = String(defaultConfig.seoul84PriceKrw);
    if (els.grandeurInput) els.grandeurInput.value = String(defaultConfig.grandeurPriceKrw);
  }

  select.addEventListener("change", renderAll);
  [els.rateInput, els.seoulInput, els.grandeurInput].forEach((input) => {
    if (!input) return;
    input.addEventListener("input", renderAll);
    input.addEventListener("change", renderAll);
  });

  resetButton?.addEventListener("click", () => {
    select.value = defaultSlug;
    resetInputs();
    renderAll();
  });

  copyButton?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyButton.textContent = "링크 복사 완료";
      window.setTimeout(() => {
        copyButton.textContent = "링크 복사";
      }, 1600);
    } catch {
      copyButton.textContent = "복사 실패";
      window.setTimeout(() => {
        copyButton.textContent = "링크 복사";
      }, 1600);
    }
  });

  const url = new URL(window.location.href);
  const initialSlug = url.searchParams.get("profile") || select.value || defaultSlug;
  const initialEntry = entries.find((entry) => entry.slug === initialSlug) || entries[0];
  if (initialEntry) {
    select.value = initialEntry.slug;
  }
  renderAll();
}
