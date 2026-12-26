// 서울 구별 아파트 실거래가: 예산으로 찾기, 두 구 맞대결, 가격 퀴즈
import { readParam, writeParams } from "./url-state.js";

const $ = (id) => document.getElementById(id);
const { districts, complexes } = JSON.parse($("sapPayload").textContent);
const byId = Object.fromEntries(districts.map((item) => [item.id, item]));

/** 만원 → "12억 3,400만" */
const price = (manwon) => {
  const eok = Math.floor(manwon / 10000);
  const rest = manwon % 10000;
  return [eok && `${eok}억`, rest && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ") + "원";
};
const el = (tag, className, ...children) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
};
const setPressed = (buttons, active) => buttons.forEach((button) => button.setAttribute("aria-pressed", String(button === active)));

// ── 옛 주소나 순위표에서 #gangnam 처럼 들어오면 해당 구를 펼친다
function openTarget() {
  const target = location.hash.length > 1 && $(location.hash.slice(1));
  if (!target || target.tagName !== "DETAILS") return;
  target.open = true;
  target.scrollIntoView({ behavior: "instant" });
}
window.addEventListener("hashchange", openTarget);
window.addEventListener("load", () => setTimeout(openTarget, 100)); // 글꼴과 표가 자리 잡은 뒤 한 번 더
openTarget();

// ── 예산으로 찾기
const range = $("sapBudget");
const sizeButtons = [...document.querySelectorAll("[data-size]")];
let size = readParam("size", "84") === "59" ? "59" : "84";

function renderBudget() {
  const budget = Number(range.value) * 1000;
  const key = `m${size}`;
  const ok = districts.filter((item) => item[key] <= budget);
  $("sapBudgetValue").textContent = price(budget);
  range.setAttribute("aria-valuetext", price(budget));
  $("sapBudgetResult").textContent = ok.length
    ? `${size}㎡ 중간값이 예산 안에 드는 구는 ${ok.length}곳이에요.`
    : `${size}㎡ 중간값이 이 예산보다 낮은 구는 없어요.${size === "84" ? " 59㎡로 바꿔 보세요." : ""}`;
  $("sapBudgetMap").replaceChildren(...districts.map((item) => {
    const chip = el("a", item[key] <= budget ? "is-ok" : "", item.name);
    chip.href = `#${item.id}`;
    chip.title = `${size}㎡ ${price(item[key])}`;
    return chip;
  }));
  const near = complexes.filter((item) => item.median <= budget).sort((a, b) => b.median - a.median).slice(0, 5);
  $("sapBudgetNear").replaceChildren(...(near.length
    ? near.map((item) => el("li", "", el("span", "", item.name, el("small", "", `${byId[item.gu].name} ${item.dong}`)), el("b", "", price(item.median))))
    : [el("li", "", "이 예산에 맞는 84㎡ 단지가 목록에 없어요.")]));
}
sizeButtons.forEach((button) => button.addEventListener("click", () => {
  size = button.dataset.size;
  setPressed(sizeButtons, button);
  renderBudget();
  writeParams({ size });
}));
range.addEventListener("input", renderBudget);
range.addEventListener("change", () => writeParams({ budget: range.value }));
const savedBudget = Number(readParam("budget", ""));
if (savedBudget) range.value = String(savedBudget);
setPressed(sizeButtons, sizeButtons.find((button) => button.dataset.size === size));
renderBudget();

// ── 두 구 맞대결
const left = $("sapLeft");
const right = $("sapRight");
const rows = [
  ["84㎡ 중간값", "m84", price],
  ["59㎡ 중간값", "m59", price],
  ["평균 전셋값", "jeonse", price],
  ["84㎡ 거래", "count", (value) => `${value.toLocaleString("ko-KR")}건`],
];
function renderVersus() {
  const a = byId[left.value];
  const b = byId[right.value];
  $("sapVersusRows").replaceChildren(...rows.map(([label, key, format]) => {
    const max = Math.max(a[key], b[key]);
    const side = (item) => {
      const bar = el("i", item[key] === max ? "is-top" : "");
      bar.style.width = `${(item[key] / max) * 100}%`;
      return el("div", "sap-versus__side", el("span", "", item.name), el("b", "", format(item[key])), el("div", "sap-versus__bar", bar));
    };
    return el("div", "sap-versus__row", el("p", "", label), side(a), side(b));
  }));
  const [high, low] = a.m84 >= b.m84 ? [a, b] : [b, a];
  const gap = high.m84 - low.m84;
  $("sapVersusResult").textContent = a === b
    ? "서로 다른 두 구를 골라 주세요."
    : gap === 0
      ? `${a.name}와 ${b.name}의 84㎡ 중간값이 같아요.`
      : `84㎡는 ${high.name}가 ${price(gap)} 더 비싸요. ${high.name} 한 채 값이면 ${low.name} ${(high.m84 / low.m84).toFixed(1)}채예요.`;
}
function setVersus(a, b, save = true) {
  left.value = a;
  right.value = b;
  renderVersus();
  if (save) writeParams({ a, b });
}
[left, right].forEach((select) => select.addEventListener("change", () => setVersus(left.value, right.value)));
document.querySelectorAll("[data-versus]").forEach((button) => button.addEventListener("click", () => setVersus(...button.dataset.versus.split(","))));
$("sapRandom").addEventListener("click", () => {
  const [a, b] = shuffle(districts);
  setVersus(a.id, b.id);
});
const startA = readParam("a", "mapo");
const startB = readParam("b", "seongdong");
setVersus(byId[startA] ? startA : "mapo", byId[startB] ? startB : "seongdong", false);

