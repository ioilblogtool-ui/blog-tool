import { bonusAfterTax } from "./bonus-net-core.js?v=20261226a";
import { shareFormUrl } from "./form-share-url.js?v=20261226a";

(function () {
  const root = document.querySelector(".abc-page");
  const configNode = document.getElementById("abcConfig");
  if (!root || !configNode) return;

  const config = JSON.parse(configNode.textContent || "{}");
  const companies = config.companies || [];

  const DEFAULT_ANNUAL_SALARY = 80000000;
  const DEFAULT_MANUAL_TAX_RATE = 22;
  let monthlySalaryTouched = false;

  const formatter = new Intl.NumberFormat("ko-KR");

  function query(selector) {
    return root.querySelector(selector);
  }

  function parseNumber(value) {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    return Number(String(value || "").replace(/[^\d.-]/g, "")) || 0;
  }

  function formatWon(value) {
    return `${formatter.format(Math.round(value || 0))}원`;
  }

  function formatAmount(value) {
    const amount = Math.round(value || 0);
    const eok = Math.floor(amount / 100000000);
    const man = Math.floor((amount % 100000000) / 10000);
    if (eok > 0 && man > 0) return `${eok}억 ${formatter.format(man)}만원`;
    if (eok > 0) return `${eok}억원`;
    return `${formatter.format(man)}만원`;
  }

  function formatPercent(value) {
    return `${(value * 100).toFixed(1)}%`;
  }

  function setText(selector, value) {
    const el = query(selector);
    if (el) el.textContent = value;
  }

  function setInputValue(selector, value) {
    const input = query(selector);
    if (input) input.value = String(value);
  }

  function calculateCashBonus(input, annualSalary, monthlySalary) {
    const monthlyBonus = monthlySalary * input.monthlyMultiple;
    const percentBonus = annualSalary * (input.salaryPercent / 100);
    const fixedBonus = input.fixedAmount;

    if (input.mode === "monthlyMultiple") return monthlyBonus;
    if (input.mode === "salaryPercent") return percentBonus;
    if (input.mode === "fixedAmount") return fixedBonus;
    // mixed: 월급 n개월 + 고정 격려금
    return monthlyBonus + fixedBonus;
  }

  function readCompanyInput(company) {
    const id = company.id;
    return {
      selected: Boolean(query(`[data-abc-company-toggle="${id}"]`)?.checked),
      mode: query(`[data-abc-mode="${id}"]`)?.value || company.defaultMode,
      monthlyMultiple: parseNumber(query(`[data-abc-monthly-multiple="${id}"]`)?.value),
      salaryPercent: parseNumber(query(`[data-abc-salary-percent="${id}"]`)?.value),
      fixedAmount: parseNumber(query(`[data-abc-fixed-amount="${id}"]`)?.value),
      stockShares: company.supportsStock ? parseNumber(query(`[data-abc-stock-shares="${id}"]`)?.value) : 0,
      stockPrice: company.supportsStock ? parseNumber(query(`[data-abc-stock-price="${id}"]`)?.value) : 0,
    };
  }

  function readState() {
    const annualSalary = Math.max(0, parseNumber(query("[data-abc-annual-salary]")?.value));
    const monthlySalary = Math.max(0, parseNumber(query("[data-abc-monthly-salary]")?.value));
    const taxMode = query("[data-abc-tax-mode]")?.value || "simple";
    const manualTaxRate = parseNumber(query("[data-abc-manual-tax-rate]")?.value);
    return { annualSalary, monthlySalary, taxMode, manualTaxRate };
  }

  function calculate() {
    const state = readState();
    const manualRate = state.taxMode === "manual" ? state.manualTaxRate / 100 : null;
    const results = companies
      .map((company) => {
        const input = readCompanyInput(company);
        if (!input.selected) return null;
        const cashBonus = calculateCashBonus(input, state.annualSalary, state.monthlySalary);
        const stockValue = input.stockShares * input.stockPrice;
        const { deduction: estimatedDeduction, net: netBonus } = bonusAfterTax(state.annualSalary, cashBonus, manualRate);
        return {
          company,
          input,
          cashBonus,
          stockValue,
          estimatedDeduction,
          netBonus,
          netRate: cashBonus > 0 ? netBonus / cashBonus : 0,
          monthlyNetEquivalent: netBonus / 12,
          totalCompensation: state.annualSalary + cashBonus,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.netBonus - a.netBonus);

    return { ...state, results };
  }

  function modeLabel(mode) {
    return {
      monthlyMultiple: "월급 n개월",
      salaryPercent: "연봉 대비 %",
      fixedAmount: "고정 금액",
      mixed: "혼합",
    }[mode] || "직접 입력";
  }

  function renderKpi(result) {
    if (result.results.length === 0) {
      setText("[data-abc-best-net]", "회사를 선택하세요");
      setText("[data-abc-max-gap]", "-");
      setText("[data-abc-monthly-gap]", "-");
      setText("[data-abc-best-total]", "-");
      return;
    }

    const best = result.results[0];
    const worst = result.results[result.results.length - 1];
    const maxGap = Math.max(0, best.netBonus - worst.netBonus);

    setText("[data-abc-best-net]", formatAmount(best.netBonus));
    setText("[data-abc-max-gap]", formatAmount(maxGap));
    setText("[data-abc-monthly-gap]", formatAmount(maxGap / 12));
    setText("[data-abc-best-total]", formatAmount(best.totalCompensation));
    setText("[data-abc-tax-note]", result.taxMode === "manual"
      ? `세후 금액은 직접 입력한 공제율 ${result.manualTaxRate}% 기준입니다.`
      : "세후 금액은 연봉에 성과급이 더해질 때 늘어나는 세금·4대보험을 뺀 추정입니다.");
  }

  function renderTable(result) {
    const tbody = query("[data-abc-result-table]");
    if (!tbody) return;

    if (result.results.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8">비교할 회사를 1개 이상 선택해 주세요.</td></tr>`;
      return;
    }

    tbody.innerHTML = result.results.map((item, index) => {
      const stockCell = item.stockValue > 0
        ? `<span class="abc-stock-note">${formatWon(item.stockValue)}</span><small>주가 기준 참고값</small>`
        : `<span style="color:#9CA3AF">—</span>`;
      return `
        <tr class="${index === 0 ? "is-best" : ""}">
          <td>
            <strong>${item.company.shortName}</strong>
            <span>${item.company.defaultPaymentLabel}</span>
          </td>
          <td>${modeLabel(item.input.mode)}</td>
          <td>${formatWon(item.cashBonus)}</td>
          <td>${formatWon(item.netBonus)}</td>
          <td>${formatWon(item.monthlyNetEquivalent)}</td>
          <td>${formatWon(item.totalCompensation)}</td>
          <td>${stockCell}</td>
          <td><span class="abc-small-badge">시뮬레이션</span></td>
        </tr>
      `;
    }).join("");
  }

  function renderCards(result) {
    const container = query("[data-abc-result-cards]");
    if (!container) return;

    container.innerHTML = result.results.map((item, index) => {
      const stockLine = item.stockValue > 0
        ? ` · 자사주 참고 ${formatAmount(item.stockValue)}`
        : "";
      return `
        <article class="abc-result-card ${index === 0 ? "abc-result-card--best" : ""}">
          <div>
            <p>${index === 0 ? "최고 예상 세후" : "예상 세후"}</p>
            <h3>${item.company.shortName}</h3>
          </div>
          <strong>${formatAmount(item.netBonus)}</strong>
          <span>세전 ${formatAmount(item.cashBonus)} · 월평균 ${formatAmount(item.monthlyNetEquivalent)}${stockLine}</span>
        </article>
      `;
    }).join("");
  }

  function updateCompanyPanels() {
    companies.forEach((company) => {
      const input = readCompanyInput(company);
      const panel = query(`[data-abc-company-panel="${company.id}"]`);
      if (panel) panel.classList.toggle("is-disabled", !input.selected);
    });
  }

  function updateMonthlySalaryFromAnnual() {
    if (monthlySalaryTouched) return;
    const annual = parseNumber(query("[data-abc-annual-salary]")?.value);
    setInputValue("[data-abc-monthly-salary]", Math.round(annual / 12));
  }

  function update() {
    updateCompanyPanels();
    const result = calculate();
    renderKpi(result);
    renderTable(result);
    renderCards(result);
  }

  function reset() {
    monthlySalaryTouched = false;
    setInputValue("[data-abc-annual-salary]", DEFAULT_ANNUAL_SALARY);
    setInputValue("[data-abc-monthly-salary]", Math.round(DEFAULT_ANNUAL_SALARY / 12));
    setInputValue("[data-abc-tax-mode]", "simple");
    setInputValue("[data-abc-manual-tax-rate]", DEFAULT_MANUAL_TAX_RATE);

    companies.forEach((company) => {
      const toggle = query(`[data-abc-company-toggle="${company.id}"]`);
      if (toggle) toggle.checked = company.defaultSelected;
      setInputValue(`[data-abc-mode="${company.id}"]`, company.defaultMode);
      setInputValue(`[data-abc-monthly-multiple="${company.id}"]`, company.defaultMonthlyMultiple);
      setInputValue(`[data-abc-salary-percent="${company.id}"]`, company.defaultSalaryPercent);
      setInputValue(`[data-abc-fixed-amount="${company.id}"]`, company.defaultFixedAmount);
      if (company.supportsStock) {
        setInputValue(`[data-abc-stock-shares="${company.id}"]`, company.defaultStockShares);
        setInputValue(`[data-abc-stock-price="${company.id}"]`, company.defaultStockPrice);
      }
    });
    update();
  }

  async function copyLink() {
    const button = document.getElementById("abcCopyBtn");
    const original = button?.textContent;
    let label = "링크 복사됨";
    try {
      await navigator.clipboard.writeText(pageAddress.href);
    } catch {
      label = "복사 실패";
    }
    if (!button) return;
    button.textContent = label;
    setTimeout(() => { button.textContent = original; }, 1600);
  }

  function bindEvents() {
    root.addEventListener("input", (event) => {
      if (event.target.matches("[data-abc-annual-salary]")) updateMonthlySalaryFromAnnual();
      if (event.target.matches("[data-abc-monthly-salary]")) monthlySalaryTouched = true;
      update();
    });
    root.addEventListener("change", update);
    document.getElementById("abcResetBtn")?.addEventListener("click", reset);
    document.getElementById("abcCopyBtn")?.addEventListener("click", copyLink);
  }

  bindEvents();
  reset();
  const syncUrl = shareFormUrl(root, "abc");
  document.getElementById("abcResetBtn")?.addEventListener("click", syncUrl);
})();
