// 국민연금 예상 수령액 공용 계산 모듈 (DOM 없음, 금액 단위: 만원)
// - 브라우저: /scripts/national-pension-calculator.js 가 import
// - 빌드 시: src/pages/tools/national-pension-calculator.astro 가 예시표 생성에 import
// 기준: 2025년 3월 국민연금법 개정(2026년 시행) — 보험료율 2026년 9.5%부터 매년 0.5%p 올라 2033년 13%,
//       소득대체율 2026년 이후 가입기간 43%. 그 이전 가입기간은 연도별 법정 소득대체율 적용.

export const NP_2026 = {
  aValue: 319.4, // 2026년 적용 A값(전체 가입자 3년 평균소득월액, 만원)
  incomeMin: 41, // 기준소득월액 하한 (만원)
  incomeMax: 659, // 기준소득월액 상한 (만원)
  fullYears: 40, // 소득대체율 산정 기준 가입기간
};

/** 연도별 보험료율 (근로자+사용자 합계) */
export function premiumRateForYear(year) {
  if (year <= 2025) return 0.09;
  if (year >= 2033) return 0.13;
  return 0.095 + (year - 2026) * 0.005;
}

/** 연도별 소득대체율 (40년 가입 기준) */
export function replacementRateForYear(year) {
  if (year <= 1998) return 0.7;
  if (year <= 2007) return 0.6;
  if (year <= 2025) return 0.5 - Math.max(0, year - 2008) * 0.005; // 2008년 50% → 2025년 41.5%
  return 0.43;
}

export function clampIncome(monthlyIncome) {
  return Math.min(NP_2026.incomeMax, Math.max(NP_2026.incomeMin, monthlyIncome));
}

/**
 * 정상 수령(노령연금) 월액 추정 — 2026년 화폐가치.
 * 기본연금월액 ≈ (A + B) / 2 × Σ(연도별 소득대체율 × 가입연수) / 40
 * (부양가족연금·크레딧 미반영, B는 현재 소득이 평생 유지된다고 가정)
 */
export function estimateMonthlyPension({ monthlyIncome, startYear, years }) {
  const b = clampIncome(monthlyIncome);
  const whole = Math.floor(years);
  let weighted = 0;
  for (let i = 0; i < whole; i += 1) weighted += replacementRateForYear(startYear + i);
  weighted += (years - whole) * replacementRateForYear(startYear + whole);
  return ((NP_2026.aValue + b) / 2) * (weighted / NP_2026.fullYears);
}

/** 총 납부 보험료 (본인 부담분, 연도별 보험료율 반영) */
export function estimateTotalContribution({ monthlyIncome, startYear, years, employee = true }) {
  const b = clampIncome(monthlyIncome);
  const share = employee ? 0.5 : 1;
  const whole = Math.floor(years);
  let total = 0;
  for (let i = 0; i < whole; i += 1) total += b * premiumRateForYear(startYear + i) * share * 12;
  total += b * premiumRateForYear(startYear + whole) * share * 12 * (years - whole);
  return total;
}
