import { RANGES, STOCKS, formatDate, formatGap, formatPct, returnAfter } from "./stock-news-core.js?v=20261225b";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};
const tone = (v) => (v == null || Math.abs(v) < 0.05 ? "" : v > 0 ? "is-up" : "is-down");
const RANGE_LABEL = { 1: "1개월", 3: "3개월", 6: "6개월", 12: "1년" };
const RANGE_DAYS = { 1: 31, 3: 92, 6: 184, 12: 366 };
const MAX_LANES = 4;
const STORE_KEY = "snc-stock";

const NEWS = JSON.parse($("sncData").textContent).sort((a, b) => (a.date < b.date ? -1 : 1));
const params = new URLSearchParams(location.search);
const stored = (() => { try { return localStorage.getItem(STORE_KEY); } catch { return null; } })();
const pick = (options, ...values) => values.find((v) => v != null && Object.hasOwn(options, v));

const state = {
  stock: pick(STOCKS, params.get("stock"), stored, Object.keys(STOCKS)[0]),
  range: pick(RANGES, params.get("range"), "6"),
  mode: params.get("mode") === "compare" ? "compare" : "price",
  category: "전체",
  news: params.get("news"),
};
const prices = {}; // 종목 → { dates, closes, kospi } | "loading" | "error"

const stockNews = () => NEWS.filter((n) => n.stocks.includes(state.stock));
const current = () => (typeof prices[state.stock] === "object" ? prices[state.stock] : null);
const startIndex = (p) => Math.max(0, p.dates.length - RANGES[state.range]);

function visibleNews() {
  const p = current();
  const from = p ? p.dates[startIndex(p)] : new Date(Date.now() - RANGE_DAYS[state.range] * 86400000).toISOString().slice(0, 10);
  return stockNews().filter((n) => n.date >= from && (state.category === "전체" || n.category === state.category));
}

function saveState() {
  const next = new URLSearchParams({ stock: state.stock });
  if (state.range !== "6") next.set("range", state.range);
  if (state.mode === "compare") next.set("mode", "compare");
  if (state.news) next.set("news", state.news);
  history.replaceState(null, "", `${location.pathname}?${next}${location.hash}`);
  try { localStorage.setItem(STORE_KEY, state.stock); } catch { /* 저장이 막힌 브라우저에서는 기억하지 않는다 */ }
}

async function loadPrices(stock) {
  prices[stock] = "loading";
  try {
    const response = await fetch(`/api/stock-prices?stock=${stock}`);
    if (!response.ok) throw new Error(String(response.status));
    const { rows } = await response.json();
    if (!Array.isArray(rows) || rows.length < 2) throw new Error("rows");
    prices[stock] = { dates: rows.map((r) => r[0]), closes: rows.map((r) => r[1]), kospi: rows.map((r) => r[2]) };
  } catch {
    prices[stock] = "error";
  }
  if (stock === state.stock) render();
}

const SVG = "http://www.w3.org/2000/svg";
function niceStep(raw) {
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw);
}

