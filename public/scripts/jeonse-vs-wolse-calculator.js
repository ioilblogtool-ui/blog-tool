import { RENT_CREDITS, compareJeonseWolse } from "./jeonse-vs-wolse-core.js?v=20261227";

const root = document.querySelector("[data-jvw-root]");
if (root) {
  const fields = [...root.querySelectorAll("[data-jvw-input]")];
  const out = (key) => document.querySelector(`[data-jvw-output="${key}"]`);
  const won = (value) => `${Math.round(value).toLocaleString("ko-KR")}원`;

  const num = (value) => Math.max(0, Number(String(value).replace(/[^\d.]/g, "")) || 0);

  function money(value) {
    const man = Math.round(value / 10000);
    if (man < 10000) return `${man.toLocaleString("ko-KR")}만원`;
    const rest = man % 10000;
    return `${Math.floor(man / 10000).toLocaleString("ko-KR")}억${rest ? ` ${rest.toLocaleString("ko-KR")}만` : ""}원`;
  }

  function read() {
    const data = Object.fromEntries(fields.map((field) => [field.dataset.jvwInput, field.type === "checkbox" ? field.checked : field.tagName === "SELECT" ? field.value : num(field.value)]));
    return { ...data, months: Math.max(1, data.months), extraFee: data.includeMaintenance ? data.maintenance : 0, credit: RENT_CREDITS[data.rentCredit] ?? RENT_CREDITS.none };
  }

  const isMoney = (field) => field.inputMode === "numeric";
  const withCommas = (value) => num(value).toLocaleString("ko-KR");

  function restore() {
    const params = new URLSearchParams(pageAddress.search);
    for (const field of fields) {
      const value = params.get(field.dataset.jvwInput);
      if (value !== null) {
        if (field.type === "checkbox") field.checked = value === "1";
        else if (field.tagName !== "SELECT" || RENT_CREDITS[value]) field.value = field.tagName === "SELECT" ? value : String(num(value));
      }
      if (isMoney(field)) field.value = withCommas(field.value);
    }
  }

  function saveAddress() {
    const params = new URLSearchParams(fields.map((field) => [field.dataset.jvwInput, field.type === "checkbox" ? String(Number(field.checked)) : field.tagName === "SELECT" ? field.value : String(num(field.value))]));
    pageAddress.replace(`${location.pathname}?${params}`);
  }

  function render() {
    const input = read();
    const result = compareJeonseWolse(input);
    const better = Math.abs(result.diff) < 10000 ? "거의 비슷합니다" : result.diff > 0 ? "월세가 유리합니다" : "전세가 유리합니다";
    const jeonseAlways = result.breakevenRent < 0;
    out("better").textContent = better;
    out("difference").textContent = money(Math.abs(result.diff));
    out("jeonseTotal").textContent = money(result.jeonseTotal);
    out("wolseTotal").textContent = money(result.wolseTotal);
    out("credit").textContent = input.credit.rate ? money(result.rentCredit) : "넣지 않음";
    out("breakeven").textContent = jeonseAlways ? "없음" : won(result.breakevenRent);
    out("message").textContent = [
      `현재 조건에서는 ${better}.`,
      jeonseAlways ? "월세가 0원이어도 전세가 유리합니다." : `월세가 ${won(result.breakevenRent)}보다 낮으면 월세가 유리합니다.`,
      input.jeonseDeposit === 0 ? "전세보증금을 입력해 주세요." : "",
      result.rentCredit > 0 ? `월세 세액공제 약 ${money(result.rentCredit)}을 뺀 금액입니다.` : "",
      result.loanCapped ? "전세대출금이 보증금보다 커서 보증금까지만 계산했습니다." : "",
      result.ownCashShort ? "자기 돈이 월세 보증금보다 적지만, 월세 보증금도 모두 자기 돈으로 보고 계산했습니다." : "",
    ].filter(Boolean).join(" ");
    saveAddress();
  }

  root.addEventListener("input", render);
  root.addEventListener("change", (event) => {
    if (isMoney(event.target)) event.target.value = withCommas(event.target.value);
    render();
  });
  document.getElementById("resetJvwBtn")?.addEventListener("click", () => pageAddress.reset());
  document.getElementById("copyJvwLinkBtn")?.addEventListener("click", () => navigator.clipboard?.writeText(pageAddress.href));
  restore();
  render();
}
