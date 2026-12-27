import { estimateSalaryNet } from "./payroll-estimate-2026-core.js";
import { initPayrollYear } from "./payroll-year.js";

const { options, average, defaults } = JSON.parse(document.getElementById("nscConfig").textContent);
const $ = (id) => document.getElementById(id);
const MAX_MAN = 100_000;
const PREFIX = { newhire: "신규 간호사 · ", career: "", hospital: "", region: "" };
const man = (value) => {
  const total = Math.round(Math.abs(value) / 10_000);
  const eok = Math.floor(total / 10_000);
  const rest = total % 10_000;
  if (!eok) return `${rest.toLocaleString("ko-KR")}만 원`;
  return rest ? `${eok}억 ${rest.toLocaleString("ko-KR")}만 원` : `${eok}억 원`;
};
const clampMan = (value) => Math.min(MAX_MAN, Math.max(0, Math.round(Number(value) || 0)));

const initialState = () => ({
  type: defaults.type,
  option: Object.fromEntries(Object.entries(options).map(([type, list]) => [type, list[0].id])),
  annual: defaults.annual,
});
let state = initialState();

const params = new URLSearchParams(pageAddress.search);
// 예전에 공유한 주소(hospitalTypeId)도 가장 가까운 병원 종류로 연다
const OLD_HOSPITALS = { big5: "tertiary", "capital-univ": "tertiary", general: "general", "local-small": "hospital", "rehab-care": "care" };
const oldHospital = OLD_HOSPITALS[params.get("hospitalTypeId")];
const type = params.get("type") ?? (oldHospital && "hospital");
if (type === "custom" || Object.hasOwn(options, type ?? "")) state.type = type;
const option = params.get("option") ?? oldHospital;
if (state.type !== "custom" && options[state.type].some((o) => o.id === option)) state.option[state.type] = option;
if (params.has("annual")) state.annual = clampMan(params.get("annual"));

const payrollYear = initPayrollYear(() => render(), ["type", "hospitalTypeId", "option", "annual"]);

function current() {
  if (state.type === "custom") return { label: "직접 입력한 연봉", annual: state.annual * 10_000, note: "세전 연봉을 전부 월급으로 받는다고 보고 계산합니다." };
  const selected = options[state.type].find((o) => o.id === state.option[state.type]);
  return { ...selected, label: `${PREFIX[state.type]}${selected.label}` };
}

function render() {
  const { label, annual, note } = current();
  const diff = annual - average;

  document.querySelectorAll("[data-nsc-type]").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.nscType === state.type);
    el.setAttribute("aria-pressed", String(el.dataset.nscType === state.type));
  });
  document.querySelectorAll("[data-nsc-field]").forEach((el) => { el.hidden = el.dataset.nscField !== state.type; });

  $("nscTarget").textContent = label;
  $("nscMonthlyNet").textContent = annual > 0 ? man(estimateSalaryNet(annual, { year: payrollYear.value }).monthlyNet) : "-";
  $("nscAnnualGross").textContent = annual > 0 ? man(annual) : "-";
  $("nscDiff").textContent = annual <= 0 ? "-" : diff === 0 ? "평균과 같음" : `${man(diff)} ${diff > 0 ? "많음" : "적음"}`;
  $("nscNote").textContent = `${note} 비교한 전체 평균은 2023년 ${man(average)}입니다.`;

  const query = new URLSearchParams({ type: state.type, year: payrollYear.value });
  if (state.type === "custom") query.set("annual", state.annual);
  else query.set("option", state.option[state.type]);
  pageAddress.replace(`${location.pathname}?${query}${location.hash}`);
}

function syncInputs() {
  document.querySelectorAll("[data-nsc-option]").forEach((el) => { el.value = state.option[el.dataset.nscOption]; });
  $("nscAnnual").value = state.annual;
}

document.querySelectorAll("[data-nsc-type]").forEach((el) => el.addEventListener("click", () => { state.type = el.dataset.nscType; render(); }));
document.querySelectorAll("[data-nsc-option]").forEach((el) => el.addEventListener("change", () => { state.option[el.dataset.nscOption] = el.value; render(); }));
$("nscAnnual").addEventListener("input", (event) => { state.annual = clampMan(event.target.value); render(); });
$("nscAnnual").addEventListener("change", syncInputs);
$("nscResetBtn").addEventListener("click", () => { state = initialState(); payrollYear.reset(); syncInputs(); render(); });
$("nscCopyBtn").addEventListener("click", async (event) => {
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