// ── 가격 퀴즈
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const ROUNDS = 6;
const GRADES = [[6, "부동산 앱을 끼고 사시는군요!"], [4, "동네 시세에 밝은 편이에요."], [2, "감은 있어요. 한 판 더?"], [0, "서울 집값, 생각과 많이 다르죠?"]];
const quiz = $("sapQuiz");
let deck = [];
let round = 0;
let score = 0;

const describe = (item) => `${byId[item.gu].name} ${item.dong}${item.built ? ` · ${item.built}년 준공` : ""}`;

/** 번갈아 "어느 쪽이 더 비쌀까"와 "얼마일까"를 낸다. 답은 문제에서 하나뿐이다. */
function nextQuestion() {
  const first = deck.pop();
  if (round % 2 === 0) {
    const index = deck.findIndex((item) => item.gu !== first.gu && Math.abs(item.median - first.median) >= Math.min(item.median, first.median) * 0.08
      && Math.max(item.median, first.median) <= Math.min(item.median, first.median) * 1.8);
    const second = deck.splice(index < 0 ? 0 : index, 1)[0];
    const answer = first.median > second.median ? first : second;
    return {
      title: "84㎡가 더 비싸게 거래된 곳은?",
      options: [first, second].map((item) => ({ label: item.name, sub: describe(item), after: price(item.median), right: item === answer })),
      note: `${answer.name} 쪽이 ${price(Math.abs(first.median - second.median))} 더 비쌌어요.`,
    };
  }
  const place = Math.floor(Math.random() * 3);
  const step = 1.3;
  // 정답만 끝자리가 달라 티 나지 않게 보기는 모두 1,000만 원 단위로 맞춘다
  const options = [0, 1, 2].map((i) => Math.round((first.median * step ** (i - place)) / 1000) * 1000);
  return {
    title: `${first.name} 84㎡는 얼마에 거래됐을까요?`,
    sub: describe(first),
    options: options.map((value, i) => ({ label: `약 ${price(value)}`, right: i === place })),
    note: `중간값은 ${price(first.median)}, 실제 거래는 ${price(first.min)}부터 ${price(first.max)}까지였어요. (${first.count}건)`,
  };
}

function showQuestion() {
  const question = nextQuestion();
  const status = el("p", "sap-quiz__note");
  status.setAttribute("role", "status");
  const buttons = question.options.map((option) => {
    const button = el("button", "", el("b", "", option.label));
    button.type = "button";
    if (option.sub) button.append(el("small", "", option.sub));
    button.addEventListener("click", () => {
      if (option.right) score++;
      buttons.forEach((other, i) => {
        other.disabled = true;
        const { right: isRight, after } = question.options[i];
        if (isRight) other.classList.add("is-right");
        else if (other === button) other.classList.add("is-wrong");
        if (after) other.append(el("em", "", after));
      });
      round++;
      const next = el("button", "button button--primary", round < ROUNDS ? "다음 문제" : "결과 보기");
      next.type = "button";
      next.addEventListener("click", round < ROUNDS ? showQuestion : showResult);
      status.textContent = `${option.right ? "정답!" : "아쉬워요."} ${question.note}`;
      status.after(next);
      next.focus({ preventScroll: true });
    });
    return button;
  });
  quiz.replaceChildren(
    el("p", "sap-quiz__step", `${round + 1} / ${ROUNDS} · 맞힌 문제 ${score}개`),
    el("h3", "", question.title),
    ...(question.sub ? [el("p", "sap-quiz__sub", question.sub)] : []),
    el("div", `sap-quiz__options sap-quiz__options--${buttons.length}`, ...buttons),
    status,
  );
}

function showResult() {
  const text = `서울 아파트 가격 퀴즈 ${ROUNDS}문제 중 ${score}개를 맞혔어요.`;
  const again = el("button", "button button--primary", "한 판 더");
  again.type = "button";
  again.addEventListener("click", startQuiz);
  const share = el("button", "button button--secondary", "결과 공유");
  share.type = "button";
  share.addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#quiz`;
    try {
      if (navigator.share) return await navigator.share({ text, url });
      await navigator.clipboard.writeText(`${text} ${url}`);
      share.textContent = "복사했어요";
    } catch (error) {
      if (error?.name !== "AbortError") share.textContent = "복사하지 못했어요";
    }
  });
  quiz.replaceChildren(
    el("p", "sap-quiz__step", "결과"),
    el("h3", "", `${ROUNDS}문제 중 ${score}개 정답`),
    el("p", "sap-quiz__sub", GRADES.find(([min]) => score >= min)[1]),
    el("div", "sap-quiz__end", again, share),
  );
  again.focus({ preventScroll: true });
}
function startQuiz() {
  deck = shuffle(complexes);
  round = 0;
  score = 0;
  showQuestion();
}
$("sapQuizStart").addEventListener("click", startQuiz);
