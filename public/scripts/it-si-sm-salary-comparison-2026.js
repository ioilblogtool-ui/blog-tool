import { estimateSalaryNet } from "./payroll-estimate-2026-core.js";

const byId = (id) => document.getElementById(id);
const pays = JSON.parse(byId("sisData").textContent);
const salary = byId("sisSalary");

function render() {
  const annualMan = Math.min(100_000, Math.max(0, Number(salary.value) || 0));
  const net = annualMan ? Math.round(estimateSalaryNet(annualMan * 10_000).monthlyNet / 10_000) : 0;
  byId("sisNet").textContent = `${Math.max(0, net).toLocaleString("ko-KR")}만 원`;
  byId("sisLower").textContent = `${pays.filter((pay) => pay < annualMan).length}곳`;
}

salary.addEventListener("input", render);
render();
