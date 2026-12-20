import assert from "node:assert/strict";
import { YETC_EXAMPLE_SALARIES, YETC_RULES, yetcExampleInput } from "../src/data/yearEndTaxRefundCalculator.ts";
import { createCalculator } from "../public/scripts/year-end-tax-refund-calculator.js";

const calc = createCalculator(YETC_RULES);
const rows = YETC_EXAMPLE_SALARIES.map((salary) => {
  const input = yetcExampleInput(salary);
  const result = calc.calculate(input);
  return [salary, result.taxBase, result.finalTax, calc.compareScenario(input, "irpAmount", 3_000_000).incomeTaxDecrease];
});
assert.deepEqual(rows, [
  [35_000_000, 18_848_916, 843_337, 450_000],
  [50_000_000, 30_641_309, 2_676_196, 450_000],
  [70_000_000, 47_697_832, 5_234_674, 360_000],
]);
console.log("연말정산 연봉별 예시 3건 통과");
