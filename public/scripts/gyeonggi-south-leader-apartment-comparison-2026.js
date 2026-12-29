// 경기 남부 아파트 실거래가: 가진 돈으로 볼 수 있는 지역과 단지, 옛 주소에서 온 지역 펼치기
import { loanLimit, maxPrice, monthlyPayment } from "./mortgage-limit.js";
import { readParam, writeParams } from "./url-state.js";

const $ = (id) => document.getElementById(id);
const { regions, complexes } = JSON.parse($("gsaPayload").textContent);

/** 만원 → "12억 3,400만원" */
const price = (value) => {
  const manwon = Math.round(value);
  const eok = Math.floor(manwon / 10000);
  const rest = manwon % 10000;
  return `${[eok && `${eok}억`, rest && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ") || "0"}원`;
};
const el = (tag, className, ...children) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
};

function openTarget() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.tagName !== "DETAILS") return;
  target.open = true;
  target.scrollIntoView({ behavior: "instant" });
}
window.addEventListener("hashchange", openTarget);
window.addEventListener("load", () => setTimeout(openTarget, 100)); // 글꼴과 표가 자리 잡은 뒤 한 번 더
openTarget();

const cash = $("gsaCash");
const rate = $("gsaRate");
const first = $("gsaFirst");
const clamp = (input, fallback) => {
  const value = input.value.trim() === "" ? NaN : Number(input.value);
  return Number.isFinite(value) ? Math.min(Math.max(value, Number(input.min)), Number(input.max)) : fallback;
};

function render() {
  const money = Math.round(clamp(cash, 0) * 10000);
  const top = maxPrice(money, first.checked);
  const loan = Math.min(loanLimit(top, first.checked), Math.max(top - money, 0));
  $("gsaPrice").textContent = price(top);
  $("gsaLoan").textContent = price(loan);
  $("gsaMonthly").textContent = price(monthlyPayment(loan, clamp(rate, 0)));
  const ok = regions.filter((item) => item.m84 <= top);
  $("gsaResult").textContent = ok.length
    ? `84㎡ 중간값이 이 가격 안에 드는 곳은 ${ok.map((item) => item.name).join(", ")}이에요.`
    : "84㎡ 중간값이 이 가격보다 낮은 지역은 없어요.";
  const near = complexes.filter((item) => item.median <= top).sort((a, b) => b.median - a.median).slice(0, 5);
  $("gsaNear").replaceChildren(...(near.length
    ? near.map((item) => el("li", "", el("span", "", item.name, el("small", "", `${item.region} ${item.dong}`)), el("b", "", price(item.median))))
    : [el("li", "", "이 가격에 맞는 84㎡ 단지가 목록에 없어요.")]));
}

const savedCash = readParam("cash", "");
if (savedCash !== "" && Number.isFinite(Number(savedCash))) cash.value = savedCash;
const savedRate = readParam("rate", "");
if (savedRate !== "" && Number.isFinite(Number(savedRate))) rate.value = savedRate;
first.checked = readParam("first", "") === "1";
[cash, rate, first].forEach((input) => {
  input.addEventListener("input", render);
  input.addEventListener("change", () => writeParams({ cash: cash.value, rate: rate.value, first: first.checked ? "1" : "" }));
});
render();