function drawChart(list, selected) {
  const box = $("sncPlot");
  const p = current();
  const quote = $("sncQuote");
  quote.hidden = !p;
  if (!p) {
    $("sncLegend").replaceChildren();
    const failed = prices[state.stock] === "error";
    const status = el("p", "snc-status", failed ? "주가를 불러오지 못했습니다. 뉴스는 아래에서 볼 수 있습니다." : "주가를 불러오는 중입니다.");
    status.setAttribute("role", "status");
    box.replaceChildren(status);
    if (failed) {
      const retry = el("button", "snc-retry", "다시 불러오기");
      retry.type = "button";
      retry.onclick = () => { loadPrices(state.stock); render(); };
      box.append(retry);
    }
    return;
  }

  const start = startIndex(p);
  const dates = p.dates.slice(start);
  const own = p.closes.slice(start);
  const index = p.kospi.slice(start);
  const compare = state.mode === "compare";
  const toPct = (s) => s.map((v) => (v / s[0] - 1) * 100);
  const lines = compare ? [toPct(own), toPct(index)] : [own];
  const count = dates.length;

  const width = Math.max(260, box.clientWidth);
  const left = 4;
  const right = 52;
  const x = (i) => left + (i / (count - 1)) * (width - left - right);

  // 가까운 번호는 아래 줄로 내린다. 자리가 모자라면 코스피와 차이가 큰 뉴스부터 번호를 주고 나머지는 점만 찍는다
  const lanes = [];
  const gap = (at) => Math.abs((returnAfter(p.closes, at, 1) ?? 0) - (returnAfter(p.kospi, at, 1) ?? 0));
  const pins = list.flatMap((news) => {
    const at = p.dates.indexOf(news.date) - start;
    return at < 0 ? [] : [{ news, at, px: Math.min(width - right - 13, Math.max(13, x(at))), py: null }];
  });
  [...pins].sort((a, b) => gap(b.at + start) - gap(a.at + start)).forEach((pin) => {
    for (let lane = 0; lane < MAX_LANES; lane++) {
      lanes[lane] ??= [];
      if (lanes[lane].some((px) => Math.abs(px - pin.px) < 32)) continue;
      lanes[lane].push(pin.px);
      pin.py = 16 + lane * 32;
      break;
    }
  });
  const numbered = pins.filter((pin) => pin.py != null);
  // 번호가 네 줄이면 그만큼 키워 주가 선이 눌리지 않게 한다
  const height = (width < 480 ? 330 : 480) + Math.max(0, lanes.length - 3) * 32;
  const top = 20 + Math.max(1, lanes.length) * 32;
  const bottom = height - 26;
  const all = lines.flat();
  const step = niceStep((Math.max(...all) - Math.min(...all)) / 4 || 1);
  const low = Math.floor(Math.min(...all) / step) * step;
  const high = Math.ceil(Math.max(...all) / step) * step;
  const y = (v) => bottom - ((v - low) / (high - low)) * (bottom - top);

  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("height", height);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `${STOCKS[state.stock].name} ${RANGE_LABEL[state.range]} ${compare ? "등락률을 코스피와 비교한" : "주가"} 차트. 뉴스별 등락률은 아래 목록에 있습니다.`);
  const add = (tag, cls, attrs, text) => {
    const node = document.createElementNS(SVG, tag);
    node.setAttribute("class", cls);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    if (text != null) node.textContent = text;
    svg.append(node);
    return node;
  };

  const active = pins.find((pin) => pin.news === selected);
  if (active) {
    const x1 = x(Math.max(0, active.at - 1));
    add("rect", "snc-window", { x: x1, y: top - 8, width: x(Math.min(count - 1, active.at + 19)) - x1, height: bottom - top + 8 });
  }
  for (let v = low; v <= high + step / 2; v += step) {
    add("line", compare && Math.abs(v) < step / 100 ? "snc-zero" : "snc-grid", { x1: left, x2: width - right, y1: y(v), y2: y(v) });
    add("text", "snc-tick", { x: width - right + 8, y: y(v) + 4 }, compare ? `${Number(v.toFixed(1))}%` : v === 0 ? "0" : `${Number((v / 10000).toFixed(1))}만`);
  }
  let lastLabel = -99;
  dates.forEach((date, i) => {
    if (i === 0 || date.slice(0, 7) === dates[i - 1].slice(0, 7)) return;
    if (x(i) - lastLabel < 46 || x(i) > width - right - 14) return;
    lastLabel = Math.max(22, x(i));
    add("text", "snc-tick", { x: lastLabel, y: height - 6, "text-anchor": "middle" }, date.slice(5, 7) === "01" ? `${date.slice(0, 4)}년` : `${Number(date.slice(5, 7))}월`);
  });
  const path = (s) => s.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  pins.filter((pin) => pin.py != null || pin === active).forEach((pin) => add("line", pin === active ? "snc-stem is-active" : "snc-stem", { x1: pin.py == null ? x(pin.at) : pin.px, y1: pin.py == null ? top - 8 : pin.py + 13, x2: x(pin.at), y2: y(lines[0][pin.at]) }));
  if (compare) add("path", "snc-line snc-line--kospi", { d: path(lines[1]) });
  add("path", "snc-line", { d: path(lines[0]) });
  pins.forEach((pin) => add("circle", "snc-dot", { cx: x(pin.at), cy: y(lines[0][pin.at]), r: pin === active ? 6 : 4 }));

  const cross = add("line", "snc-cross", { y1: top - 8, y2: bottom, visibility: "hidden" });
  const tip = el("div", "snc-tip");
  tip.hidden = true;
  svg.addEventListener("pointermove", (event) => {
    const rect = svg.getBoundingClientRect();
    const i = Math.min(count - 1, Math.max(0, Math.round(((event.clientX - rect.left - left) / (width - left - right)) * (count - 1))));
    ["x1", "x2"].forEach((k) => cross.setAttribute(k, x(i)));
    cross.setAttribute("visibility", "visible");
    tip.replaceChildren(el("b", "", compare ? `${STOCKS[state.stock].name} ${formatPct(lines[0][i])}` : `${own[i].toLocaleString("ko-KR")}원`));
    if (compare) tip.append(el("span", "", `코스피 ${formatPct(lines[1][i])}`));
    tip.append(el("span", "", `${formatDate(dates[i])} 종가`));
    tip.hidden = false;
    tip.style.top = `${top - 4}px`;
    tip.style.left = `${Math.min(width - tip.offsetWidth - 2, Math.max(2, x(i) + (x(i) > width / 2 ? -tip.offsetWidth - 10 : 10)))}px`;
  });
  svg.addEventListener("pointerleave", () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); });

  const buttons = numbered.map((pin) => {
    const no = stockNews().indexOf(pin.news) + 1;
    const button = el("button", "snc-pin", no);
    button.type = "button";
    button.style.left = `${pin.px}px`;
    button.style.top = `${pin.py}px`;
    button.setAttribute("aria-label", `${no}번 ${formatDate(pin.news.date)} ${pin.news.title}`);
    button.setAttribute("aria-pressed", String(pin === active));
    button.onclick = () => { select(pin.news); box.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }); };
    return button;
  });
  box.replaceChildren(svg, tip, ...buttons);

  const change = (own.at(-1) / own[0] - 1) * 100;
  quote.querySelector("strong").textContent = `${own.at(-1).toLocaleString("ko-KR")}원`;
  quote.querySelector("span").replaceChildren(`${RANGE_LABEL[state.range]} 동안 `, el("b", tone(change), formatPct(change)), ` · ${formatDate(dates.at(-1))} 종가`);
  $("sncLegend").replaceChildren(...(compare
    ? [[STOCKS[state.stock].name, ""], ["코스피", "is-kospi"]].map(([name, cls]) => { const item = el("span"); item.append(el("i", cls), name); return item; })
    : [numbered.length < pins.length
      ? "번호를 누르면 뉴스가 바뀝니다. 자리가 좁은 뉴스는 점만 찍었고, 아래 목록에서 고를 수 있습니다."
      : "번호를 누르면 뉴스가 바뀝니다. 색칠한 구간은 뉴스 뒤 20거래일입니다."]));
}

