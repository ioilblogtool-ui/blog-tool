// ISA 절세 시뮬레이터와 ETF 분배금 계산기: 손으로 푼 사례와 화면 연결을 확인한다.
//   npm run build && node scripts/check-isa-tax-calculator.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ISA_LIMITS, ISA_PRODUCTS, ISA_TYPES } from "../src/data/isaCalculator.ts";
import { isaDistributionYearlyTax, isaTax, simulateIsa } from "../public/scripts/isa-tax-core.js";

const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1, `${message}: ${actual} ≠ ${expected}`);
const type = (id) => ISA_TYPES.find((t) => t.id === id);
const run = ({ typeId = "general", productId = "etf", ...input }) => simulateIsa({
  annual: 10_000_000, ratePercent: 10, years: 3, totalMax: ISA_LIMITS.totalMax,
  taxFreeLimit: type(typeId).taxFreeLimit, excessRate: type(typeId).excessRate,
  normalTaxRate: ISA_PRODUCTS.find((p) => p.id === productId).normalTaxRate, ...input,
});

// 1. 1,000만원씩 3년, 수익률 10%
// ISA: 1,100만 → 2,310만 → 3,641만. 순이익 641만, 과세 441만 x 9.9% = 436,590
const base = run({});
near(base.isaProfit, 6_410_000, "ISA 순이익");
near(base.isaTax, 436_590, "ISA 세금");
near(base.isaFinal, 35_973_410, "ISA 수령액");
// 일반: 해마다 세금 15.4만 → 32.42836만 → 51.02238...만
// 1년 말 1,084.6만, 2년 말 2,260.95716만, 3년 말 3,536.8341357...만
near(base.normalFinal, ((1e7 * 1.0846 + 1e7) * 1.0846 + 1e7) * 1.0846, "일반 계좌 수령액");
near(base.normalTax, base.normalProfit * 0.154, "일반 계좌 세금은 세전 수익의 15.4%");
near(base.normalFinal, base.principal + base.normalProfit - base.normalTax, "일반 계좌 수령액 = 원금 + 수익 - 세금");
near(run({ typeId: "seomin" }).isaTax, 238_590, "서민형 ISA 세금"); // 241만 x 9.9%

// 2. 납입 시점 가정이 같다: 세금이 없으면 두 계좌가 같다
const stock = run({ productId: "stock", years: 10 });
near(stock.isaFinal, stock.normalFinal, "국내주식 매매차익");
assert.deepEqual([stock.isaTax, stock.normalTax, stock.taxSaved], [0, 0, 0]);

// 3. 총 납입한도 1억원
assert.equal(run({ annual: 20_000_000, years: 10 }).principal, 100_000_000);
assert.equal(run({ annual: 12_000_000, years: 9 }).principal, 100_000_000);

// 4. 절세액은 기간이 길수록 줄지 않는다
for (const { id } of ISA_TYPES) {
  const saved = [3, 4, 5, 6, 7, 8, 9, 10].map((years) => run({ typeId: id, years, ratePercent: 5 }).taxSaved);
  saved.slice(1).forEach((value, i) => assert.ok(value > saved[i], `${id} ${i + 4}년차 절세액 증가`));
}

// 5. 비과세 한도는 계약기간 전체에 한 번: 월 50만원 x 36개월 = 1,800만원
assert.deepEqual(isaTax(1_000_000, 2_000_000), { taxFree: 1_000_000, taxable: 0, tax: 0 });
near(isaDistributionYearlyTax(6_000_000, 2_000_000) * 3, 1_584_000, "일반형 3년 세금");
near(isaDistributionYearlyTax(6_000_000, 4_000_000) * 3, 1_386_000, "서민형 3년 세금");

// 6. 화면: 모듈로 불러오고 예전 문구가 남지 않았다
const html = (slug) => readFileSync(new URL(`../dist/tools/${slug}/index.html`, import.meta.url), "utf8");
for (const slug of ["isa-tax-calculator", "etf-distribution-tax-calculator"]) {
  assert.match(html(slug), new RegExp(`<script type="module" src="/scripts/${slug}\\.js\\?v=`), `${slug} 모듈 스크립트`);
}
assert.doesNotMatch(html("etf-distribution-tax-calculator"), /연간 순이익 200만원|92,400원/);
assert.doesNotMatch(html("stock-brokerage-fee-calculator"), /연 200~400만원/);

console.log("ISA 세금 계산 검사 통과");
