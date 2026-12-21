/**
 * negotiation.js — 이직 계산기 (전용 ES 모듈)
 */
import { renderGapBar } from "./gap-bar.js";
import { readParam, writeParams } from "./url-state.js";
import { estimateSalaryForYear } from "./salary-year-core.js?v=20261207";

const $ = (id) => document.getElementById(id);
const setText = (id, val) => { const el = $(id); if (el) el.textContent = val; };

// ── 포맷 헬퍼 ─────────────────────────────────────────────────────────────────
function formatWon(value) {
  return `${new Intl.NumberFormat("ko-KR").format(Math.round(Number(value || 0)))}원`;
}

function formatKoreanAmount(value) {
  const amount = Math.round(Number(value || 0));
  const eok = Math.floor(amount / 100_000_000);
  const man = Math.floor((amount % 100_000_000) / 10_000);
  if (eok > 0 && man > 0) return `${eok}억 ${new Intl.NumberFormat("ko-KR").format(man)}만원`;
  if (eok > 0) return `${eok}억원`;
  return `${new Intl.NumberFormat("ko-KR").format(man)}만원`;
}

// ── 세후 추정 ─────────────────────────────────────────────────────────────────
// 연봉 실수령액 계산기(salary.js)와 같은 계산식·기준 연도를 쓴다. 두 계산기의 금액이 어긋나지 않게 여기서 따로 계산하지 않는다.
const { rules } = JSON.parse($("salaryYearConfig").textContent);
const thisYear = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Seoul" }).format() === "2026" ? "2026" : "2027";

/** 2027년 보험료 규칙으로 계산할 수 없는 아주 적은 연봉은 2026년 식으로 추정한다. */
const estimateNet = (annual) => estimateSalaryForYear(annual, thisYear, rules) ?? estimateSalaryForYear(annual, "2026", rules);

// ── 슬라이더 동기화 ───────────────────────────────────────────────────────────
function syncSlider(inputId, sliderId) {
  const input  = $(inputId);
  const slider = $(sliderId);
  if (!input || !slider) return;
  const clamped = Math.min(Math.max(Math.round(Number(input.value) || 0), 20_000_000), 300_000_000);
  slider.value = clamped;
}

// ── 입력값 ───────────────────────────────────────────────────────────────────
/** 0보다 큰 연봉만 쓴다. 빈 칸·0원·음수는 null. */
function readAnnual(id) {
  const value = Number($(id)?.value);
  return Number.isFinite(value) && value > 0 ? value : null;
}

// ── 힌트 ─────────────────────────────────────────────────────────────────────
function updateHints() {
  [
    ["negCurrentAnnual", "negCurrentAnnualHint"],
    ["negTargetAnnual",  "negTargetAnnualHint"],
  ].forEach(([iid, hid]) => {
    const annual = readAnnual(iid);
    setText(hid, annual === null ? "연봉을 입력하세요" : formatKoreanAmount(annual));
    $(iid)?.setAttribute("aria-invalid", String(annual === null));
  });
}

// ── 방향 문구 ────────────────────────────────────────────────────────────────
/** 늘면 up, 줄면 down, 같으면 same 문구를 고른다. */
const byDirection = (diff, up, down, same) => (diff > 0 ? up : diff < 0 ? down : same);

/** 부호를 붙인 차이. 화면에 0으로 보이면 "차이 없음". */
function formatDiff(diff, format = formatWon) {
  const text = format(Math.abs(diff));
  return text === format(0) ? "차이 없음" : `${diff > 0 ? "+" : "−"}${text}`;
}

function setCard(id, label, value) {
  const el = $(id);
  if (!el) return;
  el.textContent = value;
  if (el.previousElementSibling) el.previousElementSibling.textContent = label;
}

/** 0원이거나 빈 칸일 때만 안내한다. */
function getNotice(currentAnnual, targetAnnual) {
  const missing = [currentAnnual === null && "현재 연봉", targetAnnual === null && "목표 연봉"].filter(Boolean);
  return missing.length ? `${missing.join("과 ")}을 0원보다 크게 입력하면 차이를 계산합니다.` : "";
}

