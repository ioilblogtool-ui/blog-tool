import { rateNote, roundRate, useTodayRates } from "./exchange-rate.js";

const root = document.querySelector(".ist-page");
const { schools, rates, rateDate } = JSON.parse(document.getElementById("ist-data").textContent);
const field = (name) => root.querySelector(`[data-ist="${name}"]`);
const result = (name) => root.querySelector(`[data-ist-result="${name}"]`);
const [region, school, grade, boarding, living, children, years, fxrate, income] =
  ["region", "school", "grade", "boarding", "living", "children", "years", "fxrate", "income"].map(field);

// 동은 값이 작아 100동 단위로 입력받는다
const UNITS = { USD: ["원/달러", 1], MYR: ["원/링깃", 1], THB: ["원/바트", 1], VND: ["원/100동", 100] };
const fxNote = document.getElementById("istFxNote");
const notes = {};
const edited = new Set();

const won = (value) => value >= 100_000_000
  ? `${(value / 100_000_000).toLocaleString("ko-KR", { maximumFractionDigits: 2 })}억원`
  : `${Math.round(value / 10_000).toLocaleString("ko-KR")}만원`;
const whole = (input, max) => Math.min(max, Math.max(1, Math.round(Number(input.value)) || 1));
const current = () => schools.find(({ id }) => id === school.value);
const currentTier = () => current().tiers.find(({ key }) => key === grade.value);
const fill = (select, items, value) => {
  select.replaceChildren(...items.map(([id, label]) => new Option(label, id)));
  if (items.some(([id]) => id === value)) select.value = value;
};

function showRate() {
  const { currency } = current();
  const [label, unit] = UNITS[currency];
  field("fxLabel").textContent = `환율 (${label})`;
  fxrate.value = roundRate(rates[currency] * unit);
  const [year, month, day] = rateDate.split("-").map(Number);
  fxNote.textContent = notes[currency] ?? `${year}년 ${month}월 ${day}일 환율입니다.`;
}

function pickRegion(id) {
  fill(school, schools.filter((item) => item.region === region.value).map((item) => [item.id, item.name]), id);
}

function pickSchool(key) {
  fill(grade, current().tiers.map((tier) => [tier.key, tier.label]), key);
  showRate();
}

function render() {
  const item = current();
  const tier = currentTier();
  const rate = rates[item.currency];
  for (const [name, input, available] of [["boarding", boarding, tier.boardingKrw], ["living", living, item.living]]) {
    root.querySelector(`[data-ist-row="${name}"]`).hidden = !available;
    if (!available) input.checked = false;
  }
  const count = whole(children, 4);
  const period = whole(years, 15);
  const perChild = tier.krw + tier.foreign * rate + (boarding.checked ? tier.boardingKrw : 0);
  const livingCost = living.checked ? item.living * 12 * rate : 0;
  const annual = perChild * count + livingCost;
  const oneTime = (item.oneTimeKrw + item.oneTimeForeign * rate) * count;

  const cards = { istAnnual: annual, istMonthly: annual / 12, istFirstYear: annual + oneTime, istTotal: annual * period + oneTime };
  for (const [id, value] of Object.entries(cards)) document.getElementById(id).textContent = won(value);

  const parts = [`${item.shortName} ${tier.label} 자녀 ${count}명 기준입니다.`];
  if (livingCost) parts.push(`학비 ${won(perChild * count)}에 가족 생활비 ${won(livingCost)}을 더했습니다.`);
  if (boarding.checked) parts.push(`기숙사비 ${won(tier.boardingKrw * count)}이 들어 있습니다.`);
  const earned = Number(income.value) * 10_000;
  if (earned > 0) parts.push(`가구 연소득의 ${(annual / earned * 100).toFixed(1)}%입니다.`);
  parts.push(`${period}년 합계는 학비가 오르지 않는다고 본 금액입니다.`);
  result("insight").textContent = parts.join(" ");

  const lines = [`첫해 비용: ${item.oneTimeNote}`, ...item.notes];
  if (UNITS[item.currency][0] !== "원/달러" && !item.living) lines.push("이 도시의 생활비는 확인하지 못해 학비만 계산합니다.");
  if (item.currency === "USD" && !tier.foreign) lines.push("원화 금액으로 계산하므로 환율을 바꿔도 결과가 같습니다.");
  result("notes").replaceChildren(...lines.map((line) => Object.assign(document.createElement("li"), { textContent: line })));
  result("evidence").textContent = item.evidence;
  Object.assign(result("source"), { href: item.sourceUrl, textContent: item.sourceLabel });
  result("checked").textContent = `(${item.checkedAt} 확인)`;

  const query = new URLSearchParams({ school: item.id, grade: tier.key, n: count, y: period });
  if (boarding.checked) query.set("board", "1");
  if (living.checked) query.set("live", "1");
  if (edited.has(item.currency)) query.set("fx", fxrate.value);
  pageAddress.replace(`?${query}`);
}

const opened = new URLSearchParams(pageAddress.search);
const shared = schools.find(({ id }) => id === opened.get("school"));
if (shared) region.value = shared.region;
pickRegion(shared?.id);
pickSchool(opened.get("grade") ?? current().start);
boarding.checked = opened.get("board") === "1";
living.checked = opened.get("live") === "1";
children.value = opened.get("n") ?? 1;
years.value = opened.get("y") ?? currentTier().years;
if (Number(opened.get("fx")) > 0) {
  const { currency } = current();
  rates[currency] = Number(opened.get("fx")) / UNITS[currency][1];
  edited.add(currency);
  showRate();
}
render();

region.addEventListener("change", () => { pickRegion(); pickSchool(current().start); years.value = currentTier().years; render(); });
school.addEventListener("change", () => { pickSchool(current().start); years.value = currentTier().years; render(); });
grade.addEventListener("change", () => { years.value = currentTier().years; render(); });
[boarding, living, children, years, income].forEach((input) => input.addEventListener("input", render));
fxrate.addEventListener("input", () => {
  const { currency } = current();
  if (!(Number(fxrate.value) > 0)) return;
  rates[currency] = Number(fxrate.value) / UNITS[currency][1];
  edited.add(currency);
  render();
});

useTodayRates({
  apply(today) {
    for (const code of ["USD", "THB", "VND"]) {
      if (!today[code]) continue;
      notes[code] = rateNote(code, today[code]);
      if (!edited.has(code)) rates[code] = today[code].krw;
    }
    if (document.activeElement !== fxrate) showRate();
    render();
  },
});

document.getElementById("istResetBtn").addEventListener("click", () => pageAddress.reset());
document.getElementById("istCopyBtn").addEventListener("click", () => navigator.clipboard.writeText(pageAddress.href));

// 나라별로 나뉘어 있던 옛 주소는 #thailand 처럼 넘어온다. 그 나라를 펼쳐서 보여 준다.
function openCountry() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.matches("details")) return;
  target.open = true;
  target.scrollIntoView();
}
addEventListener("hashchange", openCountry);
openCountry();
