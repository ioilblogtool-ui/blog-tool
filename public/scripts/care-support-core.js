// 가족돌봄수당·고유가 피해지원금·경기 청년노동자 사업 계산식 (DOM 없음).

/** 신청 시점 나이(개월)부터 대상 연령이 끝날 때까지 받을 수 있는 개월 수 */
export function careAllowanceMonths(ageMonths, { minAgeMonths, maxAgeMonths, maxMonths }) {
  if (ageMonths > maxAgeMonths) return 0;
  return Math.min(maxMonths, maxAgeMonths - Math.max(ageMonths, minAgeMonths) + 1);
}

/** 가구원 수를 기준표에 있는 1~10인의 정수로 맞춘다 */
export const careHouseholdSize = (size) => Math.min(Math.max(Math.trunc(size) || 1, 1), 10);

/** 신청 연도·가구원 수·건강보험 가입 유형에 맞는 월 보험료 기준. 1인 혼합은 표에 없어 직장 기준을 쓴다. */
export function careIncomeLimit(table, { year, householdSize, insuranceType }) {
  const row = table[year][careHouseholdSize(householdSize)];
  return row[insuranceType] ?? row.employee;
}

/** 고유가 피해지원금 1인당 금액. 취약계층은 수도권 밖이면 모두 5만원이 더해졌다. */
export function highOilPerPerson(targetType, area, rules) {
  if (targetType === "income-70") return rules.generalAmounts[area] ?? 0;
  const base = rules.baseAmounts[targetType] ?? 0;
  return base > 0 && area !== "capital" ? base + rules.regionalExtraAmount : base;
}

/** 경기 청년 복지포인트와 중소기업 청년노동자 지원사업의 조건 충족 여부 */
export function gyeonggiYouthEligibility(state, company, incomeLimit) {
  const common = {
    ageOk: state.age >= 19 && state.age <= 39,
    residenceOk: state.livesInGyeonggi,
    hoursOk: state.weeklyHours >= 36,
    tenureOk: state.tenureMonths >= 6,
    incomeOk: state.monthlyIncome <= incomeLimit,
  };
  const all = Object.values(common).every(Boolean);
  return { ...common, welfarePoint: all && company.welfarePointEligible, workerSupport: all && company.workerSupportEligible };
}
