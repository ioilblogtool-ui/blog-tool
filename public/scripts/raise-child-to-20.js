// 아이 스무 살까지 키우기 화면 동작. 계산은 raise-child-to-20-core.js 가 맡는다.
// core 를 바꾸면 아래 주소와 페이지의 스크립트 주소 ?v= 를 함께 올린다.
import { createGame, formatMan, fullCost } from "./raise-child-to-20-core.js?v=20261220";

const $ = (id) => document.getElementById(`rc-${id}`);
const config = JSON.parse(document.getElementById("rcConfig").textContent);
const { questions, categories, defaults } = config;
const game = createGame(config);
const total = (list) => list.reduce((a, b) => a + b, 0);
const newGameId = () => Math.floor(Math.random() * 1e6);
// 완주율 확인용 이벤트 이름만 보낸다. 고른 값과 금액은 보내지 않는다.
const track = (name) => window.clarity?.("event", name);

const state = { started: false, picks: [], seen: 0, ...defaults, gameId: newGameId() };
const options = () => ({ budget: state.budget, savings: state.savings, gameId: state.gameId });
const pendingEvent = () => {
  const event = game.eventsFor(state.gameId)[state.seen];
  return event && state.picks.length === event.after + 1 ? event : null;
};

// ── 방과 아이 그림 ─────────────────────────────────
const HEIGHT_CM = [50, 76, 87, 95, 102, 109, 115, 121, 127, 133, 139, 145, 152, 159, 165, 169, 171, 172, 173, 173, 173];
const FLOOR = 262;
const SKIN = "#ffd9b8";
const HAIR = "#3a241b";

