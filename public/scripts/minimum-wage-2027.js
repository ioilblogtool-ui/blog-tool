import { calculateMinimumWagePay, compareCountries } from "./minimum-wage-2027-core.js?v=20261227";

const { current, years, wageHistory, countries, defaults, insuranceRules } = JSON.parse(document.getElementById("mw27Config").textContent);
const LIMITS = { hourly: [1000, 100000], hoursPerDay: [0.5, 12], daysPerWeek: [1, 7] };
const URL_KEYS = { hourly: "hourly", hoursPerDay: "hpd", daysPerWeek: "dpw" };
const KOREA_COLOR = "#1a56db";
const OTHER_COLOR = "#d1d5db";

const DEFAULT_YEAR = String(current.year);
const initialState = () => ({ year: DEFAULT_YEAR, hourly: current.hourly, ...defaults });
const inRange = (key, value) => Number.isFinite(value) && value >= LIMITS[key][0] && value <= LIMITS[key][1];

let state = initialState();
const params = new URLSearchParams(pageAddress.search);
// 합치기 전 2026 계산기에서 공유한 주소(daily·days·wage·holiday)도 같은 조건으로 연다
if (params.has("daily") && params.has("days")) {
  params.set("year", "2026");
  params.set("hpd", params.get("daily"));
  params.set("dpw", params.get("days"));
  params.set("wh", params.get("holiday") ?? "1");
  if (params.get("mode") === "manual" && params.has("wage")) params.set("hourly", params.get("wage"));
}
if (Object.hasOwn(years, params.get("year"))) {
  state.year = params.get("year");
  state.hourly = years[state.year].hourly;
}
for (const [key, param] of Object.entries(URL_KEYS)) {
  const value = Number(params.get(param));
  if (params.has(param) && inRange(key, value)) state[key] = value;
}
if (params.has("wh")) state.includeWeeklyHoliday = params.get("wh") === "1";

const fmt = (value) => `${Math.round(value).toLocaleString("ko-KR")}원`;
const setText = (id, text) => {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
};

const isValid = () => Object.keys(LIMITS).every((key) => inRange(key, state[key]));