function drawStory(list, news) {
  const box = $("sncStory");
  if (!news) {
    box.replaceChildren(el("h2", "", "이 조건에 맞는 뉴스가 없습니다"), el("p", "", "기간을 늘리거나 뉴스 종류를 전체로 바꿔 보세요."));
    return;
  }
  const p = current();
  const at = p ? p.dates.indexOf(news.date) : -1;
  box.replaceChildren(
    el("p", "snc-story__meta", `${stockNews().indexOf(news) + 1}번 뉴스 · ${news.category}`),
    el("h2", "", news.title),
    el("p", "snc-story__dates", news.announced ? `현지 ${formatDate(news.announced)} 발표, 한국 증시는 ${formatDate(news.date)}부터 반영` : `${formatDate(news.date)} 한국 증시에 반영`),
    el("p", "", news.summary),
  );
  if (at > 0) {
    const table = el("table");
    table.append(el("caption", "", "뉴스 뒤 등락률"));
    const head = el("tr");
    ["기간", STOCKS[state.stock].name, "코스피", "차이"].forEach((t) => { const th = el("th", "", t); th.scope = "col"; head.append(th); });
    const thead = el("thead");
    thead.append(head);
    const body = el("tbody");
    [["당일", 1], ["5거래일", 5], ["20거래일", 20]].forEach(([label, n]) => {
      const own = returnAfter(p.closes, at, n);
      const index = returnAfter(p.kospi, at, n);
      const row = el("tr");
      const th = el("th", "", label);
      th.scope = "row";
      row.append(th, el("td", tone(own), formatPct(own)), el("td", tone(index), formatPct(index)), el("td", "", formatGap(own == null ? null : own - index)));
      body.append(row);
    });
    table.append(thead, body);
    const gap = returnAfter(p.closes, at, 1) - returnAfter(p.kospi, at, 1);
    box.append(table, el("p", "snc-story__read", Math.abs(gap) < 2
      ? "당일 움직임은 코스피와 비슷했습니다. 이 뉴스만의 영향으로 보기 어렵습니다."
      : `당일 등락률이 코스피보다 ${Math.abs(gap).toFixed(1)}%p ${gap > 0 ? "높았습니다" : "낮았습니다"}. 다른 소식이 함께 작용했을 수 있습니다.`));
  }
  const link = el("a", "snc-story__source", news.source.url.startsWith("http") ? `${news.source.label} 원문 보기` : `${news.source.label} 보기`);
  link.href = news.source.url;
  if (news.source.url.startsWith("http")) { link.target = "_blank"; link.rel = "noopener"; }
  const nav = el("div", "snc-story__nav");
  const position = list.indexOf(news);
  [["이전 뉴스", -1], ["다음 뉴스", 1]].forEach(([label, move]) => {
    const button = el("button", "", label);
    button.type = "button";
    button.disabled = !list[position + move];
    button.onclick = () => {
      select(list[position + move]);
      const again = [...box.querySelectorAll(".snc-story__nav button")];
      (again[move > 0 ? 1 : 0].disabled ? again.find((b) => !b.disabled) : again[move > 0 ? 1 : 0])?.focus({ preventScroll: true });
    };
    nav.append(button);
  });
  box.append(link, nav);
}

