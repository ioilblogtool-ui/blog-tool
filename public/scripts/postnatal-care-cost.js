const configEl = document.getElementById("postnatalCareConfig");
const {
  POSTNATAL_CARE_DEFAULT_INPUT: DEFAULTS,
  POSTNATAL_CARE_RATES_2026: RATES_2026,
  POSTNATAL_CARE_RATES_2027: RATES_2027,
  POSTNATAL_OVER_NOTES: OVER_NOTES,
  POSTNATAL_CARE_TIME_OPTIONS: TIME_OPTIONS,
} = JSON.parse(configEl?.textContent || "{}");

const fields = {
  startYear: document.getElementById("pncStartYear"),
  region: document.getElementById("pncRegion"),
  birthType: document.getElementById("pncBirthType"),
  childOrder: document.getElementById("pncChildOrder"),
  staff: document.getElementById("pncStaff"),
  incomeType: document.getElementById("pncIncomeType"),
  useVoucher: document.getElementById("pncUseVoucher"),
  servicePeriod: document.getElementById("pncServicePeriod"),
  careTimeType: document.getElementById("pncCareTimeType"),
  localSubsidy: document.getElementById("pncLocalSubsidy"),
  privateExtraCost: document.getElementById("pncPrivateExtraCost"),
};

const resultEls = {
  subcopy: document.getElementById("pncResultSubcopy"),
  totalPrice: document.getElementById("pncTotalPrice"),
  totalPriceNote: document.getElementById("pncTotalPriceNote"),
  governmentSubsidy: document.getElementById("pncGovernmentSubsidy"),
  governmentNote: document.getElementById("pncGovernmentNote"),
  baseUserPayment: document.getElementById("pncBaseUserPayment"),
  finalUserPayment: document.getElementById("pncFinalUserPayment"),
  finalNote: document.getElementById("pncFinalNote"),
  sourceBadge: document.getElementById("pncSourceBadge"),
  sourceText: document.getElementById("pncSourceText"),
  interpretation: document.getElementById("pncInterpretation"),
  breakdownBody: document.getElementById("pncBreakdownTableBody"),
};

const resetBtn = document.getElementById("resetPostnatalCareBtn");
const copyBtn = document.getElementById("copyPostnatalCareLinkBtn");

let chartInstance = null;

function parseManwon(raw) {
  return Math.max(0, parseFloat(String(raw || "").replace(/[^\d.]/g, "")) || 0);
}

function fmtWon(n) {
  if (!Number.isFinite(n)) return "-";
  return Math.round(n).toLocaleString("ko-KR") + "원";
}

function fmtManwon(n) {
  if (!Number.isFinite(n)) return "-";
  const man = Math.round(n / 10000);
  return man.toLocaleString("ko-KR") + "만원";
}

function setText(el, text) {
  if (el) el.textContent = text;
}

function readState() {
  return {
    startYear: Number(fields.startYear?.value) || DEFAULTS.startYear,
    region: fields.region?.value || DEFAULTS.region,
    birthType: fields.birthType?.value || DEFAULTS.birthType,
    childOrder: fields.childOrder?.value || DEFAULTS.childOrder,
    incomeType: fields.incomeType?.value || DEFAULTS.incomeType,
    useVoucher: fields.useVoucher?.value !== "no",
    servicePeriod: fields.servicePeriod?.value || DEFAULTS.servicePeriod,
    careTimeType: fields.careTimeType?.value || DEFAULTS.careTimeType,
    localSubsidy: parseManwon(fields.localSubsidy?.value) * 10000,
    staff: fields.staff?.value || "base",
    privateExtraCost: parseManwon(fields.privateExtraCost?.value) * 10000,
  };
}

function lookupRate(state) {
  const effectiveIncomeType = state.incomeType === "unknown" ? "tonghap" : state.incomeType;

  const rates = state.startYear === 2026 ? RATES_2026 : RATES_2027;

  return rates.find(
    (r) =>
      r.birthType === state.birthType &&
      (state.birthType === "single" ? r.childOrder === state.childOrder : r.staff === state.staff) &&
      r.incomeType === effectiveIncomeType &&
      r.servicePeriod === state.servicePeriod
  ) || rates[0];
}

