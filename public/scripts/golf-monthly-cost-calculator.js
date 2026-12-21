import { calculateMonthlyCost, compareMembership, hobbyTotal } from "./golf-cost-core.js";

const config = JSON.parse(document.getElementById("gmcConfig").textContent);
const state = { monthly: { ...config.monthly }, membership: { ...config.membership } };
let scenario = "base";
let period = 0;
const charts = {};

const comma = (value) => value.toLocaleString("ko-KR");
const won = (value) => (value === null ? "—" : `${comma(Math.round(value))}원`);
function short(value) {
  const abs = Math.abs(value);
  const text = abs >= 100_000_000 ? `${comma(Math.round(abs / 1_000_000) / 100)}억원`
    : abs >= 10_000 ? `${comma(Math.round(abs / 10_000))}만원` : `${comma(Math.round(abs))}원`;
  return value < 0 ? `-${text}` : text;
}
function setText(key, text) {
  document.querySelector(`[data-result="${key}"]`).textContent = text;
}

/** 차트가 있으면 값만 바꾸고, 없으면 만든다. Chart.js를 못 불러와도 숫자와 표는 나온다. */
function drawChart(id, next) {
  if (!window.Chart) return;
  if (!charts[id]) {
    charts[id] = new window.Chart(document.getElementById(id), next);
    return;
  }
  charts[id].data = next.data;
  charts[id].update();
}

function renderMonthly() {
  const result = calculateMonthlyCost(state.monthly);
  setText("total", short(result.total));
  setText("annual", short(result.annual));
  setText("perRound", won(result.perRound));
  setText("allInPerRound", won(result.allInPerRound));

  const times = (name) => (result.total / config.hobbies.find((hobby) => hobby.name === name).monthlyAvg).toFixed(1);
  setText("compare", `테니스 월 비용의 ${times("테니스")}배, 헬스의 ${times("헬스·피트니스")}배입니다.`);

  const share = (value) => (result.total > 0 ? `${((value / result.total) * 100).toFixed(1)}%` : "—");
  const row = ({ label, monthly }) => `<tr><td>${label}</td><td>${won(monthly)}</td><td>${won(monthly * 12)}</td><td>${share(monthly)}</td></tr>`;
  document.getElementById("gmcTableBody").innerHTML =
    [...result.breakdown, { label: "합계", monthly: result.total }].map(row).join("");

  drawChart("gmcDonutChart", {
    type: "doughnut",
    data: {
      labels: result.breakdown.map((item) => item.label),
      datasets: [{ data: result.breakdown.map((item) => Math.round(item.monthly)), backgroundColor: ["#1a56db", "#0ea5e9", "#14b8a6", "#f59e0b", "#6b7280"], borderWidth: 2 }],
    },
    options: {
      cutout: "65%",
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${won(ctx.raw)}` } } },
    },
  });
  renderHobbies(result.total);
}

function renderHobbies(golfMonthly) {
  const rows = config.hobbies
    .map((hobby) => (hobby.isGolf ? { ...hobby, name: "내 골프", monthlyAvg: golfMonthly } : hobby))
    .map((hobby) => ({ ...hobby, value: period === 0 ? hobby.monthlyAvg : hobbyTotal(hobby, period) }))
    .sort((a, b) => b.value - a.value);
  drawChart("ghcBarChart", {
    type: "bar",
    data: {
      labels: rows.map((hobby) => hobby.name),
      datasets: [{ data: rows.map((hobby) => Math.round(hobby.value)), backgroundColor: rows.map((hobby) => (hobby.isGolf ? "#1a56db" : "#94a3b8")), borderRadius: 4 }],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => short(ctx.raw) } } },
      scales: { x: { beginAtZero: true, ticks: { callback: (value) => short(value), maxTicksLimit: 6 } }, y: { ticks: { autoSkip: false } } },
    },
  });
}

function breakEvenText({ breakEvenRounds, rounds, saving }) {
  if (breakEvenRounds === null) {
    return saving > 0
      ? "회원 그린피는 퍼블릭보다 싸지 않지만, 되팔 때 이익이 더 커서 회원권이 이득입니다."
      : "회원 그린피가 퍼블릭보다 싸지 않아 자주 쳐도 회원권이 이득이 되지 않습니다.";
  }
  if (breakEvenRounds === 0) return "되팔 때 이익이 연회비와 이자보다 커서 몇 번 치든 회원권이 이득입니다.";
  return `1년에 ${comma(breakEvenRounds)}회 이상 치면 회원권이 이득입니다. 지금 입력은 1년 ${comma(rounds)}회입니다.`;
}

function renderMembership() {
  const result = compareMembership(state.membership, scenario);
  const memberWins = result.saving > 0;
  const box = document.querySelector('[data-result="membershipConclusion"]');
  box.className = `gmp-conclusion gmp-conclusion--${memberWins ? "member" : "public"}`;
  const title = document.createElement("strong");
  title.textContent = result.saving === 0 ? "두 비용이 같습니다"
    : `${memberWins ? "회원권" : "퍼블릭"}이 ${result.holdingYears}년 동안 ${short(Math.abs(result.saving))} 덜 듭니다`;
  box.replaceChildren(title, breakEvenText(result));

  setText("memberAnnual", won(result.memberAnnual));
  setText("publicAnnual", won(result.publicAnnual));
  setText("memberPerRound", won(result.memberPerRound));
  setText("publicPerRound", won(result.publicPerRound));
  setText("totalLabel", `${result.holdingYears}년 총비용`);
  setText("memberTotal", short(result.memberTotal));
  setText("publicTotal", short(result.publicTotal));

  const line = (label, key, color) => ({ label, data: result.years.map((year) => Math.round(year[key])), borderColor: color, backgroundColor: color });
  drawChart("gmpLineChart", {
    type: "line",
    data: { labels: result.years.map((year) => `${year.year}년`), datasets: [line("회원권", "member", "#1a56db"), line("퍼블릭", "public", "#b45309")] },
    options: {
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${short(ctx.raw)}` } } },
      scales: { y: { ticks: { callback: (value) => short(value) } } },
    },
  });
}

