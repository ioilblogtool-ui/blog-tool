import { compareSavings } from "./youth-savings-core.js?v=20261225d";
import { readParam, writeParams } from "./url-state.js";

(() => {
  const root = document.querySelector("[data-ysm-root]");
  const configEl = document.getElementById("ysm-config");
  if (!root || !configEl) return;

  const config = JSON.parse(configEl.textContent || "{}");
  const tiers = config.leapIncomeTiers || [];
  const defaultInput = config.defaultInput || {};
  const won = new Intl.NumberFormat("ko-KR");

  const byId = (id) => document.getElementById(id);
  const out = (key) => document.querySelector(`[data-ysm-output="${key}"]`);
  const num = (value) => Math.max(0, Number(String(value).replace(/[^\d.]/g, "")) || 0);
  const roundWon = (value) => Math.round(value);
  const formatWon = (value) => `${won.format(roundWon(value))}원`;
  const formatManwon = (value) => `${won.format(Math.round(value / 10000))}만 원`;

  function readInput() {
    const selectedProducts = [...root.querySelectorAll("[data-ysm-product]:checked")].map((item) => item.value);
    return {
      monthlyContribution: num(byId("ysm-monthly")?.value),
      selectedProducts,
      youthFutureType: byId("ysm-future-type")?.value || defaultInput.youthFutureType || "general",
      leapIncomeTierId: byId("ysm-leap-tier")?.value || defaultInput.leapIncomeTierId || "tier-2",
      regularAnnualRate: num(byId("ysm-regular-rate")?.value),
      regularMonths: Math.max(1, num(byId("ysm-regular-months")?.value)),
      includeTax: byId("ysm-include-tax")?.checked ?? true,
      futureBaseRate: num(byId("ysm-future-base-rate")?.value),
      futureBonusRate: num(byId("ysm-future-bonus-rate")?.value),
      leapAnnualRate: num(byId("ysm-leap-rate")?.value),
      policyTaxFree: byId("ysm-policy-tax-free")?.checked ?? true,
    };
  }

  const WARNINGS = {
    future: "청년미래적금은 해마다 6월과 12월에 신청을 받습니다. 가입 자격과 우대형 여부는 신청할 때 확인하세요.",
    leap: "청년도약계좌는 신규 가입이 끝나 기존 가입자의 유지 여부를 볼 때 쓰세요.",
    regular: "일반 적금 금리는 은행별 상품 조건에 따라 달라질 수 있습니다.",
  };

  function renderTable(results) {
    const target = out("comparisonRows");
    if (!target) return;
    target.innerHTML = results.map((item) => `
      <tr>
        <th scope="row">
          <strong>${item.productName}</strong>
          <span><em class="ysm-badge ysm-badge--추정">추정</em></span>
        </th>
        <td>${item.months}개월</td>
        <td>${formatManwon(item.appliedMonthlyContribution)}</td>
        <td>${formatManwon(item.principal)}</td>
        <td>${formatManwon(item.netInterest)}</td>
        <td>${formatManwon(item.governmentContribution)}</td>
        <td><strong>${formatManwon(item.maturityAmount)}</strong></td>
        <td>${item.equivalentRate.toFixed(1)}%</td>
      </tr>
    `).join("");
  }

  function renderWarnings(warnings) {
    const target = out("warnings");
    if (!target) return;
    target.innerHTML = warnings.map((warning) => `<li>${warning}</li>`).join("");
  }

  function renderDelta(results) {
    const target = out("deltaCards");
    if (!target) return;
    target.innerHTML = results
      .filter((item) => item.productId !== "regular")
      .map((item) => {
        const delta = item.gainVsRegular;
        return `
          <article class="ysm-delta-card">
            <span>${item.productName}</span>
            <strong>${delta >= 0 ? "+" : ""}${formatManwon(delta)}</strong>
            <p>월 ${formatManwon(item.appliedMonthlyContribution)}을 ${item.months}개월 똑같이 넣은 일반 적금과의 차이입니다.</p>
          </article>
        `;
      })
      .join("");
  }

  function render() {
    const input = readInput();
    const tier = tiers.find((item) => item.id === input.leapIncomeTierId) || tiers[0];
    const { results, best } = compareSavings(input, tier);
    out("bestAmount").textContent = best ? `연 ${best.equivalentRate.toFixed(1)}%` : "-";
    out("bestProduct").textContent = best ? best.productName : "비교 상품 없음";
    out("additionalVsRegular").textContent = best ? `${best.gainVsRegular > 0 ? "+" : ""}${formatManwon(best.gainVsRegular)}` : "-";
    out("governmentContribution").textContent = best ? formatManwon(best.governmentContribution) : "-";
    out("taxSaving").textContent = best ? formatWon(best.taxSaving) : "-";
    out("interpretation").textContent = best
      ? `${best.productName}의 혜택은 이자에 세금을 떼는 일반 적금으로 치면 연 ${best.equivalentRate.toFixed(1)}%와 같습니다. 만기가 다른 상품은 만기 금액이 아니라 이 금리로 비교해야 합니다.`
      : "비교할 상품을 선택해 주세요.";
    const result = {
      results,
      warnings: results.flatMap((item) => [WARNINGS[item.productId], item.cappedAmount > 0 ? `${item.productName}은 월 ${formatManwon(item.appliedMonthlyContribution)} 한도까지만 반영했습니다.` : ""]).filter(Boolean),
    };
    writeParams({
      m: input.monthlyContribution, p: input.selectedProducts.join(","), ft: input.youthFutureType, lt: input.leapIncomeTierId,
      fb: input.futureBaseRate, fp: input.futureBonusRate, lr: input.leapAnnualRate, rr: input.regularAnnualRate, rm: input.regularMonths,
      tax: input.includeTax ? 1 : 0, free: input.policyTaxFree ? 1 : 0,
    });
    renderTable(result.results);
    renderDelta(result.results);
    renderWarnings(result.warnings);
  }

  function applyPreset(amount) {
    const monthly = byId("ysm-monthly");
    if (monthly) monthly.value = amount;
    root.querySelectorAll("[data-ysm-preset]").forEach((button) => {
      const active = Number(button.dataset.ysmPreset) === Number(amount);
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    render();
  }

  function reset() {
    byId("ysm-monthly").value = defaultInput.monthlyContribution || 500000;
    byId("ysm-future-type").value = defaultInput.youthFutureType || "general";
    byId("ysm-leap-tier").value = defaultInput.leapIncomeTierId || "tier-2";
    byId("ysm-future-base-rate").value = defaultInput.futureBaseRate || 5;
    byId("ysm-future-bonus-rate").value = defaultInput.futureBonusRate || 0;
    byId("ysm-leap-rate").value = defaultInput.leapAnnualRate || 5;
    byId("ysm-regular-rate").value = defaultInput.regularAnnualRate || 3.5;
    byId("ysm-regular-months").value = defaultInput.regularMonths || 36;
    byId("ysm-include-tax").checked = defaultInput.includeTax !== false;
    byId("ysm-policy-tax-free").checked = defaultInput.policyTaxFree !== false;
    root.querySelectorAll("[data-ysm-product]").forEach((item) => {
      item.checked = (defaultInput.selectedProducts || []).includes(item.value);
    });
    applyPreset(defaultInput.monthlyContribution || 500000);
  }

  root.addEventListener("input", render);
  root.addEventListener("change", render);
  root.querySelectorAll("[data-ysm-preset]").forEach((button) => {
    button.addEventListener("click", () => applyPreset(button.dataset.ysmPreset));
  });
  document.getElementById("resetYsmBtn")?.addEventListener("click", reset);
  document.getElementById("copyYsmLinkBtn")?.addEventListener("click", () => navigator.clipboard?.writeText(pageAddress.href));

  // 공유 링크 복원
  [["ft", "ysm-future-type"], ["lt", "ysm-leap-tier"], ["fb", "ysm-future-base-rate"], ["fp", "ysm-future-bonus-rate"],
    ["lr", "ysm-leap-rate"], ["rr", "ysm-regular-rate"], ["rm", "ysm-regular-months"]].forEach(([param, id]) => {
    const value = readParam(param, "");
    const el = byId(id);
    if (!value || !el) return;
    if (el.tagName === "SELECT" && ![...el.options].some((option) => option.value === value)) return;
    el.value = value;
  });
  [["tax", "ysm-include-tax"], ["free", "ysm-policy-tax-free"]].forEach(([param, id]) => {
    const value = readParam(param, "");
    if (value) byId(id).checked = value === "1";
  });
  const products = readParam("p", "");
  if (products) root.querySelectorAll("[data-ysm-product]").forEach((item) => { item.checked = products.split(",").includes(item.value); });
  applyPreset(num(readParam("m", "")) || defaultInput.monthlyContribution || 500000);
})();