// 150% 초과 가정은 지역마다 지원 여부가 다르다. 확인이 필요하면 지원금을 빼지 않고 계산한다
function isSupportUncertain(state) {
  if (!state.useVoucher || state.incomeType !== "ra" || state.region === "seoul") return false;
  return state.region === "gyeonggi" || (state.birthType === "single" && state.childOrder === "first");
}

function getCareTimeExtra(careTimeType) {
  const opt = TIME_OPTIONS?.find((t) => t.careTimeType === careTimeType);
  return opt ? { extra: opt.extraCost, sourceBadge: opt.sourceBadge, note: opt.note } : { extra: 0, sourceBadge: "추정", note: "" };
}

function calculate(state) {
  const rate = lookupRate(state);
  const timeExtra = getCareTimeExtra(state.careTimeType);

  const totalPrice = rate.totalPrice;
  const isUncertain = isSupportUncertain(state);
  const governmentSubsidy = state.useVoucher && !isUncertain ? rate.governmentSubsidy : 0;
  const baseUserPayment = totalPrice - governmentSubsidy;
  const finalUserPayment = baseUserPayment - state.localSubsidy + timeExtra.extra + state.privateExtraCost;

  const isFallback = rate.sourceBadge === "추정";
  const finalIfSupported = Math.max(0, finalUserPayment - rate.governmentSubsidy);
  const hasExtra = timeExtra.extra > 0 || state.localSubsidy > 0 || state.privateExtraCost > 0;

  return {
    rate,
    totalPrice,
    governmentSubsidy,
    baseUserPayment,
    finalUserPayment: Math.max(0, finalUserPayment),
    timeExtra: timeExtra.extra,
    timeExtraBadge: timeExtra.sourceBadge,
    timeExtraNote: timeExtra.note,
    isFallback,
    isUncertain,
    finalIfSupported,
    hasExtra,
    sourceBadge: isUncertain ? "확인 필요" : isFallback ? "추정" : "공식",
    sourceText: rate.sourceLabel,
  };
}

function renderChart(result) {
  const canvas = document.getElementById("postnatalCareChart");
  if (!canvas || typeof Chart === "undefined") return;

  const data = [
    result.governmentSubsidy,
    result.baseUserPayment,
    result.timeExtra,
    result.rate.totalPrice > 0 ? Math.max(0, -result.timeExtra - result.rate.totalPrice + result.rate.totalPrice) : 0,
  ].filter((v, i) => i < 3);

  const labels = ["정부지원금", "기본 본인부담금", "추가 비용"];
  const colors = ["#1a56db", "#e8a000", "#d95c5c"];

  if (chartInstance) {
    chartInstance.data.datasets[0].data = data;
    chartInstance.update();
    return;
  }

  chartInstance = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: "#fff",
      }],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom", labels: { font: { size: 12 } } },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${fmtWon(ctx.raw)}`,
          },
        },
      },
    },
  });
}

function renderBreakdown(result, state) {
  const tbody = resultEls.breakdownBody;
  if (!tbody) return;

  const supportBadge = result.isUncertain ? "확인 필요" : result.rate.sourceBadge;
  const rows = [
    ["총 서비스 가격", fmtWon(result.totalPrice), result.rate.sourceBadge],
    ["정부지원금", state.useVoucher ? fmtWon(result.governmentSubsidy) : "미적용", state.useVoucher ? supportBadge : "-"],
    ["기본 본인부담금", fmtWon(result.baseUserPayment), supportBadge],
  ];

  if (state.localSubsidy > 0) {
    rows.push(["지자체 추가 지원", `−${fmtWon(state.localSubsidy)}`, "직접 입력"]);
  }
  if (result.timeExtra > 0) {
    rows.push(["시간 유형 추가 비용", `+${fmtWon(result.timeExtra)}`, result.timeExtraBadge]);
  }
  if (state.privateExtraCost > 0) {
    rows.push(["민간 추가 비용", `+${fmtWon(state.privateExtraCost)}`, "직접 입력"]);
  }
  rows.push(["최종 예상 부담금", fmtWon(result.finalUserPayment), result.sourceBadge]);

  tbody.innerHTML = rows
    .map(([label, value, badge]) =>
      `<tr><td>${label}</td><td style="text-align:right;font-weight:700">${value}</td><td><span class="pnc-badge pnc-badge--${badge === "공식" ? "official" : badge === "추정" || badge === "확인 필요" ? "estimate" : "ref"}">${badge}</span></td></tr>`
    )
    .join("");
}

