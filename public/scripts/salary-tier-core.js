// 연봉 티어 계산식 (DOM 없음). 티어 경계는 기업 목록(src/data/salaryTierData.ts)의 분류와 같다.
export const tierOf = (salary) => (salary >= 9000 ? "S" : salary >= 7000 ? "A" : salary >= 6000 ? "B" : "C");

/** 비교 기업 중 내 연봉 이상인 기업의 비율(%). 낮을수록 위쪽이다. */
export function topPercent(salary, salaries) {
  if (!salaries.length) return null;
  return Math.round((salaries.filter((s) => s >= salary).length / salaries.length) * 100);
}

export const topPercentLabel = (percent) => (percent === 0 ? "1% 이내" : `${percent}%`);
