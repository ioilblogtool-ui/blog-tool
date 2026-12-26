import { comparePurchase } from "./vehicle-cost-core.js?v=20261227a";

(function () {
  const cfg = JSON.parse(document.getElementById("cpmConfig").textContent);
  let state = { ...cfg.defaults };
  let chart = null;

  const fmt = (v) => Math.round(v).toLocaleString("ko-KR") + "만원";

  function render(lease, inst, cash) {
    const totals = [
      { id: "cpmLeaseCard", total: lease.total, label: "리스" },
      { id: "cpmInstCard", total: inst.total, label: "할부" },
      { id: "cpmCashCard", total: cash.total, label: "현금" },
    ];
    const minTotal = Math.min(lease.total, inst.total, cash.total);

    document.getElementById("cpmLeaseTotal").textContent = fmt(lease.total);
    document.getElementById("cpmInstTotal").textContent = fmt(inst.total);
    document.getElementById("cpmCashTotal").textContent = fmt(cash.total);

    totals.forEach(({ id, total }) => {
      const card = document.getElementById(id);
      card.classList.toggle("is-winner", Math.abs(total - minTotal) < 1);
    });

    const winner = totals.find((t) => Math.abs(t.total - minTotal) < 1);
    document.getElementById("cpmWinner").textContent = winner ? `${winner.label} 구매가 가장 유리합니다` : "";

    const bizNote = document.getElementById("cpmBusinessNote");
    const bizText = document.getElementById("cpmBusinessNoteText");
    if (state.buyerType === "business") {
      bizNote.style.display = "";
      const savings = [
        `리스 절세 ${fmt(lease.taxSaving)}`,
        `할부 절세 ${fmt(inst.taxSaving)}`,
        `현금 절세 ${fmt(cash.taxSaving)}`,
      ];
      bizText.textContent = " — " + savings.join(" / ");
    } else {
      bizNote.style.display = "none";
    }

    const tbody = document.getElementById("cpmTableBody");
    const tax = (item) => (state.buyerType === "business" ? `-${fmt(item.taxSaving)}` : "—");
    tbody.innerHTML = [
      ["낸 돈 (보증금·이자 포함)", fmt(lease.paid), fmt(inst.paid), fmt(cash.paid)],
      ["그중 할부 이자", "—", fmt(inst.interest), "—"],
      ["돌려받는 돈 (보증금 / 차 판 값)", `-${fmt(lease.back)}`, `-${fmt(inst.back)}`, `-${fmt(cash.back)}`],
      ["기회비용", fmt(lease.opportunityCost), fmt(inst.opportunityCost), fmt(cash.opportunityCost)],
      ["절세 효과", tax(lease), tax(inst), tax(cash)],
    ].map(([label, ...vals]) =>
      `<tr><td>${label}</td>${vals.map((v) => `<td>${v}</td>`).join("")}</tr>`
    ).join("");

    document.getElementById("cpmLeaseTotalRow").textContent = fmt(lease.total);
    document.getElementById("cpmInstTotalRow").textContent = fmt(inst.total);
    document.getElementById("cpmCashTotalRow").textContent = fmt(cash.total);
  }

  function renderChart(leaseYearly, instYearly, cashYearly) {
    const labels = leaseYearly.map((_, i) => `${i + 1}년차`);
    if (typeof Chart === "undefined") { loadChartJs(() => renderChart(leaseYearly, instYearly, cashYearly)); return; }
    const canvas = document.getElementById("cpmChart");
    if (!canvas) return;
    if (chart) chart.destroy();
    chart = new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [
          { label: "리스", data: leaseYearly, borderColor: "#1a56db", backgroundColor: "rgba(26,86,219,0.08)", tension: 0.3, pointRadius: 4 },
          { label: "할부", data: instYearly, borderColor: "#f59e0b", backgroundColor: "rgba(245,158,11,0.08)", tension: 0.3, pointRadius: 4 },
          { label: "현금", data: cashYearly, borderColor: "#10b981", backgroundColor: "rgba(16,185,129,0.08)", tension: 0.3, pointRadius: 4 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: "top" } },
        scales: { y: { ticks: { callback: (v) => v.toLocaleString("ko-KR") + "만" } } },
      },
    });
  }

  function loadChartJs(cb) {
    if (window._chartJsLoading) { setTimeout(() => { if (typeof Chart !== "undefined") cb(); else loadChartJs(cb); }, 200); return; }
    window._chartJsLoading = true;
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js";
    s.onload = cb;
    document.head.appendChild(s);
  }

  function update() {
    // 보유 기간을 지우는 중에도 계산이 멈추지 않게 1~10년으로 본다.
    const input = { ...state, holdYears: Math.min(10, Math.max(1, Math.round(state.holdYears) || 1)) };
    const { lease, inst, cash } = comparePurchase(input);
    const yearly = Array.from({ length: input.holdYears }, (_, i) => comparePurchase(input, i + 1));
    render(lease, inst, cash);
    renderChart(yearly.map((r) => r.lease.total), yearly.map((r) => r.inst.total), yearly.map((r) => r.cash.total));
    syncUrl();
  }

  function syncUrl() {
    const params = new URLSearchParams();
    Object.entries(state).forEach(([k, v]) => params.set(k, v));
    history.replaceState(null, "", "?" + params.toString());
  }

  function loadUrl() {
    const params = new URLSearchParams(location.search);
    params.forEach((v, k) => {
      if (k in state) state[k] = isNaN(v) ? v : Number(v);
    });
  }

  function bindInputs() {
    document.querySelectorAll("[data-cpm]").forEach((el) => {
      const key = el.dataset.cpm;
      if (el.tagName === "SELECT") {
        el.value = state[key] ?? "";
        el.addEventListener("change", () => { state[key] = el.value; update(); });
      } else {
        el.value = state[key] ?? "";
        el.addEventListener("input", () => { state[key] = Number(el.value) || 0; update(); });
      }
    });
  }

  function bindToggles() {
    document.querySelectorAll(".cpm-section--collapsible").forEach((sec) => {
      const toggle = sec.querySelector(".cpm-section__toggle");
      toggle?.addEventListener("click", () => sec.classList.toggle("is-collapsed"));
    });
  }

  function bindReset() {
    document.getElementById("cpmResetBtn")?.addEventListener("click", () => {
      state = { ...cfg.defaults };
      document.querySelectorAll("[data-cpm]").forEach((el) => {
        if (el.tagName === "SELECT") el.value = state[el.dataset.cpm] ?? "";
        else el.value = state[el.dataset.cpm] ?? "";
      });
      update();
    });
  }

  function bindCopy() {
    document.getElementById("cpmCopyLinkBtn")?.addEventListener("click", () => {
      navigator.clipboard.writeText(location.href).catch(() => {});
    });
  }

  loadUrl();
  bindInputs();
  bindToggles();
  bindReset();
  bindCopy();
  update();
})();
