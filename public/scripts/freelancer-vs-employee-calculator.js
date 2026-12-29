/** freelancer-vs-employee-calculator.js — 정규직 vs 프리랜서 계산기 화면 */
import { breakEvenMonths, breakEvenRate, calcEmployee, calcFreelancer, project, verdict } from "./freelancer-vs-employee-core.js?v=20261229";
import { readParam, writeParams } from "./url-state.js";

const $ = (id) => document.getElementById(id);
const MAN = 10_000;
const PRECISION = { fveMonths: 0.5, fveYears: 1 };

// 주소 파라미터 → 입력칸
const FIELDS = {
  sal: "fveSalary", bon: "fveBonus", rate: "fveRate", mon: "fveMonths", cost: "fveCost",
  wel: "fveWelfare", yrs: "fveYears", pts: "fvePoints", sg: "fveSalaryGrowth", rg: "fveRateGrowth",
};

const comma = (n) => n.toLocaleString("ko-KR");
function man(won) {
  const total = Math.round(won / MAN);
  const abs = Math.abs(total);
  if (!abs) return "0원";
  const eok = Math.floor(abs / 10_000);
  const rest = abs % 10_000;
  const text = eok ? `${eok}억${rest ? ` ${comma(rest)}만` : ""}원` : `${comma(abs)}만원`;
  return total < 0 ? `−${text}` : text;
}
const minus = (won) => man(-won);
const lead = (diff) => (Math.round(diff / MAN) === 0 ? "차이 없음" : `${diff > 0 ? "프리랜서" : "정규직"} +${man(Math.abs(diff))}`);
const set = (id, text) => { $(id).textContent = text; };

/** 빈칸과 잘못된 값은 0(또는 최솟값), 범위를 넘으면 한도로 계산한다 */
function read(id) {
  const input = $(id);
  const min = Number(input.min);
  const raw = input.value.trim() === "" ? min : Number(input.value);
  const value = Number.isFinite(raw) ? Math.min(Number(input.max), Math.max(min, raw)) : min;
  const unit = PRECISION[id];
  return unit ? Math.round(value / unit) * unit : value;
}

function render() {
  const v = Object.fromEntries(Object.entries(FIELDS).map(([key, id]) => [key, read(id)]));
  const employee = { salary: v.sal * MAN, bonus: v.bon * MAN, welfare: v.wel * MAN, years: v.yrs };
  const freelancer = { rate: v.rate * MAN, months: v.mon, cost: v.cost * MAN, propertyPoints: v.pts };
  const e = calcEmployee(employee);
  const f = calcFreelancer(freelancer);
  const diff = f.total - e.total;

  set("fveSalaryHint", `월 ${man(employee.salary / 12)}`);
  set("fveDiff", lead(diff));
  const totals = `정규직 ${man(e.total)}, 프리랜서 ${man(f.total)}`;
  set("fveVerdict", verdict(diff, e.total) === "same" ? `${totals}으로 거의 같습니다.` : `${totals}이 남습니다.`);

  const rate = breakEvenRate(e.total, freelancer);
  const months = breakEvenMonths(e.total, freelancer);
  set("fveEvenRate", rate === null ? (v.mon > 0 ? "1억원 초과" : "일하는 달이 없음") : `월 ${man(rate)}`);
  set("fveEvenMonths", months === null ? "12개월로도 부족" : `${(Math.ceil(months * 10 - 1e-6) / 10).toFixed(1)}개월`);

  const refund = f.settlement < 0;
  set("fveSettleLabel", refund ? "돌려받을 세금" : "더 낼 세금");
  set("fveSettle", man(Math.abs(f.settlement)));
  set("fveSettleNote", f.revenue === 0
    ? "프리랜서 수입이 없으면 세금과 보험료를 계산하지 않습니다. 실제로는 건강보험료가 나올 수 있습니다."
    : refund
      ? `대금에서 먼저 뗀 2.2%(${man(f.withheld)})가 최종 세금보다 많습니다.`
      : `먼저 떼는 2.2%는 ${man(f.withheld)}입니다. 일하는 달마다 약 ${man(f.settlement / v.mon)}을 따로 모아 두세요.`);

  set("fveEGross", man(e.gross)); set("fveFGross", man(f.revenue));
  set("fveFCost", minus(f.cost));
  set("fveEIns", minus(e.insurance)); set("fveFIns", minus(f.insurance));
  set("fveETax", minus(e.tax)); set("fveFTax", minus(f.tax));
  set("fveERet", man(e.retirement)); set("fveEWel", man(e.welfare));
  set("fveETotal", man(e.total)); set("fveFTotal", man(f.total));

  const sums = [5, 10].map((years) => project(employee, freelancer, { years, salaryGrowth: v.sg / 100, rateGrowth: v.rg / 100 }));
  const max = Math.max(1, ...sums.flatMap((s) => [s.employee, s.freelancer]));
  for (const s of sums) {
    set(`fveESum${s.years}`, man(s.employee)); set(`fveFSum${s.years}`, man(s.freelancer));
    $(`fveEBar${s.years}`).style.width = `${Math.max(0, (s.employee / max) * 100)}%`;
    $(`fveFBar${s.years}`).style.width = `${Math.max(0, (s.freelancer / max) * 100)}%`;
    set(`fveDiff${s.years}`, lead(s.diff));
  }

  $("fveMonthsSlider").value = v.mon;
  document.querySelectorAll(".fve-preset").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.months) === v.mon)));
  writeParams(v);
}

function flash(button, label) {
  const original = button.dataset.label || (button.dataset.label = button.textContent);
  button.textContent = label;
  setTimeout(() => { button.textContent = original; }, 1600);
}

for (const [key, id] of Object.entries(FIELDS)) {
  const input = $(id);
  const saved = readParam(key, "");
  if (saved !== "" && Number.isFinite(Number(saved))) {
    input.value = saved;
    input.value = read(id);
  }
  input.addEventListener("input", render);
  // 입력을 마치면 계산에 쓴 값(한도 적용)을 입력칸에도 보여 준다
  input.addEventListener("change", () => { input.value = read(id); render(); });
}
$("fveMonthsSlider").addEventListener("input", (event) => { $("fveMonths").value = event.target.value; render(); });
document.querySelectorAll(".fve-preset").forEach((button) => button.addEventListener("click", () => {
  $("fveMonths").value = button.dataset.months;
  render();
}));
$("fveReset").addEventListener("click", (event) => {
  Object.values(FIELDS).forEach((id) => { $(id).value = $(id).defaultValue; });
  render();
  flash(event.currentTarget, "초기화됨");
});
$("fveCopy").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(pageAddress.href);
    flash(button, "링크 복사됨");
  } catch {
    flash(button, "복사 실패");
  }
});

render();
