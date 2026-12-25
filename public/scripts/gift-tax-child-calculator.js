// 자녀 증여세 계산기 — 클라이언트 스크립트
// 모든 수치는 참고용 추정값입니다. 실제 신고는 홈택스·세무 전문가를 통해 확인하세요.

import {
  ADULT_AGE, ADULT_BASIC_DEDUCTION, MINOR_BASIC_DEDUCTION,
  calcChildGiftTax, isBirthEligible, isMarriageEligible,
} from "./gift-tax-child-core.js?v=20261225";

// ── DOM 참조 ──────────────────────────────────────────────────────────────────
const ageInput            = document.getElementById("gtcAge");
const ageHint              = document.getElementById("gtcAgeHint");
const giftSlider           = document.getElementById("gtcGiftSlider");
const giftInput            = document.getElementById("gtcGiftInput");
const giftLabel            = document.getElementById("gtcGiftLabel");
const priorGiftInput       = document.getElementById("gtcPriorGiftInput");
const marriageToggle       = document.getElementById("gtcMarriageToggle");
const marriageDateField    = document.getElementById("gtcMarriageDateField");
const marriageDateInput    = document.getElementById("gtcMarriageDate");
const birthToggle          = document.getElementById("gtcBirthToggle");
const birthDateField       = document.getElementById("gtcBirthDateField");
const birthDateInput       = document.getElementById("gtcBirthDate");
const usedDeductionInput   = document.getElementById("gtcUsedDeductionInput");
const purposeSelect        = document.getElementById("gtcPurpose");

const elTotalDeduction     = document.getElementById("gtc-total-deduction");
const elTotalDeductionNote = document.getElementById("gtc-total-deduction-note");
const elTaxBase            = document.getElementById("gtc-tax-base");
const elTaxAmount          = document.getElementById("gtc-tax-amount");
const elTaxAmountNote      = document.getElementById("gtc-tax-amount-note");
const elBreakdown          = document.getElementById("gtc-breakdown-tbody");
const elResultDetail       = document.getElementById("gtc-result-detail");
const elResultSub          = document.getElementById("gtc-result-sub");

const resetBtn              = document.getElementById("resetGtcBtn");
const copyBtn               = document.getElementById("copyGtcLinkBtn");

// ── 유틸 ──────────────────────────────────────────────────────────────────────
function fmtBig(n) {
  if (n === 0) return "0원";
  const abs  = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  const eok  = Math.floor(abs / 100000000);
  const man  = Math.round((abs % 100000000) / 10000);
  if (eok > 0 && man > 0) return `${sign}${eok}억 ${man.toLocaleString("ko-KR")}만원`;
  if (eok > 0) return `${sign}${eok}억원`;
  return `${sign}${man.toLocaleString("ko-KR")}만원`;
}

// ── 레이블 업데이트 ───────────────────────────────────────────────────────────
function updateGiftLabel(manVal) {
  if (giftLabel) giftLabel.textContent = fmtBig(manVal * 10000);
}

function updateAgeHint(age) {
  if (!ageHint) return;
  ageHint.textContent = age < ADULT_AGE
    ? "19세 미만 → 미성년 기본공제 2,000만원 적용"
    : "19세 이상 → 성년 기본공제 5,000만원 적용";
}

function toggleConditionalField(field, checked) {
  if (field) field.hidden = !checked;
}

