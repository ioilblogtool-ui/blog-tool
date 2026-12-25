(function () {
  const page = document.querySelector('[data-report="bitcoin-annual-return-history"]');
  if (!page) return;

  // 살 때와 지금의 원화 가격으로 계산하므로 환율 변화가 들어간다
  const currentKrw = Number(page.dataset.currentKrw);
  const years = JSON.parse(page.dataset.simulator || "[]");
  const $ = (id) => document.getElementById(id);
  const yearSelect = $("btc-sim-year");
  const amountInput = $("btc-sim-amount");
  if (!yearSelect || !amountInput || !currentKrw) return;

  const formatKrw = (won) => {
    if (won < 1e5) return Math.round(won).toLocaleString("ko-KR") + "원";
    const man = Math.round(won / 1e4);
    const eok = Math.floor(man / 1e4);
    const rest = man % 1e4;
    return eok ? `${eok.toLocaleString("ko-KR")}억${rest ? ` ${rest.toLocaleString("ko-KR")}만` : ""} 원` : `${man.toLocaleString("ko-KR")}만 원`;
  };

  function calculate() {
    const entry = years.find((item) => item.year === Number(yearSelect.value));
    const amount = Number(amountInput.value);
    const outputs = ["btc-sim-btc-amount", "btc-sim-current-krw", "btc-sim-multiple", "btc-sim-return-pct"].map($);
    if (!entry || !(amount > 0)) {
      outputs.forEach((el) => { el.textContent = "—"; el.classList.remove("btc-positive", "btc-negative"); });
      return;
    }
    const btc = amount / entry.startKrw;
    const multiple = currentKrw / entry.startKrw;
    const returnPct = (multiple - 1) * 100;
    const [amountEl, valueEl, multipleEl, returnEl] = outputs;
    amountEl.textContent = btc.toLocaleString("ko-KR", { maximumFractionDigits: btc >= 100 ? 0 : btc >= 1 ? 2 : 6 }) + " BTC";
    valueEl.textContent = formatKrw(btc * currentKrw);
    multipleEl.textContent = multiple.toLocaleString("ko-KR", { maximumFractionDigits: multiple >= 100 ? 0 : 2 }) + "배";
    returnEl.textContent = (returnPct > 0 ? "+" : "") + returnPct.toLocaleString("ko-KR", { maximumFractionDigits: Math.abs(returnPct) >= 100 ? 0 : 1 }) + "%";
    [multipleEl, returnEl].forEach((el) => {
      el.classList.toggle("btc-positive", returnPct >= 0);
      el.classList.toggle("btc-negative", returnPct < 0);
    });
  }

  yearSelect.addEventListener("change", calculate);
  amountInput.addEventListener("input", calculate);
  calculate();
})();
