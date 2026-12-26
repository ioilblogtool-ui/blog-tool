/**
 * samsung-bonus.js - 삼성전자 성과급 계산기
 */
import { formatKRW, buildDefaultOptions, makeLabelPlugin } from "./chart-config.js";
import { estimateSalaryNet } from "./payroll-estimate-2026-core.js?v=20261225";

const $ = (id) => document.getElementById(id);
const configNode = $("samsungCompensationConfig");

if (!configNode) {
  throw new Error("samsung compensation config is missing");
}

const {
  rankPresets,
  divisions,
  yearOptions,
  opiModes,
  scenarioPresets,
  taiRates2026,
  dsBonusRule,
  dsBonusUnits,
  dsProfitScenarios,
  comparisonCards,
  defaultBenefits,
  averageCompensation,
} = JSON.parse(configNode.textContent || "{}");

const rankMap = Object.fromEntries(rankPresets.map((item) => [item.code, item]));
const divisionMap = Object.fromEntries(divisions.map((item) => [item.code, item]));
const scenarioMap = Object.fromEntries(scenarioPresets.map((item) => [item.code, item]));
const operatingProfitMap = Object.fromEntries(dsProfitScenarios.map((item) => [item.code, item]));
const dsUnitMap = Object.fromEntries(dsBonusUnits.map((item) => [item.code, item]));

const controls = {
  selfRank: $("selfRankSelect"),
  spouseRank: $("spouseRankSelect"),
  selfDivision: $("selfDivisionSelect"),
  spouseDivision: $("spouseDivisionSelect"),
  selfDsUnit: $("selfDsUnitSelect"),
  spouseDsUnit: $("spouseDsUnitSelect"),
  selfSalary: $("selfSalaryInput"),
  spouseSalary: $("spouseSalaryInput"),
  targetYear: $("targetYearSelect"),
  scenario: $("scenarioSelect"),
  benefits: $("benefitsInput"),
  operatingProfitScenario: $("operatingProfitScenarioSelect"),
  eligibleEmployees: $("eligibleEmployeesInput"),
  customOperatingProfit: $("customOperatingProfitInput"),
  includeOpi: $("includeOpiToggle"),
  includeTai: $("includeTaiToggle"),
  includeBenefits: $("includeBenefitsToggle"),
  customOpiRate: $("customOpiRateInput"),
  taiSource: $("taiSourceSelect"),
  taiFirstHalf: $("taiFirstHalfInput"),
  taiSecondHalf: $("taiSecondHalfInput"),
  includeNetEstimate: $("includeNetEstimateToggle"),
  modeSingle: $("modeSingle"),
  modeCouple: $("modeCouple"),
  spouseBlock: $("spouseBlock"),
  netPanel: $("netPanel"),
};

function formatWon(value) {
  return `${new Intl.NumberFormat("ko-KR").format(Math.round(Number(value || 0)))}원`;
}

function formatKoreanAmount(value) {
  const amount = Math.round(Number(value || 0));
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  const jo = Math.floor(abs / 1_000_000_000_000);
  const eok = Math.floor((abs % 1_000_000_000_000) / 100_000_000);
  const man = Math.floor((abs % 100_000_000) / 10_000);

  if (jo > 0 && eok > 0) return `${sign}${jo}조 ${new Intl.NumberFormat("ko-KR").format(eok)}억 원`;
  if (jo > 0) return `${sign}${jo}조 원`;
  if (eok > 0 && man > 0) return `${sign}${eok}억 ${new Intl.NumberFormat("ko-KR").format(man)}만 원`;
  if (eok > 0) return `${sign}${eok}억 원`;
  return `${sign}${new Intl.NumberFormat("ko-KR").format(man)}만 원`;
}

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value;
}

function toNumber(input) {
  return Number(input && input.value ? input.value : 0);
}

function isChecked(input) {
  return Boolean(input && input.checked);
}

function getMode() {
  return controls.modeCouple?.checked ? "COUPLE" : "SINGLE";
}

function getOpiMode() {
  return document.querySelector('input[name="opiMode"]:checked')?.value || "ACTUAL";
}

function getOperatingProfitScenario() {
  return operatingProfitMap[controls.operatingProfitScenario?.value] || dsProfitScenarios[0];
}

function getOperatingProfit() {
  const custom = toNumber(controls.customOperatingProfit);
  return custom > 0 ? custom : getOperatingProfitScenario().operatingProfit;
}

function getEligibleEmployees() {
  return Math.max(1, toNumber(controls.eligibleEmployees) || dsBonusRule.employees);
}

