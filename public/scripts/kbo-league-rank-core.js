// KBO 연봉 분포표로 리그 내 상위 %를 추정한다. 계산기 화면, 본문, 검사 스크립트가 함께 쓴다.

/**
 * 연봉이 salary 이상인 선수 수(추정). 구간 안에서는 선수가 고르게 퍼져 있다고 본다.
 * @param {number} salary 연봉(원)
 * @param {{ min: number, max: number | null, count: number }[]} distribution 낮은 구간부터
 * @param {number} lowest 최저 연봉(원). 가장 낮은 구간의 시작점
 * @param {number} highest 최고 연봉(원). 상한이 없는 구간의 끝점
 */
export function countAtOrAbove(salary, distribution, lowest, highest) {
  return distribution.reduce((sum, d) => {
    const from = Math.max(d.min, lowest);
    const to = d.max === null || d.max === Infinity ? highest : d.max;
    const share = (to - salary) / (to - from);
    return sum + d.count * Math.min(1, Math.max(0, share));
  }, 0);
}

/**
 * 리그 내 상위 %(반올림 전). 연봉이 오르면 작아진다.
 * @param {number} salary
 * @param {{ min: number, max: number | null, count: number }[]} distribution
 * @param {number} lowest
 * @param {number} highest
 */
export function leagueTopPercent(salary, distribution, lowest, highest) {
  const total = distribution.reduce((sum, d) => sum + d.count, 0);
  return total > 0 ? (countAtOrAbove(salary, distribution, lowest, highest) / total) * 100 : 0;
}

/** @param {number} percent */
export function formatTopPercent(percent) {
  return percent < 1 ? "상위 1% 이내" : `상위 ${Math.round(percent)}%`;
}
