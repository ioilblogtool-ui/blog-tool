import { estimateBonusNet } from "./payroll-estimate-2026-core.js";
import { shareInputs } from "./form-share-url.js?v=20261226b";

// samsung-electro-mechanics-bonus-calculator-2026

(function () {
  const dataEl = document.getElementById("semb-data");
  if (!dataEl) return;

  const PAY_YEAR = "2027"; // 2027년 1월 지급분이라 2027년 보험료율로 계산한다
  const { scenarios, defaults, capRate } = JSON.parse(dataEl.textContent);

  // 입력 요소
  const sliderProfit = document.getElementById("semb-slider-profit");
  const sliderRate   = document.getElementById("semb-slider-rate");
  const inputHead    = document.getElementById("semb-input-headcount");
  const inputSalary  = document.getElementById("semb-input-salary");
  const selectGrade  = document.getElementById("semb-select-grade");

  // 표시 요소
  const dispProfit = document.getElementById("semb-disp-profit");
  const dispRate   = document.getElementById("semb-disp-rate");
  const dispHead   = document.getElementById("semb-disp-head");

  const kpiFund       = document.getElementById("semb-kpi-fund");
  const kpiAvgPre     = document.getElementById("semb-kpi-avg-pre");
  const kpiMyAfter    = document.getElementById("semb-kpi-my-after");
  const detailAvgAfter = document.getElementById("semb-detail-avg-after");
  const detailMyPre    = document.getElementById("semb-detail-my-pre");
  const detailMyAfter2 = document.getElementById("semb-detail-my-after2");
  const detailRatio    = document.getElementById("semb-detail-ratio");

  const nextTaxLink = document.getElementById("semb-next-tax");

  function fmt(n) {
    return n.toLocaleString("ko-KR");
  }

  function calc() {
    const profit   = parseInt(sliderProfit.value, 10);     // 억원
    const rate     = parseFloat(sliderRate.value) / 100;
    const headcount = parseInt(inputHead.value, 10) || defaults.headcount;
    const salary   = parseInt(inputSalary.value, 10) || defaults.salary;
    const multiplier = parseFloat(selectGrade.value) || 1.0;

    const totalFundHundredMil = Math.round(profit * rate);            // 억원
    const perPersonPreTax = Math.round((totalFundHundredMil * 1e8) / headcount / 1e4); // 만원
    const myUncapped = Math.round(perPersonPreTax * multiplier);
    // 새 방식에서도 1인당 상한은 연봉의 50%다.
    const myPreTax = Math.min(myUncapped, Math.round(salary * capRate));
    const netManwon = (gross) => Math.round(estimateBonusNet({ annualSalary: salary * 1e4, bonus: gross * 1e4, year: PAY_YEAR }).net / 1e4);
    const perPersonAfterTax = netManwon(Math.min(perPersonPreTax, Math.round(salary * capRate)));
    const myAfterTax = netManwon(myPreTax);
    const ratio = salary > 0 ? ((myPreTax / salary) * 100).toFixed(1) : "—";

    // 표시값 업데이트
    if (dispProfit) dispProfit.textContent = fmt(profit) + "억원";
    if (dispRate)   dispRate.textContent   = sliderRate.value + "%";
    if (dispHead)   dispHead.textContent   = fmt(headcount) + "명";

    if (kpiFund)       kpiFund.textContent    = fmt(totalFundHundredMil) + "억원";
    if (kpiAvgPre)     kpiAvgPre.textContent  = fmt(perPersonPreTax) + "만원";
    if (kpiMyAfter)    kpiMyAfter.textContent = fmt(myAfterTax) + "만원";
    if (detailAvgAfter) detailAvgAfter.textContent = fmt(perPersonAfterTax) + "만원";
    if (detailMyPre)    detailMyPre.textContent    = fmt(myPreTax) + "만원" + (myPreTax < myUncapped ? " (상한)" : "");
    if (detailMyAfter2) detailMyAfter2.textContent = fmt(myAfterTax) + "만원";
    if (detailRatio)    detailRatio.textContent    = ratio + "%";

    updateNextTaxLink(myPreTax, salary);
    highlightScenario(profit, parseFloat(sliderRate.value));
  }

  // 세후 계산기로 넘어갈 때 예상 세전 성과급과 연봉(원)을 함께 넘긴다.
  function updateNextTaxLink(bonusManwon, salaryManwon) {
    if (!nextTaxLink) return;
    const params = new URLSearchParams({
      bonus: String(bonusManwon * 1e4),
      salary: String(salaryManwon * 1e4),
      year: PAY_YEAR,
    });
    nextTaxLink.search = params.toString();
  }

  function highlightScenario(profit, rate) {
    const rows = document.querySelectorAll(".semb-scenario-row");
    let closest = null;
    let minDiff = Infinity;

    scenarios.forEach((s) => {
      const diff = Math.abs(s.operatingProfitHundredMillion - profit);
      if (diff < minDiff) {
        minDiff = diff;
        closest = s.operatingProfitHundredMillion;
      }
    });

    rows.forEach((row) => {
      const rowProfit = parseInt(row.dataset.profit, 10);
      row.classList.toggle("semb-scenario-row--active", rowProfit === closest);
    });

    // 열 강조: 10%에 가까우면 10% 열, 12%에 가까우면 12% 열
    const col10Cells = document.querySelectorAll(".semb-scenario-col--10");
    const col12Cells = document.querySelectorAll(".semb-scenario-col--12");
    if (rate <= 11) {
      col10Cells.forEach((c) => c.classList.add("semb-scenario-col--active"));
      col12Cells.forEach((c) => c.classList.remove("semb-scenario-col--active"));
    } else {
      col10Cells.forEach((c) => c.classList.remove("semb-scenario-col--active"));
      col12Cells.forEach((c) => c.classList.add("semb-scenario-col--active"));
    }
  }

  sliderProfit.addEventListener("input", calc);
  sliderRate.addEventListener("input", calc);
  inputHead.addEventListener("input", calc);
  inputSalary.addEventListener("input", calc);
  selectGrade.addEventListener("change", calc);

  calc(); // 초기 렌더
  shareInputs({ profit: "semb-slider-profit", rate: "semb-slider-rate", head: "semb-input-headcount", salary: "semb-input-salary", grade: "semb-select-grade" });
})();
