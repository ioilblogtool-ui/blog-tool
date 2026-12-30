import { shareInputs } from "./form-share-url.js";
import { evSubsidyCap, evVsIceCost, evVsIceYears } from "./vehicle-cost-core.js";

const $ = (id) => document.getElementById(id);
const { defaults, fuels, presets } = JSON.parse($("evcConfig").textContent);
const fields = Object.keys(defaults); // 칸의 id 는 evc-이름
const input = (name) => $(`evc-${name}`);
const setText = (id, text) => { $(id).textContent = text; };

const comma = (value) => Math.round(value).toLocaleString("ko-KR");
/** 만원 단위 금액 */
function formatMan(value) {
  const man = Math.round(Math.abs(value));
  const rest = man % 10_000;
  if (man < 10_000) return `${comma(man)}만원`;
  return `${Math.floor(man / 10_000)}억${rest ? ` ${comma(rest)}만원` : "원"}`;
}
/** 전기차 쪽에서 본 차이 */
function formatSaving(saving) {
  if (Math.round(saving) === 0) return "비슷함";
  return `${saving > 0 ? "전기차" : "내연기관"} ${formatMan(saving)} 저렴`;
}

const readState = () => Object.fromEntries(fields.map((name) => [name, Math.max(0, Number(input(name).value) || 0)]));

// ── 보조금: 직접 고치지 않았다면 차 가격에 맞춰 다시 채운다 ───────────────────
let filled = { national: defaults.national, local: defaults.local };
const isFilled = () => ["national", "local"].every((name) => Number(input(name).value) === filled[name]);
function fillSubsidy() {
  filled = evSubsidyCap(Number(input("evPrice").value) || 0);
  input("national").value = filled.national;
  input("local").value = filled.local;
}

