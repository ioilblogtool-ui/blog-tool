/**
 * birth-support-money.js — 2027 출산지원금 계산기 화면 스크립트 (ES 모듈)
 * 계산은 birth-support-money-core.js, 이 파일은 입력·렌더·차트·URL 동기화만 담당한다.
 */
import { formatKRW, buildDefaultOptions } from "./chart-config.js";
import {
  DEFAULT_STATE,
  LEGACY_KEYS,
  calculate,
  calculateLongTerm,
  calculateOpposite,
  parseBirthDate,
  parseUrlState,
  serializeState,
  validateConfig,
} from "./birth-support-money-core.js";

const $ = (id) => document.getElementById(id);
const numberFormatter = new Intl.NumberFormat("ko-KR");

function parsePayload() {
  try {
    return JSON.parse($("birthSupportMoneyConfig")?.textContent || "{}");
  } catch {
    return {};
  }
}

const payload = parsePayload();
const config = payload.config;
let configError = false;
try {
  validateConfig(config);
} catch {
  configError = true;
}

const ORDER_LABEL = { 1: "첫째", 2: "둘째", 3: "셋째 이상" };
const TIER_LABEL = { capital: "수도권", nonCapital: "비수도권", depopPreferred: "인구감소지역(우대)", depopSpecial: "인구감소지역(특별)" };
const CARE_LABEL = { home: "집에서 돌봄", daycare: "어린이집 이용", switch12: "12개월부터 어린이집" };
const ITEM_LABEL = {
  firstMeeting: "첫만남이용권",
  parentBenefit: "부모급여",
  childAllowance: "아동수당",
  welcomeGrant: "아이맞이지원금",
  childBasicAllowance: "아동기본수당",
  homeCare: "가정보육 추가",
};
const ITEM_COLOR = {
  firstMeeting: "rgba(176, 115, 31, 0.82)",
  parentBenefit: "rgba(18, 123, 98, 0.82)",
  childAllowance: "rgba(55, 117, 190, 0.74)",
  welcomeGrant: "rgba(176, 115, 31, 0.82)",
  childBasicAllowance: "rgba(55, 117, 190, 0.74)",
  homeCare: "rgba(135, 88, 190, 0.70)",
};

/* ── 포맷 ───────────────────────────────────────────── */

function formatWon(value) {
  return `${numberFormatter.format(Math.round(Number(value || 0)))}원`;
}

function formatMan(value) {
  const amount = Math.round(Number(value || 0));
  const eok = Math.floor(amount / 100000000);
  const man = (amount % 100000000) / 10000;
  const manText = Number.isInteger(man) ? numberFormatter.format(man) : man.toLocaleString("ko-KR", { maximumFractionDigits: 1 });
  if (eok > 0 && man > 0) return `${eok}억 ${manText}만원`;
  if (eok > 0) return `${eok}억원`;
  if (amount === 0) return "0원";
  return `${manText}만원`;
}

function formatDelta(value) {
  if (value === 0) return "차이 없음";
  return `${value > 0 ? "+" : "−"}${formatMan(Math.abs(value))}`;
}

function formatDateKo(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

/* ── DOM 헬퍼 ───────────────────────────────────────── */

function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  if (options.attrs) Object.entries(options.attrs).forEach(([k, v]) => node.setAttribute(k, v));
  children.forEach((child) => child && node.appendChild(child));
  return node;
}

function setText(id, text) {
  const node = $(id);
  if (node) node.textContent = text;
}

function show(id, visible) {
  const node = $(id);
  if (node) node.hidden = !visible;
}

/* ── 입력 ──────────────────────────────────────────── */

const INPUT_IDS = {
  order: "bsm-birth-order",
  tier: "bsm-region-tier",
  preferred: "bsm-preferred",
  care: "bsm-care-mode",
  period: "bsm-period",
};

function readForm() {
  const parsed = parseBirthDate($("bsm-birth-date")?.value, config.birthDateRange);
  return {
    parsed,
    state: {
      birthDate: parsed.value,
      order: Number($(INPUT_IDS.order).value),
      tier: $(INPUT_IDS.tier).value,
      preferred: $(INPUT_IDS.preferred).value,
      care: $(INPUT_IDS.care).value,
      period: Number($(INPUT_IDS.period).value),
    },
  };
}

function writeForm(state) {
  $("bsm-birth-date").value = state.birthDate || "";
  Object.entries(INPUT_IDS).forEach(([key, id]) => {
    $(id).value = String(state[key]);
  });
}