/** 선택한 연도의 요율. 2028년 요율은 아직 없어 2027년 요율로 추정한다. */
function payrollYear() {
  return controls.targetYear?.value === "2026" ? "2026" : "2027";
}

/** 월 실수령 추정. 세금은 각자 내므로 부부는 한 사람씩 계산해 더한다. */
function sumMonthlyNet(people, key) {
  return people.filter(Boolean).reduce((sum, person) => sum + estimateSalaryNet(person[key], { year: payrollYear() }).monthlyNet, 0);
}

function syncRecommendedSalary(select, input, hintId) {
  const preset = rankMap[select?.value] || rankPresets[0];
  if (input) input.value = String(preset.defaultSalary);
  setText(hintId, `추천 연봉 예시: ${formatKoreanAmount(preset.defaultSalary)}`);
}

function syncSalarySlider(input, sliderId, valueId) {
  const val = Math.min(Math.max(Math.round(Number(input?.value) || 0), 30_000_000), 300_000_000);
  const slider = $(sliderId);
  const value = $(valueId);
  if (slider) slider.value = String(val);
  if (value) value.textContent = formatKoreanAmount(val);
}

function updateHints() {
  setText("selfSalaryHint", `추천 연봉 예시: ${formatKoreanAmount((rankMap[controls.selfRank?.value] || rankPresets[0]).defaultSalary)}`);
  setText("spouseSalaryHint", `추천 연봉 예시: ${formatKoreanAmount((rankMap[controls.spouseRank?.value] || rankPresets[1]).defaultSalary)}`);

  const opiMode = opiModes.find((item) => item.code === getOpiMode()) || opiModes[0];
  setText("opiModeHint", opiMode.description);

  const preset = scenarioMap[controls.scenario?.value] || scenarioPresets[1];
  setText("scenarioHint", `${preset.opiAdjustmentLabel} · TAI ${formatTaiPair({ first: preset.taiFirstHalf, second: preset.taiSecondHalf })}`);
  setText("taiSourceHint", describeTaiSource());

  const benefit = toNumber(controls.benefits);
  setText("benefitsHint", getMode() === "COUPLE" ? `1인당 ${formatKoreanAmount(benefit)} / 부부 합산 ${formatKoreanAmount(benefit * 2)}` : `개인 복지 ${formatKoreanAmount(benefit)}`);

  const profitScenario = getOperatingProfitScenario();
  setText("operatingProfitHint", `${profitScenario.sourceLabel}: ${profitScenario.note}`);
}

function normalizeControls() {
  if (controls.spouseBlock) controls.spouseBlock.hidden = getMode() !== "COUPLE";
  const selfUnitField = $("selfDsUnitField");
  const spouseUnitField = $("spouseDsUnitField");
  if (selfUnitField) selfUnitField.hidden = controls.selfDivision?.value !== "DS";
  if (spouseUnitField) spouseUnitField.hidden = controls.spouseDivision?.value !== "DS";

  const actualInput = document.querySelector('input[name="opiMode"][value="ACTUAL"]');
  const scenarioInput = document.querySelector('input[name="opiMode"][value="SCENARIO"]');
  const actualChip = $("opiActualChip");
  const disableActual = controls.targetYear?.value !== "2026";

  if (actualInput) actualInput.disabled = disableActual;
  if (actualChip) {
    actualChip.style.opacity = disableActual ? "0.38" : "1";
    actualChip.style.pointerEvents = disableActual ? "none" : "";
  }
  if (disableActual && actualInput?.checked && scenarioInput) scenarioInput.checked = true;

  if (controls.taiSource?.value !== "CUSTOM") {
    const tai = resolveTai(controls.selfDivision?.value, controls.selfDsUnit?.value);
    if (controls.taiFirstHalf) controls.taiFirstHalf.value = String(tai.first);
    if (controls.taiSecondHalf) controls.taiSecondHalf.value = String(tai.second);
  }

  updateHints();
}

/**
 * DS 특별경영성과급(세전 추정). 재원의 40%는 DS 전원, 60%는 메모리·공통조직이 1:0.7로 나눈다.
 * 개인 금액은 '기초금액 × 지급률'이라 연봉에 비례하게 조정한다.
 */
