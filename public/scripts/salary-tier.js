import { estimateSalaryNet } from "./payroll-estimate-2026-core.js";
import { TIERS, cutMan, percentText, tierOf, topPercent } from "./salary-tier-core.js?v=20261228";

const $ = (id) => document.getElementById(id);
const { bins, people, median, initial, companies } = JSON.parse($("salaryTierData").textContent);
const MAX = 1_000_000;
const input = $("stSalary");
const num = (n) => Math.round(n).toLocaleString("ko-KR");

const formatMan = (man) => {
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  return [eok && `${eok}억`, (rest || !eok) && `${num(rest)}만`].filter(Boolean).join(" ") + " 원";
};

function summaryText(man, tier) {
  const gap = man - median;
  const parts = [gap ? `중간 연봉보다 ${formatMan(Math.abs(gap))} ${gap > 0 ? "많습니다" : "적습니다"}.` : "중간 연봉과 같습니다."];
  const next = TIERS[TIERS.findIndex((t) => t.key === tier) - 1];
  if (next) parts.push(`${next.key}티어(상위 ${next.top}%)까지 ${formatMan(cutMan(next.top, bins) - man)} 남았습니다.`);
  return parts.join(" ");
}

function render() {
  const man = Math.min(MAX, Math.max(0, Math.floor(Number(input.value) || 0)));
  const top = topPercent(man * 10_000, bins);
  const tier = man ? tierOf(man, bins) : "";
  const above = (people * top) / 100;

  $("stTop").textContent = man ? percentText(top) : "-";
  $("stTier").textContent = man ? `${tier}티어` : "연봉을 입력하세요";
  $("stAbove").textContent = !man ? "-" : top < 0.1 ? "2만 명 이내" : `약 ${num(above / 10_000)}만 명`;
  $("stNet").textContent = man ? `${num(Math.max(0, estimateSalaryNet(man * 10_000).monthlyNet) / 10_000)}만 원` : "-";
  $("stLower").textContent = `${companies.filter((sal) => sal < man).length}곳`;
  $("stSummary").textContent = man ? summaryText(man, tier) : "세전 연봉을 입력하면 바로 계산합니다.";

  document.querySelectorAll("[data-tier]").forEach((row) => row.classList.toggle("ph-row--highlight", row.dataset.tier === tier));
  document.querySelectorAll("[data-salary]").forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.salary) === man)));
}

const setSalary = (man) => { input.value = man; render(); };

input.addEventListener("input", render);
document.querySelectorAll("[data-salary]").forEach((button) => button.addEventListener("click", () => setSalary(button.dataset.salary)));
$("stReset").addEventListener("click", () => setSalary(initial));
$("stCopy").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const label = button.textContent;
  const url = new URL(window.location.pathname, window.location.origin);
  if (Number(input.value) > 0) url.searchParams.set("sal", input.value);
  try {
    await navigator.clipboard.writeText(url.toString());
    button.textContent = "링크 복사됨";
  } catch {
    button.textContent = "복사하지 못했습니다";
  }
  setTimeout(() => { button.textContent = label; }, 1600);
});

const shared = Number(new URLSearchParams(pageAddress.search).get("sal"));
if (shared > 0) input.value = Math.min(MAX, Math.floor(shared));
render();