// ── 메인 계산 함수 ────────────────────────────────────────────────────────────
function calculate() {
  const age            = parseInt(ageInput.value, 10) || 0;
  const giftAmount      = (parseFloat(giftInput.value) || 0) * 10000;
  const priorGift       = (parseFloat(priorGiftInput.value) || 0) * 10000;
  const usedDeduction   = (parseFloat(usedDeductionInput.value) || 0) * 10000;

  const marriageChecked = marriageToggle.checked;
  const birthChecked    = birthToggle.checked;
  const marriageOk      = marriageChecked && isMarriageEligible(marriageDateInput.value);
  const birthOk         = birthChecked && isBirthEligible(birthDateInput.value);

  const r = calcChildGiftTax({ age, giftAmount, priorGift, eligible: marriageOk || birthOk, usedDeduction });
  const { taxBase, additionalApplied, basicApplied } = r;
  const totalDeduction = basicApplied + additionalApplied;
  const taxAmount = r.calculatedTax;
  const ageLabel = age < ADULT_AGE ? "미성년" : "성년";

  // ── KPI 카드 ──────────────────────────────────────────────────────────────
  elTotalDeduction.textContent = fmtBig(totalDeduction);
  elTotalDeductionNote.textContent = additionalApplied > 0
    ? `기본 ${fmtBig(basicApplied)} + 추가 ${fmtBig(additionalApplied)}`
    : `이번 증여에 쓰는 기본공제 (${ageLabel})`;

  elTaxBase.textContent = fmtBig(taxBase);
  elTaxAmount.textContent = fmtBig(Math.round(taxAmount));
  elTaxAmountNote.textContent = taxAmount > 0 ? `기한 내 신고 시 ${fmtBig(r.finalTax)} (3% 공제)` : "과세표준 기준 0원";

  // ── 공제 적용 내역 ────────────────────────────────────────────────────────
  const rows = [
    { label: "이번 증여금액", amount: giftAmount, note: "현재 증여할 금액" },
    { label: "이번에 쓰는 기본공제", amount: -basicApplied, note: `10년 한도 ${fmtBig(age < ADULT_AGE ? MINOR_BASIC_DEDUCTION : ADULT_BASIC_DEDUCTION)} (${ageLabel})` },
    { label: "혼인·출산 추가공제", amount: -additionalApplied, note: additionalApplied > 0 ? "요건 충족" : "미적용" },
    { label: "이전 증여분 과세표준", amount: r.priorBase, note: "최근 10년 증여 중 공제를 넘은 금액" },
  ];

  let html = rows.map((r) => {
    const isNeg = r.amount < 0;
    const display = isNeg
      ? `<span style="color:#CF1322">−${fmtBig(Math.abs(r.amount))}</span>`
      : fmtBig(r.amount);
    return `<tr>
      <td>${r.label}</td>
      <td>${display}</td>
      <td style="color:#888780;font-size:12px">${r.note}</td>
    </tr>`;
  }).join("");

  html += `<tr class="gtc-row--total">
    <td><strong>과세표준</strong></td>
    <td><strong>${fmtBig(taxBase)}</strong></td>
    <td style="color:#0F6E56;font-size:12px">이번 증여 − 공제 + 이전 증여분</td>
  </tr>`;
  if (r.priorTax > 0) {
    html += `<tr><td>산출세액</td><td>${fmtBig(r.totalTax)}</td><td style="color:#888780;font-size:12px">과세표준에 누진세율 적용</td></tr>
    <tr><td>이전 증여분 세금</td><td><span style="color:#CF1322">−${fmtBig(r.priorTax)}</span></td><td style="color:#888780;font-size:12px">이미 낸 세금이라 뺍니다</td></tr>`;
  }

  elBreakdown.innerHTML = html;

  // ── 결과 문구 ────────────────────────────────────────────────────────────
  if (taxAmount === 0) {
    elResultDetail.textContent =
      `${ageLabel} 자녀 기본공제${additionalApplied > 0 ? "와 혼인·출산 추가공제" : ""}를 적용하면 이번 증여로 낼 세금은 0원입니다. 목돈 증여라면 향후 자금출처 소명을 위해 0원 신고를 검토해보세요.`;
  } else {
    elResultDetail.textContent =
      `과세표준 ${fmtBig(taxBase)}에 누진세율을 적용${r.priorTax > 0 ? "하고 이전 증여분 세금을 뺀" : "한"} 예상 증여세는 ${fmtBig(Math.round(taxAmount))}입니다. 증여받은 달의 말일부터 3개월 안에 신고하면 3%를 공제받아 ${fmtBig(r.finalTax)}입니다.`;
  }

  if ((marriageChecked && !marriageOk) || (birthChecked && !birthOk)) {
    elResultDetail.textContent += " 입력한 날짜가 요건(혼인신고일 전후 2년, 출생일부터 2년)에 맞지 않아 추가공제를 적용하지 않은 항목이 있습니다.";
  }

  if (elResultSub) {
    elResultSub.textContent = `증여금액 ${fmtBig(giftAmount)} · 적용 공제 ${fmtBig(totalDeduction)} · 예상 증여세 ${fmtBig(Math.round(taxAmount))}`;
  }

  saveParams();
}