function calculateSpecialBonus(annualSalary, divisionCode, unitCode) {
  const rule = dsBonusRule;
  const operatingProfit = getOperatingProfit();
  const pool = operatingProfit >= rule.profitThreshold ? operatingProfit * rule.poolRate : 0;
  const unit = dsUnitMap[unitCode] || dsBonusUnits[0];
  const isDs = divisionCode === "DS";
  const employees = getEligibleEmployees();
  const sharers = (rule.memoryEmployees + rule.commonOrgEmployees * dsUnitMap.COMMON.unitWeight) * (employees / rule.employees);
  const perHead = isDs ? (pool * rule.commonShare) / employees + (pool * rule.unitShare / sharers) * unit.unitWeight : 0;

  return {
    isDs,
    unitLabel: unit.label,
    operatingProfit,
    pool,
    perHead,
    amount: isDs ? perHead * (annualSalary / rule.referenceSalary) : rule.otherDivisionStock,
  };
}

/** 상·하반기 TAI 지급률. 실제 지급률은 2026년만 있고, 없는 소속·연도는 시나리오 값을 쓴다. */
function resolveTai(divisionCode, unitCode) {
  const source = controls.taiSource?.value || "ACTUAL";
  if (source === "CUSTOM") {
    return { first: toNumber(controls.taiFirstHalf), second: toNumber(controls.taiSecondHalf), isActual: false };
  }
  if (source === "ACTUAL" && controls.targetYear?.value === "2026") {
    const actual = taiRates2026.find((item) => item.division === divisionCode && (divisionCode !== "DS" || item.dsUnit === unitCode));
    if (actual) return { first: actual.firstHalf, second: actual.secondHalf, isActual: true };
  }
  const preset = scenarioMap[controls.scenario?.value] || scenarioPresets[1];
  return { first: preset.taiFirstHalf, second: preset.taiSecondHalf, isActual: false };
}

function formatTaiPair(tai) {
  const percent = (rate) => `${Number((rate * 100).toFixed(1))}%`;
  return `상반기 ${percent(tai.first)} / 하반기 ${percent(tai.second)}`;
}

function describeTaiSource() {
  const source = controls.taiSource?.value || "ACTUAL";
  if (source === "CUSTOM") return getMode() === "COUPLE" ? "아래 고급 설정의 값을 두 사람에게 똑같이 적용합니다." : "아래 고급 설정의 값을 씁니다.";
  if (source === "SCENARIO") return "위 시나리오 값을 씁니다.";
  if (controls.targetYear?.value !== "2026") return "아직 지급률이 없는 연도라 시나리오 값을 씁니다.";
  const divisionCodes = [controls.selfDivision?.value];
  if (getMode() === "COUPLE") divisionCodes.push(controls.spouseDivision?.value);
  if (divisionCodes.includes("DEVICE")) return "VD·DA·네트워크·의료기기는 지급률이 서로 달라 시나리오 값을 씁니다. 아래 지급률 표를 보고 직접 입력하세요.";
  return "소속별로 공지된 지급률을 씁니다.";
}

function resolveOpiRate(divisionCode) {
  const division = divisionMap[divisionCode] || divisions[0];
  const customRate = toNumber(controls.customOpiRate);
  if (customRate > 0) return customRate;
  if (getOpiMode() === "UNION_DEMAND" && division.code === "DS") return dsBonusRule.opiRate;
  if (controls.targetYear?.value === "2026" && getOpiMode() === "ACTUAL") return division.actual2026Rate;
  return division.scenarioRates[controls.scenario?.value] || division.scenarioRates.BASE;
}

function calculatePerson(annualSalary, divisionCode, unitCode) {
  const monthlyBase = annualSalary / 12;
  const tai = resolveTai(divisionCode, unitCode);
  const special = calculateSpecialBonus(annualSalary, divisionCode, unitCode);
  const opiRate = resolveOpiRate(divisionCode);
  const useUnionMode = getOpiMode() === "UNION_DEMAND";
  const opiAmount = isChecked(controls.includeOpi)
    ? annualSalary * opiRate + (useUnionMode ? special.amount : 0)
    : 0;
  const taiAmount = isChecked(controls.includeTai) ? monthlyBase * (tai.first + tai.second) : 0;
  const benefitsAmount = isChecked(controls.includeBenefits) ? toNumber(controls.benefits) : 0;
  const totalComp = annualSalary + opiAmount + taiAmount + benefitsAmount;

  return {
    annualSalary,
    opiRate,
    opiAmount,
    tai,
    taiAmount,
    benefitsAmount,
    totalComp,
    monthlyBase,
    monthlyCompView: totalComp / 12,
    monthlyBonusLift: (totalComp - annualSalary) / 12,
    special,
  };
}

