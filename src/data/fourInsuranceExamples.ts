// 4대보험 계산기 예시표. 화면 계산기와 같은 모듈로 빌드할 때 만든다
import { calculateFourInsuranceComparison } from "../../public/scripts/four-insurance-core.js";
import { SOCIAL_INSURANCE_RULES } from "./socialInsuranceRules.ts";

export const FIC_EXAMPLE_NON_TAXABLE = 200_000;
export const FIC_EXAMPLE_SALARIES = [3_000_000, 4_000_000, 5_000_000, 7_000_000];

interface ExampleItem {
  kind: string;
  employeeWon: number;
}

export function fourInsuranceExamples() {
  return FIC_EXAMPLE_SALARIES.map((gross) => {
    const period = (month: string) => ({
      month,
      grossPayWon: gross,
      nonTaxablePayWon: FIC_EXAMPLE_NON_TAXABLE,
      basisMode: "simple_estimate",
      explicitBases: {},
      applicability: { pension: "applies", health: "applies", employment: "applies" },
    });
    const result = calculateFourInsuranceComparison(
      {
        comparisonMode: "same_basis",
        before: period("2026-11"),
        after: period("2027-01"),
        assumptions: { employmentScenario: true },
        tax: { mode: "excluded" },
      },
      SOCIAL_INSURANCE_RULES,
    ).value!;
    const pick = (items: ExampleItem[], kind: string) => items.find((item) => item.kind === kind)!.employeeWon;
    const side = (items: ExampleItem[], total: number) => ({
      pension: pick(items, "pension"),
      health: pick(items, "health"),
      care: pick(items, "long_term_care"),
      total,
    });
    return {
      gross,
      before: side(result.before.items, result.comparison.beforeSubtotalWon),
      after: side(result.after.items, result.comparison.afterSubtotalWon),
      // 네 보험 합계. 2027년 고용보험은 국무회의에서 의결된 1.0%
      beforeTotalAll: result.scenarioComparison!.beforeWon,
      afterTotalAll: result.scenarioComparison!.afterWon,
      employmentCurrent: pick(result.before.items, "employment"),
      employmentProposal: pick(result.after.items, "employment"),
    };
  });
}