/* ── 렌더 ──────────────────────────────────────────── */

function renderBanner(result, state) {
  const banner = $("bsm-system-banner");
  banner.hidden = false;
  if (result.system === "current") {
    setText("bsm-system-label", `${formatDateKo(state.birthDate)} 출생`);
    setText("bsm-system-title", "첫만남이용권·부모급여·아동수당을 받습니다");
    setText("bsm-system-desc", "2026년 금액이 두 돌까지 그대로 이어진다고 보고 계산했습니다.");
  } else {
    setText("bsm-system-label", `${formatDateKo(state.birthDate)} 출생`);
    setText("bsm-system-title", "아이맞이지원금·아동기본수당을 받을 예정입니다");
    setText("bsm-system-desc", "예산은 확정됐고 법안은 본회의 의결을 남겨 두고 있습니다. 새 급여는 2027년 7월부터 나옵니다.");
  }
}

function renderKpis(result, state) {
  const reform = result.system === "reform2027";
  setText("bsm-r-birth-support", formatMan(result.birthSupport));
  setText("bsm-r-birth-support-sub", reform ? "현금, 1년 동안 네 번에 나눠 지급" : "국민행복카드 바우처, 한 번");

  const m = result.monthly;
  setText("bsm-r-monthly", m.m0to11 === m.m12to23 ? `월 ${formatMan(m.m0to11)}` : `월 ${formatMan(m.m0to11)} → ${formatMan(m.m12to23)}`);
  setText("bsm-r-monthly-sub", m.m0to11 === m.m12to23 ? "0~23개월 동일" : "0~11개월 → 12~23개월");

  setText("bsm-r-12m", formatMan(result.total12));
  setText("bsm-r-24m", formatMan(result.total24));

  const early = result.advance;
  show("bsm-r-advance", Boolean(early));
  if (early) {
    setText("bsm-r-advance", `6월까지 ${early.months}개월은 첫만남이용권·부모급여·아동수당으로 약 ${formatMan(early.paid)}을 먼저 받고, 7월부터 두 돌까지 나머지 약 ${formatMan(early.rest24)}을 받습니다(추정).`);
  }

  const hint = $("bsm-r-preferred-hint");
  if (reform && state.preferred === "unknown" && result.preferredVariant) {
    const v = result.preferredVariant;
    hint.textContent = `위 금액은 일반지역 기준입니다. 우대지역이면 첫 1년 ${formatMan(v.total12 - result.total12)}, 두 돌까지 ${formatMan(v.total24 - result.total24)}을 더 받습니다.`;
    hint.hidden = false;
  } else {
    hint.hidden = true;
  }

  if (state.period === config.longTermMonths) {
    const long = calculateLongTerm(config, state);
    setText("bsm-r-long", formatMan(long.totalPeriod));
    show("bsm-long-panel", true);
  } else {
    show("bsm-long-panel", false);
  }
}

function breakdownCard(label, value, note) {
  return el("article", { className: "bsm-breakdown-card" }, [
    el("span", { text: label }),
    el("strong", { text: value }),
    el("small", { text: note }),
  ]);
}

function renderBreakdown(result, state) {
  const container = $("bsm-breakdown");
  container.replaceChildren();
  const items = result.byItem24;
  const cards = [];
  if (result.system === "current") {
    const daycareNote = state.care === "home" ? "0세 월 100만 · 1세 월 50만원" : "어린이집에 다니는 달은 보육료를 뺀 금액";
    cards.push(breakdownCard("첫만남이용권", formatMan(items.firstMeeting), "국민행복카드 바우처"));
    cards.push(breakdownCard("부모급여 합계", formatMan(items.parentBenefit), daycareNote));
    cards.push(breakdownCard("아동수당 합계", formatMan(items.childAllowance), `${TIER_LABEL[state.tier]} 월 ${formatMan(config.current.childAllowance[state.tier].amount)}`));
  } else {
    const r = config.reform2027;
    cards.push(breakdownCard("아이맞이지원금", formatMan(r.welcomeGrant[state.order].amount), "현금, 네 번에 나눠 지급"));
    if (state.preferred === "yes") {
      cards.push(breakdownCard("우대지역 추가", formatMan(r.welcomeGrantPreferredAddon.amount), "아이맞이지원금 추가분"));
    } else if (state.preferred === "unknown") {
      cards.push(breakdownCard("우대지역 추가", "미반영", "우대지역이면 +500만원"));
    }
    cards.push(breakdownCard(
      "아동기본수당 합계",
      formatMan(items.childBasicAllowance),
      result.preferred ? "우대지역 월 30만원" : "월 20만원 · 현금 10만 + 지역사랑상품권 10만",
    ));
    cards.push(breakdownCard(
      "가정보육 추가 합계",
      formatMan(items.homeCare || 0),
      state.care === "daycare" ? "어린이집 이용 시 미지급" : "집에서 돌보는 달마다 30만원",
    ));
  }
  cards.forEach((card) => container.appendChild(card));
  setText("bsm-breakdown-note", "두 돌까지(24개월) 기준 항목별 합계입니다.");
}