function drawList(list, selected) {
  const p = current();
  const numbered = stockNews();
  document.querySelectorAll("[data-news]").forEach((item) => {
    const news = list.find((n) => n.id === item.dataset.news);
    item.hidden = !news;
    if (!news) return;
    const change = p ? returnAfter(p.closes, p.dates.indexOf(news.date), 1) : null;
    item.querySelector("[data-no]").textContent = numbered.indexOf(news) + 1;
    const cell = item.querySelector("[data-return]");
    cell.textContent = change == null ? "" : formatPct(change);
    cell.className = `snc-news__return ${tone(change)}`;
    const button = item.querySelector("button");
    if (news === selected) button.setAttribute("aria-current", "true"); else button.removeAttribute("aria-current");
  });
  $("sncNews").hidden = !list.length;
  $("sncEmpty").hidden = list.length > 0;
  $("sncListTitle").textContent = `${STOCKS[state.stock].name} 주요 뉴스 ${list.length}건`;
}

function render() {
  document.querySelectorAll("[data-group]").forEach((group) => group.querySelectorAll("button").forEach((button) =>
    button.setAttribute("aria-pressed", String(button.dataset.value === state[group.dataset.group]))));
  if (!prices[state.stock]) loadPrices(state.stock);
  const list = visibleNews();
  const selected = list.find((n) => n.id === state.news) ?? list.at(-1);
  drawChart(list, selected);
  drawStory(list, selected);
  drawList(list, selected);
}

function select(news) {
  state.news = news.id;
  saveState();
  render();
}

document.querySelectorAll("[data-group]").forEach((group) => group.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  state[group.dataset.group] = button.dataset.value;
  saveState();
  render();
}));
$("sncNews").addEventListener("click", (event) => {
  const news = NEWS.find((n) => n.id === event.target.closest("[data-news]")?.dataset.news);
  if (!news) return;
  select(news);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("sncStory").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
});
let lastWidth = innerWidth;
addEventListener("resize", () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; render(); } });
render();