function aggregateResults() {
  const mode = getMode();
  const self = calculatePerson(toNumber(controls.selfSalary), controls.selfDivision?.value, controls.selfDsUnit?.value);
  const spouse = mode === "COUPLE" ? calculatePerson(toNumber(controls.spouseSalary), controls.spouseDivision?.value, controls.spouseDsUnit?.value) : null;
  const totals = {
    annualSalary: self.annualSalary + (spouse ? spouse.annualSalary : 0),
    opiAmount: self.opiAmount + (spouse ? spouse.opiAmount : 0),
    taiAmount: self.taiAmount + (spouse ? spouse.taiAmount : 0),
    benefitsAmount: self.benefitsAmount + (spouse ? spouse.benefitsAmount : 0),
    totalComp: self.totalComp + (spouse ? spouse.totalComp : 0),
    monthlyBase: self.monthlyBase + (spouse ? spouse.monthlyBase : 0),
    monthlyCompView: self.monthlyCompView + (spouse ? spouse.monthlyCompView : 0),
    monthlyBonusLift: self.monthlyBonusLift + (spouse ? spouse.monthlyBonusLift : 0),
  };

  return { mode, self, spouse, totals };
}

function getCurrentOpiCap(result) {
  return result.totals.annualSalary * 0.5;
}

function renderSummary(result) {
  const isCouple = result.mode === "COUPLE";
  const opiMode = getOpiMode();
  const subtitle = opiMode === "UNION_DEMAND"
    ? `2026 합의 기준, 2027년 초 지급분 추정 (DS 영업이익 ${formatKoreanAmount(getOperatingProfit())})`
    : controls.targetYear?.value === "2026" && opiMode === "ACTUAL"
      ? "기존 OPI 기준 모드"
      : `${controls.targetYear?.value} ${scenarioMap[controls.scenario?.value].label} 시나리오`;

  setText("resultHeadline", isCouple ? "부부 총보상 핵심 카드" : "개인 총보상 핵심 카드");
  setText("resultSubcopy", subtitle);
  setText("salaryCardLabel", isCouple ? "부부 연봉 합산" : "연봉");
  setText("salarySummary", formatKoreanAmount(result.totals.annualSalary));
  setText("salarySummaryNote", isCouple ? `1인당 평균 ${formatKoreanAmount(result.totals.annualSalary / 2)}` : `평균 직원 보수 ${formatKoreanAmount(averageCompensation)}`);
  setText("rankMatrixOpiHead", opiMode === "UNION_DEMAND" ? "OPI·특별성과급" : "OPI");
  setText("opiSummaryLabel", opiMode === "UNION_DEMAND" ? "OPI·특별성과급" : "OPI");
  setText("opiSummary", formatKoreanAmount(result.totals.opiAmount));
  setText("opiSummaryNote", opiMode === "UNION_DEMAND" ? "특별성과급 포함 추정" : `${isCouple ? "합산" : divisionMap[controls.selfDivision?.value].actualLabel}`);
  setText("taiSummary", formatKoreanAmount(result.totals.taiAmount));
  setText("taiSummaryNote", isCouple ? "두 사람 합산" : `${formatTaiPair(result.self.tai)}${result.self.tai.isActual ? " (실제)" : ""}`);
  setText("totalSummary", formatKoreanAmount(result.totals.totalComp));
  setText("totalSummaryNote", `복지 ${formatKoreanAmount(result.totals.benefitsAmount)}`);
  setText("monthlySummary", formatKoreanAmount(result.totals.monthlyCompView));
  setText("monthlySummaryNote", isCouple ? `1인당 평균 ${formatKoreanAmount(result.totals.monthlyCompView / 2)}` : `월 기본 ${formatKoreanAmount(result.totals.monthlyBase)}`);
  updateNextStepLinks(result);
}

function updateNextStepLinks(result) {
  const bonusAmount = Math.max(0, Math.round(result.totals.opiAmount + result.totals.taiAmount));
  const annualSalary = Math.max(0, Math.round(result.totals.annualSalary));
  const monthlyInvest = Math.min(3_000_000, Math.max(100_000, Math.round((bonusAmount / 12) / 50_000) * 50_000));
  const afterTaxCta = $("samsungAfterTaxCta");
  const dcaCta = $("samsungDcaCta");

  if (afterTaxCta) {
    afterTaxCta.href = `/tools/bonus-after-tax-calculator/?bonus=${bonusAmount}&salary=${annualSalary}&company=samsung&year=${payrollYear()}`;
  }
  if (dcaCta) {
    dcaCta.href = `/tools/dca-investment-calculator/?m=${monthlyInvest}&p=10&a=SP500,NASDAQ100,QQQ&fx=1&div=1`;
  }
  setText("samsungNextStepNote", `성과급 ${formatKoreanAmount(bonusAmount)} 기준 · 투자 계산기는 월 ${formatKoreanAmount(monthlyInvest)} 적립으로 연결합니다.`);
}

