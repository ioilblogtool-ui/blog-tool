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

  // Continue the enacted 0.9% rate in the estimate while the proposal is pending.
  const enactedEmployment = insuranceRules.employment.find((rule) => rule.id === "ei-2026");
  const rules = { ...insuranceRules, employment: [{ ...enactedEmployment, from: MONTH, to: "2027-06" }] };
  const result = calculatePeriod({
    month: MONTH,
    grossPayWon: basis,
    nonTaxablePayWon: 0,
    basisMode: "simple_estimate",
    applicability: { pension: "applies", health: "applies", employment: "applies" },
  }, rules);
  if (result.completeTotalWon == null) return null;
  const [pension, health, longTermCare, employment] = result.items.map((item) => item.employeeWon);
  return salaryNetFromInsurance(monthlyGross, taxableMonthly, { pension, health, longTermCare, employment });
}
