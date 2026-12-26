// 배당·적립식·파이어·코인 계산식 검사.   npm run build && node scripts/check-investment-calculators.mjs
import { readFileSync } from "node:fs";
import { calculateDividendIncome } from "../public/scripts/dividend-income-core.js";
import { annualizedDcaReturn, calcDca } from "../public/scripts/dca-investment-core.js";
import { formatManwonText, parseManwon, simulateProjection, simulateRetirementDepletion, spendingCutRows, wonToManwonText } from "../public/scripts/fire-core.js";
import { calcCoinDca, calcCoinTax, formatPriceText, parsePrice } from "../public/scripts/coin-price-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 1) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const page = (path) => readFileSync(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
const config = (html, id) => JSON.parse(html.match(new RegExp(`<script id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1]);
const has = (name, html, text) => html.includes(text) || errors.push(`${name}: "${text}" 문구가 없음`);
const hasNot = (name, html, text) => html.includes(text) && errors.push(`${name}: 옛 문구 "${text}"가 남음`);

// 배당
const dividend = { mode: "principal", principal: 5e7, targetMonthlyIncome: 5e5, annualDividendYield: 5, taxRate: 15.4, reinvestEnabled: true, monthlyContribution: 0, dividendGrowthRate: 0, priceGrowthRate: 0, simulationYears: 20 };
eq("배당 세후 월", calculateDividendIncome(dividend).netMonthly, 176_250);
eq("월 50만원에 필요한 원금", calculateDividendIncome({ ...dividend, mode: "targetIncome" }).requiredPrincipal, 141_843_972);

// 적립식: 1년 수익률이 그대로 재현되고, 배당과 환율이 한 번씩만 반영된다
const { DCA_ASSETS, USD_KRW_RATES, DCA_END_YEAR } = config(page("tools/dca-investment-calculator"), "dcaConfig");
const asset = (id) => DCA_ASSETS.find((a) => a.id === id);
const flat = { availableFrom: 2020, yearlyReturns: { 2020: 0.75, 2021: 0 }, currency: "KRW" };
eq("첫 달 적립금의 1년 수익", calcDca({ ...flat, yearlyReturns: { 2020: 0, 2021: 0.75 } }, 1e6, 2020, 2, false, false).yearlyValues[0].value, 12e6);
eq("이전 원금에 75% 반영", calcDca({ ...flat, yearlyReturns: { 2020: 0, 2021: 0.75 } }, 1e6, 2020, 2, false, false).finalValue - calcDca({ ...flat, availableFrom: 2021, yearlyReturns: { 2021: 0.75 } }, 1e6, 2021, 1, false, false).finalValue, 21e6, 2);
const dca = (id, dividendOn = true) => calcDca(asset(id), 300_000, 2016, 10, false, dividendOn);
// 실제 월말 종가로 매달 산 결과(Yahoo, 배당 제외)와 크게 벌어지지 않아야 한다
for (const [id, real] of Object.entries({ SP500: 7296, KOSPI: 6280, NVDA: 119_913, SEC: 8203, SKHYNIX: 28_305, KIA: 8290, GLD: 9113, ALTEOGEN: 119_554, LLY: 24_734 })) {
  eq(`${id} 10년(만원)`, dca(id, false).finalValue / 1e4, real, real * 0.05);
}
// 공개된 배당 포함 연 수익률
for (const [id, year, total] of [["SP500", 2008, -0.37], ["SP500", 2013, 0.324], ["SP500", 2022, -0.181], ["SP500", 2024, 0.25], ["RUSSELL2000", 2013, 0.388]]) {
  eq(`${id} ${year}년 배당 포함`, asset(id).yearlyReturns[year] + asset(id).dividendYields[year], total, 0.002);
}
// 같은 지수를 따르는 상품은 결과가 비슷해야 한다
eq("나스닥100과 QQQ", dca("QQQ").finalValue / dca("NASDAQ100").finalValue, 1, 0.01);
eq("S&P500과 VOO", dca("VOO").finalValue / dca("SP500").finalValue, 1, 0.01);
for (const a of DCA_ASSETS) {
  const years = Object.keys(a.yearlyReturns).map(Number);
  if (years[0] !== a.availableFrom || years.at(-1) !== DCA_END_YEAR || years.length !== DCA_END_YEAR - a.availableFrom + 1) errors.push(`${a.id}: 빠진 해가 있음`);
}
for (const [id, first] of Object.entries({ OKINS: 2015, TSLA: 2011, META: 2013, CELLTRION: 2009 })) eq(`${id} 시작 연도`, asset(id).availableFrom, first, 0);
for (let y = 2006; y <= 2009; y += 1) eq(`SK하이닉스 ${y}년 무배당`, asset("SKHYNIX").dividendYields[y] ?? 0, 0, 0);
// 환율만 10% 오르면 달러 자산은 10%, 원화 자산은 그대로
const usd = { ...flat, yearlyReturns: { 2020: 0 }, currency: "USD" };
const oneYear = (a) => calcDca(a, 1e6, 2020, 1, true, false, { 2019: 1000, 2020: 1100 }).finalValue;
eq("환율 10% 상승 뒤 연 수익률", calcDca(usd, 1e6, 2020, 1, true, false, { 2019: 1000, 2020: 1100 }).annualReturn, 10, 0.1);
eq("원화 자산은 환율 무관", oneYear({ ...usd, currency: "KRW" }), 12e6);
const dcaHtml = page("tools/dca-investment-calculator");
for (const old of ["70종목", "70개 이상", "2026년 5월 21일", "최대 6개 자산"]) hasNot("적립식", dcaHtml, old);
for (const id of ["SP500", "KOSPI"]) {
  const value = Math.round(calcDca(asset(id), 300_000, DCA_END_YEAR - 9, 10, true, true, USD_KRW_RATES).finalValue / 1e4);
  has("적립식 예시", dcaHtml, `${value.toLocaleString("ko-KR")}만원`);
}
const dcaDescription = dcaHtml.match(/<meta name="description" content="([^"]*)"/)[1].replace("&amp;", "&");
if (dcaDescription.length < 80 || dcaDescription.length > 120) errors.push(`적립식 설명 길이 ${dcaDescription.length}`);
if (!(dca("SP500", false).finalValue < dca("SP500").finalValue)) errors.push("배당을 꺼도 S&P500 결과가 줄지 않음");
eq("연 수익률 역산", annualizedDcaReturn(1e5, 120, Array.from({ length: 120 }).reduce((v) => (v + 1e5) * Math.pow(1.08, 1 / 12), 0)), 8, 0.001);

// 파이어: 칸 단위는 언제나 만원, 은퇴 생활비는 은퇴 시점 물가에서 시작
if (["3", "30", "300", "120000"].map(parseManwon).join() !== "3,30,300,120000") errors.push("파이어 금액 입력을 만원으로 읽지 않음");
if (formatManwonText("120000") !== "120,000" || wonToManwonText(2e9) !== "200,000") errors.push("파이어 금액 표시 오류");
const fire = { currentAge: 35, targetRetireAge: 50, currentNetWorth: 1.8e8, monthlyExpense: 3e6, monthlyInvestment: 1.5e6, annualReturnRate: 0.05, inflationRate: 0.025, withdrawalRate: 0.04, monthlyPassiveIncome: 0, monthlyPension: 0, pensionStartAge: 65 };
const depletion = simulateRetirementDepletion(fire, simulateProjection(fire));
eq("은퇴 첫 달 생활비", depletion.startMonthlyNeed, 3e6 * Math.pow(1.025, 15));
eq("수익률 5% 자산 소진 나이", depletion.depletedAge, 68.4, 0.1);
// 연금은 받는 나이부터: 50세 은퇴면 65세까지 비는 15년치를 목표에 더한다
const pension = { ...fire, annualReturnRate: 0.07, monthlyPension: 1e6 };
eq("연금 공백 반영 목표(오늘 돈)", simulateProjection(pension).targetToday, 6e8 + 1e6 * 12 * 15);
eq("65세 은퇴 목표(오늘 돈)", simulateProjection({ ...pension, targetRetireAge: 65 }).targetToday, 6e8);
eq("65세 전에는 연금 없음", simulateRetirementDepletion(pension, simulateProjection(pension)).startMonthlyNeed, 3e6 * Math.pow(1.025, 15));
const noGrowth = { ...pension, inflationRate: 0, annualReturnRate: 0 };
eq("연금 시작 뒤 1년 인출액", (() => { const p = simulateRetirementDepletion(noGrowth, { projectedAtDesired: 2e9 }).points; return p[16].asset - p[17].asset; })(), 24e6);
eq("95세까지 계산", simulateRetirementDepletion(noGrowth, { projectedAtDesired: 2e9 }).points.at(-1).age, 95, 0);
// 생활비 줄이기: 줄인 만큼 투자금이 늘고, 물가 0·수익률 0이면 손으로 셀 수 있다
const cuts = spendingCutRows({ ...noGrowth, monthlyPension: 0, currentAge: 20, currentNetWorth: 0, monthlyExpense: 2e6, monthlyInvestment: 2e6 });
eq("지금대로 6억 ÷ 200만", cuts[0].retireAge, 20 + 300 / 12, 0.001);
eq("10% 줄이면 5.4억 ÷ 220만", cuts[1].retireAge, 20 + Math.ceil(5.4e8 / 2.2e6) / 12, 0.001);
eq("20% 줄인 월 투자금", cuts[2].monthlyInvestment, 2.4e6);
if (!(cuts[2].yearsSooner > cuts[1].yearsSooner && cuts[1].yearsSooner > 0)) errors.push("생활비를 더 줄였는데 더 빨라지지 않음");
const fireHtml = page("tools/fire-calculator");
const fireConfig = config(fireHtml, "fireConfig");
for (const b of fireConfig.FIRE_CAGR_BENCHMARKS) {
  const a = asset(b.assetCode);
  for (const n of [5, 10, 20]) {
    if (b[`cagr${n}y`] === null) { if (a.availableFrom <= DCA_END_YEAR - n + 1) errors.push(`${b.label} ${n}년 수익률이 빠짐`); continue; }
    let v = 1;
    for (let y = DCA_END_YEAR - n + 1; y <= DCA_END_YEAR; y += 1) v *= 1 + a.yearlyReturns[y] + (a.dividendYields?.[y] ?? 0);
    eq(`${b.label} ${n}년 연평균`, b[`cagr${n}y`], v ** (1 / n) - 1, 1e-6);
  }
}
for (const text of ["9억원", "10억 2,857만원", "연금 받는 나이", "fireCutTableBody", "조기 은퇴 가능 나이"]) has("파이어", fireHtml, text);
for (const old of ["168만 9천원", "168.9", "All Weather", "재현 불가", "언제쯌", "이분 탐색"]) hasNot("파이어", fireHtml, old);

// 코인
if (parsePrice("250.5") !== 250.5 || parsePrice("0.02") !== 0.02 || parsePrice("") !== null || formatPriceText("1234.") !== "1,234.") errors.push("코인 단가 소수점 처리 오류");
eq("코인 적립 단순 모드", calcCoinDca({ monthlyAmount: 1e5, months: 24, currentPrice: 0.5, startPrice: null }).totalCoins, 4_800_000);
const taxHtml = page("tools/coin-tax-calculator");
const { CTC_RULES, CTC_SCENARIO_PRESETS, CTC_DEFAULT_INPUT } = config(taxHtml, "coinTaxCalculatorConfig");
eq("코인 세금 2029년", calcCoinTax(CTC_DEFAULT_INPUT, CTC_RULES).estimatedTax, 19_237_900);
eq("코인 세금 2028년까지", calcCoinTax({ ...CTC_DEFAULT_INPUT, taxYear: 2028 }, CTC_RULES).estimatedTax, 0);
eq("250만 이하 예시", calcCoinTax({ ...CTC_DEFAULT_INPUT, ...CTC_SCENARIO_PRESETS.find((p) => p.id === "under-deduction").values }, CTC_RULES).estimatedTax, 0);
hasNot("코인 세금", taxHtml, "2027년 1월 1일 이후");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
