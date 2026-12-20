/**
 * retirement.js — 퇴직금 계산기 (전용 ES 모듈)
 */
import { readParam, readBool, writeParams } from "./url-state.js";
import { estimateRetirementPay } from "./payroll-estimate-2026-core.js?v=20261207";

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

// ── 슬라이더 동기화 ───────────────────────────────────────────────────────────
function syncAnnualSlider() {
  const input  = $("retirementAnnualSalary");
  const slider = $("retirementAnnualSlider");
  if (!input || !slider) return;
  const clamped = Math.min(Math.max(Math.round(Number(input.value) || 0), 20_000_000), 300_000_000);
  slider.value = clamped;
}

function syncYearsSlider() {
  const input  = $("yearsOfService");
  const slider = $("yearsOfServiceSlider");
  if (!input || !slider) return;
  const clamped = Math.min(Math.max(Number(input.value) || 0, 1), 40);
  slider.value = clamped;
}

// ── 힌트 ─────────────────────────────────────────────────────────────────────
function updateHints() {
  [
    ["retirementAnnualSalary", "retirementAnnualSalaryHint"],
    ["retirementBonus",        "retirementBonusHint"],
    ["retirementLeavePay",     "retirementLeavePayHint"],
  ].forEach(([iid, hid]) => {
    const input = $(iid); const hint = $(hid);
    if (input && hint) hint.textContent = formatKoreanAmount(input.value);
  });
}

// ── 렌더 ─────────────────────────────────────────────────────────────────────
function renderRetirement() {
  const annualSalary   = Number($("retirementAnnualSalary")?.value || 0);
  const yearsOfService = Number($("yearsOfService")?.value         || 0);
  const bonus          = Number($("retirementBonus")?.value        || 0);
  const leavePay       = Number($("retirementLeavePay")?.value     || 0);
  const includeBonus   = $("retirementIncludeBonus")?.checked ?? true;

  const result          = estimateRetirementPay({ annualSalary, years: yearsOfService, bonus, leavePay, includeBonus });
  const avgMonthlyWage  = result.avgMonthlyWage;
  const retirementGross = result.gross;
  const estimatedTax    = result.totalTax;
  const retirementNet   = result.net;
  const tax             = result.tax;

  // 핵심 결과
  setText("retirementNet", formatWon(retirementNet));
  const notice = $("retirementNotice");
  if (notice) {
    notice.hidden = Boolean(tax);
    notice.textContent = tax ? "" : "근속 1년 미만은 법정 퇴직금 지급 대상이 아닐 수 있습니다.";
  }

  // 구성 막대: 세전 퇴직금 가운데 실제로 받는 비율
  const netShare = retirementGross > 0 ? (retirementNet / retirementGross) * 100 : 0;
  const share = (pct) => (retirementGross > 0 ? ` (${pct.toFixed(1)}%)` : "");
  const bar = $("retirementNetBar");
  if (bar) {
    bar.style.width = `${netShare}%`;
    bar.parentElement.hidden = retirementGross <= 0;
  }
  setText("retirementNetLegend", formatWon(retirementNet) + share(netShare));
  setText("retirementTaxLegend", formatWon(estimatedTax) + share(100 - netShare));

  // 계산 과정
  setText("retirementAvgMonthlyWage", formatWon(avgMonthlyWage));
  setText("retirementYears",          `× ${yearsOfService}년`);
  setText("retirementGross",          formatWon(retirementGross));
  setText("retirementTax",            `− ${formatWon(estimatedTax)}`);
  setText("retirementNetStep",        formatWon(retirementNet));

  // 상세 테이블
  const rows = [
    ["월 기본 급여",          annualSalary / 12],
    ["월 보너스 반영분",      includeBonus ? bonus / 12 : 0],
    ["월 연차수당 반영분",    leavePay / 12],
    ["1개월분 평균임금 추정", avgMonthlyWage],
    ["근속연수",              `${yearsOfService}년`],
    ["퇴직금 세전",           retirementGross],
  ];
  if (tax) {
    rows.push(
      ["세법상 근속연수 (1년 미만 올림)", `${tax.years}년`],
      ["① 근속연수공제",                 tax.serviceDeduction],
      ["② 환산급여 ((퇴직금−①)×12÷근속연수)", tax.convertedIncome],
      ["③ 환산급여공제",                 tax.convertedDeduction],
      ["④ 과세표준 (②−③)",              tax.taxBase],
      ["퇴직소득세 (④×세율 ×근속연수÷12)", tax.incomeTax],
      ["지방소득세 (10%)",               tax.localTax],
    );
  } else {
    rows.push(["안내", "근속 1년 미만은 법정 퇴직금 지급 대상이 아닐 수 있습니다"]);
  }
  rows.push(
    ["세금 합계",   estimatedTax],
    ["실효세율",    `${result.effectiveTaxRate.toFixed(2)}%`],
    ["퇴직금 세후", retirementNet],
  );
  const table = $("retirementTable");
  if (table) {
    table.innerHTML = rows.map(([label, value]) => {
      const display = typeof value === "string" ? value : formatWon(value);
      return `<tr><td>${label}</td><td>${display}</td></tr>`;
    }).join("");
  }

  // 슬라이더 반영
  syncAnnualSlider();
  syncYearsSlider();

  // URL 상태 저장
  writeParams({
    sal: annualSalary,
    yrs: yearsOfService,
    bon: bonus,
    lv:  leavePay,
    ib:  includeBonus ? "1" : "0",
  });
}