function render() {
  const valid = isValid();
  const pay = valid ? calculateMinimumWagePay(state, insuranceRules) : null;
  const minus = (value) => (value == null ? "—" : `-${fmt(value)}`);
  const won = (value) => (value == null ? "—" : fmt(value));

  setText("mw27GrossVal", won(pay?.gross));
  setText("mw27HoursVal", pay ? `월 ${pay.hours}시간 기준` : "입력값을 확인하세요");
  setText("mw27NetVal", won(pay?.net));
  setText("mw27AnnualVal", won(pay?.annualNet));
  setText("mw27YearSub", `${state.year}년 4대보험 + 소득세 공제`);
  setText("mw27PensionLabel", `국민연금 ${years[state.year].pension}`);
  setText("mw27EmploymentLabel", `고용보험 ${years[state.year].employment}`);
  setText("mw27CareLabel", `장기요양 (건강보험료의 ${years[state.year].care})`);
  document.querySelectorAll("[data-mw27-year]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.mw27Year === state.year)));
  setText("mw27GrossRow", won(pay?.gross));
  setText("mw27PensionRow", minus(pay?.pension));
  setText("mw27HealthRow", minus(pay?.health));
  setText("mw27CareRow", minus(pay?.longTermCare));
  setText("mw27EmploymentRow", minus(pay?.employment));
  setText("mw27TaxRow", minus(pay?.tax));
  setText("mw27NetRow", won(pay?.net));

  let notice = "";
  if (!valid) notice = "시급은 1,000원~100,000원, 하루 근무시간은 0.5~12시간, 주 근무일은 1~7일 안에서 입력하세요.";
  else if (state.hourly < years[state.year].hourly) notice = `입력한 시급이 ${state.year}년 최저임금 ${fmt(years[state.year].hourly)}보다 낮습니다. 한 달이면 ${fmt((years[state.year].hourly - state.hourly) * pay.hours)}을 덜 받는 셈입니다.`;
  else if (pay.net == null) notice = "주 15시간 미만은 4대보험 가입 대상이 아닐 수 있어 세후 금액을 계산하지 않았습니다. 가입 여부를 회사에 확인하세요.";
  else if (pay.weeklyHours > 40) notice = "주 40시간을 넘는 시간에 붙을 수 있는 연장근로 가산수당은 넣지 않았습니다.";
  const noticeEl = document.getElementById("mw27Notice");
  noticeEl.textContent = notice;
  noticeEl.hidden = !notice;
}

function syncInputs() {
  document.querySelectorAll("[data-mw27]").forEach((el) => { el.value = state[el.dataset.mw27]; });
  document.querySelectorAll("[data-mw27-bool]").forEach((el) => { el.checked = state[el.dataset.mw27Bool]; });
}

function syncUrl() {
  if (!isValid()) return;
  const next = new URLSearchParams({ year: state.year, hourly: state.hourly, hpd: state.hoursPerDay, dpw: state.daysPerWeek, wh: state.includeWeeklyHoliday ? "1" : "0" });
  pageAddress.replace(`?${next}`);
}

function update() {
  render();
  syncUrl();
}

document.querySelectorAll("[data-mw27]").forEach((el) => el.addEventListener("input", () => {
  state[el.dataset.mw27] = el.value === "" ? NaN : Number(el.value);
  update();
}));
document.querySelectorAll("[data-mw27-bool]").forEach((el) => el.addEventListener("change", () => {
  state[el.dataset.mw27Bool] = el.checked;
  update();
}));
document.querySelectorAll("[data-mw27-year]").forEach((el) => el.addEventListener("click", () => {
  // 직접 고친 시급은 그대로 두고, 최저시급이면 고른 해의 금액으로 바꾼다
  if (state.hourly === years[state.year].hourly) state.hourly = years[el.dataset.mw27Year].hourly;
  state.year = el.dataset.mw27Year;
  syncInputs();
  update();
}));
document.getElementById("mw27ResetBtn")?.addEventListener("click", () => {
  state = initialState();
  syncInputs();
  update();
});
document.getElementById("mw27CopyLinkBtn")?.addEventListener("click", () => {
  navigator.clipboard.writeText(pageAddress.href).catch(() => {});
});

function countryChart(id, rows, pick, label, tooltip) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  new window.Chart(canvas, {
    type: "bar",
    data: {
      labels: rows.map((row) => row.country),
      datasets: [{ data: rows.map((row) => Number(pick(row).toFixed(2))), backgroundColor: rows.map((row) => (row.country === "한국" ? KOREA_COLOR : OTHER_COLOR)), borderRadius: 4 }],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => tooltip(ctx.parsed.x.toFixed(2)) } } },
      scales: { x: { title: { display: true, text: label, font: { size: 11 } }, grid: { color: "#f3f4f6" } }, y: { grid: { display: false } } },
    },
  });
}

function historyChart() {
  const canvas = document.getElementById("mw27HistoryChart");
  if (!canvas) return;
  const isNew = (row) => row.year === current.year;
  new window.Chart(canvas, {
    type: "line",
    data: {
      labels: wageHistory.map((row) => `${row.year}년`),
      datasets: [
        { label: "시급 (원)", data: wageHistory.map((row) => row.hourly), borderColor: KOREA_COLOR, backgroundColor: "rgba(26,86,219,0.08)", fill: true, tension: 0.3, yAxisID: "y", pointBackgroundColor: wageHistory.map((row) => (isNew(row) ? "#ef4444" : KOREA_COLOR)), pointRadius: wageHistory.map((row) => (isNew(row) ? 6 : 4)) },
        { label: "인상률 (%)", data: wageHistory.map((row) => row.changeRate), borderColor: "#10b981", borderDash: [4, 4], tension: 0.3, yAxisID: "y2", pointBackgroundColor: "#10b981", pointRadius: 4 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "top", labels: { font: { size: 11 } } } },
      scales: {
        y: { position: "left", title: { display: true, text: "시급 (원)", font: { size: 10 } }, grid: { color: "#f3f4f6" } },
        y2: { position: "right", title: { display: true, text: "인상률 (%)", font: { size: 10 } }, grid: { display: false } },
      },
    },
  });
}

syncInputs();
render();

// 차트 라이브러리를 못 받아도 계산과 표는 그대로 쓸 수 있다
const chartScript = document.createElement("script");
chartScript.src = "/scripts/chart.umd.js";
chartScript.onload = () => {
  const { byUsd, byBigmac } = compareCountries(countries);
  countryChart("mw27GlobalChart", byUsd, (row) => row.usd, "시간당 달러", (v) => `$${v}/시간`);
  countryChart("mw27PurchaseChart", byBigmac, (row) => row.bigmacs, "1시간 시급으로 사는 빅맥 수", (v) => `${v}개`);
  historyChart();
};
document.head.appendChild(chartScript);