// ── 그래프 ───────────────────────────────────────────────────────────────────
let chart = null;
function renderChart(rows) {
  if (!window.Chart) return;
  const labels = rows.map((_, i) => `${i + 1}년`);
  const data = [rows.map((r) => Math.round(r.ev.total)), rows.map((r) => Math.round(r.ice.total))];
  if (chart) {
    chart.data.labels = labels;
    data.forEach((values, i) => { chart.data.datasets[i].data = values; });
    chart.update();
    return;
  }
  const line = (label, values, color, dash = []) => ({ label, data: values, borderColor: color, backgroundColor: color, borderWidth: 2.5, pointRadius: 3, borderDash: dash });
  chart = new window.Chart($("evcBreakevenChart"), {
    type: "line",
    data: { labels, datasets: [line("전기차", data[0], "#0F6E56"), line("내연기관", data[1], "#55635E", [6, 4])] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { position: "top" }, tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${formatMan(c.parsed.y)}` } } },
      scales: { y: { ticks: { callback: (v) => `${comma(v)}만` } }, x: { grid: { display: false } } },
    },
  });
}

// ── 결과 ─────────────────────────────────────────────────────────────────────
const YEAR_ROWS = [3, 5, 7, 10, 15];
const ITEMS = [
  ["price", "차값 (보조금 차감)"], ["acquisition", "취득세"], ["carTax", "자동차세"], ["fuel", "충전비·연료비"],
  ["insurance", "보험료"], ["maintenance", "정비비"], ["battery", "배터리 교체"],
];

function render() {
  const state = readState();
  const years = Number($("evc-years").value);
  const result = evVsIceCost(state, years);
  const { rows, breakEven } = evVsIceYears(state, 15);

  setText("evcYearsLabel", `${years}년 동안 드는 돈`);
  setText("evcTcoDiff", formatSaving(result.saving));
  setText("evcTotals", `전기차 ${formatMan(result.ev.total)}, 내연기관 ${formatMan(result.ice.total)}`);
  setText("evcBreakeven", breakEven === null ? "15년 안에 없음" : breakEven === 1 ? "첫해부터" : `${breakEven}년차부터`);
  const fuelGap = (result.annualFuel.ice - result.annualFuel.ev) / 12;
  setText("evcMonthlyFuelDiff", Math.abs(fuelGap) < 0.05 ? "차이 없음" : `월 ${Math.abs(fuelGap).toFixed(1)}만원 ${fuelGap > 0 ? "절약" : "더 듦"}`);
  setText("evcEffectivePrice", formatMan(result.ev.price));

  $("evcYearsTable").innerHTML = YEAR_ROWS.map((year) => {
    const row = rows[year - 1];
    return `<tr${year === years ? ' class="is-current"' : ""}>
      <th scope="row">${year}년</th><td>${comma(row.ev.total)}만원</td><td>${comma(row.ice.total)}만원</td><td><strong>${row.saving > 0 ? "전기차" : "내연기관"}</strong><span>${formatMan(row.saving)}</span></td>
    </tr>`;
  }).join("");

  $("evcBreakdown").innerHTML = ITEMS.filter(([key]) => key !== "battery" || result.ev.battery > 0)
    .map(([key, label]) => `<tr><th scope="row">${label}</th><td>${formatMan(result.ev[key])}</td><td>${formatMan(result.ice[key])}</td></tr>`)
    .join("") + `<tr class="is-total"><th scope="row">합계</th><td>${formatMan(result.ev.total)}</td><td>${formatMan(result.ice.total)}</td></tr>`;
  setText("evcBreakdownYears", `${years}년`);

  setText("evcSubsidyNote", isFilled()
    ? `차값에 맞춘 2026년 상한입니다(서울 기준). 실제 금액은 차종과 지역마다 다릅니다.`
    : `직접 넣은 보조금으로 계산합니다. 이 차값의 상한은 국비 ${evSubsidyCap(state.evPrice).national}만원입니다.`);
  renderChart(rows);
}

// ── 입력 ─────────────────────────────────────────────────────────────────────
// 예전 공유 링크는 만원 칸에 원 단위 값을 담고 있다
const MAN_FIELDS = ["evPrice", "national", "local", "evInsurance", "evMaintenance", "icePrice", "iceInsurance", "iceMaintenance"];
MAN_FIELDS.forEach((name) => input(name).addEventListener("input", () => {
  const value = Number(input(name).value);
  if (value >= 100_000) input(name).value = value / 10_000;
}));

input("evPrice").addEventListener("input", () => { if (isFilled()) fillSubsidy(); });
$("evc-fuelType").addEventListener("change", (event) => {
  input("fuelPrice").value = fuels.find((fuel) => fuel.type === event.target.value).price;
});

const markPreset = (id) => document.querySelectorAll("[data-preset]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.preset === id)));
document.querySelectorAll("[data-preset]").forEach((button) => button.addEventListener("click", () => {
  const { id, label, ...values } = presets.find((preset) => preset.id === button.dataset.preset);
  Object.entries(values).forEach(([name, value]) => { input(name).value = value; });
  $("evc-fuelType").value = "gasoline";
  input("fuelPrice").value = defaults.fuelPrice;
  fillSubsidy();
  markPreset(id);
  render();
}));

const page = document.querySelector(".evc-page");
page.addEventListener("input", render);
page.addEventListener("change", render);

$("evcResetBtn").addEventListener("click", () => {
  fields.forEach((name) => { input(name).value = defaults[name]; });
  $("evc-years").value = "10";
  $("evc-fuelType").value = "gasoline";
  filled = { national: defaults.national, local: defaults.local };
  markPreset(null);
  render();
});
$("evcCopyBtn").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(pageAddress.href);
    button.textContent = "링크 복사됨";
  } catch {
    button.textContent = "복사 실패";
  }
  setTimeout(() => { button.textContent = label; }, 1600);
});

render();
shareInputs({
  evPrice: "evc-evPrice", evNat: "evc-national", evLocal: "evc-local", icePrice: "evc-icePrice", mileage: "evc-km", years: "evc-years",
  fuelType: "evc-fuelType", fuel: "evc-fuelPrice", evEff: "evc-evEff", slowPct: "evc-slowPct", slow: "evc-slowRate", fast: "evc-fastRate",
  evIns: "evc-evInsurance", evMt: "evc-evMaintenance", bat: "evc-battery",
  iceEff: "evc-iceEff", iceCc: "evc-cc", iceIns: "evc-iceInsurance", iceMt: "evc-iceMaintenance",
});
