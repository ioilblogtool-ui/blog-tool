import { estimateBonusNet } from "./payroll-estimate-2026-core.js";

const input = document.getElementById("csbSalary");
const man = (won) => (won ? `${Math.round(won / 10_000).toLocaleString("ko-KR")}만 원` : "0원");

function render() {
  const annualSalary = Math.min(100_000, Math.max(0, Number(input.value) || 0)) * 10_000;
  document.querySelectorAll("[data-csb-rate]").forEach((row) => {
    const bonus = annualSalary ? (annualSalary * Number(row.dataset.csbRate)) / 100 + Number(row.dataset.csbCash) * 10_000 : 0;
    row.querySelector("[data-csb-gross]").textContent = man(bonus);
    row.querySelector("[data-csb-net]").textContent = man(bonus > 0 ? estimateBonusNet({ annualSalary, bonus, year: "2027" }).net : 0);
  });
}

input.addEventListener("input", render);
render();