function renderUnionSummary(result) {
  const people = [result.self, result.spouse].filter(Boolean);
  const { special } = result.self;
  const total = people.reduce((sum, person) => sum + person.special.amount, 0);
  const cap = getCurrentOpiCap(result);
  const gap = total - cap;

  setText("unionPoolSummary", formatKoreanAmount(special.pool));
  setText("unionPoolNote", special.pool > 0
    ? `DS 영업이익 ${formatKoreanAmount(special.operatingProfit)} × 10.5%`
    : "DS 영업이익이 200조 원보다 적으면 지급하지 않습니다");
  setText("unionPerHeadSummary", special.isDs ? formatKoreanAmount(special.perHead) : "대상 아님");
  setText("unionPerHeadNote", special.isDs ? `${special.unitLabel} · 연봉 8,200만 원 기준` : "DS 부문만 받습니다");
  setText("unionWeightedSummary", formatKoreanAmount(total));
  setText("unionWeightedNote", result.mode === "COUPLE" ? "부부 합산, 세전 추정" : special.isDs ? "내 연봉에 맞춘 세전 추정" : "DX·CSS 자사주 1회 지급");
  setText("unionVsCurrentCopy", `OPI 상한(연봉의 50%) ${formatKoreanAmount(cap)}보다 ${formatKoreanAmount(Math.abs(gap))} ${gap >= 0 ? "많습니다" : "적습니다"}. 실제 금액은 사업부별 지급률, 근무 기간, 평가에 따라 달라집니다.`);
}

function renderSummaryReport(result) {
  const isCouple = result.mode === "COUPLE";
  const rows = [
    [isCouple ? "부부 연봉 합산" : "연봉", formatWon(result.totals.annualSalary), false],
    [`${isCouple ? "부부 " : ""}${getOpiMode() === "UNION_DEMAND" ? "OPI·특별성과급" : "OPI"}${isCouple ? " 합산" : ""}`, formatWon(result.totals.opiAmount), false],
    [isCouple ? "부부 TAI 합산" : "TAI", formatWon(result.totals.taiAmount), false],
    [isCouple ? "부부 복지 합산" : "복지", formatWon(result.totals.benefitsAmount), false],
    [isCouple ? "부부 총보상" : "총보상", formatWon(result.totals.totalComp), true],
    ["월 기본 체감", formatWon(result.totals.monthlyBase), false],
    [isCouple ? "부부 월평균 총보상" : "월 총보상 체감", formatWon(result.totals.monthlyCompView), true],
    ["월 성과급 포함 증가분", formatWon(result.totals.monthlyBonusLift), true],
  ];

  $("summaryReportList").innerHTML = rows.map(([label, value, highlight]) => `
    <div class="report-row${highlight ? " is-highlight" : ""}">
      <span class="report-row__label">${label}</span>
      <strong class="report-row__value">${value}</strong>
    </div>
  `).join("");
}

function renderNetReport(result) {
  const enabled = isChecked(controls.includeNetEstimate);
  if (controls.netPanel) controls.netPanel.hidden = !enabled;
  if (!enabled) {
    $("netReportList").innerHTML = "";
    return;
  }

  const baseNet = sumMonthlyNet([result.self, result.spouse], "annualSalary");
  const totalNet = sumMonthlyNet([result.self, result.spouse], "totalComp");
  const rows = [
    [result.mode === "COUPLE" ? "부부 월 기본 실수령 추정" : "월 기본 실수령 추정", formatWon(baseNet)],
    [result.mode === "COUPLE" ? "부부 월 총보상 실수령 추정" : "월 총보상 실수령 추정", formatWon(totalNet)],
    [result.mode === "COUPLE" ? "1인당 평균 실수령 추정" : "월 실수령 증가분 추정", formatWon(result.mode === "COUPLE" ? totalNet / 2 : totalNet - baseNet)],
    ["안내", `${payrollYear()}년 요율 참고 추정치`],
  ];

  $("netReportList").innerHTML = rows.map(([label, value]) => `
    <div class="report-row">
      <span class="report-row__label">${label}</span>
      <strong class="report-row__value">${value}</strong>
    </div>
  `).join("");
}

