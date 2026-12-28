// 연봉 티어 계산식 (DOM 없음). bins 는 src/data/wageDistribution2024.ts 의 [상위 %, 구간 1인 평균(원)] 목록이다.
// 국세청은 구간의 경계 금액을 공개하지 않는다. 구간 평균을 구간 한가운데 순위의 금액으로 보고 사이를 직선으로 잇는다.

const pointsOf = (bins) => bins.map(([top, mean], i) => [((bins[i - 1]?.[0] ?? 0) + top) / 2, mean]);

/** 연봉(원)이 전체 직장인 중 상위 몇 %인가. 맨 위 0.05%와 맨 아래 0.5%는 더 나누지 못한다. */
export function topPercent(won, bins) {
  const points = pointsOf(bins);
  if (won >= points[0][1]) return points[0][0];
  for (let i = 1; i < points.length; i += 1) {
    const [highTop, highPay] = points[i - 1];
    const [lowTop, lowPay] = points[i];
    if (won >= lowPay) return highTop + ((highPay - won) / (highPay - lowPay)) * (lowTop - highTop);
  }
  return points.at(-1)[0];
}

/** 상위 몇 %의 연봉(원) */
export function payAt(top, bins) {
  const points = pointsOf(bins);
  if (top <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [highTop, highPay] = points[i - 1];
    const [lowTop, lowPay] = points[i];
    if (top <= lowTop) return highPay - ((top - highTop) / (lowTop - highTop)) * (highPay - lowPay);
  }
  return points.at(-1)[1];
}

/** 티어는 이 사이트가 상위 %로 나눈 구분이다. */
export const TIERS = [
  { key: "S", top: 10 },
  { key: "A", top: 30 },
  { key: "B", top: 50 },
  { key: "C", top: 100 },
];

/** 화면의 금액 표와 티어가 어긋나지 않도록 만 원 단위 경계 금액으로 나눈다. */
export const cutMan = (top, bins) => Math.round(payAt(top, bins) / 10_000);
export const tierOf = (man, bins) => TIERS.find((tier) => tier.top === 100 || man >= cutMan(tier.top, bins)).key;

export function percentText(top) {
  if (top < 0.1) return "상위 0.1% 이내";
  if (top >= 99) return "하위 1% 이내";
  return top < 10 ? `상위 ${top.toFixed(1)}%` : `상위 ${Math.round(top)}%`;
}
