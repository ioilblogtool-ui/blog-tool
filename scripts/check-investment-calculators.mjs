// 배당·적립식·파이어·코인 계산식 검사.   npm run build && node scripts/check-investment-calculators.mjs
import { readFileSync } from "node:fs";
import { calculateDividendIncome } from "../public/scripts/dividend-income-core.js";
import { annualizedDcaReturn, calcDca } from "../public/scripts/dca-investment-core.js";
import { formatManwonText, parseManwon, simulateProjection, simulateRetirementDepletion, wonToManwonText } from "../public/scripts/fire-core.js";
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

// 적립식: 1년 수익률이 그대로 재현되고, 배당이 든 수익률에는 배당을 더하지 않는다
const { DCA_ASSETS } = config(page("tools/dca-investment-calculator"), "dcaConfig");
const asset = (id) => DCA_ASSETS.find((a) => a.id === id);
const flat = { availableFrom: 2020, yearlyReturns: { 2020: 0.75, 2021: 0 }, currency: "KRW" };
eq("첫 달 적립금의 1년 수익", calcDca({ ...flat, yearlyReturns: { 2020: 0, 2021: 0.75 } }, 1e6, 2020, 2, false, false).yearlyValues[0].value, 12e6);
eq("이전 원금에 75% 반영", calcDca({ ...flat, yearlyReturns: { 2020: 0, 2021: 0.75 } }, 1e6, 2020, 2, false, false).finalValue - calcDca({ ...flat, availableFrom: 2021, yearlyReturns: { 2021: 0.75 } }, 1e6, 2021, 1, false, false).finalValue, 21e6, 2);
const dca = (id, dividendOn = true) => calcDca(asset(id), 300_000, 2016, 10, false, dividendOn);
eq("코스피 10년(만원)", dca("KOSPI").finalValue / 1e4, 6297);
eq("엔비디아 10년(만원)", dca("NVDA").finalValue / 1e4, 121_664);
if (asset("SP500").totalReturnThrough !== 2024) errors.push("S&P500 수익률에 배당이 포함됐다는 표시가 없음");
if (!(dca("SP500", false).finalValue < dca("SP500").finalValue)) errors.push("배당을 꺼도 S&P500 결과가 줄지 않음");
eq("연 수익률 역산", annualizedDcaReturn(1e5, 120, Array.from({ length: 120 }).reduce((v) => (v + 1e5) * Math.pow(1.08, 1 / 12), 0)), 8, 0.001);

// 파이어: 칸 단위는 언제나 만원, 은퇴 생활비는 은퇴 시점 물가에서 시작
if (["3", "30", "300", "120000"].map(parseManwon).join() !== "3,30,300,120000") errors.push("파이어 금액 입력을 만원으로 읽지 않음");
if (formatManwonText("120000") !== "120,000" || wonToManwonText(2e9) !== "200,000") errors.push("파이어 금액 표시 오류");
const fire = { currentAge: 35, targetRetireAge: 50, currentNetWorth: 1.8e8, monthlyExpense: 3e6, monthlyInvestment: 1.5e6, annualReturnRate: 0.05, inflationRate: 0.025, withdrawalRate: 0.04, monthlyPassiveIncome: 0, monthlyPension: 0 };
const depletion = simulateRetirementDepletion(fire, simulateProjection(fire));
eq("은퇴 첫 달 생활비", depletion.startMonthlyNeed, 3e6 * Math.pow(1.025, 15));
eq("수익률 5% 자산 소진 나이", depletion.depletedAge, 68.4, 0.1);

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
