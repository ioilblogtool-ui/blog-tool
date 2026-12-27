import { estimateSalaryNet } from "./payroll-estimate-2026-core.js";
import { initPayrollYear } from "./payroll-year.js";

const { options, averages, defaults } = JSON.parse(document.getElementById("pscConfig").textContent);
const $ = (id) => document.getElementById(id);
const MAX_MAN = 100_000;
const man = (value) => {
  const total = Math.round(Math.abs(value) / 10_000);
  const eok = Math.floor(total / 10_000);
  const rest = total % 10_000;
  if (!eok) return `${rest.toLocaleString("ko-KR")}만 원`;
  return rest ? `${eok}억 ${rest.toLocaleString("ko-KR")}만 원` : `${eok}억 원`;
};

const initialState = () => ({ type: defaults.type, option: { hospital: defaults.option, employed: "average", owner: "전국" }, annual: defaults.annual });
let state = initialState();

const params = new URLSearchParams(pageAddress.search);
// 예전에 공유한 주소(workTypeId)도 가장 가까운 항목으로 연다
const OLD_TYPES = { hospital: "hospital", community: "employed", owner: "owner", pharma: "custom", public: "custom" };
const type = params.get("type") ?? OLD_TYPES[params.get("workTypeId")];
if (type === "custom" || Object.hasOwn(options, type ?? "")) state.type = type;
if (state.type !== "custom" && options[state.type].some((o) => o.id === params.get("option"))) state.option[state.type] = params.get("option");
const clampMan = (value) => Math.min(MAX_MAN, Math.max(0, Math.round(Number(value) || 0)));
if (params.has("annual")) state.annual = clampMan(params.get("annual"));

const payrollYear = initPayrollYear(() => render(), ["type", "workTypeId", "option", "annual"]);

function current() {
  if (state.type === "custom") return { label: "직접 입력한 연봉", annual: state.annual * 10_000, note: "세전 연봉을 전부 월급으로 받는다고 보고 계산합니다." };
  return options[state.type].find((o) => o.id === state.option[state.type]);
}

function render() {
  const { label, annual, note } = current();
  const isOwner = state.type === "owner";
  const monthly = isOwner ? annual / 12 : annual > 0 ? estimateSalaryNet(annual, { year: payrollYear.value }).monthlyNet : 0;
  const average = isOwner ? averages.owner : averages.employee;
  const diff = annual - average;

  document.querySelectorAll("[data-psc-type]").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.pscType === state.type);
    el.setAttribute("aria-pressed", String(el.dataset.pscType === state.type));
  });
  document.querySelectorAll("[data-psc-field]").forEach((el) => { el.hidden = el.dataset.pscField !== state.type; });
  $("payrollYear").closest("label").hidden = isOwner; // 약국 소득은 보험료를 빼지 않는다

  $("pscTarget").textContent = label;
  $("pscMonthlyLabel").textContent = isOwner ? "월평균 소득 (세금 내기 전)" : "월 실수령 (추정)";
  $("pscMonthlyValue").textContent = annual > 0 ? man(monthly) : "-";
  $("pscAnnualLabel").textContent = isOwner ? "1년 소득 (비용 뺀 금액)" : "연봉 (세전)";
  $("pscAnnualValue").textContent = annual > 0 ? man(annual) : "-";
  $("pscDiffLabel").textContent = isOwner ? "전국 약국 평균과 비교" : "약사 평균 연봉과 비교";
  $("pscDiffValue").textContent = annual <= 0 ? "-" : diff === 0 ? "평균과 같음" : `${man(diff)} ${diff > 0 ? "많음" : "적음"}`;
  $("pscNote").textContent = isOwner ? `${note} 종합소득세와 건강보험료는 빼지 않았습니다.` : note;

  const query = new URLSearchParams({ type: state.type, year: payrollYear.value });
  if (state.type === "custom") query.set("annual", state.annual);
  else query.set("option", state.option[state.type]);
  pageAddress.replace(`${location.pathname}?${query}${location.hash}`);
}

function syncInputs() {
  document.querySelectorAll("[data-psc-option]").forEach((el) => { el.value = state.option[el.dataset.pscOption]; });
  $("pscAnnual").value = state.annual;
}

document.querySelectorAll("[data-psc-type]").forEach((el) => el.addEventListener("click", () => { state.type = el.dataset.pscType; render(); }));
document.querySelectorAll("[data-psc-option]").forEach((el) => el.addEventListener("change", () => { state.option[el.dataset.pscOption] = el.value; render(); }));
$("pscAnnual").addEventListener("input", (event) => { state.annual = clampMan(event.target.value); render(); });
$("pscAnnual").addEventListener("change", syncInputs);
$("pscResetBtn").addEventListener("click", () => { state = initialState(); payrollYear.reset(); syncInputs(); render(); });
$("pscCopyBtn").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const original = button.innerHTML;
  try {
    await navigator.clipboard.writeText(pageAddress.href);
    button.textContent = "링크 복사됨";
  } catch {
    button.textContent = "복사하지 못했어요";
  }
  setTimeout(() => { button.innerHTML = original; }, 1600);
});

syncInputs();
render();
