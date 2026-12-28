import { estimateSalaryNet } from "./payroll-estimate-2026-core.js";

const byId = (id) => document.getElementById(id);
const pays = JSON.parse(byId("isrData").textContent);
const num = (n) => n.toLocaleString("ko-KR");
const salary = byId("isrSalary");
const category = byId("isrCategory");

function renderSalary() {
  const annualMan = Math.min(100_000, Math.max(0, Number(salary.value) || 0));
  const net = annualMan ? Math.round(estimateSalaryNet(annualMan * 10_000).monthlyNet / 10_000) : 0;
  byId("isrNet").textContent = `${num(Math.max(0, net))}만 원`;
  byId("isrLower").textContent = `${pays.filter((pay) => pay < annualMan).length}곳`;
}

function renderRows() {
  for (const row of byId("isrRows").rows) row.hidden = Boolean(category.value) && row.dataset.category !== category.value;
}

salary.addEventListener("input", renderSalary);
category.addEventListener("change", renderRows);
renderSalary();
renderRows();
