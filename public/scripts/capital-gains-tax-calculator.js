// 양도소득세 계산기 화면. 계산식은 capital-gains-tax-core.js에 있다.
import { SALE_YEARS, capitalGainsTax, formatEok } from "./capital-gains-tax-core.js";

const $ = (id) => document.getElementById(id);
const digits = (text) => Number(String(text).replace(/[^\d]/g, "")) || 0;
const won = (value) => `${Math.round(value).toLocaleString("ko-KR")}원`;
const clamp = (value, min, max) => Math.min(Math.max(Math.floor(Number(value) || 0), min), max);

const MONEY_IDS = ["cgt-sell-price", "cgt-acquire-price", "cgt-expenses"];
const PROPERTY_TYPES = ["house", "land", "commercial"];
const HOUSE_COUNTS = ["one", "two", "three_plus"];
const DEFAULTS = JSON.parse($("cgt-defaults").textContent);

function currentSaleYear() {
  return clamp(new Date().getFullYear(), SALE_YEARS[0], SALE_YEARS[SALE_YEARS.length - 1]);
}

function readInput() {
  return {
    saleYear: Number($("cgt-sale-year").value),
    propertyType: $("cgt-property-type").value,
    houseCount: document.querySelector("[data-cgt-house-radio]:checked")?.value || "one",
    adjustedZone: $("cgt-adjusted-zone").checked,
    surchargeExcluded: $("cgt-surcharge-excluded").checked,
    fileIn2027: $("cgt-file-2027").checked,
    nonBusinessLand: $("cgt-non-business").checked,
    residenceYears: clamp($("cgt-residence-years").value, 0, 60),
    sellPrice: digits($("cgt-sell-price").value),
    acquirePrice: digits($("cgt-acquire-price").value),
    expenses: digits($("cgt-expenses").value),
    holdingMonths: clamp($("cgt-hold-years").value, 0, 60) * 12 + clamp($("cgt-hold-months").value, 0, 11),
  };
}

function writeInput(input) {
  $("cgt-sale-year").value = String(input.saleYear);
  $("cgt-property-type").value = input.propertyType;
  document.querySelectorAll("[data-cgt-house-radio]").forEach((radio) => {
    radio.checked = radio.value === input.houseCount;
  });
  $("cgt-adjusted-zone").checked = Boolean(input.adjustedZone);
  $("cgt-surcharge-excluded").checked = Boolean(input.surchargeExcluded);
  $("cgt-file-2027").checked = Boolean(input.fileIn2027);
  $("cgt-non-business").checked = Boolean(input.nonBusinessLand);
  $("cgt-residence-years").value = String(input.residenceYears);
  $("cgt-sell-price").value = input.sellPrice.toLocaleString("ko-KR");
  $("cgt-acquire-price").value = input.acquirePrice.toLocaleString("ko-KR");
  $("cgt-expenses").value = input.expenses.toLocaleString("ko-KR");
  $("cgt-hold-years").value = String(Math.floor(input.holdingMonths / 12));
  $("cgt-hold-months").value = String(input.holdingMonths % 12);
}

function updateFields(input) {
  const isHouse = input.propertyType === "house";
  const isMulti = isHouse && input.houseCount !== "one";
  const surcharged = isMulti && input.adjustedZone;
  $("cgt-house-count-row").hidden = !isHouse;
  $("cgt-adjusted-row").hidden = !isHouse;
  $("cgt-residence-row").hidden = !isHouse;
  $("cgt-surcharge-row").hidden = !surcharged;
  $("cgt-file-2027-row").hidden = !(surcharged && !input.surchargeExcluded && input.saleYear === 2026);
  $("cgt-non-business-row").hidden = input.propertyType !== "land";
  $("cgt-adjusted-label").textContent = isMulti ? "파는 집이 조정대상지역에 있음" : "살 때 조정대상지역이었음";
  $("cgt-adjusted-hint").textContent = isMulti
    ? "체크하면 다주택 중과를 자동으로 적용합니다."
    : "체크하면 비과세에 2년 거주가 필요합니다.";
}