function renderRankMatrix() {
  const sampleDivision = controls.selfDivision?.value;
  $("rankMatrixList").innerHTML = rankPresets.map((rank) => {
    const row = calculatePerson(rank.defaultSalary, sampleDivision, controls.selfDsUnit?.value);
    return `
      <div class="matrix-row">
        <span class="matrix-row__cell matrix-row__cell--label">${rank.label}</span>
        <span class="matrix-row__cell">${formatKoreanAmount(rank.defaultSalary)}</span>
        <span class="matrix-row__cell">${formatKoreanAmount(row.opiAmount)}</span>
        <span class="matrix-row__cell matrix-row__cell--strong">${formatKoreanAmount(row.totalComp)}</span>
        <span class="matrix-row__cell matrix-row__cell--strong">${formatKoreanAmount(row.monthlyCompView)}</span>
      </div>
    `;
  }).join("");
}

function withTemporaryYear(yearCode, callback) {
  const savedYear = controls.targetYear?.value;
  const actualInput = document.querySelector('input[name="opiMode"][value="ACTUAL"]');
  const scenarioInput = document.querySelector('input[name="opiMode"][value="SCENARIO"]');
  const unionInput = document.querySelector('input[name="opiMode"][value="UNION_DEMAND"]');
  const savedMode = getOpiMode();

  if (controls.targetYear) controls.targetYear.value = yearCode;
  if (yearCode !== "2026" && savedMode === "ACTUAL" && scenarioInput) scenarioInput.checked = true;

  const value = callback();

  if (controls.targetYear) controls.targetYear.value = savedYear;
  if (savedMode === "ACTUAL" && actualInput) actualInput.checked = true;
  if (savedMode === "SCENARIO" && scenarioInput) scenarioInput.checked = true;
  if (savedMode === "UNION_DEMAND" && unionInput) unionInput.checked = true;

  return value;
}

function renderScenarioYears() {
  const currentYear = controls.targetYear?.value;
  $("scenarioYearGrid").innerHTML = yearOptions.map((year) => {
    const total = withTemporaryYear(year.code, () => aggregateResults().totals.totalComp);
    const note = getOpiMode() === "UNION_DEMAND" ? "2026 합의 추정" : year.code === "2026" ? "기존 기준 또는 시나리오" : "시뮬레이션";
    return `
      <article class="scenario-year-card${currentYear === year.code ? " is-active" : ""}">
        <p>${year.label}</p>
        <strong>${formatKoreanAmount(total)}</strong>
        <span>${note}</span>
      </article>
    `;
  }).join("");
}

let samsungDonutChart = null;
function renderDonutChart(totals) {
  const canvas = $("samsung-donut-chart");
  if (!canvas || !window.Chart) return;
  const data = [totals.annualSalary, totals.opiAmount, totals.taiAmount, totals.benefitsAmount];
  const labels = ["연봉", getOpiMode() === "UNION_DEMAND" ? "OPI·특별성과급" : "OPI", "TAI", "복지"];
  const colors = ["rgba(148,163,184,0.80)", "rgba(15,110,86,0.82)", "rgba(186,117,23,0.78)", "rgba(83,74,183,0.65)"];
  if (samsungDonutChart) samsungDonutChart.destroy();
  const total = data.reduce((a, b) => a + b, 0);
  const centerPlugin = {
    id: "samsungDonutCenter",
    afterDraw(chart) {
      const { ctx, chartArea: { left, right, top, bottom } } = chart;
      const cx = (left + right) / 2;
      const cy = (top + bottom) / 2;
      ctx.save();
      ctx.font = "700 13px sans-serif";
      ctx.fillStyle = "#475569";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("총보상", cx, cy - 11);
      ctx.font = "700 16px sans-serif";
      ctx.fillStyle = "#0f172a";
      ctx.fillText(formatKoreanAmount(total), cx, cy + 11);
      ctx.restore();
    },
  };
  samsungDonutChart = new window.Chart(canvas.getContext("2d"), {
    type: "doughnut",
    data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 1, borderColor: "#fff" }] },
    options: { ...buildDefaultOptions(), cutout: "62%", plugins: { legend: { position: "bottom", labels: { boxWidth: 12, padding: 10, font: { size: 11 } } } } },
    plugins: [centerPlugin],
  });
}