function drawBaby(x, shirt) {
  const y = FLOOR;
  return `<ellipse cx="${x}" cy="${y - 19}" rx="52" ry="21" fill="${shirt}"/>
    <path d="M${x - 45} ${y - 9}q45 18 90 0q-8 12-45 12t-45-12z" fill="#e0a51f"/>
    <circle cx="${x - 38}" cy="${y - 31}" r="24" fill="${SKIN}"/>
    <path d="M${x - 44} ${y - 54}q6-10 12-2q-4 8-12 2z" fill="${HAIR}"/>
    <circle cx="${x - 46}" cy="${y - 31}" r="2.6"/><circle cx="${x - 30}" cy="${y - 31}" r="2.6"/>
    <path d="M${x - 43} ${y - 22}q5 5 10 0" stroke="#7b2d1d" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}

function drawKid(x, age, sad, shirt) {
  const height = HEIGHT_CM[Math.min(20, age)] * 1.22;
  const head = Math.min(height * 0.44, 38 + age * 0.45);
  const width = head * (0.82 + Math.max(0, age - 5) * 0.016);
  const leg = (height - head) * 0.42;
  const body = height - head - leg + 4;
  const top = FLOOR - height;
  const neck = top + head;
  const face = top + head / 2;
  const hip = FLOOR - leg;
  let svg = `<rect x="${x - width * 0.32}" y="${hip}" width="${width * 0.26}" height="${leg}" rx="5" fill="#26418f"/>
    <rect x="${x + width * 0.06}" y="${hip}" width="${width * 0.26}" height="${leg}" rx="5" fill="#1d3476"/>
    <path d="M${x - width * 0.4} ${neck + 5}L${x - width * 0.66} ${hip - 2}M${x + width * 0.4} ${neck + 5}L${x + width * 0.66} ${sad ? hip - 2 : neck - 12}" stroke="${SKIN}" stroke-width="${width * 0.2}" stroke-linecap="round"/>
    <rect x="${x - width * 0.42}" y="${neck - 3}" width="${width * 0.84}" height="${body + 3}" rx="10" fill="${shirt}"/>
    <rect x="${x + width * 0.22}" y="${neck - 3}" width="${width * 0.2}" height="${body + 3}" rx="8" opacity=".12"/>
    <circle cx="${x}" cy="${face}" r="${head / 2}" fill="${SKIN}"/>
    <path d="M${x - head / 2} ${face}a${head / 2} ${head / 2} 0 0 1 ${head} 0q-${head * 0.2}-${head * 0.26}-${head * 0.46}-${head * 0.2}q-${head * 0.3} ${head * 0.02}-${head * 0.54} ${head * 0.2}z" fill="${HAIR}"/>
    <circle cx="${x - head * 0.17}" cy="${face + head * 0.08}" r="${head * 0.05}"/><circle cx="${x + head * 0.17}" cy="${face + head * 0.08}" r="${head * 0.05}"/>
    <path d="M${x - head * 0.13} ${face + head * (sad ? 0.28 : 0.24)}q${head * 0.13} ${head * (sad ? -0.1 : 0.14)} ${head * 0.26} 0" stroke="#7b2d1d" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  if (age >= 6 && age < 19) {
    svg += `<path d="M${x - width * 0.5} ${neck + 6}q-12 14-4 ${body * 0.75}" stroke="#b3261e" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  }
  if (age >= 19) {
    svg += `<path d="M${x - head * 0.62} ${top + 3}l${head * 0.62}-13l${head * 0.62} 13l-${head * 0.62} 12z" fill="#14201c"/><path d="M${x + head * 0.5} ${top + 4}v18" stroke="#ffc93c" stroke-width="3"/>`;
  }
  return svg;
}

function drawRoom(age, balance) {
  const sad = balance < 0;
  const x = 430;
  const y = (cm) => FLOOR - cm * 1.22;
  const ticks = [60, 80, 100, 120, 140, 160, 180].map((cm) => `<path d="M300 ${y(cm)}h${cm % 40 ? 14 : 24}" stroke="#7a4f1d" stroke-width="3"/><text x="292" y="${y(cm) + 5}" text-anchor="end" font-size="15" font-weight="700" fill="#fff">${cm}</text>`).join("");
  const marks = [1, 3, 6, 9, 12, 15].filter((a) => a < age).map((a) => `<path d="M326 ${y(HEIGHT_CM[a])}h16" stroke="#ffc93c" stroke-width="3"/><text x="348" y="${y(HEIGHT_CM[a]) + 5}" font-size="14" fill="#fff">${a}세</text>`).join("");
  const shirt = age < 6 ? "#ffc93c" : age < 12 ? "#ff8a5c" : age < 18 ? "#f4f1e8" : "#8fc7ff";
  const pigWidth = 44 + Math.max(-10, Math.min(12, balance / 500));
  $("room").innerHTML = `<path d="M0 0h250L90 262H0z" fill="#fff" opacity=".05"/>
    <rect y="262" width="860" height="38" fill="#e3b778"/><path d="M0 262h860v6H0z" fill="#c99655"/>
    <rect x="60" y="52" width="150" height="128" rx="6" fill="#f7efe0"/><rect x="70" y="62" width="130" height="108" fill="#9bd8f5"/>
    <circle cx="168" cy="92" r="15" fill="#ffd65c"/><path d="M70 170v-28q30-26 62-6t68-8v42z" fill="#6cbf7f"/>
    <path d="M132 62v108M70 114h130" stroke="#f7efe0" stroke-width="7"/><path d="M52 180h166v9H52z" fill="#d9c9a8"/>
    <rect x="298" y="30" width="28" height="232" fill="#d8a45e"/><path d="M318 30h8v232h-8z" fill="#b98342"/>${ticks}${marks}
    <path d="M620 212h180v50H620z" fill="#b98342"/><path d="M620 212h180v10H620z" fill="#e3b778"/><path d="M706 222h6v40h-6z" fill="#8f622c"/>
    <path d="M690 202h10v10h-10zM724 202h10v10h-10z" fill="#e57f94"/><path d="M738 150l16-11 1 20z" fill="#e57f94"/>
    <ellipse cx="712" cy="176" rx="${pigWidth}" ry="32" fill="#ff9fb0"/><ellipse cx="${712 + pigWidth}" cy="178" rx="9" ry="11" fill="#e57f94"/>
    <circle cx="741" cy="168" r="3"/><path d="M702 147h18" stroke="#8a3b4c" stroke-width="4" stroke-linecap="round"/>
    ${sad ? '<path d="M696 162l8 8-8 8 9 8" stroke="#8a3b4c" stroke-width="3" fill="none"/>' : '<circle cx="711" cy="131" r="12" fill="#ffc93c"/><circle cx="711" cy="131" r="7" fill="#e0a51f"/>'}
    <ellipse cx="${x}" cy="266" rx="${age < 1 ? 56 : 34}" ry="6" opacity=".2"/>${age < 1 ? drawBaby(x, shirt) : drawKid(x, age, sad, shirt)}
    <text x="560" y="64" font-size="40" font-weight="800" fill="#fff">만 ${age}세</text>`;
  $("room").setAttribute("aria-label", `만 ${age}세 아이와 ${sad ? "금이 간" : "동전이 든"} 저금통`);
}

// ── 그래프 ─────────────────────────────────────────
function drawColumns(el, years, interactive) {
  const max = Math.max(1500, ...years.map(total));
  el.innerHTML = years.map((year, age) => {
    const bars = year.map((v, c) => (v > 0 ? `<i class="rc-c${c}" style="height:${((v / max) * 94).toFixed(2)}%"></i>` : "")).join("");
    return interactive
      ? `<button type="button" class="rc-col" data-age="${age}" aria-label="만 ${age}세 ${formatMan(total(year))}">${bars}</button>`
      : `<div class="rc-col">${bars}</div>`;
  }).join("");
}

const listRows = (rows, color) => rows.map(([name, value, note]) =>
  `<div><p><span>${name} <small>${note}</small></span><b>${formatMan(value)}</b></p><div class="rc-bar"><i class="rc-c${color}" style="width:${(value / rows[0][1]) * 100}%"></i></div></div>`).join("");

// ── 질문과 돌발 사건 ───────────────────────────────
function periodLabel(q) {
  const months = q.to - q.from;
  if (q.mode === "yearly") return "6번 ";
  return months >= 12 ? `${months / 12}년 ` : "";
}

function renderQuestion(q, index) {
  const max = Math.max(...q.options.map((o) => fullCost(q, o.value)));
  $("step").textContent = `${q.ageLabel} · ${index + 1}/${questions.length}`;
  $("question").textContent = q.question;
  $("sub").textContent = "";
  $("options").innerHTML = q.options.map((o, i) => {
    const cost = fullCost(q, o.value);
    const monthly = q.mode === "monthly" && o.value ? ` · 월 ${Math.round(o.value)}만원` : "";
    const estimated = o.estimated ? ' <em class="rc-est">추정</em>' : "";
    return `<button type="button" class="rc-option" data-pick="${i}">
      <span class="rc-option__name"><i class="rc-tier">${["하", "중", "상"][i] ?? "+"}</i>${o.name}</span>
      <b>${cost ? periodLabel(q) : ""}${formatMan(cost)}</b>
      <small>${o.quip}${monthly}${estimated}</small>
      <span class="rc-bar"><i class="rc-c1" style="width:${(cost / max) * 100}%"></i></span></button>`;
  }).join("");
}

function renderEvent(event) {
  $("step").textContent = `${event.ageLabel} 돌발 사건`;
  $("question").textContent = event.title;
  $("sub").textContent = event.text;
  $("options").innerHTML = `<button type="button" class="rc-option" data-event>
    <span class="rc-option__name">${event.amount < 0 ? "어쩔 수 없지" : "고맙습니다"}</span><b>${event.amount > 0 ? "+" : ""}${formatMan(event.amount)}</b></button>`;
}

// ── 결과 ───────────────────────────────────────────
function renderYearChart(years) {
  const byYear = years.map(total);
  const peak = byYear.indexOf(Math.max(...byYear));
  $("peak").textContent = `만 ${peak}세에 가장 많이 썼어요`;
  drawColumns($("chart"), years, true);
  const cols = [...$("chart").children];
  const showAge = (age) => {
    const detail = years[age].map((v, c) => (v > 0 ? `${categories[c]} ${formatMan(v)}` : "")).filter(Boolean).join(", ");
    $("tip").innerHTML = `<b>만 ${age}세 ${formatMan(byYear[age])}</b><br>${detail}`;
    cols.forEach((el, i) => el.classList.toggle("is-on", i === age));
  };
  cols.forEach((el, age) => ["pointerenter", "focus", "click"].forEach((type) => el.addEventListener(type, () => showAge(age))));
  showAge(peak);
  const rows = years.map((y, i) => `<tr><th scope="row">만 ${i}세</th>${y.map((v) => `<td>${Math.round(v).toLocaleString("ko-KR")}</td>`).join("")}</tr>`).join("");
  $("year-table").innerHTML = `<caption>단위 만원</caption><thead><tr><th scope="col">나이</th><th scope="col">생활</th><th scope="col">용품·행사</th><th scope="col">돌봄</th><th scope="col">사교육</th><th scope="col">대학</th></tr></thead><tbody>${rows}</tbody>`;
}

function renderRange(mine) {
  const [low, mid, high] = [0, 1, 2].map((tier) => game.simulate(questions.map(() => tier)).total);
  const position = (v) => Math.max(0, Math.min(100, ((v - low) / (high - low)) * 100));
  const p = position(mine);
  const shift = p < 20 ? "0" : p > 80 ? "-100%" : "-50%";
  $("range").innerHTML = `<i style="left:${position(mid)}%"></i><i class="is-me" style="left:${p}%"></i><b style="left:${p}%;transform:translateX(${shift})">나 ${formatMan(mine)}</b>`;
}

function renderBank(r) {
  const rows = [["시작 통장", state.savings], ["20년 동안 넣은 예산", r.earned], ["정부 지원금 (개편안 기준)", r.aid], ["뜻밖의 용돈", r.gift], ["쓴 돈", -r.total]]
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><th scope="row">${k}</th><td>${formatMan(v)}</td></tr>`).join("");
  const note = r.lowest < 0 ? `<caption>통장이 가장 낮을 때는 ${formatMan(r.lowest)}이었습니다. 이자는 넣지 않았습니다.</caption>` : "";
  $("bank").innerHTML = `${note}<tbody>${rows}<tr class="is-sum"><th scope="row">스무 살 통장</th><td${r.balance < 0 ? ' class="is-negative"' : ""}>${formatMan(r.balance)}</td></tr></tbody>`;
}

