// 은행 성과급 계산기 (/tools/finance-bonus-comparison/)
import { bonusAfterTax } from "./bonus-net-core.js?v=20261226a";
import { bankBonus, estimateBase } from "./bank-bonus-core.js?v=20261229";

const $ = (id) => document.getElementById(id);
const { plans, bars } = JSON.parse($("fbcConfig").textContent);
const CUSTOM = "custom";
const MAX = { salary: 1_000_000, base: 100_000, rate: 2_000, flat: 100_000 }; // 만 원, %
const DEFAULT = { salary: 6_000, base: null, plan: plans[0].id, rate: plans[0].rate, flat: plans[0].flat };
const state = { ...DEFAULT };

const num = (value) => Math.round(value).toLocaleString("ko-KR");
const formatMan = (won) => {
  const man = Math.round(won / 10_000);
  const eok = Math.floor(man / 10_000);
  return eok ? `${eok}억${man % 10_000 ? ` ${num(man % 10_000)}만` : ""} 원` : `${num(man)}만 원`;
};
const parse = (text, max) => Math.min(max, Number(String(text).replace(/[^\d.]/g, "")) || 0);
const baseWon = () => (state.base ? state.base * 10_000 : estimateBase(state.salary * 10_000));

function render(editing) {
  const base = baseWon();
  const show = (id, value) => { if ($(id) !== editing) $(id).value = value; };
  show("fbcSalary", num(state.salary));
  show("fbcBase", state.base ? num(state.base) : "");
  $("fbcBase").placeholder = num(base / 10_000);
  show("fbcPlan", state.plan);
  show("fbcRate", state.rate);
  show("fbcFlat", num(state.flat));

  const gross = bankBonus({ base, rate: state.rate, flat: state.flat * 10_000 });
  const { net, rate } = bonusAfterTax(state.salary * 10_000, gross);
  $("fbcGross").textContent = formatMan(gross);
  $("fbcNet").textContent = formatMan(net);
  $("fbcDeduction").textContent = `${(rate * 100).toFixed(1)}%`;
  $("fbcFormula").textContent = `월 기본급 ${num(base / 10_000)}만 원${state.base ? "" : "(연봉÷16 추정)"} × ${state.rate}%${state.flat ? ` + ${num(state.flat)}만 원` : ""}`;

  const amounts = bars.map((id) => {
    const plan = plans.find((p) => p.id === id);
    return { id, amount: bankBonus({ base, rate: plan.rate, flat: plan.flat * 10_000 }) };
  }).sort((a, b) => b.amount - a.amount);
  const top = amounts[0].amount || 1;
  for (const { id, amount } of amounts) {
    const row = document.querySelector(`[data-bank-row="${id}"]`);
    row.querySelector("[data-bar]").style.width = `${(amount / top) * 100}%`;
    row.querySelector("[data-amount]").textContent = formatMan(amount);
    row.parentElement.append(row);
  }
}

function saveUrl() {
  const params = new URLSearchParams({ salary: String(state.salary * 10_000), plan: state.plan });
  if (state.base) params.set("base", String(state.base));
  if (state.plan === CUSTOM) { params.set("rate", String(state.rate)); params.set("flat", String(state.flat)); }
  pageAddress.replace(`${window.location.pathname}?${params}`);
}

function selectPlan(id) {
  const plan = plans.find((p) => p.id === id);
  state.plan = plan ? id : CUSTOM;
  if (plan) Object.assign(state, { rate: plan.rate, flat: plan.flat });
}

function readUrl() {
  const params = new URLSearchParams(pageAddress.search);
  // 예전 공유 링크는 salary(원)만 있다
  if (Number(params.get("salary")) > 0) state.salary = Math.min(MAX.salary, Math.round(Number(params.get("salary")) / 10_000));
  if (params.get("base")) state.base = parse(params.get("base"), MAX.base) || null;
  if (params.get("plan")) selectPlan(params.get("plan"));
  if (params.get("plan") === CUSTOM) {
    state.rate = parse(params.get("rate"), MAX.rate);
    state.flat = parse(params.get("flat"), MAX.flat);
  }
}

const onInput = (id, apply) => {
  $(id).addEventListener("input", (event) => { apply(event.target.value); render(event.target); saveUrl(); });
  $(id).addEventListener("change", () => render());
};
onInput("fbcSalary", (value) => { state.salary = parse(value, MAX.salary); });
onInput("fbcBase", (value) => { state.base = parse(value, MAX.base) || null; });
onInput("fbcRate", (value) => { state.rate = parse(value, MAX.rate); state.plan = CUSTOM; });
onInput("fbcFlat", (value) => { state.flat = parse(value, MAX.flat); state.plan = CUSTOM; });
onInput("fbcPlan", selectPlan);

$("fbcResetBtn").addEventListener("click", () => { Object.assign(state, DEFAULT); render(); saveUrl(); });
$("fbcCopyBtn").addEventListener("click", async (event) => {
  saveUrl();
  const button = event.currentTarget;
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(pageAddress.href);
    button.textContent = "링크 복사됨";
  } catch {
    button.textContent = "복사하지 못했습니다";
  }
  setTimeout(() => { button.textContent = label; }, 1600);
});

readUrl();
render();