let samsungRankChart = null;
function renderRankChart() {
  const canvas = $("samsung-rank-chart");
  if (!canvas || !window.Chart) return;
  const sampleDivision = controls.selfDivision?.value;
  const currentSalary = Number(controls.selfSalary?.value || 0);
  const items = rankPresets.map((rank) => {
    const row = calculatePerson(rank.defaultSalary, sampleDivision, controls.selfDsUnit?.value);
    return {
      label: rank.label,
      total: row.totalComp,
      isCurrent: Math.abs(rank.defaultSalary - currentSalary) < 5_000_000,
    };
  });
  if (samsungRankChart) samsungRankChart.destroy();
  samsungRankChart = new window.Chart(canvas.getContext("2d"), {
    type: "bar",
    data: {
      labels: items.map((item) => item.label),
      datasets: [{
        label: "총보상",
        data: items.map((item) => item.total),
        backgroundColor: items.map((item) => item.isCurrent ? "rgba(15,110,86,0.88)" : "rgba(148,163,184,0.60)"),
        borderRadius: 4,
      }],
    },
    options: {
      ...buildDefaultOptions(),
      indexAxis: "y",
      layout: { padding: { right: 84 } },
      plugins: { legend: { display: false } },
      scales: { x: { display: false }, y: { grid: { display: false } } },
    },
    plugins: [makeLabelPlugin(formatKoreanAmount)],
  });
}

let samsungScenarioChart = null;
function renderScenarioChart() {
  const canvas = $("samsung-scenario-chart");
  if (!canvas || !window.Chart) return;
  const years = yearOptions.map((year) => withTemporaryYear(year.code, () => {
    const r = aggregateResults();
    return {
      label: year.label,
      salary: r.totals.annualSalary,
      opi: r.totals.opiAmount,
      tai: r.totals.taiAmount,
      benefits: r.totals.benefitsAmount,
    };
  }));
  if (samsungScenarioChart) samsungScenarioChart.destroy();
  samsungScenarioChart = new window.Chart(canvas.getContext("2d"), {
    type: "bar",
    data: {
      labels: years.map((year) => year.label),
      datasets: [
        { label: "연봉", data: years.map((year) => year.salary), backgroundColor: "rgba(148,163,184,0.75)", stack: "s" },
        { label: "OPI", data: years.map((year) => year.opi), backgroundColor: "rgba(15,110,86,0.80)", stack: "s" },
        { label: "TAI", data: years.map((year) => year.tai), backgroundColor: "rgba(186,117,23,0.75)", stack: "s" },
        { label: "복지", data: years.map((year) => year.benefits), backgroundColor: "rgba(83,74,183,0.60)", stack: "s" },
      ],
    },
    options: {
      ...buildDefaultOptions(),
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: { stacked: true, ticks: { callback: (value) => formatKRW(value) } },
      },
      plugins: { legend: { position: "bottom", labels: { boxWidth: 12, padding: 10, font: { size: 11 } } } },
    },
  });
}

function renderComparisons(result) {
  $("comparisonGrid").innerHTML = comparisonCards.map((item) => {
    const gap = result.totals.totalComp - item.annualTotal;
    const toneClass = gap >= 0 ? "is-positive" : "is-muted";
    const gapCopy = gap >= 0 ? `${formatKoreanAmount(gap)} 높음` : `${formatKoreanAmount(Math.abs(gap))} 낮음`;
    return `
      <article class="comparison-card ${toneClass}">
        <p>${item.label}</p>
        <strong>${formatKoreanAmount(item.annualTotal)}</strong>
        <span>${item.note}</span>
        <em>${gapCopy}</em>
      </article>
    `;
  }).join("");
}

function render() {
  normalizeControls();
  syncSalarySlider(controls.selfSalary, "selfSalarySlider", "selfSalarySliderVal");
  syncSalarySlider(controls.spouseSalary, "spouseSalarySlider", "spouseSalarySliderVal");
  const result = aggregateResults();
  renderSummary(result);
  renderUnionSummary(result);
  renderSummaryReport(result);
  renderNetReport(result);
  renderDonutChart(result.totals);
  renderRankChart();
  renderScenarioChart();
  renderRankMatrix();
  renderScenarioYears();
  renderComparisons(result);
}

function flashButton(button, label) {
  if (!button) return;
  const original = button.textContent;
  button.textContent = label;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1500);
}

