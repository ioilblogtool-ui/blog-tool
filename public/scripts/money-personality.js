// 돈 성격 테스트 화면 동작. 채점과 그림은 money-personality-core.js 가 맡는다.
// core 를 바꾸면 아래 주소와 페이지의 스크립트 주소 ?v= 를 함께 올린다.
import { drawWallet, leansOf, matchOf, polesOf, scoreAnswers, typeIndex } from "./money-personality-core.js?v=20261221";

const $ = (id) => document.getElementById(`mp-${id}`);
const { axes, questions, types, matchNames } = JSON.parse(document.getElementById("mpConfig").textContent);
// 완주율 확인용 이벤트 이름만 보낸다. 고른 답과 유형은 보내지 않는다.
const track = (name) => window.clarity?.("event", name);

const state = { started: false, picks: [] };
const isDone = () => state.picks.length === questions.length;

function renderQuestion() {
  const index = state.picks.length;
  const { question, options } = questions[index];
  $("progress").value = index;
  $("count").textContent = `${index + 1}/${questions.length}`;
  $("question").textContent = question;
  $("options").innerHTML = options.map((o, i) => `<button type="button" data-pick="${i}">${o.text}</button>`).join("");
  $("undo").disabled = index === 0;
}

function renderEnd(scores) {
  const index = typeIndex(scores);
  const type = types[index];
  $("wallet").setAttribute("aria-label", `${type.name} 지갑 캐릭터`);
  $("name").textContent = type.name;
  for (const key of ["line", "strength", "leak", "mission"]) $(key).textContent = type[key];
  $("axes").innerHTML = axes.map(({ poles }, i) => {
    const [left, right] = scores[i];
    const cells = Array.from({ length: 5 }, (_, n) => `<i${n < left ? "" : ' class="is-right"'}></i>`).join("");
    return `<div><p><span${left > right ? ' class="is-mine"' : ""}>${poles[0]} ${left}</span><span${right > left ? ' class="is-mine"' : ""}>${right} ${poles[1]}</span></p><div aria-hidden="true">${cells}</div></div>`;
  }).join("");
  $("links").innerHTML = type.links.map((l) => `<a href="${l.href}">${l.label}</a>`).join("");
  $("match").innerHTML = "";
  $("friends").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false"));
  $("said").textContent = "";
  $("share-text").hidden = true;
}

function render() {
  const done = isDone();
  const scores = scoreAnswers(questions, state.picks);
  $("start").hidden = state.started;
  $("play").hidden = !state.started || done;
  $("end").hidden = !done;
  $("result").hidden = !done;
  $("test").classList.toggle("is-done", done);
  $("wallet").innerHTML = drawWallet(leansOf(scores));
  if (done) return renderEnd(scores);
  $("wallet").setAttribute("aria-label", state.picks.length ? "답에 따라 모습이 바뀌는 지갑" : "아직 성격이 정해지지 않은 지갑");
  if (state.started) renderQuestion();
}

/** 상태를 바꾸고 다시 그린 뒤, 새로 나온 제목으로 초점을 옮긴다. */
function act(change) {
  change();
  render();
  const target = isDone() ? $("name") : state.started ? $("question") : $("go");
  target.focus({ preventScroll: true });
  if (isDone() || $("test").getBoundingClientRect().top < 0) $("test").scrollIntoView({ block: "start" });
}

$("go").onclick = () => {
  track("money_type_start");
  act(() => { state.started = true; });
};
$("options").onclick = (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  act(() => state.picks.push(Number(button.dataset.pick)));
  if (isDone()) track("money_type_finish");
};
$("undo").onclick = () => act(() => state.picks.pop());
$("again").onclick = () => act(() => Object.assign(state, { started: false, picks: [] }));

$("friends").onclick = (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const friend = Number(button.dataset.friend);
  const mine = typeIndex(scoreAnswers(questions, state.picks));
  const { same, lines } = matchOf(axes, mine, friend);
  $("friends").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  $("match").innerHTML = `<p>${types[mine].name} × ${types[friend].name}</p><strong>${matchNames[same]}</strong><ul>${lines.map((l) => `<li>${l}</li>`).join("")}</ul>`;
  $("match").scrollIntoView({ block: "nearest" });
};

/** 클립보드 권한이 막힌 앱 안 브라우저를 위해 예비 방식까지 시도한다. 안 되면 글상자를 남겨 직접 복사하게 한다. */
async function copyText(text) {
  const box = $("share-text");
  box.value = text;
  box.hidden = true;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    box.hidden = false;
    box.select();
    const copied = document.execCommand("copy");
    box.hidden = copied;
    return copied;
  }
}

$("share").onclick = async () => {
  track("money_type_share");
  const scores = scoreAnswers(questions, state.picks);
  const type = types[typeIndex(scores)];
  const bars = axes.map(({ poles }, i) => `${poles[0]} ${"🟧".repeat(scores[i][0])}${"🟩".repeat(scores[i][1])} ${poles[1]}`).join("\n");
  const url = `${location.origin}${location.pathname}`;
  const text = `돈 성격 테스트\n내 지갑은 "${type.name}"\n${bars}\n너는 뭐 나와?`;
  // 손가락으로 쓰는 기기만 공유 창을 연다. PC 는 바로 복사하는 편이 빠르다.
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ text, url });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  $("said").textContent = (await copyText(`${text}\n${url}`))
    ? "결과를 복사했습니다. 붙여넣어 보내 보세요."
    : "자동 복사가 막혀 있습니다. 위 글상자의 내용을 직접 복사해 주세요.";
};

render();
