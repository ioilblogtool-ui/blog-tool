import { calculatePeriod } from "./four-insurance-core.js?v=20261207";
import { PAYROLL_2026, estimateSalaryNet, salaryNetFromInsurance } from "./payroll-estimate-2026-core.js?v=20261207-2";

const MONTH = "2027-01";

export function salaryYearFromUrl(params, defaultYear) {
  const year = params.get("year");
  if (year === "2026" || year === "2027") return year;
  const legacyKeys = ["sal", "bon", "lv", "ib", "r1", "r2", "r3"];
  return legacyKeys.some((key) => params.has(key)) ? "2026" : defaultYear;
}

export function estimateSalaryForYear(annualSalary, year, insuranceRules) {
  if (year === "2026") return estimateSalaryNet(annualSalary);

  const monthlyGross = Math.max(0, annualSalary) / 12;
  const taxableMonthly = Math.max(0, monthlyGross - PAYROLL_2026.mealNonTaxableMonthly);
  const basis = Math.round(taxableMonthly);
  if (!Number.isSafeInteger(basis) || basis <= 0) return null;

  const result = calculatePeriod({
    month: MONTH,
    grossPayWon: basis,
    nonTaxablePayWon: 0,
    basisMode: "simple_estimate",
    applicability: { pension: "applies", health: "applies", employment: "applies" },
    // 고용보험 1.0%는 국무회의에서 의결된 값이라 넣어서 계산한다
  }, insuranceRules, { allowEmploymentScenario: true });
  if ((result.completeTotalWon ?? result.scenarioTotalWon) == null) return null;
  const [pension, health, longTermCare, employment] = result.items.map((item) => item.employeeWon);
  return salaryNetFromInsurance(monthlyGross, taxableMonthly, { pension, health, longTermCare, employment });
}
