import { calculateMinimumWagePay, compareCountries, monthlyWorkHours } from "./minimum-wage-2027-core.js?v=20261227";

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
if (params.has("m3")) state.threeMonths = params.get("m3") === "1";

const fmt = (value) => `${Math.round(value).toLocaleString("ko-KR")}원`;
const setText = (id, text) => {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
};

/** 직장에서 가입하지 않는 보험이 있거나 가입 기준에 걸리는 조건이면 이유를 알려 준다 */
function coverageNotice({ weeklyHours, gross, covered }) {
  const { pension, health, employment, needsThreeMonths } = covered;
  const lines = [];
  if (!health) lines.push(pension
    ? "월 60시간보다 적게 일하지만 월급이 220만원 이상이라 국민연금은 가입하고, 건강보험은 직장에서 가입하지 않는다고 보았습니다."
    : "월 60시간보다 적게 일하면 국민연금과 건강보험은 직장에서 가입하지 않아 빼지 않았습니다.");
  else if (weeklyHours < 15) lines.push(`주 ${weeklyHours}시간은 한 달 평균 ${monthlyWorkHours(weeklyHours).toFixed(1)}시간이라 국민연금과 건강보험에 가입한다고 보았습니다. 근로계약서에 월 60시간 미만으로 적혀 있으면 두 보험료는 빠지지 않습니다.`);
  if (!employment) lines.push(state.year === "2026"
    ? "주 15시간보다 적게, 3개월 미만으로 일하면 고용보험 가입 대상이 아닙니다."
    : "월급이 80만원보다 적고 3개월 미만으로 일하면 고용보험 가입 대상이 아닙니다. 이 일자리에서 이미 가입했다면 그대로 유지됩니다.");
  else if (needsThreeMonths) lines.push("고용보험료는 3개월 이상 계속 일한다고 보고 뺐습니다.");
  else if (!health && state.year === "2027") lines.push("월급이 80만원 이상이라 고용보험료는 뺐습니다.");
  return lines.join(" ");
}

function deductionLabel({ pension, health, employment }) {
  if (pension && health && employment) return "4대보험";
  return [pension && "국민연금", health && "건강보험", employment && "고용보험"].filter(Boolean).join("·");
}

const isValid = () => Object.keys(LIMITS).every((key) => inRange(key, state[key]));

function render() {
  const valid = isValid();
  const pay = valid ? calculateMinimumWagePay(state, insuranceRules) : null;
  const minus = (value) => (value == null ? "—" : `-${fmt(value)}`);
  const won = (value) => (value == null ? "—" : fmt(value));
  const covered = pay?.net == null ? null : pay.covered;
  const premium = (key, joined) => (covered && !covered[joined] ? "가입 안 함" : minus(pay?.[key]));

  setText("mw27GrossVal", won(pay?.gross));
  setText("mw27HoursVal", pay ? `월 ${pay.hours}시간 기준` : "입력값을 확인하세요");
  setText("mw27NetVal", won(pay?.net));
  setText("mw27AnnualVal", won(pay?.annualNet));
  setText("mw27YearSub", `${state.year}년 ${[covered ? deductionLabel(covered) : "4대보험", "소득세"].filter(Boolean).join(" + ")} 공제`);
  setText("mw27PensionLabel", `국민연금 ${years[state.year].pension}`);
  setText("mw27EmploymentLabel", `고용보험 ${years[state.year].employment}`);
  setText("mw27CareLabel", `장기요양 (건강보험료의 ${years[state.year].care})`);
  document.querySelectorAll("[data-mw27-year]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.mw27Year === state.year)));
  setText("mw27GrossRow", won(pay?.gross));
  setText("mw27PensionRow", premium("pension", "pension"));
  setText("mw27HealthRow", premium("health", "health"));
  setText("mw27CareRow", premium("longTermCare", "health"));
  setText("mw27EmploymentRow", premium("employment", "employment"));
  setText("mw27TaxRow", minus(pay?.tax));
  setText("mw27NetRow", won(pay?.net));

  document.getElementById("mw27ThreeMonthsField").hidden = !covered?.needsThreeMonths;

  let notice = "";
  if (!valid) notice = "시급은 1,000원~100,000원, 하루 근무시간은 0.5~12시간, 주 근무일은 1~7일 안에서 입력하세요.";
  else if (state.hourly < years[state.year].hourly) notice = `입력한 시급이 ${state.year}년 최저임금 ${fmt(years[state.year].hourly)}보다 낮습니다. 한 달이면 ${fmt((years[state.year].hourly - state.hourly) * pay.hours)}을 덜 받는 셈입니다.`;
  else if (pay.weeklyHours > 40) notice = "주 40시간을 넘는 시간에 붙을 수 있는 연장근로 가산수당은 넣지 않았습니다.";
  if (covered) notice = [notice, coverageNotice(pay)].filter(Boolean).join(" ");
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
  const next = new URLSearchParams({ year: state.year, hourly: state.hourly, hpd: state.hoursPerDay, dpw: state.daysPerWeek, wh: state.includeWeeklyHoliday ? "1" : "0", m3: state.threeMonths ? "1" : "0" });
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