function renderEnd(r) {
  const style = game.styleOf(state.picks);
  $("style").textContent = style.name;
  $("style-text").textContent = style.text;
  $("total").textContent = formatMan(r.total);
  $("chicken").textContent = `20년 동안 쓴 돈(추정). 2만원짜리 치킨 ${Math.round(r.total / 2).toLocaleString("ko-KR")}마리 값입니다.`;
  renderYearChart(r.years);
  renderRange(r.total - r.eventCost);

  const items = questions.map((q, i) => [q.label, r.items[i], q.options[state.picks[i]].name]);
  $("top").innerHTML = listRows([["기본 생활비", r.base, "먹고 입고 병원 가는 돈"], ...items].sort((a, b) => b[1] - a[1]).slice(0, 5), 0);
  const savings = state.picks.flatMap((pick, i) => {
    if (pick !== 1 && pick !== 2) return [];
    const q = questions[i];
    const [now, lower] = [q.options[pick], q.options[pick - 1]];
    return [[q.label, fullCost(q, now.value) - fullCost(q, lower.value), `${now.name} → ${lower.name}`]];
  }).sort((a, b) => b[1] - a[1]).slice(0, 3);
  $("whatif").innerHTML = savings.length ? listRows(savings, 2) : "<p>더 낮출 곳이 없습니다. 이미 가장 저렴한 쪽을 골랐어요.</p>";

  renderBank(r);
  $("tiles").textContent = state.picks.map((k) => ["🟩", "🟨", "🟥", "⬜"][k]).join("");
  $("said").textContent = "";
  $("share-text").hidden = true;
}

