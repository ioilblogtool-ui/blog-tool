// 가구소득 상위 % 계산. 화면(DOM)을 쓰지 않아 빌드, 브라우저, 검사가 함께 쓴다. 금액 단위는 만원.

/** 상위 10% 위의 파레토 지수. 상위 10% 가구의 평균이 공식 평균과 맞도록 정한다. */
export const tailAlpha = ({ p90, top10Mean }) => top10Mean / (top10Mean - p90);

/**
 * 세전 연 가구소득이 상위 몇 %인지 구한다.
 * 공식 경계값 사이는 직선으로 잇고, 마지막 경계값(상위 5%)보다 위는 파레토 분포로 추정한다.
 * @param {number} annualM
 * @param {{ points: {annualM: number, topPct: number}[], p90: number, top10Mean: number }} survey points 는 금액이 작은 순서
 */
export function topPercent(annualM, { points, p90, top10Mean }) {
  const last = points[points.length - 1];
  if (annualM > last.annualM) return last.topPct * (last.annualM / annualM) ** tailAlpha({ p90, top10Mean });
  let prev = { annualM: 0, topPct: 100 };
  for (const p of points) {
    if (annualM <= p.annualM) {
      const ratio = (Math.max(0, annualM) - prev.annualM) / (p.annualM - prev.annualM);
      return prev.topPct + ratio * (p.topPct - prev.topPct);
    }
    prev = p;
  }
  return last.topPct;
}

/** 상위 %에 해당하는 금액(만원). 상위 5%보다 위에서만 쓴다. */
export function tailAmount(topPct, { points, p90, top10Mean }) {
  const last = points[points.length - 1];
  return last.annualM * (last.topPct / topPct) ** (1 / tailAlpha({ p90, top10Mean }));
}

/** 공식 경계값이 없는 구간(상위 5%보다 위)인지 */
export const isTailEstimate = (annualM, { points }) => annualM > points[points.length - 1].annualM;

/** 화면에 쓰는 정수 %. 1% 안쪽은 더 나누지 않는다. */
export const shownPercent = (top) => Math.min(100, Math.max(1, Math.round(top)));

export function percentText(top) {
  if (top < 1) return "상위 1% 이내";
  if (top > 90) return "하위 10% 이내";
  return `상위 약 ${shownPercent(top)}%`;
}
