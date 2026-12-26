import { calcUsDividend, US_WITHHOLDING } from "./us-dividend-tax-core.js?v=20261225";
import { readParam, writeParams } from "./url-state.js";
import { roundRate, useTodayRates } from "./exchange-rate.js";

(() => {
  const DEFAULTS = { dividendUsd: 1000, rate: 1335, annualIncome: 5_000_000, otherIncome: 40_000_000 };
  const state = { ...DEFAULTS };

  const fmtKrw = n => {
    n = Math.round(n);
    if (Math.abs(n) >= 1_000_000) return `${Math.round(n / 10_000).toLocaleString("ko-KR")}만 원`;
    return `${n.toLocaleString("ko-KR")}원`;
  };
  const fmtUsd = n => `$${n.toFixed(2)}`;
  const parse = v => parseFloat(String(v).replace(/[^\d.]/g, "")) || 0;

  const els = {
    dividend: document.querySelector("[data-udta-dividend]"),
    krwHint: document.querySelector("[data-udta-krw-hint]"),
    rate: document.querySelector("[data-udta-rate]"),
    annual: document.querySelector("[data-udta-annual]"),
    other: document.querySelector("[data-udta-other]"),
    netKrw: document.querySelector("[data-udta-net-krw]"),
    netUsd: document.querySelector("[data-udta-net-usd]"),
    usTax: document.querySelector("[data-udta-us-tax]"),
    extraTax: document.querySelector("[data-udta-extra-tax]"),
    comprehensiveDesc: document.querySelector("[data-udta-comprehensive-desc]"),
    breakdown: document.querySelector("[data-udta-breakdown]"),
    resetBtn: document.getElementById("udtaResetBtn"),
    copyBtn: document.getElementById("udtaCopyBtn"),
  };

  function render() {
    const grossUsd = state.dividendUsd;
    const { grossKrw, usTaxKrw, afterUsTaxKrw, isComprehensive, financial, extraTaxKrw, netKrw } = calcUsDividend({
      dividendUsd: grossUsd,
      rate: state.rate,
      annualFinancial: state.annualIncome,
      otherTaxBase: state.otherIncome,
    });
    const comprehensiveDesc = isComprehensive
      ? `연간 금융소득 ${fmtKrw(financial)} — 이 배당으로 늘어나는 세금(추정)`
      : "연간 금융소득 2,000만원 이하 — 종합과세 해당 없음";

    if (els.krwHint) els.krwHint.textContent = `${fmtKrw(grossKrw)} (환율 ${state.rate.toLocaleString()}원 기준)`;
    if (els.netKrw) els.netKrw.textContent = fmtKrw(netKrw);
    if (els.netUsd) els.netUsd.textContent = `${fmtUsd(grossUsd * (1 - US_WITHHOLDING))} (계좌 입금액)`;
    if (els.usTax) els.usTax.textContent = fmtKrw(usTaxKrw);
    if (els.extraTax) els.extraTax.textContent = isComprehensive ? fmtKrw(extraTaxKrw) : "해당 없음";
    if (els.comprehensiveDesc) els.comprehensiveDesc.textContent = comprehensiveDesc;

    if (els.breakdown) {
      els.breakdown.innerHTML = `
        <div class="udta-breakdown-row"><span>세전 배당금</span><span>${fmtUsd(grossUsd)} = ${fmtKrw(grossKrw)}</span></div>
        <div class="udta-breakdown-row udta-breakdown-row--deduct"><span>미국 원천징수 (15%)</span><span>- ${fmtKrw(usTaxKrw)}</span></div>
        <div class="udta-breakdown-row"><span>미국 세후 금액</span><span>${fmtKrw(afterUsTaxKrw)}</span></div>
        ${isComprehensive ? `<div class="udta-breakdown-row udta-breakdown-row--deduct"><span>종합과세 추가 (추정)</span><span>- ${fmtKrw(extraTaxKrw)}</span></div>` : ""}
        <div class="udta-breakdown-row udta-breakdown-row--total"><span>최종 실수령</span><span>${fmtKrw(netKrw)}</span></div>
      `;
    }
    writeParams({ d: state.dividendUsd, r: state.rate, f: state.annualIncome, o: state.otherIncome });
  }

  const FIELDS = [["dividend", "dividendUsd"], ["rate", "rate"], ["annual", "annualIncome"], ["other", "otherIncome"]];
  const show = (el, value) => { if (el) el.value = el.type === "number" ? String(value) : value.toLocaleString("ko-KR"); };

  // 입력 중에는 글자를 바꾸지 않고(소수점 유지), 칸을 벗어날 때만 쉼표를 넣는다.
  FIELDS.forEach(([name, key]) => {
    const el = els[name];
    if (!el) return;
    el.addEventListener("input", () => {
      state[key] = parse(el.value) || (key === "rate" ? DEFAULTS.rate : 0);
      render();
    });
    el.addEventListener("blur", () => show(el, state[key]));
  });

  const showAll = () => FIELDS.forEach(([name, key]) => show(els[name], state[key]));

  if (els.resetBtn) els.resetBtn.addEventListener("click", () => {
    Object.assign(state, DEFAULTS);
    showAll();
    render();
  });

  if (els.copyBtn) els.copyBtn.addEventListener("click", () => navigator.clipboard.writeText(pageAddress.href).catch(() => {}));

  [["d", "dividendUsd"], ["r", "rate"], ["f", "annualIncome"], ["o", "otherIncome"]].forEach(([param, key]) => {
    const raw = readParam(param, "");
    if (raw) state[key] = parse(raw) || (key === "rate" ? DEFAULTS.rate : 0);
  });
  showAll();
  render();
  useTodayRates({
    input: els.rate,
    param: "r",
    note: document.getElementById("udtaFxNote"),
    apply: ({ USD }, keep) => {
      DEFAULTS.rate = roundRate(USD.krw); // 초기화해도 최근 환율로 돌아간다
      if (keep) return;
      state.rate = DEFAULTS.rate;
      show(els.rate, state.rate);
      render();
    },
  });
})();