const render = { monthly: renderMonthly, membership: renderMembership };

document.querySelectorAll('input[type="range"][data-key]').forEach((slider) => {
  const { form, key } = slider.dataset;
  const text = document.querySelector(`input[type="text"][data-form="${form}"][data-key="${key}"]`);
  const values = state[form];

  slider.addEventListener("input", () => {
    values[key] = Number(slider.value);
    text.value = comma(values[key]);
    render[form]();
  });
  text.addEventListener("change", () => {
    const value = Number(text.value.replace(/[,\s]/g, ""));
    if (text.value.trim() !== "" && Number.isFinite(value)) {
      const limited = Math.min(Number(text.dataset.max ?? Infinity), Math.max(Number(text.dataset.min), value));
      values[key] = key === "holdingYears" ? Math.round(limited) : limited;
    }
    slider.value = values[key];
    text.value = comma(values[key]);
    render[form]();
  });
});

document.querySelectorAll("[data-bool]").forEach((input) => {
  input.addEventListener("change", () => {
    state.monthly[input.dataset.bool] = input.checked;
    renderMonthly();
  });
});

document.querySelectorAll('input[name="practiceType"]').forEach((input) => {
  input.addEventListener("change", () => {
    state.monthly.practiceType = input.value;
    document.querySelectorAll("[data-practice]").forEach((el) => { el.hidden = el.dataset.practice !== input.value; });
    renderMonthly();
  });
});

function bindTabs(selector, onSelect) {
  const buttons = document.querySelectorAll(selector);
  buttons.forEach((button) => button.addEventListener("click", () => {
    buttons.forEach((el) => {
      el.classList.toggle("is-active", el === button);
      el.setAttribute("aria-pressed", String(el === button));
    });
    onSelect(button.dataset);
  }));
}
bindTabs("[data-scenario]", (data) => { scenario = data.scenario; renderMembership(); });
bindTabs("[data-period]", (data) => { period = Number(data.period); renderHobbies(calculateMonthlyCost(state.monthly).total); });

function renderAll() {
  renderMonthly();
  renderMembership();
}
renderAll();
const script = document.createElement("script");
script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js";
script.onload = renderAll;
document.head.appendChild(script);
