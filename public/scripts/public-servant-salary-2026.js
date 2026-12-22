/* ============================================================
 * public-servant-salary-2026.js
 * 인터랙션: 봉급 인상률 차트, 호봉표 펼치기,
 *           실수령액 계산기, 수당 탭, FAQ accordion
 * ============================================================ */

import { MEAL_ALLOWANCE, SPOUSE_ALLOWANCE, childAllowance, publicServantPay } from "./public-servant-pay-2026-core.js";

(function () {
  "use strict";

  var root = document.querySelector("[data-pss-root]");
  if (!root) return;

  // ── 데이터 파싱 ────────────────────────────────────────────
  var GRADES = [];
  var RAISE = [];

  try {
    GRADES = JSON.parse(root.dataset.pssGrades || "[]");
    RAISE = JSON.parse(root.dataset.pssRaise || "[]");
  } catch (e) {
    console.warn("[pss] 데이터 파싱 실패:", e);
  }

  // ── 숫자 포맷 ─────────────────────────────────────────────
  function fmtWon(n) {
    return Math.round(n).toLocaleString("ko-KR") + "원";
  }
  function fmtMan(n) {
    return Math.round(n / 10000).toLocaleString("ko-KR") + "만 원";
  }

  // ── 실수령액 계산 ─────────────────────────────────────────
  function calcNet(base, hobong, gradeId, hasSpouse, children) {
    var grade = GRADES.find(function (g) { return g.id === gradeId; });
    if (!grade) return null;

    var family = (hasSpouse ? SPOUSE_ALLOWANCE : 0) + childAllowance(children);
    var pay = publicServantPay({ base: base, support: grade.jobGradeSupport, years: hobong - 1, extra: family });
    return {
      base: base,
      allowance: grade.jobGradeSupport + MEAL_ALLOWANCE + pay.addon + family,
      total: pay.monthlyGross,
      deduction: pay.monthlyGross - pay.monthlyNet,
      net: pay.monthlyNet,
      annual: pay.annualNet,
    };
  }

  // ── 계산기 렌더링 ─────────────────────────────────────────
  var elGrade    = root.querySelector("[data-pss-grade]");
  var elHobong   = root.querySelector("[data-pss-hobong]");
  var elHobongDisplay = root.querySelector("[data-pss-hobong-display]");
  var elSpouse   = root.querySelector("[data-pss-spouse]");
  var elChildren = root.querySelector("[data-pss-children]");

  var elRBase      = root.querySelector("[data-pss-r-base]");
  var elRAllowance = root.querySelector("[data-pss-r-allowance]");
  var elRTotal     = root.querySelector("[data-pss-r-total]");
  var elRDeduction = root.querySelector("[data-pss-r-deduction]");
  var elRNet       = root.querySelector("[data-pss-r-net]");
  var elRAnnual    = root.querySelector("[data-pss-r-annual]");

  function getHobongBase(gradeId, hobong) {
    var grade = GRADES.find(function (g) { return g.id === gradeId; });
    if (!grade) return 0;
    var row = grade.hobong.find(function (h) { return h.no === hobong; });
    return row ? row.monthlyBase : 0;
  }

  function updateCalc() {
    var gradeId  = elGrade ? elGrade.value : "9";
    var hobono   = elHobong ? parseInt(elHobong.value, 10) : 1;
    var hasSpouse = elSpouse ? elSpouse.value === "1" : false;
    var children = elChildren ? parseInt(elChildren.value, 10) : 0;

    if (elHobongDisplay) elHobongDisplay.textContent = hobono + "호봉";

    var base = getHobongBase(gradeId, hobono);
    if (!base) return;

    var r = calcNet(base, hobono, gradeId, hasSpouse, children);
    if (!r) return;

    if (elRBase)      elRBase.textContent      = fmtWon(r.base);
    if (elRAllowance) elRAllowance.textContent  = fmtWon(r.allowance);
    if (elRTotal)     elRTotal.textContent      = fmtWon(r.total);
    if (elRDeduction) elRDeduction.textContent  = "−" + fmtWon(r.deduction);
    if (elRNet)       elRNet.textContent        = fmtWon(r.net);
    if (elRAnnual)    elRAnnual.textContent      = fmtMan(r.annual);

    highlightHobongRow(hobono);
  }

  function highlightHobongRow(hobong) {
    root.querySelectorAll("[data-pss-hobong-row]").forEach(function (row) {
      var no = parseInt(row.dataset.pssHobongRow, 10);
      row.classList.toggle("pss-hobong-row--is-active", no === hobong);
    });
  }

  if (elGrade)    elGrade.addEventListener("change", updateCalc);
  if (elSpouse)   elSpouse.addEventListener("change", updateCalc);
  if (elChildren) elChildren.addEventListener("change", updateCalc);
  if (elHobong) {
    elHobong.addEventListener("input", updateCalc);
  }
  updateCalc();

  // ── 호봉표 펼치기 ─────────────────────────────────────────
  var toggleBtn = document.getElementById("pss-hobong-toggle");
  var fullPanel = document.getElementById("pss-hobong-full");

  if (toggleBtn && fullPanel) {
    toggleBtn.addEventListener("click", function () {
      var expanded = toggleBtn.getAttribute("aria-expanded") === "true";
      fullPanel.hidden = expanded;
      toggleBtn.setAttribute("aria-expanded", String(!expanded));
      toggleBtn.textContent = expanded
        ? "전체 호봉표 펼쳐보기 (1~31호봉) ▼"
        : "전체 호봉표 접기 ▲";
    });
  }

  // ── 수당 탭 ─────────────────────────────────────────────
  function initAllowanceTabs() {
    var tabs = root.querySelectorAll("[data-pss-tab]");
    var panels = root.querySelectorAll("[data-pss-tabpanel]");

    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var target = tab.dataset.pssTab;

        tabs.forEach(function (t) {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");

        panels.forEach(function (panel) {
          panel.hidden = panel.dataset.pssTabpanel !== target;
        });
      });
    });
  }
  initAllowanceTabs();

  // ── FAQ accordion ─────────────────────────────────────────
  function initFaq() {
    var items = root.querySelectorAll(".pss-faq-q");
    items.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var answer = btn.nextElementSibling;
        if (!answer) return;
        btn.setAttribute("aria-expanded", String(!expanded));
        answer.hidden = expanded;
      });
    });
  }
  initFaq();

  // ── 봉급 인상률 Bar Chart ─────────────────────────────────
  function initRaiseChart() {
    var canvas = document.getElementById("pss-raise-chart");
    if (!canvas || !RAISE.length) return;
    if (typeof Chart === "undefined") {
      console.warn("[pss] Chart.js 미로드. 차트를 건너뜁니다.");
      return;
    }

    var labels = RAISE.map(function (r) { return String(r.year); });
    var values = RAISE.map(function (r) { return r.ratePercent; });
    var noteLabels = RAISE.map(function (r) { return r.noteLabel || ""; });
    var colors = values.map(function (v) { return v >= 5 ? "#1b3a6b" : v >= 3 ? "#1a56db" : "#90aed6"; });

    new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [{
          label: "봉급 인상률 (%)",
          data: values,
          backgroundColor: colors,
          borderRadius: 4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var note = noteLabels[ctx.dataIndex];
                return note
                  ? ctx.parsed.y + "% (" + note + ")"
                  : ctx.parsed.y + "%";
              },
            },
          },
        },
        scales: {
          y: {
            min: 0,
            max: 8,
            ticks: { callback: function (v) { return v + "%"; } },
          },
        },
      },
    });
  }
  initRaiseChart();

})();
