// 은퇴하고 30년 버티기 화면 동작. 계산은 retire-30-years-core.js 가 맡는다.
import {
  SPENDS, START, START_AGE, TURNS, YEARS, YEARS_PER_TURN,
  dailyEra, dailyNumber, eraCount, formatMan, formatPercent, maxSteadySpend, pickEra, playTurn, rankOf, realGrowth, scoreOf, turnMarket,
} from "./retire-30-years-core.js";

const $ = (id) => document.getElementById(`rt-${id}`);
const { history: market, gates, ranks, events } = JSON.parse(document.getElementById("rtConfig").textContent);
const count = eraCount(market);
// 완주율 확인용 이벤트 이름만 보낸다. 고른 답과 결과는 보내지 않는다.
const track = (name) => window.clarity?.("event", name);

// 버틴 시대와 마지막 오늘의 번호만 이 브라우저에 남긴다. 저장이 막혀 있어도 게임은 된다.
const SAVE_KEY = "retire-30-years";
function readSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)) ?? {};
    const years = market.slice(0, count).map(([year]) => year);
    return { cleared: years.filter((year) => saved.cleared?.includes(year)), daily: Number(saved.daily) || 0 };
  } catch {
    return { cleared: [], daily: 0 };
  }
}
function writeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* 저장이 막힌 브라우저 */ }
}

const save = readSave();
// phase: ready → play → end
const state = { phase: "ready", era: -1, daily: 0, share: 0.6, turn: 0, asset: START, points: [START], spends: [], brokeAge: null };
const startYear = () => market[state.era][0];
const yearsLived = () => (state.brokeAge ?? START_AGE + YEARS) - START_AGE;
/** 실제로 산 해만 세어 월평균을 낸다 */
const average = () => {
  const years = yearsLived();
  let sum = 0;
  for (let year = 0; year < years; year += 1) sum += state.spends[Math.floor(year / YEARS_PER_TURN)];
  return years ? sum / years : 0;
};

function renderReady() {
  const done = save.daily === dailyNumber();
  $("daily").textContent = done ? "다른 시대로 은퇴하기" : "오늘의 시대로 은퇴하기";
  $("random").hidden = done;
  $("ready-note").textContent = done
    ? "오늘의 시대는 끝냈어요. 내일 새 시대가 열립니다."
    : "오늘의 시대는 모두에게 같고, 날마다 바뀝니다.";
  $("collected").textContent = save.cleared.length ? `지금까지 ${count}개 시대 중 ${save.cleared.length}개를 버텼어요.` : "";
}

/** 지난 2년의 날씨. 생활비를 빼기 전, 물가를 뺀 내 돈의 변화로 정한다. */
function weather() {
  if (!state.turn) return { key: "calm", name: "은퇴 첫날" };
  const first = state.era + (state.turn - 1) * YEARS_PER_TURN;
  const growth = market.slice(first, first + YEARS_PER_TURN).reduce((acc, row) => acc * realGrowth(row, state.share), 1);
  if (growth >= 1.05) return { key: "rain", name: "단비가 내렸어요" };
  if (growth <= 0.95) return { key: "dry", name: "가뭄이 들었어요" };
  return { key: "calm", name: "흐린 날이 이어졌어요" };
}

function renderPlay() {
  const { turn, asset, points } = state;
  const sky = weather();
  $("tank").dataset.sky = sky.key;
  $("tank").style.setProperty("--water", Math.min(asset / (START * 2), 1));
  $("sky").textContent = sky.name;
  $("asset").textContent = formatMan(asset);
  $("age").textContent = `${START_AGE + turn * YEARS_PER_TURN}세`;
  $("progress").value = turn;
  $("left").textContent = `80세까지 ${YEARS - turn * YEARS_PER_TURN}년`;
  if (turn) {
    const { stock, bond, inflation } = turnMarket(market, state.era, turn - 1);
    const before = points[points.length - 1 - YEARS_PER_TURN];
    $("news").textContent = `지난 2년: 주식 ${formatPercent(stock)}, 채권 ${formatPercent(bond)}, 물가 ${formatPercent(inflation)}`;
    $("change").textContent = `생활비까지 빼면 ${formatMan(Math.abs(asset - before))} ${asset < before ? "줄었어요" : "늘었어요"}.`;
  } else {
    $("news").textContent = "연도는 비밀입니다. 실제로 있었던 30년이 순서대로 지나갑니다.";
    $("change").textContent = "";
  }
  document.querySelectorAll("[data-spend]").forEach((gate) => {
    const years = asset / (Number(gate.dataset.spend) * 12);
    gate.querySelector(".rt-years").textContent = years < 1 ? "1년도 못 써요" : `지금 돈의 ${Math.floor(years)}년치`;
  });
}