// ── URL 파라미터 저장/불러오기 ─────────────────────────────────────────────────
function saveParams() {
  try {
    const params = new URLSearchParams({
      age: ageInput.value,
      gift: giftInput.value,
      prior: priorGiftInput.value,
      marriage: marriageToggle.checked ? "1" : "0",
      marriageDate: marriageDateInput.value || "",
      birth: birthToggle.checked ? "1" : "0",
      birthDate: birthDateInput.value || "",
      used: usedDeductionInput.value,
      purpose: purposeSelect.value,
    });
    const url = `${window.location.pathname}?${params.toString()}`;
    history.replaceState(null, "", url);
  } catch (_) {}
}

function loadParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has("age")) ageInput.value = params.get("age");
    if (params.has("gift")) {
      giftSlider.value = params.get("gift");
      giftInput.value = params.get("gift");
    }
    if (params.has("prior")) priorGiftInput.value = params.get("prior");
    if (params.has("marriage")) marriageToggle.checked = params.get("marriage") === "1";
    if (params.has("marriageDate")) marriageDateInput.value = params.get("marriageDate");
    if (params.has("birth")) birthToggle.checked = params.get("birth") === "1";
    if (params.has("birthDate")) birthDateInput.value = params.get("birthDate");
    if (params.has("used")) usedDeductionInput.value = params.get("used");
    if (params.has("purpose")) purposeSelect.value = params.get("purpose");
  } catch (_) {}
}

// ── 초기화 ────────────────────────────────────────────────────────────────────
function resetAll() {
  ageInput.value = 20;
  giftSlider.value = 2000;
  giftInput.value = 2000;
  priorGiftInput.value = 0;
  marriageToggle.checked = false;
  marriageDateInput.value = "";
  birthToggle.checked = false;
  birthDateInput.value = "";
  usedDeductionInput.value = 0;
  purposeSelect.value = "invest";

  toggleConditionalField(marriageDateField, false);
  toggleConditionalField(birthDateField, false);
  updateAgeHint(20);
  updateGiftLabel(2000);
  calculate();
}

// ── 이벤트 바인딩 ─────────────────────────────────────────────────────────────
ageInput.addEventListener("input", () => {
  const age = parseInt(ageInput.value, 10) || 0;
  updateAgeHint(age);
  calculate();
});

giftSlider.addEventListener("input", () => {
  giftInput.value = giftSlider.value;
  updateGiftLabel(parseFloat(giftSlider.value));
  calculate();
});
giftInput.addEventListener("input", () => {
  const v = parseFloat(giftInput.value) || 0;
  giftSlider.value = Math.min(v, parseInt(giftSlider.max, 10));
  updateGiftLabel(v);
  calculate();
});

priorGiftInput.addEventListener("input", calculate);
usedDeductionInput.addEventListener("input", calculate);
purposeSelect.addEventListener("change", calculate);

marriageToggle.addEventListener("change", () => {
  toggleConditionalField(marriageDateField, marriageToggle.checked);
  calculate();
});
marriageDateInput.addEventListener("change", calculate);

birthToggle.addEventListener("change", () => {
  toggleConditionalField(birthDateField, birthToggle.checked);
  calculate();
});
birthDateInput.addEventListener("change", calculate);

if (resetBtn) resetBtn.addEventListener("click", resetAll);

if (copyBtn) {
  copyBtn.addEventListener("click", () => {
    saveParams();
    navigator.clipboard?.writeText(window.location.href).then(() => {
      const orig = copyBtn.textContent;
      copyBtn.textContent = "복사됨!";
      setTimeout(() => { copyBtn.textContent = orig; }, 1500);
    }).catch(() => {});
  });
}

// ── 초기 실행 ─────────────────────────────────────────────────────────────────
loadParams();
toggleConditionalField(marriageDateField, marriageToggle.checked);
toggleConditionalField(birthDateField, birthToggle.checked);
updateAgeHint(parseInt(ageInput.value, 10) || 0);
updateGiftLabel(parseFloat(giftInput.value) || 0);
calculate();
