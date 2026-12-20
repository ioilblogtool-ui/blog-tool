// 연봉 맞히기 화면 동작. 문제 뽑기와 금액 계산은 salary-quiz-core.js 가 맡는다.
// core 를 바꾸면 아래 주소와 페이지의 스크립트 주소 ?v= 를 함께 올린다.
import { ROUNDS, annualOf, formatMan, pickPair, rankOf, winnerOf } from "./salary-quiz-core.js?v=20261221";

const $ = (id) => document.getElementById(`sq-${id}`);
const { jobs, ranks } = JSON.parse(document.getElementById("sqConfig").textContent);
// 완주율 확인용 이벤트 이름만 보낸다. 고른 답과 기록은 보내지 않는다.
const track = (name) => window.clarity?.("event", name);

// 최고 기록은 이 브라우저에만 남긴다. 저장이 막혀 있어도 게임은 된다.
const BEST_KEY = "salary-quiz-best";
function readBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { localStorage.setItem(BEST_KEY, String(value)); } catch { /* 저장이 막힌 브라우저 */ }
}

// phase: ready → ask → open(정답 공개) → ask … → end
const state = { phase: "ready", streak: 0, pair: [0, 1], pick: -1, seen: [], best: readBest(), isRecord: false };
const isRight = () => state.pick === winnerOf(jobs, state.pair);
const corners = [...document.querySelectorAll("[data-corner]")];

function renderCorners() {
  const opened = state.phase === "open" || state.phase === "end";
  const winner = winnerOf(jobs, state.pair);
  const top = Math.max(...state.pair.map((i) => jobs[i].monthly));
  corners.forEach((corner, side) => {
    const job = jobs[state.pair[side]];
    corner.disabled = opened;
    corner.classList.toggle("is-winner", opened && side === winner);
    corner.classList.toggle("is-loser", opened && side !== winner);
    corner.querySelector(".sq-icon").textContent = job.icon;
    corner.querySelector(".sq-job").textContent = job.name;
    corner.querySelector(".sq-pay").textContent = opened ? formatMan(annualOf(job.monthly)) : "? 원";
    corner.querySelector(".sq-mine").textContent = opened && side === state.pick ? "내 선택" : "";
    corner.querySelector(".sq-stack").style.setProperty("--fill", opened ? job.monthly / top : 0);
  });
}

function renderVerdict() {
  const [high, low] = [...state.pair].map((i) => jobs[i].monthly).sort((a, b) => b - a);
  const gap = formatMan(annualOf(high) - annualOf(low));
  $("verdict").textContent = isRight() ? "정답!" : "아쉬워요!";
  $("gap").textContent = `1년에 ${gap} 차이`;
  $("next").hidden = state.phase !== "open";
  $("next").textContent = "다음 문제";
}

function renderEnd() {
  const { name, line } = rankOf(ranks, state.streak);
  $("score").textContent = state.streak;
  $("rank").textContent = name;
  $("line").textContent = line;
  $("best").textContent = state.isRecord ? "최고 기록을 새로 썼어요!" : `내 최고 기록 ${state.best}연속`;
  const links = new Map(state.seen.map((i) => jobs[i].link).filter(Boolean).map((l) => [l.href, l.label]));
  $("links").innerHTML = [...links].slice(-4).map(([href, label]) => `<a href="${href}">${label}</a>`).join("");
  $("more").hidden = links.size === 0;
  $("said").textContent = "";
  $("share-text").hidden = true;
}

function render() {
  const { phase, streak } = state;
  $("start").hidden = phase !== "ready";
  $("play").hidden = phase === "ready";
  $("end").hidden = phase !== "end";
  $("answer").hidden = phase !== "open" && phase !== "end";
  $("question").hidden = phase !== "ask";
  $("ready-best").textContent = state.best ? `내 최고 기록 ${state.best}연속` : "";
  if (phase === "ready") return;
  $("count").textContent = `${streak}연속 정답`;
  $("progress").value = streak;
  renderCorners();
  if (phase === "open" || phase === "end") renderVerdict();
  if (phase === "end") renderEnd();
}

/** 상태를 바꾸고 다시 그린 뒤, 새로 나온 내용으로 초점을 옮긴다. */
function act(change) {
  change();
  render();
  const target = { ready: "go", ask: "question", open: "next", end: "verdict" }[state.phase];
  $(target).focus({ preventScroll: true });
  if ($("game").getBoundingClientRect().top < 0) $("game").scrollIntoView({ block: "start" });
}

function nextQuestion() {
  state.pair = pickPair(jobs, state.streak, state.seen);
  state.seen.push(...state.pair);
  Object.assign(state, { phase: "ask", pick: -1 });
}

function startGame() {
  track("salary_quiz_start");
  act(() => {
    Object.assign(state, { streak: 0, seen: [], isRecord: false });
    nextQuestion();
  });
}

$("go").onclick = startGame;
$("again").onclick = startGame;
$("next").onclick = () => act(nextQuestion);

corners.forEach((corner, side) => {
  corner.onclick = () => {
    if (state.phase !== "ask") return;
    act(() => {
      state.pick = side;
      const right = isRight();
      if (right) state.streak += 1;
      state.phase = right && state.streak < ROUNDS ? "open" : "end";
      if (state.streak > state.best) {
        Object.assign(state, { best: state.streak, isRecord: true });
        saveBest(state.streak);
      }
    });
    if (state.phase === "end") track("salary_quiz_finish");
  };
});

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
  track("salary_quiz_share");
  const [a, b] = state.pair.map((i) => jobs[i].name);
  const last = isRight() ? "20문제를 모두 맞혔어요." : `마지막 문제: ${a} vs ${b}, 누가 더 많이 벌까?`;
  const url = `${location.origin}${location.pathname}`;
  const text = `연봉 맞히기 ${state.streak}연속 정답\n"${rankOf(ranks, state.streak).name}"\n${last}`;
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