function noteFor(input, result) {
  if (result.status === "exempt") return "보유·거주 요건을 채웠고 양도가액이 12억 원 이하라 세금이 없습니다.";
  if (result.status === "loss") return "";
  const notes = [];
  if (result.status === "partial") notes.push("양도가액 12억 원을 넘는 부분의 차익에만 세금을 계산했습니다.");
  const isMultiHouse = input.propertyType === "house" && input.houseCount !== "one";
  const isRelieved = input.saleYear === 2027 || input.saleYear === 2028 || (input.saleYear === 2026 && input.fileIn2027);
  if (isMultiHouse && result.surcharge && isRelieved) {
    notes.push(
      input.holdingMonths >= 24
        ? "완화된 중과세율을 적용했습니다. 대상 주택의 세부 조건은 시행령에서 정해집니다."
        : "2년 미만 보유한 집은 중과 완화 대상이 아닌 것으로 계산했습니다."
    );
  }
  if (result.deductionCapped) notes.push("장기공제가 한도액에 걸려 한도까지만 공제했습니다.");
  if (result.basicDeduction > 2_500_000) notes.push("10년 이상 거주한 1주택 기본공제 2,500만 원을 적용했습니다.");
  return notes.join(" ");
}

function renderBreakdown(input, result) {
  const rows = [
    ["양도가액", won(input.sellPrice)],
    ["(−) 취득가액", won(input.acquirePrice)],
    ["(−) 필요경비", won(input.expenses)],
    ["= 양도차익", won(result.gain), true],
  ];
  if (result.status === "exempt") rows.push(["1세대 1주택 비과세", "세금 없음", true]);
  if (result.status === "partial") {
    rows.push(["(−) 12억 원까지 비과세", won(result.gain - result.taxableGain)], ["= 과세 대상 차익", won(result.taxableGain)]);
  }
  if (result.status === "partial" || result.status === "taxed") {
    rows.push(
      ["(−) 장기공제", result.deduction ? `${won(result.deduction)} (${Math.round(result.deductionRate * 100)}%)` : "해당 없음"],
      ["(−) 기본공제", won(result.basicDeduction)],
      ["= 과세표준", won(result.taxBase), true],
      ["적용 세율", result.rateLabel],
      ["양도소득세", won(result.tax)],
      ["지방소득세 (10%)", won(result.localTax)],
      ["= 낼 세금", won(result.total), true]
    );
  }
  $("cgt-breakdown-body").innerHTML = rows
    .map(([label, value, strong]) => {
      const cell = strong ? `<strong>${value}</strong>` : value;
      return `<tr><td class="cgt-bd-label">${label}</td><td class="cgt-bd-val">${cell}</td></tr>`;
    })
    .join("");
}

function renderYears(input) {
  const totals = SALE_YEARS.map((saleYear) => capitalGainsTax({ ...input, saleYear }).total);
  $("cgt-years-section").hidden = totals.every((total) => total === 0);
  const max = Math.max(...totals, 1);
  SALE_YEARS.forEach((saleYear, index) => {
    const row = document.querySelector(`[data-cgt-year="${saleYear}"]`);
    row.classList.toggle("is-selected", saleYear === input.saleYear);
    row.querySelector("[data-year-bar]").style.width = `${(totals[index] / max) * 100}%`;
    row.querySelector("[data-year-total]").textContent = totals[index] ? formatEok(totals[index]) : "0원";
  });
}

function render() {
  const input = readInput();
  updateFields(input);
  const ready = input.sellPrice > 0 && input.acquirePrice > 0;
  const mainCard = $("cgt-result-total").closest(".cgt-result-card");
  $("cgt-years-section").hidden = !ready;
  $("cgt-breakdown-section").hidden = !ready;
  if (!ready) {
    $("cgt-result-total").textContent = "금액을 입력하세요";
    ["tax", "local", "gain", "rate", "eff"].forEach((key) => { $(`cgt-result-${key}`).textContent = "-"; });
    mainCard.classList.remove("cgt-card--exempt");
    $("cgt-result-note").hidden = true;
    $("cgt-deduct-bar").style.width = "0%";
    $("cgt-deduct-label").textContent = "금액과 보유 기간을 넣으면 공제율이 나옵니다.";
    return input;
  }

  const result = capitalGainsTax(input);
  $("cgt-result-total").textContent = result.status === "loss" ? "세금 없음" : won(result.total);
  $("cgt-result-tax").textContent = won(result.tax);
  $("cgt-result-local").textContent = won(result.localTax);
  $("cgt-result-gain").textContent = won(result.gain);
  $("cgt-result-rate").textContent = result.rateLabel;
  $("cgt-result-eff").textContent = `${result.effectiveRate.toFixed(1)}%`;
  mainCard.classList.toggle("cgt-card--exempt", result.total === 0);

  const note = noteFor(input, result);
  $("cgt-result-note").textContent = note;
  $("cgt-result-note").hidden = !note;

  const deductionPercent = Math.round(result.deductionRate * 100);
  $("cgt-deduct-bar").style.width = `${deductionPercent}%`;
  $("cgt-deduct-label").textContent = deductionPercent
    ? `${deductionPercent}% 적용, ${formatEok(result.deduction)} 공제`
    : "적용되는 공제가 없습니다.";
  renderBreakdown(input, result);
  renderYears(input);
  return input;
}