// ── 렌더 ─────────────────────────────────────────────────────────────────────
function renderNegotiation() {
  const currentAnnual = readAnnual("negCurrentAnnual");
  const targetAnnual  = readAnnual("negTargetAnnual");
  const currentInfo   = currentAnnual === null ? null : estimateNet(currentAnnual);
  const targetInfo    = targetAnnual  === null ? null : estimateNet(targetAnnual);
  const ready         = Boolean(currentInfo && targetInfo);

  const raise     = ready ? targetAnnual - currentAnnual : 0;
  const raisePct  = ready ? (raise / currentAnnual) * 100 : 0;
  const grossDiff = ready ? targetInfo.monthlyGross - currentInfo.monthlyGross : 0;
  const netDiff   = ready ? Math.round(targetInfo.monthlyNet - currentInfo.monthlyNet) : 0;

  // SummaryCards (기존 ID 유지): 방향은 이름에, 값은 크기만 적는다
  const cardValue = (diff, format) => (!ready ? "-" : diff === 0 ? "차이 없음" : format(Math.abs(diff)));
  const formatPct = (value) => `${value.toFixed(1)}%`;
  setCard("negRaiseAmount", byDirection(raise, "연봉 인상액", "연봉 감소액", "연봉 차이"), cardValue(raise, formatWon));
  setCard("negRaisePct", byDirection(raise, "연봉 인상률", "연봉 감소율", "연봉 변동률"), ready ? formatPct(Math.abs(raisePct)) : "-");
  setCard("negMonthlyGrossIncrease", byDirection(raise, "월 세전 증가", "월 세전 감소", "월 세전 차이"), cardValue(grossDiff, formatWon));

  // 핵심 결과: 방향은 제목에, 금액은 크게
  setText("negNetLabel", byDirection(netDiff, "매달 더 들어오는 돈", "매달 덜 들어오는 돈", "월 실수령 차이"));
  setText("negMonthlyNetIncrease", cardValue(netDiff, formatWon));
  $("negMonthlyNetIncrease")?.classList.toggle("is-gain", netDiff > 0);
  setText("negNotice", getNotice(currentAnnual, targetAnnual));

  // 입력이 없는 쪽은 null로 넘겨 막대 대신 "자료 없음"이 나오게 한다
  const currentNet = currentInfo?.monthlyNet ?? null;
  const targetNet  = targetInfo?.monthlyNet ?? null;
  const bar = { base: currentNet, max: Math.max(currentNet ?? 0, targetNet ?? 0), format: formatWon };
  renderGapBar($("negCurrentBar"), { ...bar, label: "현재 월 실수령", value: currentNet, isBase: true });
  renderGapBar($("negTargetBar"), { ...bar, label: "목표 월 실수령", value: targetNet });

  // 상세 테이블: 항목 / 현재 / 목표 / 차이
  const cell = (value, format = formatWon) => (value === null || value === undefined ? "-" : format(value));
  const raiseNote = raise === 0 ? "" : `<small>${raise > 0 ? "+" : "−"}${formatPct(Math.abs(raisePct))}</small>`;
  // 표에 보이는 두 비율의 차이와 맞도록 반올림한 값끼리 뺀다
  const rateDiff = ready ? Number(targetInfo.netRate.toFixed(1)) - Number(currentInfo.netRate.toFixed(1)) : 0;
  const rows = [
    ["연봉", cell(currentAnnual), cell(targetAnnual), formatDiff(raise) + raiseNote],
    ["월 세전", cell(currentInfo?.monthlyGross), cell(targetInfo?.monthlyGross), formatDiff(grossDiff)],
    ["월 실수령(추정)", cell(currentNet), cell(targetNet), formatDiff(netDiff)],
    ["실수령률(추정)", cell(currentInfo?.netRate, formatPct), cell(targetInfo?.netRate, formatPct), formatDiff(rateDiff, (v) => `${v.toFixed(1)}%p`)],
  ];
  const table = $("negotiationTable");
  if (table) {
    table.innerHTML = rows
      .map(([label, current, target, diff]) =>
        `<tr role="row"><th scope="row" role="rowheader">${label}</th>${[current, target, ready ? diff : "-"]
          .map((value) => `<td role="cell">${value}</td>`)
          .join("")}</tr>`)
      .join("");
  }

  // 슬라이더 반영
  syncSlider("negCurrentAnnual", "negCurrentAnnualSlider");
  syncSlider("negTargetAnnual",  "negTargetAnnualSlider");

  // URL 상태 저장 (빈 칸은 0)
  writeParams({
    cur: Number($("negCurrentAnnual")?.value || 0),
    tgt: Number($("negTargetAnnual")?.value || 0),
  });
}

// ── 이벤트 바인딩 ─────────────────────────────────────────────────────────────
// 텍스트 input → slider
["negCurrentAnnual", "negTargetAnnual"].forEach((id) => {
  $(id)?.addEventListener("input", () => {
    syncSlider(id, `${id}Slider`);
    updateHints();
    renderNegotiation();
  });
});

// slider → 텍스트 input
[
  ["negCurrentAnnualSlider", "negCurrentAnnual"],
  ["negTargetAnnualSlider",  "negTargetAnnual"],
].forEach(([sliderId, inputId]) => {
  $(sliderId)?.addEventListener("input", () => {
    const slider = $(sliderId);
    const input  = $(inputId);
    if (input  && slider) input.value   = slider.value;
    updateHints();
    renderNegotiation();
  });
});

// 빠른 선택: 현재 연봉에 인상률을 더해 목표 연봉을 채운다 (만원 단위)
document.querySelectorAll("[data-neg-raise]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const current = Number($("negCurrentAnnual")?.value || 0);
    const target = $("negTargetAnnual");
    if (!target || current <= 0) return;
    target.value = Math.round((current * (1 + Number(btn.dataset.negRaise) / 100)) / 10_000) * 10_000;
    updateHints();
    renderNegotiation();
  });
});

// ── 리셋 / 링크 복사 ─────────────────────────────────────────────────────────
function flashButton(btn, label) {
  if (!btn) return;
  const orig = btn.textContent;
  btn.textContent = label;
  setTimeout(() => { btn.textContent = orig; }, 1600);
}

$("resetNegotiationBtn")?.addEventListener("click", () => {
  document.querySelectorAll(".calculator-page input").forEach((input) => {
    if (input.type === "checkbox") input.checked = input.defaultChecked;
    else if (input.type !== "range") input.value = input.defaultValue;
  });
  updateHints();
  renderNegotiation();
  flashButton($("resetNegotiationBtn"), "초기화됨");
});

$("copyNegotiationLinkBtn")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    flashButton($("copyNegotiationLinkBtn"), "링크 복사됨");
  } catch {
    flashButton($("copyNegotiationLinkBtn"), "복사 실패");
  }
});

// ── URL 파라미터에서 초기값 복원 ─────────────────────────────────────────────
(function restoreFromUrl() {
  const cur = readParam("cur", "");
  const tgt = readParam("tgt", "");
  if (cur) { const el = $("negCurrentAnnual"); if (el) el.value = cur; }
  if (tgt) { const el = $("negTargetAnnual");  if (el) el.value = tgt; }
})();

// ── 초기 실행 ─────────────────────────────────────────────────────────────────
updateHints();
renderNegotiation();