function renderInterpretation(result, state) {
  const parts = [];

  if (state.incomeType === "unknown") parts.push("소득 구간을 150% 이하(통합)로 임시 계산했습니다.");
  if (result.isUncertain) {
    const who = state.region === "gyeonggi" ? "지원하는 곳이면" : "지원하는 곳이거나 장애·미숙아·희귀질환·미혼모 같은 예외지원 대상이면";
    parts.push(`지원 없이 전액 낸다고 보고 계산했습니다. ${who} 정부지원금 ${fmtWon(result.rate.governmentSubsidy)}을 빼고 ${fmtWon(result.finalIfSupported)}입니다.`);
    parts.push(OVER_NOTES[state.region] || OVER_NOTES.default);
  } else if (state.incomeType === "ra" && state.useVoucher) {
    parts.push("기준중위소득 150% 초과 가구는 지자체에 따라 지원하지 않을 수 있습니다. 거주지 보건소에 먼저 확인하세요.");
  }
  if (!state.useVoucher) parts.push("바우처 미적용 기준이라 정부지원금이 0원으로 계산됩니다.");
  if (result.timeExtra > 0) parts.push("야간·입주형 추가 비용은 제공기관마다 다를 수 있습니다.");
  if (result.finalUserPayment === 0) parts.push("지자체 지원 합산 시 계산상 부담금이 0원 이하로 나왔습니다.");

  if (parts.length === 0) parts.push("공식 지원사업 기준과 일치하는 조건입니다. 최종 신청 전 거주지 보건소에서 확인하세요.");

  setText(resultEls.interpretation, parts.join(" "));
}

function updateUI(result, state) {
  const childOrderLabel = { first: "첫째아", second: "둘째아", third_plus: "셋째아 이상" }[state.childOrder] || "";
  const birthTypeLabel = { single: "단태아", twin: "쌍태아", triplet_plus: "삼태아 이상" }[state.birthType] || "";
  const periodLabel = { short: "단축형", standard: "표준형", extended: "연장형" }[state.servicePeriod] || "";

  const isMultiple = state.birthType !== "single";
  document.getElementById("pncStaffField")?.toggleAttribute("hidden", !isMultiple);
  document.getElementById("pncChildOrderField")?.toggleAttribute("hidden", isMultiple);
  const staffCount = (state.birthType === "triplet_plus" ? 2 : 1) + (state.staff === "plus" ? 1 : 0);
  [...(fields.staff?.options || [])].forEach((option, i) => { option.textContent = `${(state.birthType === "triplet_plus" ? 2 : 1) + i}명`; });

  setText(resultEls.subcopy, `${state.startYear}년 · ${birthTypeLabel} ${isMultiple ? `관리사 ${staffCount}명` : childOrderLabel} · ${periodLabel} ${result.rate.serviceDays}일 기준`);
  setText(resultEls.totalPrice, fmtWon(result.totalPrice));
  setText(resultEls.totalPriceNote, `${result.rate.serviceDays}일 기준 · 바우처 차감 전`);
  setText(resultEls.governmentSubsidy, state.useVoucher ? fmtWon(result.governmentSubsidy) : "미적용");
  setText(resultEls.governmentNote, result.isUncertain ? `지원하는 곳이면 ${fmtWon(result.rate.governmentSubsidy)}` : `${result.rate.sourceBadge} 표 기준`);
  setText(resultEls.baseUserPayment, fmtWon(result.baseUserPayment));
  setText(resultEls.finalUserPayment, fmtWon(result.finalUserPayment));
  setText(resultEls.finalNote, result.hasExtra ? "추가 지원·추가 비용 반영" : "추가 비용 없음");

  const badge = resultEls.sourceBadge;
  if (badge) {
    badge.textContent = result.sourceBadge;
    badge.className = `pnc-badge pnc-badge--${result.sourceBadge === "공식" ? "official" : "estimate"}`;
  }
  setText(resultEls.sourceText, result.sourceText);

  renderInterpretation(result, state);
  renderBreakdown(result, state);
  renderChart(result);
}

