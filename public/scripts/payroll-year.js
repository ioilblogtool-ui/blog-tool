// 보험료율 적용 연도 선택 (PayrollYearField.astro 와 짝).
// 주소의 year → 예전 공유 링크(입력값만 있고 year 없음)는 2026 → 그 밖에는 올해(한국 시간) 순으로 정한다.
import { writeParams } from "./url-state.js";

export function defaultPayrollYear(now = new Date()) {
  const year = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Seoul" }).format(now);
  return Number(year) <= 2026 ? "2026" : "2027";
}

export function payrollYearFromParams(params, legacyKeys = [], fallback = defaultPayrollYear()) {
  const year = params.get("year");
  if (year === "2026" || year === "2027") return year;
  return legacyKeys.some((key) => params.has(key)) ? "2026" : fallback;
}

/**
 * @param {() => void} onChange 연도를 바꿨을 때 다시 그리는 함수
 * @param {string[]} legacyKeys year 가 생기기 전부터 입력값을 담던 주소 파라미터
 */
export function initPayrollYear(onChange, legacyKeys = []) {
  const select = document.getElementById("payrollYear");
  let value = payrollYearFromParams(new URLSearchParams(pageAddress.search), legacyKeys);

  const show = () => {
    if (select) select.value = value;
    document.querySelectorAll("[data-payroll-year]").forEach((node) => {
      node.hidden = node.dataset.payrollYear !== value;
    });
  };
  show();

  select?.addEventListener("change", () => {
    value = select.value === "2026" ? "2026" : "2027";
    show();
    writeParams({ year: value });
    onChange();
  });

  return {
    get value() { return value; },
    reset() {
      value = defaultPayrollYear();
      show();
      if (new URLSearchParams(pageAddress.search).has("year")) writeParams({ year: value });
    },
  };
}
