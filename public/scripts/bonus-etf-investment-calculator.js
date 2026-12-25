// 성과급 ETF 투자 계산기: 세후 성과급 → 투자 금액 → 월 배당금
import { estimateBonusNet } from "./payroll-estimate-2026-core.js?v=20261225";
import { initPayrollYear } from "./payroll-year.js";

const $ = (id) => document.getElementById(id);
const bonusEl = $("beic-bonus");
const salaryEl = $("beic-salary");
const ratioEl = $("beic-invest-ratio");
const etfEl = $("beic-etf");
const rateEl = $("beic-etf-rate");
const taxEl = $("beic-etf-tax");
const sliders = document.querySelectorAll(".calc-slider[data-for]");
const CUSTOM = "custom";
let etfName = "";

const payrollYear = initPayrollYear(() => update());

// 만원 단위 금액 표시
function formatMan(man) {
  const value = Math.round(man) || 0;
  if (value < 10_000) return `${value.toLocaleString("ko-KR")}만원`;
  const rest = value % 10_000;
  return `${Math.floor(value / 10_000).toLocaleString("ko-KR")}억${rest ? ` ${rest.toLocaleString("ko-KR")}만` : ""}원`;
}

// 월 배당금은 금액이 작아 100만원 아래에서 소수 첫째 자리까지 보여준다
function formatMonthly(man) {
  return man > 0 && man < 100 ? `${Number(man.toFixed(1)).toLocaleString("ko-KR")}만원` : formatMan(man);
}

// 연봉에 성과급을 더했을 때 늘어나는 세금·4대보험만 성과급에서 뺀다
function calcBonusTax(bonusMan, salaryMan) {
  const result = estimateBonusNet({ annualSalary: salaryMan * 10_000, bonus: bonusMan * 10_000, year: payrollYear.value });
  return { tax: Math.round(result.totalDeduction / 10_000), net: Math.round(result.net / 10_000) };
}

const monthlyDividend = (investMan, ratePct, taxPct) => ((investMan * (ratePct / 100)) / 12) * (1 - taxPct / 100);

function update() {
  const bonus = parseFloat(bonusEl.value) || 0;
  const salary = parseFloat(salaryEl.value) || 0;
  const ratio = parseFloat(ratioEl.value) || 50;
  const rate = parseFloat(rateEl.value) || 10;
  const tax = parseFloat(taxEl.value) || 15.4;

  const { tax: bonusTax, net } = calcBonusTax(bonus, salary);
  const invest = net * (ratio / 100);
  const monthly = monthlyDividend(invest, rate, tax);

  $("beic-gross-bonus").textContent = formatMan(bonus);
  $("beic-tax-amount").textContent = `-${formatMan(bonusTax)}`;
  $("beic-net-bonus").textContent = formatMan(net);
  $("beic-result-ratio").textContent = String(ratio);
  $("beic-result-invest").textContent = formatMan(invest);
  $("beic-result-annual").textContent = formatMan(monthly * 12);
  $("beic-result-monthly").textContent = formatMonthly(monthly);
  $("beic-monthly-step").textContent = formatMonthly(monthly);
  $("beic-result-etf-name").textContent = `${etfName || "직접 입력"} · 연 ${rate}% · 세율 ${tax}%`;

  $("beic-invest-bar").style.width = `${Math.min(100, Math.max(0, ratio))}%`;
  $("beic-legend-invest").textContent = formatMan(invest);
  $("beic-legend-rest").textContent = formatMan(Math.max(0, net - invest));

  [25, 50, 75, 100].forEach((r) => {
    const amount = net * (r / 100);
    $(`beic-sc-invest-${r}`).textContent = formatMan(amount);
    $(`beic-sc-monthly-${r}`).textContent = formatMonthly(monthlyDividend(amount, rate, tax));
  });
  document.querySelectorAll(".beic-table tr[data-ratio]").forEach((row) => {
    row.classList.toggle("is-active", Number(row.dataset.ratio) === ratio);
  });
  sliders.forEach((slider) => { slider.value = $(slider.dataset.for).value; });
}

function readEtf() {
  const option = etfEl.selectedOptions?.[0];
  if (!option || option.value === CUSTOM) {
    etfName = "";
    return;
  }
  etfName = option.dataset.name;
  rateEl.value = option.dataset.rate;
  taxEl.value = option.dataset.tax;
}

[bonusEl, salaryEl, ratioEl].forEach((el) => el.addEventListener("input", update));

// 분배율이나 세율을 직접 고치면 더는 고른 ETF의 값이 아니다
[rateEl, taxEl].forEach((el) => el.addEventListener("input", () => {
  etfEl.value = CUSTOM;
  etfName = "";
  update();
}));

etfEl.addEventListener("change", () => {
  readEtf();
  update();
});

sliders.forEach((slider) => slider.addEventListener("input", () => {
  $(slider.dataset.for).value = slider.value;
  update();
}));

readEtf();
update();
