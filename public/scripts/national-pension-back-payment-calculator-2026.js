import { readParam, writeParams } from "./url-state.js";
import { calcNationalPensionBackPayment, MIN_ENROLLMENT_MONTHS } from "./national-pension-back-payment-core.js?v=20261227";

(() => {
  const root = document.querySelector(".pension-backpay-page");
  const dataEl = document.getElementById("npb-data");
  if (!root || !dataEl) return;

  const cfg = JSON.parse(dataEl.textContent || "{}");
  const $ = (selector) => root.querySelector(selector);

  function num(value, fallback = 0) {
    const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsed) ? Math.max(parsed, 0) : fallback;
  }

  function won(value) {
    return `${Math.round(value).toLocaleString("ko-KR")}원`;
  }

  function readState() {
    return {
      payYear: num($('[data-npb-input="payYear"]')?.value, cfg.defaultInput.payYear),
      monthlyIncome: num($('[data-npb-input="monthlyIncome"]')?.value, cfg.defaultInput.monthlyIncome),
      missingMonths: num($('[data-npb-input="missingMonths"]')?.value, cfg.defaultInput.missingMonths),
      birthYear: num($('[data-npb-input="birthYear"]')?.value, cfg.defaultInput.birthYear),
      existingEnrolledMonths: num($('[data-npb-input="existingEnrolledMonths"]')?.value, cfg.defaultInput.existingEnrolledMonths),
      expectedMonthlyPensionIncrease: num($('[data-npb-input="expectedMonthlyPensionIncrease"]')?.value, cfg.defaultInput.expectedMonthlyPensionIncrease),
      installmentMonths: num($('[data-npb-input="installmentMonths"]')?.value, cfg.defaultInput.installmentMonths),
      installmentAnnualRate: num($('[data-npb-input="installmentAnnualRate"]')?.value, cfg.defaultInput.installmentAnnualRate),
      lifeExpectancy: num($('[data-npb-input="lifeExpectancy"]')?.value, cfg.defaultInput.lifeExpectancy),
      discountRate: num($('[data-npb-input="discountRate"]')?.value, cfg.defaultInput.discountRate),
    };
  }

  function setInput(partial) {
    Object.entries(partial).forEach(([key, value]) => {
      const el = $(`[data-npb-input="${key}"]`);
      if (!el) return;
      el.value = typeof value === "number" && (key === "monthlyIncome" || key === "expectedMonthlyPensionIncrease")
        ? value.toLocaleString("ko-KR")
        : value;
    });
  }

  function render() {
    const state = readState();
    const result = calcNationalPensionBackPayment(state);
    $('[data-npb-result="monthlyPremium"]').textContent = won(result.monthlyPremium);
    $('[data-npb-result="totalBackPayment"]').textContent = won(result.totalBackPayment);
    $('[data-npb-result="totalBackPaymentAlt"]').textContent = won(result.totalBackPayment);
    $('[data-npb-result="recognizedYears"]').textContent = `${result.recognizedYears.toFixed(1)}년`;
    $('[data-npb-result="breakEven"]').textContent = result.breakEvenYears > 0 ? `${result.breakEvenYears.toFixed(1)}년` : "계산 불가";
    $('[data-npb-result="ageAtBreakEven"]').textContent = result.breakEvenYears > 0 ? `연금 개시 후 약 ${result.ageAtBreakEven.toFixed(1)}세` : "예상 증가액을 입력하세요";

    $('[data-npb-result="currentAge"]').textContent = `${result.currentAge}세`;
    $('[data-npb-result="pensionStartAge"]').textContent = `${result.pensionStartAge}세`;
    $('[data-npb-result="totalEnrolledMonthsAfter"]').textContent = `${result.totalEnrolledMonthsAfter}개월`;
    const badge = $('[data-npb-result="minEnrollmentBadge"]');
    if (badge) {
      badge.textContent = result.minEnrollmentMet
        ? `최소가입기간(${MIN_ENROLLMENT_MONTHS}개월) 충족`
        : `최소가입기간(${MIN_ENROLLMENT_MONTHS}개월) 미충족`;
      badge.classList.toggle("is-good", result.minEnrollmentMet);
      badge.classList.toggle("is-warn", !result.minEnrollmentMet);
    }
    const warning = $('[data-npb-result="overLimitWarning"]');
    if (warning) warning.hidden = !result.overLimitWarning;

    $('[data-npb-result="installmentPayment"]').textContent = won(result.installmentMonthlyPayment);
    const installmentTotalEl = $('[data-npb-result="installmentTotalWithInterest"]');
    if (installmentTotalEl) {
      installmentTotalEl.textContent = won(result.installmentTotalWithInterest);
      const small = installmentTotalEl.parentElement?.querySelector("small");
      if (small) small.textContent = `이자 약 ${won(result.installmentTotalInterest)}`;
    }

    $('[data-npb-result="yearsReceiving"]').textContent = `${result.yearsReceivingAtLifeExpectancy.toFixed(1)}년`;
    $('[data-npb-result="totalPensionAtLifeExpectancy"]').textContent = won(result.totalPensionAtLifeExpectancy);
    $('[data-npb-result="netProfit"]').textContent = won(result.netProfitAtLifeExpectancy);
    $('[data-npb-result="simpleReturnRate"]').textContent = `단순수익률 약 ${result.simpleReturnRatePercent.toFixed(1)}%`;
    $('[data-npb-result="netProfitPv"]').textContent = won(result.netProfitPresentValue);

    const callout = $('[data-npb-result="summaryCallout"]');
    if (callout) {
      callout.innerHTML = `${result.pensionStartAge}세부터 연금을 받는다면 약 ${result.breakEvenYears > 0 ? result.ageAtBreakEven.toFixed(1) : "-"}세부터 납부 원금을 초과합니다. ${state.lifeExpectancy}세까지 수령할 경우 추가 연금 총액은 약 ${won(result.totalPensionAtLifeExpectancy)}이며, 추납 원금 대비 단순 차익은 약 ${won(result.netProfitAtLifeExpectancy)}입니다.<br />※ 물가연동, 세금 및 화폐의 시간가치는 반영하지 않은 단순 계산입니다.`;
    }

    writeParams({
      yr: state.payYear,
      mi: state.monthlyIncome,
      mm: state.missingMonths,
      by: state.birthYear,
      em: state.existingEnrolledMonths,
      inc: state.expectedMonthlyPensionIncrease,
      im: state.installmentMonths,
      ir: state.installmentAnnualRate,
      le: state.lifeExpectancy,
      dr: state.discountRate,
    });
  }

  root.querySelectorAll("[data-npb-input]").forEach((el) => el.addEventListener("input", render));
  root.querySelectorAll("[data-npb-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      const preset = cfg.presets.find((item) => item.id === button.dataset.npbPreset);
      if (!preset) return;
      root.querySelectorAll("[data-npb-preset]").forEach((el) => el.classList.toggle("is-active", el === button));
      setInput(preset.input);
      render();
    });
  });

  document.getElementById("npbResetBtn")?.addEventListener("click", () => { pageAddress.reset(); });
  document.getElementById("npbCopyBtn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(pageAddress.href); } catch {}
  });

  function restoreFromUrl() {
    const monthlyIncome = readParam("mi", "");
    if (!monthlyIncome) return;
    setInput({
      payYear: readParam("yr", "") === "2026" ? 2026 : cfg.defaultInput.payYear,
      monthlyIncome: num(monthlyIncome, cfg.defaultInput.monthlyIncome),
      missingMonths: num(readParam("mm", ""), cfg.defaultInput.missingMonths),
      birthYear: num(readParam("by", ""), cfg.defaultInput.birthYear),
      existingEnrolledMonths: num(readParam("em", ""), cfg.defaultInput.existingEnrolledMonths),
      expectedMonthlyPensionIncrease: num(readParam("inc", ""), cfg.defaultInput.expectedMonthlyPensionIncrease),
      installmentMonths: num(readParam("im", ""), cfg.defaultInput.installmentMonths),
      installmentAnnualRate: num(readParam("ir", ""), cfg.defaultInput.installmentAnnualRate),
      lifeExpectancy: num(readParam("le", ""), cfg.defaultInput.lifeExpectancy),
      discountRate: num(readParam("dr", ""), cfg.defaultInput.discountRate),
    });
  }

  restoreFromUrl();
  render();
})();