function syncUrlParams(state) {
  const p = new URLSearchParams();
  p.set("yr", String(state.startYear));
  p.set("region", state.region);
  p.set("bt", state.birthType);
  p.set("co", state.childOrder);
  if (state.birthType !== "single") p.set("staff", state.staff);
  p.set("inc", state.incomeType);
  p.set("voucher", state.useVoucher ? "yes" : "no");
  p.set("sp", state.servicePeriod);
  p.set("ct", state.careTimeType);
  if (state.localSubsidy > 0) p.set("ls", String(state.localSubsidy / 10000));
  if (state.privateExtraCost > 0) p.set("pec", String(state.privateExtraCost / 10000));
  pageAddress.replace(`?${p.toString()}`);
}

function loadFromUrl() {
  const p = new URLSearchParams(pageAddress.search);
  if (p.get("yr") && fields.startYear) fields.startYear.value = p.get("yr");
  if (p.get("region") && fields.region) fields.region.value = p.get("region");
  if (p.get("bt") && fields.birthType) fields.birthType.value = p.get("bt");
  if (p.get("co") && fields.childOrder) fields.childOrder.value = p.get("co");
  if (p.get("staff") && fields.staff) fields.staff.value = p.get("staff");
  if (p.get("inc") && fields.incomeType) fields.incomeType.value = p.get("inc");
  if (p.get("voucher") && fields.useVoucher) fields.useVoucher.value = p.get("voucher");
  if (p.get("sp") && fields.servicePeriod) fields.servicePeriod.value = p.get("sp");
  if (p.get("ct") && fields.careTimeType) fields.careTimeType.value = p.get("ct");
  if (p.get("ls") && fields.localSubsidy) fields.localSubsidy.value = p.get("ls");
  if (p.get("pec") && fields.privateExtraCost) fields.privateExtraCost.value = p.get("pec");
  // 선택지에 없는 값이 오면 상자가 비므로 기본값으로 되돌린다
  const defaults = { ...DEFAULTS, staff: "base", useVoucher: "yes" };
  Object.entries(fields).forEach(([key, field]) => {
    if (field?.tagName === "SELECT" && field.selectedIndex < 0) field.value = String(defaults[key]);
  });
}

function runCalculation() {
  const state = readState();
  const result = calculate(state);
  updateUI(result, state);
  syncUrlParams(state);
}

function resetAll() {
  if (fields.startYear) fields.startYear.value = String(DEFAULTS.startYear);
  if (fields.region) fields.region.value = DEFAULTS.region;
  if (fields.birthType) fields.birthType.value = DEFAULTS.birthType;
  if (fields.childOrder) fields.childOrder.value = DEFAULTS.childOrder;
  if (fields.staff) fields.staff.value = "base";
  if (fields.incomeType) fields.incomeType.value = DEFAULTS.incomeType;
  if (fields.useVoucher) fields.useVoucher.value = "yes";
  if (fields.servicePeriod) fields.servicePeriod.value = DEFAULTS.servicePeriod;
  if (fields.careTimeType) fields.careTimeType.value = DEFAULTS.careTimeType;
  if (fields.localSubsidy) fields.localSubsidy.value = "";
  if (fields.privateExtraCost) fields.privateExtraCost.value = "";
  runCalculation();
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(pageAddress.href);
    if (copyBtn) {
      const orig = copyBtn.textContent;
      copyBtn.textContent = "링크 복사됨";
      setTimeout(() => { copyBtn.textContent = orig; }, 1500);
    }
  } catch (e) { console.error(e); }
}

Object.values(fields).forEach((field) => {
  if (!field) return;
  field.addEventListener("change", runCalculation);
  field.addEventListener("input", runCalculation);
});

resetBtn?.addEventListener("click", resetAll);
copyBtn?.addEventListener("click", copyLink);

loadFromUrl();
runCalculation();