// ── 이벤트 바인딩 ─────────────────────────────────────────────────────────────
// 연봉 text → slider
$("retirementAnnualSalary")?.addEventListener("input", () => {
  syncAnnualSlider(); updateHints(); renderRetirement();
});
// 연봉 slider → text
$("retirementAnnualSlider")?.addEventListener("input", () => {
  const slider = $("retirementAnnualSlider");
  const input  = $("retirementAnnualSalary");
  if (input && slider) input.value = slider.value;
  updateHints(); renderRetirement();
});

// 근속연수 text → slider
$("yearsOfService")?.addEventListener("input", () => {
  syncYearsSlider(); renderRetirement();
});
// 근속연수 slider → text
$("yearsOfServiceSlider")?.addEventListener("input", () => {
  const slider = $("yearsOfServiceSlider");
  const input  = $("yearsOfService");
  if (input && slider) input.value = slider.value;
  renderRetirement();
});

// 나머지 inputs
["retirementBonus", "retirementLeavePay"].forEach((id) => {
  $(id)?.addEventListener("input", () => { updateHints(); renderRetirement(); });
});
$("retirementIncludeBonus")?.addEventListener("change", renderRetirement);

// ── 리셋 / 링크 복사 ─────────────────────────────────────────────────────────
function flashButton(btn, label) {
  if (!btn) return;
  const orig = btn.textContent;
  btn.textContent = label;
  setTimeout(() => { btn.textContent = orig; }, 1600);
}

$("resetRetirementBtn")?.addEventListener("click", () => {
  document.querySelectorAll(".calculator-page input").forEach((input) => {
    if (input.type === "checkbox") input.checked = input.defaultChecked;
    else if (input.type !== "range") input.value = input.defaultValue;
  });
  updateHints(); renderRetirement();
  flashButton($("resetRetirementBtn"), "초기화됨");
});

$("copyRetirementLinkBtn")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    flashButton($("copyRetirementLinkBtn"), "링크 복사됨");
  } catch {
    flashButton($("copyRetirementLinkBtn"), "복사 실패");
  }
});

// ── URL 파라미터에서 초기값 복원 ─────────────────────────────────────────────
(function restoreFromUrl() {
  const sal = readParam("sal", "");
  const yrs = readParam("yrs", "");
  const bon = readParam("bon", "");
  const lv  = readParam("lv",  "");
  const ib  = readParam("ib",  "");
  if (sal) { const el = $("retirementAnnualSalary"); if (el) el.value = sal; }
  if (yrs) { const el = $("yearsOfService");         if (el) el.value = yrs; }
  if (bon) { const el = $("retirementBonus");        if (el) el.value = bon; }
  if (lv)  { const el = $("retirementLeavePay");     if (el) el.value = lv; }
  if (ib !== "") { const el = $("retirementIncludeBonus"); if (el) el.checked = ib !== "0"; }
})();

// ── 초기 실행 ─────────────────────────────────────────────────────────────────
updateHints();
renderRetirement();
