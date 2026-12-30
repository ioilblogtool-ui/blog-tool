/** lg-bonus.js — LG전자 경영성과급 계산기. 성과급 = 월 기본급 × 지급률 + 일시금 */
import { estimateBonusNet } from "./payroll-estimate-2026-core.js";
import { initPayrollYear } from "./payroll-year.js";
import { shareInputs } from "./form-share-url.js";

const $ = (id) => document.getElementById(id);
const { lgDivisions, lgRankPresets } = JSON.parse($("lgCompensationConfig").textContent);

const division = $("lgDivisionSelect");
const rank = $("lgRankSelect");
const base = $("lgMonthlyBaseInput");
const baseSlider = $("lgMonthlyBaseSlider");
const salary = $("lgAnnualSalaryInput");
const customRate = $("lgRateInput");
const extra = $("lgUnionBonusInput");

const number = (input, max = Infinity) => Math.min(max, Math.max(0, Number(input.value) || 0));
const checked = (name, fallback) => document.querySelector(`input[name="${name}"]:checked`)?.value || fallback;

function formatWon(value) {
  const amount = Math.round(value);
  const eok = Math.floor(amount / 1e8);
  const man = Math.floor((amount % 1e8) / 1e4).toLocaleString("ko-KR");
  if (eok === 0) return `${man}만원`;
  return man === "0" ? `${eok}억원` : `${eok}억 ${man}만원`;
}

const payrollYear = initPayrollYear(() => render());
const netOf = (bonus, annualSalary) => estimateBonusNet({ annualSalary, bonus, year: payrollYear.value }).net;

const currentDivision = () => lgDivisions.find((item) => item.code === division.value) || lgDivisions[0];
const isCustom = () => checked("lgRateMode", "RECENT") === "CUSTOM";

function currentRate() {
  if (isCustom()) return number(customRate, 1000);
  const { low, high } = currentDivision();
  return { LOW: low, MID: (low + high) / 2, HIGH: high }[checked("lgScenario", "MID")];
}

function render() {
  const item = currentDivision();
  const custom = isCustom();
  const rate = currentRate();
  const annualSalary = number(salary);
  const lump = number(extra) * 1e4;
  const gross = (number(base) * rate) / 100 + lump;
  const net = netOf(gross, annualSalary);

  $("lgScenarioBlock").hidden = custom || item.low === item.high;
  $("lgCustomBlock").hidden = !custom;
  baseSlider.value = String(Math.min(12e6, Math.max(2e6, number(base))));
  $("lgMonthlyBaseSliderVal").textContent = formatWon(number(base));

  $("lgResultHeadline").textContent = `LG전자 ${item.label} 예상 성과급`;
  $("lgResultSubcopy").textContent = custom ? `직접 입력한 지급률 ${rate}% 적용` : `2025년분 지급률 ${rate}%를 그대로 적용한 추정`;
  $("lgTotalPiNet").textContent = formatWon(net);
  $("lgTotalPiNetNote").textContent = `연봉 ${formatWon(annualSalary)}에 더해 받을 때`;
  $("lgTotalPiGross").textContent = formatWon(gross);
  $("lgTotalPiGrossNote").textContent = `월 기본급 ${formatWon(number(base))} × ${rate}%${lump > 0 ? ` + ${formatWon(lump)}` : ""}`;
  // 화면의 세전 − 세후와 맞도록 만원 단위로 내린 값끼리 뺀다.
  $("lgDeduction").textContent = formatWon((Math.floor(Math.round(gross) / 1e4) - Math.floor(Math.round(net) / 1e4)) * 1e4);
  $("lgAnnualRatio").textContent = annualSalary > 0 ? `${((gross / annualSalary) * 100).toFixed(1)}%` : "-";

  document.querySelectorAll(".lgb-division-card").forEach((card) => {
    card.classList.toggle("is-active", card.dataset.code === item.code);
  });

  $("lgRankTableBody").innerHTML = lgRankPresets.map((preset) => {
    const amount = (preset.defaultMonthlyBase * rate) / 100;
    return `<tr>
      <td class="cell-label"><strong>${preset.label}</strong><span>연봉 ${formatWon(preset.defaultAnnualSalary)}</span></td>
      <td>${formatWon(preset.defaultMonthlyBase)}</td>
      <td class="cell-highlight">${formatWon(amount)}</td>
      <td>${formatWon(netOf(amount, preset.defaultAnnualSalary))}</td>
    </tr>`;
  }).join("");

  const bonus = Math.round(gross);
  const monthly = Math.min(3e6, Math.max(1e5, Math.round(net / 12 / 5e4) * 5e4));
  $("lgAfterTaxCta").href = `/tools/bonus-after-tax-calculator/?bonus=${bonus}&salary=${Math.round(annualSalary)}&company=lg&year=${payrollYear.value}`;
  $("lgDcaCta").href = `/tools/dca-investment-calculator/?m=${monthly}&p=10&a=SP500,NASDAQ100,QQQ&fx=1&div=1`;
  $("lgNextStepNote").textContent = `세전 ${formatWon(bonus)}을 가져갑니다. 투자 계산기는 월 ${formatWon(monthly)} 적립으로 엽니다.`;
}

function applyRank() {
  const preset = lgRankPresets.find((item) => item.code === rank.value) || lgRankPresets[1];
  base.value = String(preset.defaultMonthlyBase);
  salary.value = String(preset.defaultAnnualSalary);
}

function flash(button, label) {
  const original = button.textContent;
  button.textContent = label;
  setTimeout(() => { button.textContent = original; }, 1500);
}

rank.addEventListener("change", () => { applyRank(); render(); });
division.addEventListener("change", render);
[base, salary, customRate, extra].forEach((input) => input.addEventListener("input", render));
baseSlider.addEventListener("input", () => { base.value = baseSlider.value; render(); });
document.querySelectorAll('input[name="lgRateMode"], input[name="lgScenario"]').forEach((radio) => radio.addEventListener("change", render));

$("resetLgBonusBtn").addEventListener("click", (event) => {
  payrollYear.reset();
  division.value = lgDivisions[0].code;
  rank.value = "ASSISTANT_MANAGER";
  applyRank();
  document.querySelector('input[name="lgRateMode"][value="RECENT"]').checked = true;
  document.querySelector('input[name="lgScenario"][value="MID"]').checked = true;
  customRate.value = "300";
  extra.value = "0";
  render();
  flash(event.currentTarget, "초기화됨");
});

$("copyLgBonusLinkBtn").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    // 처음 값과 같은 칸은 주소에 없지만, 연도 기본값은 해가 바뀌면 달라지므로 항상 담는다.
    const url = new URL(pageAddress.href);
    url.searchParams.set("year", payrollYear.value);
    await navigator.clipboard.writeText(url.href);
    flash(button, "링크 복사됨");
  } catch {
    flash(button, "복사 실패");
  }
});

render();
shareInputs({ division: "lgDivisionSelect", rank: "lgRankSelect", base: "lgMonthlyBaseInput", salary: "lgAnnualSalaryInput", mode: "lgRateMode", pos: "lgScenario", rate: "lgRateInput", extra: "lgUnionBonusInput" });