// ── 진행 ───────────────────────────────────────────
function render() {
  const count = state.picks.length;
  const event = state.started ? pendingEvent() : null;
  const done = state.started && count === questions.length && !event;
  $("start").hidden = state.started;
  $("play").hidden = !state.started || done;
  $("end").hidden = !done;
  $("meters").hidden = done;

  const r = game.simulate(state.picks, options());
  const age = !state.started ? 0 : done ? 20 : Math.floor((event ? event.month : questions[count].from) / 12);
  drawRoom(age, r.balance);
  $("balance").textContent = formatMan(r.balance);
  $("balance").classList.toggle("is-negative", r.balance < 0);
  $("spent").textContent = formatMan(r.total);
  if (done) return renderEnd(r);
  if (!state.started) return;
  drawColumns($("live"), r.years, false);
  $("undo").disabled = count === 0;
  if (event) renderEvent(event);
  else renderQuestion(questions[count], count);
}

/** 상태를 바꾸고 다시 그린 뒤, 새 질문으로 초점을 옮긴다. */
function act(change) {
  change();
  render();
  const ended = !$("end").hidden;
  const target = ended ? $("style") : !$("play").hidden ? $("question") : $("go");
  target.focus({ preventScroll: true });
  if (ended || $("game").getBoundingClientRect().top < 0) $("game").scrollIntoView({ block: "start" });
}

const undo = () => act(() => {
  state.picks.pop();
  state.seen = game.eventsSeenBefore(state.picks.length);
});

$("go").onclick = () => {
  track("raise_child_start");
  act(() => Object.assign(state, { started: true, picks: [], seen: 0 }));
};
$("options").onclick = (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  act(() => {
    if ("event" in button.dataset) state.seen += 1;
    else state.picks.push(Number(button.dataset.pick));
  });
  if (!$("end").hidden) track("raise_child_finish");
};
$("undo").onclick = undo;
$("undo-last").onclick = undo;
$("again").onclick = () => act(() => Object.assign(state, { started: false, picks: [], seen: 0, gameId: newGameId() }));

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
  track("raise_child_share");
  const url = `${location.origin}${location.pathname}`;
  const text = `아이 스무 살까지 키우기\n내 육아 스타일: ${$("style").textContent}\n${$("tiles").textContent}\n20년 육아비 ${$("total").textContent} (추정)`;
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
    ? "결과를 복사했습니다. 붙여넣어 공유해 보세요."
    : "자동 복사가 막혀 있습니다. 위 글상자의 내용을 직접 복사해 주세요.";
};

document.querySelectorAll('input[name="rc-budget"], input[name="rc-savings"]').forEach((input) => {
  const sync = () => {
    if (input.checked) state[input.name.slice(3)] = Number(input.value);
  };
  sync(); // 뒤로 가기로 돌아왔을 때 브라우저가 복원한 선택을 따른다
  input.onchange = () => {
    sync();
    render();
  };
});
render();