function resetPage() {
  if (controls.modeSingle) controls.modeSingle.checked = true;
  if (controls.selfRank) controls.selfRank.value = rankPresets[0].code;
  if (controls.spouseRank) controls.spouseRank.value = rankPresets[1].code;
  if (controls.selfDivision) controls.selfDivision.value = "DS";
  if (controls.spouseDivision) controls.spouseDivision.value = divisions[0].code;
  syncRecommendedSalary(controls.selfRank, controls.selfSalary, "selfSalaryHint");
  syncRecommendedSalary(controls.spouseRank, controls.spouseSalary, "spouseSalaryHint");
  if (controls.targetYear) controls.targetYear.value = "2026";
  const opiActual = document.querySelector('input[name="opiMode"][value="ACTUAL"]');
  if (opiActual) opiActual.checked = true;
  if (controls.scenario) controls.scenario.value = "BASE";
  if (controls.operatingProfitScenario) controls.operatingProfitScenario.value = dsProfitScenarios[0].code;
  if (controls.selfDsUnit) controls.selfDsUnit.value = dsBonusUnits[0].code;
  if (controls.spouseDsUnit) controls.spouseDsUnit.value = dsBonusUnits[0].code;
  if (controls.benefits) controls.benefits.value = String(defaultBenefits);
  if (controls.eligibleEmployees) controls.eligibleEmployees.value = String(dsBonusRule.employees);
  if (controls.customOperatingProfit) controls.customOperatingProfit.value = "0";
  if (controls.includeOpi) controls.includeOpi.checked = true;
  if (controls.includeTai) controls.includeTai.checked = true;
  if (controls.includeBenefits) controls.includeBenefits.checked = true;
  if (controls.customOpiRate) controls.customOpiRate.value = "0";
  if (controls.taiSource) controls.taiSource.value = "ACTUAL";
  if (controls.includeNetEstimate) controls.includeNetEstimate.checked = true;
  render();
}

[controls.selfRank, controls.spouseRank].forEach((select) => {
  select?.addEventListener("change", () => {
    if (select === controls.selfRank) syncRecommendedSalary(controls.selfRank, controls.selfSalary, "selfSalaryHint");
    if (select === controls.spouseRank) syncRecommendedSalary(controls.spouseRank, controls.spouseSalary, "spouseSalaryHint");
    render();
  });
});

// 지급률을 직접 고치면 '직접 입력'으로 바꿔, 다른 칸을 건드려도 입력값이 남게 한다.
[controls.taiFirstHalf, controls.taiSecondHalf].forEach((input) => {
  input?.addEventListener("input", () => {
    if (controls.taiSource) controls.taiSource.value = "CUSTOM";
  });
});

[
  controls.selfDivision,
  controls.spouseDivision,
  controls.selfSalary,
  controls.spouseSalary,
  controls.targetYear,
  controls.scenario,
  controls.benefits,
  controls.operatingProfitScenario,
  controls.selfDsUnit,
  controls.spouseDsUnit,
  controls.eligibleEmployees,
  controls.customOperatingProfit,
  controls.includeOpi,
  controls.includeTai,
  controls.includeBenefits,
  controls.customOpiRate,
  controls.taiSource,
  controls.taiFirstHalf,
  controls.taiSecondHalf,
  controls.includeNetEstimate,
  controls.modeSingle,
  controls.modeCouple,
].forEach((element) => {
  element?.addEventListener(element.type === "checkbox" || element.type === "radio" ? "change" : "input", render);
  element?.addEventListener("change", render);
});

$("selfSalarySlider")?.addEventListener("input", () => {
  if (controls.selfSalary) controls.selfSalary.value = $("selfSalarySlider").value;
  syncSalarySlider(controls.selfSalary, "selfSalarySlider", "selfSalarySliderVal");
  render();
});

$("spouseSalarySlider")?.addEventListener("input", () => {
  if (controls.spouseSalary) controls.spouseSalary.value = $("spouseSalarySlider").value;
  syncSalarySlider(controls.spouseSalary, "spouseSalarySlider", "spouseSalarySliderVal");
  render();
});

document.querySelectorAll('input[name="opiMode"]').forEach((radio) => {
  radio.addEventListener("change", render);
});

$("calcSamsungBonusBtn")?.addEventListener("click", render);
// 2027년 초 지급분은 2026년 실적에 '2026 합의' 기준을 적용한 추정이다.
$("samsungNextPayoutBtn")?.addEventListener("click", () => {
  const unionInput = document.querySelector('input[name="opiMode"][value="UNION_DEMAND"]');
  if (controls.targetYear) controls.targetYear.value = "2026";
  if (unionInput) unionInput.checked = true;
  render();
});
$("resetSamsungBonusBtn")?.addEventListener("click", () => {
  resetPage();
  flashButton($("resetSamsungBonusBtn"), "초기화됨");
});
$("copySamsungBonusLinkBtn")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    flashButton($("copySamsungBonusLinkBtn"), "링크 복사됨");
  } catch {
    flashButton($("copySamsungBonusLinkBtn"), "복사 실패");
  }
});

resetPage();