function saveUrl(input) {
  const params = new URLSearchParams({
    yr: input.saleYear, pt: input.propertyType, hc: input.houseCount, az: Number(input.adjustedZone),
    xs: Number(input.surchargeExcluded), f27: Number(input.fileIn2027), nb: Number(input.nonBusinessLand),
    ry: input.residenceYears, sp: input.sellPrice, ap: input.acquirePrice, ex: input.expenses,
    hy: Math.floor(input.holdingMonths / 12), hm: input.holdingMonths % 12,
  });
  history.replaceState(null, "", `${location.pathname}?${params}${location.hash}`);
}

function inputFromUrl() {
  const base = { ...DEFAULTS, saleYear: currentSaleYear() };
  const params = new URLSearchParams(location.search);
  if (!params.has("sp") && !params.has("yr")) return base;
  const number = (key, fallback, max) => (params.has(key) ? clamp(params.get(key), 0, max) : fallback);
  const flag = (key) => params.get(key) === "1";
  const oneOf = (key, list, fallback) => (list.includes(params.get(key)) ? params.get(key) : fallback);
  return {
    saleYear: SALE_YEARS.includes(Number(params.get("yr"))) ? Number(params.get("yr")) : base.saleYear,
    propertyType: oneOf("pt", PROPERTY_TYPES, base.propertyType),
    houseCount: oneOf("hc", HOUSE_COUNTS, base.houseCount),
    adjustedZone: flag("az"),
    surchargeExcluded: flag("xs"),
    fileIn2027: flag("f27"),
    nonBusinessLand: flag("nb"),
    residenceYears: number("ry", base.residenceYears, 60),
    sellPrice: number("sp", base.sellPrice, 1e13),
    acquirePrice: number("ap", base.acquirePrice, 1e13),
    expenses: number("ex", base.expenses, 1e13),
    holdingMonths: number("hy", Math.floor(base.holdingMonths / 12), 60) * 12 + number("hm", base.holdingMonths % 12, 11),
  };
}

function clearActive(selector) {
  document.querySelectorAll(selector).forEach((element) => element.classList.remove("active"));
}

const update = () => saveUrl(render());

$("cgt-input-panel").addEventListener("input", (event) => {
  const field = event.target;
  if (MONEY_IDS.includes(field.id)) {
    // 쉼표를 다시 넣어도 커서 오른쪽 숫자 개수를 유지한다
    const right = field.value.slice(field.selectionStart).replace(/[^\d]/g, "").length;
    field.value = digits(field.value) ? digits(field.value).toLocaleString("ko-KR") : "";
    let position = field.value.length;
    for (let left = right; left > 0 && position > 0; position -= 1) {
      if (/\d/.test(field.value[position - 1])) left -= 1;
    }
    field.setSelectionRange(position, position);
    if (field.id === "cgt-sell-price") clearActive("[data-quick-sell]");
    if (field.id === "cgt-acquire-price") clearActive("[data-quick-acquire]");
  }
  clearActive("[data-sim]");
  update();
});

[["quickSell", "[data-quick-sell]", "cgt-sell-price"], ["quickAcquire", "[data-quick-acquire]", "cgt-acquire-price"]].forEach(
  ([key, selector, id]) => {
    document.querySelectorAll(selector).forEach((button) => {
      button.addEventListener("click", () => {
        $(id).value = Number(button.dataset[key]).toLocaleString("ko-KR");
        clearActive(selector);
        clearActive("[data-sim]");
        button.classList.add("active");
        update();
      });
    });
  }
);

document.querySelectorAll("[data-sim]").forEach((button) => {
  button.addEventListener("click", () => {
    writeInput({ ...DEFAULTS, ...JSON.parse(button.dataset.sim) });
    clearActive("[data-quick-sell], [data-quick-acquire], [data-sim]");
    button.classList.add("active");
    update();
    $("cgt-result-total").closest(".cgt-result-grid").scrollIntoView({ block: "center" });
  });
});

$("cgt-reset").addEventListener("click", () => {
  writeInput({ ...DEFAULTS, saleYear: currentSaleYear() });
  clearActive("[data-quick-sell], [data-quick-acquire], [data-sim]");
  render();
  history.replaceState(null, "", location.pathname);
});

$("cgt-copy-link").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const original = button.textContent;
  update();
  try {
    await navigator.clipboard.writeText(location.href);
    button.textContent = "복사했습니다";
  } catch {
    button.textContent = "주소창의 링크를 복사하세요";
  }
  setTimeout(() => { button.textContent = original; }, 1800);
});

writeInput(inputFromUrl());
render();
