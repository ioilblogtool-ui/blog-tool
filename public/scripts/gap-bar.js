/**
 * gap-bar.js — 차이 막대의 유일한 규칙.
 * 빌드(GapBar.astro)와 브라우저(계산기 스크립트)가 같은 함수를 쓴다.
 * 0 이상의 금액 두 개를 비교할 때만 쓴다. 음수가 나올 수 있는 손익에는 쓰지 않는다.
 */

const isNumber = (v) => typeof v === "number" && Number.isFinite(v);
const pct = (v) => Math.round(v * 10000) / 100;
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** 만원 단위 금액. 1만원 미만은 원 단위로 쓴다. */
export function formatManwon(value) {
  const amount = Math.round(Math.abs(value));
  const sign = value < 0 && amount > 0 ? "−" : "";
  const comma = (n) => n.toLocaleString("ko-KR");
  if (amount < 10_000) return `${sign}${comma(amount)}원`;
  const total = Math.round(amount / 10_000);
  const eok = Math.floor(total / 10_000);
  const man = total % 10_000;
  if (!eok) return `${sign}${comma(man)}만원`;
  return `${sign}${comma(eok)}억${man ? ` ${comma(man)}만` : ""}원`;
}

function warn(message) {
  const isLive = typeof location !== "undefined" && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!isLive) console.warn(`[gap-bar] ${message}`);
}

/**
 * 막대 너비(%)와 글자를 정한다.
 * @returns {{status: string, base: number, gap: number, kind: "none"|"gain"|"loss", valueText: string, diffText: string}}
 */
export function gapBarState({ value, base, max, isBase = false, format = formatManwon }) {
  const empty = { base: 0, gap: 0, kind: "none" };
  if (!isNumber(value)) return { ...empty, status: "missing", valueText: "자료 없음", diffText: "" };
  const valueText = format(value);
  if (!isNumber(base)) return { ...empty, status: "missing", valueText, diffText: "기준 자료 없음" };
  if (value < 0 || base < 0) {
    warn(`음수는 지원하지 않습니다: value=${value}, base=${base}`);
    return { ...empty, status: "negative", valueText, diffText: "" };
  }

  const larger = Math.max(value, base);
  const limit = isNumber(max) && max > 0 ? max : larger;
  if (larger > limit) warn(`max(${limit})보다 큰 값입니다: ${larger}`);
  const width = (v) => (limit > 0 ? pct(Math.min(v, limit) / limit) : 0);

  const diff = value - base;
  const basePart = width(Math.min(value, base));
  const diffText = isBase ? "" : diff === 0 ? "차이 없음" : `${diff > 0 ? "+" : "−"}${format(Math.abs(diff))}`;
  return {
    status: "ok",
    base: basePart,
    gap: Math.max(0, Math.round((width(larger) - basePart) * 100) / 100),
    kind: diff > 0 ? "gain" : diff < 0 ? "loss" : "none",
    valueText,
    diffText,
  };
}

/** 막대 한 줄. 금액은 항상 글자로 적고 막대는 보조 기술에서 숨긴다. */
export function gapBarHtml({ label, ...options }) {
  const s = gapBarState(options);
  const diff = s.diffText ? ` <span class="gap-bar__diff gap-bar__diff--${s.kind}">${escapeHtml(s.diffText)}</span>` : "";
  const track =
    s.status === "ok"
      ? `<div class="gap-bar__track" aria-hidden="true"><i class="gap-bar__base" style="width:${s.base}%"></i>${
          s.kind === "none" ? "" : `<i class="gap-bar__${s.kind}" style="width:${s.gap}%"></i>`
        }</div>`
      : "";
  return `<div class="gap-bar__head"><span class="gap-bar__label">${escapeHtml(label)}</span><span><strong class="gap-bar__value">${escapeHtml(s.valueText)}</strong>${diff}</span></div>${track}`;
}

/** 계산기에서 값이 바뀔 때 다시 그린다. */
export function renderGapBar(el, options) {
  if (el) el.innerHTML = gapBarHtml(options);
}
