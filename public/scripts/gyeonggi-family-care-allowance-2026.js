// 경기도 가족돌봄수당 리포트: 시·군과 출생월로 신청 달과 올해 받을 금액을 보여 준다
import { gyeonggiApplyWindow, monthLabel, toMonth } from "./family-care-core.js";

const data = JSON.parse(document.getElementById("gfca-data").textContent);
const city = document.getElementById("care-city");
const year = document.getElementById("birth-year");
const month = document.getElementById("birth-month");
const kpi = document.getElementById("gfca-result-kpi");

const REASONS = {
  closed: "2027년 접수가 끝났습니다",
  young: "2027년 안에 24개월이 되지 않습니다",
  old: "접수할 수 있는 달 전에 대상 나이가 지납니다",
};

function show(apply, period, amount) {
  document.getElementById("result-apply-month").textContent = apply;
  document.getElementById("result-care-start").textContent = period;
  document.getElementById("result-status").textContent = amount;
}

function update() {
  kpi.hidden = !year.value || !month.value;
  if (kpi.hidden) return;
  if (!city.value) return show("시·군을 고르세요", "-", "-");
  const open = data.cityOpen[city.value];
  if (!open) return show("신청할 수 없음", `${city.value} 2027년 미참여`, "-");

  const [y, m, d] = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }).split("-").map(Number);
  const result = gyeonggiApplyWindow({ birth: toMonth(Number(year.value), Number(month.value)), open, today: { year: y, month: m, day: d }, minAge: data.minAge, maxAge: data.maxAge });
  if (result.reason) return show("신청 대상 아님", REASONS[result.reason], "-");

  const period = result.months === 1 ? monthLabel(result.first) : `${monthLabel(result.first)} ~ ${(result.last % 12) + 1}월 (${result.months}개월)`;
  show(monthLabel(result.apply), period, `${((result.months * data.monthlyAmount) / 10000).toLocaleString("ko-KR")}만원`);
}

[city, year, month].forEach((field) => field.addEventListener("change", update));
update();
