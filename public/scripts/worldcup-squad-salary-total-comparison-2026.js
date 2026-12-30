(function () {
  const inputs = Array.from(document.querySelectorAll("[data-rate]"));
  const top10 = document.querySelector("[data-top10]");
  if (!inputs.length || !top10) return;

  const formatEok = (krw) => {
    const eok = krw / 100000000;
    return `${eok >= 100 ? Math.round(eok).toLocaleString("ko-KR") : eok.toFixed(1)}억`;
  };
  const formatMatch = (krw) => `${Math.round(((krw / 525600) * 90) / 10000).toLocaleString("ko-KR")}만원`;
  const fallback = (input) => Number(input.dataset.default);
  const readRate = (input) => {
    const value = Number(input.value);
    return value >= 100 && value <= 3000 ? value : fallback(input);
  };

  function cell(text, small, strong) {
    const td = document.createElement("td");
    const main = document.createElement(strong ? "strong" : "span");
    main.textContent = text;
    td.append(main);
    if (small) {
      const sub = document.createElement("small");
      sub.textContent = small;
      td.append(sub);
    }
    return td;
  }

  function update() {
    // 엔·원은 서버에서 그린 기본값과 같은 고정 환율
    const rates = { JPY: 8.2, KRW: 1 };
    inputs.forEach((input) => { rates[input.dataset.rate] = readRate(input); });

    const all = [];
    document.querySelectorAll("[data-squad]").forEach((body) => {
      const rows = Array.from(body.querySelectorAll("[data-player]"))
        .map((row) => ({ row, country: body.dataset.squad, krw: Number(row.dataset.amount) * rates[row.dataset.currency] }))
        .sort((a, b) => b.krw - a.krw);
      rows.forEach(({ row, krw }, index) => {
        row.querySelector("[data-rank]").textContent = String(index + 1);
        row.querySelector("[data-annual]").textContent = formatEok(krw);
        row.querySelector("[data-monthly]").textContent = formatEok(krw / 12);
        row.querySelector("[data-match]").textContent = formatMatch(krw);
        body.append(row);
      });
      all.push(...rows);
    });

    const koreaTotal = document.querySelector("[data-korea-total]");
    if (koreaTotal) koreaTotal.textContent = formatEok(all.filter((item) => item.country === "한국").reduce((sum, item) => sum + item.krw, 0));
    document.querySelectorAll("[data-money]").forEach((node) => {
      const { money, moneyCurrency, moneyRatio } = node.dataset;
      node.textContent = formatEok(Number(money) * rates[moneyCurrency] * Number(moneyRatio || 1));
    });
    document.querySelectorAll("[data-country-gbp]").forEach((node) => {
      node.textContent = formatEok(Number(node.dataset.countryGbp) * rates.GBP);
    });

    all.sort((a, b) => b.krw - a.krw);
    top10.replaceChildren(...all.slice(0, 10).map((item, index) => {
      const tr = document.createElement("tr");
      tr.append(cell(String(index + 1)), cell(item.row.dataset.name, item.row.dataset.club, true), cell(item.country), cell(formatEok(item.krw), "", true));
      return tr;
    }));

    const params = new URLSearchParams(pageAddress.search);
    inputs.forEach((input) => {
      const key = input.dataset.rate.toLowerCase();
      if (readRate(input) === fallback(input)) params.delete(key);
      else params.set(key, String(readRate(input)));
    });
    const query = params.toString();
    pageAddress.replace(`${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  }

  const params = new URLSearchParams(pageAddress.search);
  inputs.forEach((input) => {
    const saved = params.get(input.dataset.rate.toLowerCase());
    if (saved) {
      input.value = saved;
      input.value = String(readRate(input));
    }
    input.addEventListener("input", update);
    input.addEventListener("change", () => { input.value = String(readRate(input)); });
  });

  document.querySelector("[data-rate-reset]")?.addEventListener("click", () => {
    inputs.forEach((input) => { input.value = input.dataset.default; });
    update();
  });
  document.querySelector("[data-copy-link]")?.addEventListener("click", async () => {
    const status = document.querySelector("[data-copy-status]");
    try {
      await navigator.clipboard.writeText(pageAddress.href);
      if (status) status.textContent = "링크를 복사했습니다.";
    } catch (_error) {
      if (status) status.textContent = "복사하지 못했습니다. 주소창의 주소를 복사해 주세요.";
    }
  });

  update();
})();