function renderChart() {
  const width = 640;
  const height = 220;
  const top = Math.max(...state.points, START * 1.1);
  const x = (i) => ((i / YEARS) * width).toFixed(1);
  const y = (value) => (height - (value / top) * (height - 12)).toFixed(1);
  const line = state.points.map((value, i) => `${x(i)},${y(value)}`).join(" ");
  const lastX = x(state.points.length - 1);
  $("chart").innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="은퇴 뒤 남은 돈의 흐름">
    <polygon points="0,${height} ${line} ${lastX},${height}"/>
    <line x1="0" x2="${width}" y1="${y(START)}" y2="${y(START)}"/>
    <polyline points="${line}"/>
  </svg><p><span>${startYear()}년</span><span>점선은 처음 돈 9억원</span><span>${startYear() + YEARS}년</span></p>`;
}

function renderEnd() {
  const broke = state.brokeAge !== null;
  const best = maxSteadySpend(market, state.era, state.share);
  const rank = broke
    ? { name: `${state.brokeAge}세에 바닥난 저수지`, line: "수문을 언제 줄였어야 했을까요? 다른 시대에서 다시 해 보세요." }
    : rankOf(ranks, scoreOf(average(), best));
  $("reveal").textContent = `${startYear()}년`;
  $("rank").textContent = rank.name;
  $("line").textContent = rank.line;
  $("average").textContent = formatMan(average());
  $("final").textContent = broke ? "0원" : formatMan(state.asset);
  $("best").textContent = best >= SPENDS.at(-1)
    ? `월 ${SPENDS.at(-1)}만원을 계속 써도 버틸 수 있던 시대였어요.`
    : `매달 똑같이 썼다면 월 ${formatMan(best)}이 이 시대의 한계였어요.`;

  const lived = market.slice(state.era, state.era + Math.max(yearsLived(), 1));
  const worst = lived.reduce((a, b) => (b[1] < a[1] ? b : a));
  const met = events.filter(({ year }) => lived.some(([y]) => y === year)).map(({ year, name }) => `${year}년 ${name}`);
  $("story").textContent = `주식이 가장 많이 떨어진 해는 ${worst[0]}년(${formatPercent(worst[1])})이었어요.${met.length ? ` 겪은 일: ${met.join(", ")}.` : ""}`;
  renderChart();

  $("eras").innerHTML = market.slice(0, count).map(([year]) => {
    const cleared = save.cleared.includes(year);
    return `<li${cleared ? ' class="is-cleared"' : ""}>${cleared ? year : `<span aria-hidden="true">?</span>`}</li>`;
  }).join("");
  $("eras-count").textContent = `버틴 시대 ${save.cleared.length} / ${count}`;
  $("tomorrow").textContent = state.daily ? "내일은 새로운 오늘의 시대가 열립니다." : "";
  $("said").textContent = "";
  $("share-text").hidden = true;
}

function render() {
  const { phase } = state;
  $("start").hidden = phase !== "ready";
  $("play").hidden = phase !== "play";
  $("end").hidden = phase !== "end";
  ({ ready: renderReady, play: renderPlay, end: renderEnd })[phase]();
}

/** 다시 그린 뒤, 화면이 바뀌었을 때만 초점을 옮긴다. */
function show(target) {
  render();
  if (target) $(target).focus({ preventScroll: true });
  if ($("game").getBoundingClientRect().top < 0) $("game").scrollIntoView({ block: "start" });
}

function startGame(daily) {
  track("retire_game_start");
  const era = daily ? dailyEra(daily, count) : pickEra(market, save.cleared, state.era);
  state.share = Number(document.querySelector('input[name="rt-mix"]:checked').value);
  Object.assign(state, { phase: "play", era, daily, turn: 0, asset: START, points: [START], spends: [], brokeAge: null });
  show("status");
}

function finish() {
  track("retire_game_finish");
  state.phase = "end";
  if (state.daily) save.daily = state.daily;
  if (state.brokeAge === null && !save.cleared.includes(startYear())) save.cleared.push(startYear());
  writeSave();
  show("result");
}

document.querySelectorAll("[data-spend]").forEach((gate) => {
  gate.onclick = () => {
    if (state.phase !== "play") return;
    const spend = Number(gate.dataset.spend);
    const result = playTurn(market, state.era, state.turn, state.asset, spend, state.share);
    state.spends.push(spend);
    state.points.push(...result.points);
    Object.assign(state, { asset: result.asset, brokeAge: result.brokeAge, turn: state.turn + 1 });
    if (state.brokeAge !== null || state.turn === TURNS) finish();
    else show();
  };
});

$("daily").onclick = () => {
  const today = dailyNumber();
  startGame(save.daily === today ? 0 : today);
};
$("random").onclick = () => startGame(0);
$("again").onclick = () => {
  state.phase = "ready";
  show("daily");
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

/** 친구가 직접 맞혀 볼 수 있게 은퇴한 연도는 적지 않는다. */
function shareText() {
  const squares = Array.from({ length: TURNS }, (_, turn) => {
    if (turn >= state.spends.length) return "⬛";
    return ["🟦", "🟩", "🟨"][SPENDS.indexOf(state.spends[turn])];
  });
  const title = state.daily ? `은퇴하고 30년 버티기 오늘의 시대 #${state.daily}` : "은퇴하고 30년 버티기";
  const result = state.brokeAge === null
    ? `80세까지 버팀, 월평균 ${formatMan(average())}`
    : `${state.brokeAge}세에 바닥남`;
  return `${title}\n${result}\n${squares.join("")}`;
}

$("share").onclick = async () => {
  track("retire_game_share");
  const url = `${location.origin}${location.pathname}`;
  const text = shareText();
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