function renderCompareSystem(result, state) {
  const body = $("bsm-compare-system-body");
  body.replaceChildren();
  const opposite = calculateOpposite(config, state);
  const isCurrent = result.system === "current";
  const currentRes = isCurrent ? result : opposite;
  const reformRes = isCurrent ? opposite : result;
  const d12 = reformRes.total12 - currentRes.total12;
  const d24 = reformRes.total24 - currentRes.total24;

  const table = el("table", { className: "result-table bsm-compare-table" }, [
    el("thead", {}, [el("tr", {}, [
      el("th", { text: "구분", attrs: { scope: "col" } }),
      el("th", { text: "2026년생", attrs: { scope: "col" } }),
      el("th", { text: "2027년생", attrs: { scope: "col" } }),
      el("th", { text: "차이", attrs: { scope: "col" } }),
    ])]),
    el("tbody", {}, [
      el("tr", {}, [el("th", { text: "첫 1년", attrs: { scope: "row" } }), el("td", { text: formatMan(currentRes.total12) }), el("td", { text: formatMan(reformRes.total12) }), el("td", { className: "bsm-compare-card__delta", text: formatDelta(d12) })]),
      el("tr", {}, [el("th", { text: "두 돌까지", attrs: { scope: "row" } }), el("td", { text: formatMan(currentRes.total24) }), el("td", { text: formatMan(reformRes.total24) }), el("td", { className: "bsm-compare-card__delta", text: formatDelta(d24) })]),
    ]),
  ]);
  body.appendChild(el("div", { className: "table-wrap" }, [table]));

  const prefNote = state.preferred === "unknown" ? " 2027년생은 일반지역 금액입니다." : "";
  body.appendChild(el("p", {
    className: "bsm-compare-summary",
    text: `${ORDER_LABEL[state.order]}, ${CARE_LABEL[state.care]} 기준 예상액입니다.${prefNote}`,
  }));
}

function renderComparePreferred(result) {
  const panel = $("bsm-compare-preferred");
  if (result.system !== "reform2027" || !result.preferredVariant) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const body = $("bsm-compare-preferred-body");
  body.replaceChildren();
  const base = result.preferred ? result.preferredVariant : result;
  const pref = result.preferred ? result : result.preferredVariant;
  const table = el("table", { className: "result-table bsm-compare-table" }, [
    el("thead", {}, [el("tr", {}, [
      el("th", { text: "구분", attrs: { scope: "col" } }),
      el("th", { text: "일반지역", attrs: { scope: "col" } }),
      el("th", { text: "우대지역", attrs: { scope: "col" } }),
      el("th", { text: "차이", attrs: { scope: "col" } }),
    ])]),
    el("tbody", {}, [
      el("tr", {}, [el("th", { text: "출생 직후", attrs: { scope: "row" } }), el("td", { text: formatMan(base.birthSupport) }), el("td", { text: formatMan(pref.birthSupport) }), el("td", { className: "bsm-compare-card__delta", text: formatDelta(pref.birthSupport - base.birthSupport) })]),
      el("tr", {}, [el("th", { text: "첫 1년", attrs: { scope: "row" } }), el("td", { text: formatMan(base.total12) }), el("td", { text: formatMan(pref.total12) }), el("td", { className: "bsm-compare-card__delta", text: formatDelta(pref.total12 - base.total12) })]),
      el("tr", {}, [el("th", { text: "두 돌까지", attrs: { scope: "row" } }), el("td", { text: formatMan(base.total24) }), el("td", { text: formatMan(pref.total24) }), el("td", { className: "bsm-compare-card__delta", text: formatDelta(pref.total24 - base.total24) })]),
    ]),
  ]);
  body.appendChild(el("div", { className: "table-wrap" }, [table]));
  body.appendChild(el("p", { className: "bsm-compare-summary", text: "우대지역은 아이맞이지원금 500만원과 아동기본수당 월 10만원을 더 받습니다." }));
}

