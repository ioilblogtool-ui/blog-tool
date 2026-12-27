import { fromGross, fromNet, maxNetMan, MAX_ANNUAL_MAN, MAX_FAMILY } from "./doctor-salary-core.js?v=20261225";
import { initPayrollYear } from "./payroll-year.js";

const $ = (id) => document.getElementById(id);
const presets = JSON.parse($("dscConfig").textContent);
const DEFAULT = { mode: presets[0].mode, amount: presets[0].amount, dependents: 0, children: 0 };
const state = { ...DEFAULT };
const payrollYear = initPayrollYear(() => render(), ["amount"]);
const familyInput = () => ({ dependents: state.dependents, children: state.children, year: payrollYear.value });

const num = (n) => Math.round(n).toLocaleString("ko-KR");
const formatWon = (won) => {
  const man = Math.round(won / 10_000);
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  return `${eok ? `${eok}억 ` : ""}${rest || !eok ? `${num(rest)}만 원` : "원"}`;
};
const digits = (text) => Number(String(text).replace(/[^\d]/g, "")) || 0;
const clampInt = (value, max) => Math.min(max, Math.max(0, Math.floor(Number(value) || 0)));

function render({ keepAmount = false } = {}) {
  const family = familyInput();
  const isNet = state.mode === "net";
  const max = isNet ? maxNetMan(family) : MAX_ANNUAL_MAN;
  const over = state.amount > max;

  document.querySelectorAll('input[name="dscMode"]').forEach((el) => { el.checked = el.value === state.mode; });
  document.querySelectorAll("[data-preset]").forEach((el) => {
    const p = presets[Number(el.dataset.preset)];
    const active = p.mode === state.mode && p.amount === state.amount;
    el.classList.toggle("is-active", active);
    el.setAttribute("aria-pressed", String(active));
  });
  $("dscAmountLabel").textContent = isNet ? "세후 월급 (만 원)" : "세전 연봉 (만 원)";
  if (!keepAmount) $("dscAmount").value = state.amount ? num(state.amount) : "";
  $("dscDependents").value = state.dependents;
  $("dscChildren").value = state.children;
  $("dscChildren").max = state.dependents;

  const error = !state.amount ? "금액을 입력하면 바로 계산합니다." : over ? `${num(max)}만 원까지 계산할 수 있습니다.` : "";
  $("dscMessage").textContent = error;
  $("dscMessage").hidden = !error;

  const r = error ? null : isNet ? fromNet(state.amount, family) : fromGross(state.amount, family);
  const set = (id, value) => { $(id).textContent = r ? value(r) : "-"; };
  $("dscMainLabel").textContent = isNet ? "필요한 세전 연봉" : "월 실수령";
  $("dscSubLabel").textContent = isNet ? "월 실수령" : "세전 연봉";
  set(isNet ? "dscMain" : "dscSub", (x) => formatWon(x.annual));
  set(isNet ? "dscSub" : "dscMain", (x) => formatWon(x.monthlyNet));
  set("dscDeduction", (x) => formatWon(x.deductions));
  set("dscGrossMonthly", (x) => `${num(x.monthlyGross)}원`);
  set("dscTax", (x) => `${num(x.incomeTax + x.localTax)}원`);
  set("dscPension", (x) => `${num(x.pension)}원`);
  set("dscHealth", (x) => `${num(x.health + x.longTermCare)}원`);
  set("dscEmployment", (x) => `${num(x.employment)}원`);
  set("dscNetMonthly", (x) => `${num(x.monthlyNet)}원`);
}

function readUrl() {
  const p = new URLSearchParams(pageAddress.search);
  const amount = digits(p.get("amount"));
  if (!amount) return;
  state.mode = p.get("mode") === "net" ? "net" : "gross";
  state.amount = amount;
  state.dependents = clampInt(p.get("dep"), MAX_FAMILY);
  state.children = clampInt(p.get("child"), state.dependents);
}

document.querySelectorAll('input[name="dscMode"]').forEach((el) => el.addEventListener("change", () => {
  // 금액은 유지하지 않고, 지금 결과에 해당하는 금액으로 바꾼다
  const family = familyInput();
  const valid = state.amount && state.amount <= (state.mode === "net" ? maxNetMan(family) : MAX_ANNUAL_MAN);
  if (valid) {
    state.amount = el.value === "net"
      ? Math.floor(fromGross(state.amount, family).monthlyNet / 10_000)
      : Math.round(fromNet(state.amount, family).annual / 10_000);
  }
  state.mode = el.value;
  render();
}));
$("dscAmount").addEventListener("input", (e) => { state.amount = digits(e.target.value); render({ keepAmount: true }); });
$("dscAmount").addEventListener("blur", () => render());
$("dscDependents").addEventListener("change", (e) => {
  state.dependents = clampInt(e.target.value, MAX_FAMILY);
  state.children = Math.min(state.children, state.dependents);
  render();
});
$("dscChildren").addEventListener("change", (e) => { state.children = clampInt(e.target.value, state.dependents); render(); });
document.querySelectorAll("[data-preset]").forEach((el) => el.addEventListener("click", () => {
  const { mode, amount } = presets[Number(el.dataset.preset)];
  Object.assign(state, { mode, amount });
  render();
}));
$("dscResetBtn").addEventListener("click", () => { Object.assign(state, DEFAULT); payrollYear.reset(); render(); });
$("dscCopyBtn").addEventListener("click", async (e) => {
  const url = new URL(window.location.pathname, window.location.origin);
  url.search = new URLSearchParams({ mode: state.mode, amount: state.amount, dep: state.dependents, child: state.children, year: payrollYear.value }).toString();
  const button = e.currentTarget;
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(url.toString());
    button.textContent = "링크 복사됨";
  } catch {
    button.textContent = "복사하지 못했습니다";
  }
  setTimeout(() => { button.textContent = label; }, 1600);
});

readUrl();
render();