function itemKeys(system) {
  return system === "current" ? ["firstMeeting", "parentBenefit", "childAllowance"] : ["welcomeGrant", "childBasicAllowance", "homeCare"];
}

function renderTimelineTable(result) {
  const keys = itemKeys(result.system);
  const head = $("bsm-timeline-head");
  head.replaceChildren(el("tr", {}, [
    el("th", { text: "개월", attrs: { scope: "col" } }),
    ...keys.map((key) => el("th", { text: ITEM_LABEL[key], attrs: { scope: "col" } })),
    el("th", { text: "월 합계", attrs: { scope: "col" } }),
  ]));
  const body = $("bsm-timeline-table-body");
  body.replaceChildren();
  const long = result.rows.length > 24;
  if (!long) {
    result.rows.forEach((row) => {
      body.appendChild(el("tr", {}, [
        el("td", { text: `${row.month}개월` }),
        ...keys.map((key) => el("td", { text: formatWon(row.items[key]) })),
        el("td", { text: formatWon(row.total) }),
      ]));
    });
    return;
  }
  for (let year = 0; year * 12 < result.rows.length; year += 1) {
    const slice = result.rows.slice(year * 12, year * 12 + 12);
    const sum = (key) => slice.reduce((acc, row) => acc + row.items[key], 0);
    body.appendChild(el("tr", {}, [
      el("td", { text: `만 ${year}세 (12개월 합계)` }),
      ...keys.map((key) => el("td", { text: formatWon(sum(key)) })),
      el("td", { text: formatWon(slice.reduce((acc, row) => acc + row.total, 0)) }),
    ]));
  }
}

let timelineChart = null;
let chartSystem = null;

function renderTimelineChart(result) {
  const canvas = $("bsm-timeline-chart");
  const wrap = $("bsm-timeline-chart-wrap");
  if (!canvas || !window.Chart) {
    if (wrap) wrap.hidden = true;
    return;
  }
  const keys = itemKeys(result.system);
  const labels = result.rows.map((row) => `${row.month}개월`);
  const datasets = keys.map((key) => ({
    label: ITEM_LABEL[key],
    data: result.rows.map((row) => row.items[key]),
    backgroundColor: ITEM_COLOR[key],
    borderWidth: 0,
  }));

  if (timelineChart && chartSystem === result.system && timelineChart.data.labels.length === labels.length) {
    timelineChart.data.labels = labels;
    timelineChart.data.datasets.forEach((dataset, index) => {
      dataset.data = datasets[index].data;
    });
    timelineChart.update("none");
    return;
  }
  if (timelineChart) timelineChart.destroy();
  chartSystem = result.system;

  const baseOpts = buildDefaultOptions();
  timelineChart = new window.Chart(canvas, {
    type: "bar",
    data: { labels, datasets },
    options: {
      ...baseOpts,
      maintainAspectRatio: false,
      scales: {
        x: {
          stacked: true,
          grid: { color: "rgba(0,0,0,0.04)" },
          ticks: { font: { size: 9 }, maxRotation: 0, autoSkip: true, maxTicksLimit: labels.length > 24 ? 13 : 12 },
        },
        y: {
          stacked: true,
          ticks: { callback: (v) => formatKRW(v), font: { size: 10 } },
          grid: { color: "rgba(0,0,0,0.05)" },
        },
      },
      plugins: {
        ...baseOpts.plugins,
        legend: { display: true, position: "top", labels: { font: { size: 11 }, boxWidth: 12, padding: 12 } },
        tooltip: {
          ...baseOpts.plugins.tooltip,
          callbacks: { label: (c) => ` ${c.dataset.label}: ${formatKRW(c.raw)}` },
        },
      },
    },
  });
}

function renderChecklist(result, birthDate) {
  const container = $("bsm-checklist");
  container.replaceChildren();
  const automatic = result && birthDate >= "2027-01-21";
  const items = [
    automatic
      ? { title: "출생신고와 지급 계좌 확인", detail: "2027년 1월 21일 이후 태어난 아이는 아동수당·부모급여·첫만남이용권을 따로 신청하지 않아도 됩니다. 계좌 확인 방법은 출생신고 때 안내받으세요." }
      : { title: "출생 후 60일 안에 신청", detail: "아동수당과 부모급여는 60일 안에 신청해야 태어난 달부터 받습니다. 정부24 행복출산 서비스나 주민센터에서 출생신고와 함께 신청하세요." },
    { title: "지자체 지원금은 따로 신청", detail: "시·군·구 출산지원금은 거주 기간과 신청 기한이 지역마다 다릅니다. 출생신고를 하면서 주민센터에 물어보세요." },
  ];
  if (result?.advance) items.push({ title: "상반기에 받은 금액 적어 두기", detail: "7월 이후 정산 금액을 확인할 수 있도록 첫만남이용권·부모급여·아동수당으로 받은 금액을 기록해 두세요." });
  items.forEach((item) => {
    container.appendChild(el("article", { className: "bsm-checklist-card" }, [
      el("strong", { text: item.title }),
      el("p", { text: item.detail }),
    ]));
  });
}

/* ── URL ───────────────────────────────────────────── */

function syncUrl(state) {
  const params = new URLSearchParams(pageAddress.search);
  LEGACY_KEYS.forEach((key) => params.delete(key));
  params.delete("bd");
  Object.entries(serializeState(state)).forEach(([key, value]) => params.set(key, value));
  const query = params.toString();
  pageAddress.replace(`${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
}

function showUrlNotice(notices) {
  const messages = [];
  if (notices.includes("invalid") || notices.includes("invalidDate")) messages.push("공유 링크의 일부 값이 올바르지 않아 기본값으로 바꿨습니다.");
  if (notices.includes("legacyMonths")) messages.push("95개월 기간은 장기 참고(만 13세 미만)로 바뀌어 두 돌 기준으로 표시합니다.");
  const node = $("bsm-url-notice");
  node.textContent = messages.join(" ");
  node.hidden = messages.length === 0;
}

/* ── 메인 ──────────────────────────────────────────── */

function render() {
  const { parsed, state } = readForm();
  const dateInput = $("bsm-birth-date");
  const errorNode = $("bsm-input-error");

  if (configError) {
    errorNode.textContent = "기준 데이터를 불러오지 못했습니다. 잠시 후 다시 시도하세요.";
    errorNode.hidden = false;
    return;
  }

  syncUrl(state);
  const valid = parsed.status === "valid";
  dateInput.setAttribute("aria-invalid", parsed.status === "invalid" || parsed.status === "outOfRange" ? "true" : "false");
  errorNode.hidden = parsed.status === "valid" || parsed.status === "empty";
  if (parsed.status === "invalid") errorNode.textContent = "날짜 형식이 올바르지 않습니다.";
  if (parsed.status === "outOfRange") errorNode.textContent = "2026년 1월 1일부터 2028년 12월 31일 사이 날짜만 계산할 수 있습니다.";

  show("bsm-empty-state", parsed.status === "empty");
  const result = valid ? calculate(config, state) : null;
  show("bsm-result", valid);
  show("bsm-timeline-panel", valid);
  if (!valid) {
    $("bsm-system-banner").hidden = true;
    renderChecklist(null);
    return;
  }

  renderBanner(result, state);
  renderChecklist(result, state.birthDate);
  renderKpis(result, state);
  renderBreakdown(result, state);
  renderCompareSystem(result, state);
  renderComparePreferred(result);
  renderTimelineTable(result);
  renderTimelineChart(result);
  setText("bsm-timeline-note", result.rows.length > 24 ? "장기 참고 구간은 만 나이별 12개월 합계로 보여줍니다(추정)." : result.advance ? "7월 전 급여도 새 기준으로 나타낸 금액입니다." : "일시금과 매월 받는 금액을 나눠 봅니다.");
}

function flashButton(button, label) {
  if (!button) return;
  const original = button.textContent;
  button.textContent = label;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1600);
}

function init() {
  if (!configError) {
    const { state, notices } = parseUrlState(
      new URLSearchParams(pageAddress.search),
      config,
    );
    writeForm(state);
    showUrlNotice(notices);
  }

  ["bsm-birth-date", ...Object.values(INPUT_IDS)].forEach((id) => {
    const node = $(id);
    node?.addEventListener("input", render);
    node?.addEventListener("change", render);
  });

  $("bsm-reset-btn")?.addEventListener("click", () => {
    writeForm(DEFAULT_STATE);
    showUrlNotice([]);
    render();
    flashButton($("bsm-reset-btn"), "초기화됨");
  });

  $("bsm-copy-link-btn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pageAddress.href);
      flashButton($("bsm-copy-link-btn"), "링크 복사됨");
    } catch {
      flashButton($("bsm-copy-link-btn"), "복사 실패");
    }
  });

  render();
}

init();
