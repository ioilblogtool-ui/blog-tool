// 순자산 상위 % 계산. 화면(DOM)을 쓰지 않아 빌드, 브라우저, 검사가 함께 쓴다. 금액 단위는 원.

/** 상위 10% 위의 파레토 지수. 상위 10% 가구의 평균이 공식 점유율과 맞도록 정한다. */
export const tailAlpha = ({ p90, top10Mean }) => top10Mean / (top10Mean - p90);

/**
 * 순자산이 상위 몇 %인지 구한다.
 * @param {number} netWorth
 * @param {{ points: {value: number, top: number}[], p90: number, top10Mean: number }} survey points 는 금액이 작은 순서
 */
export function topPercent(netWorth, { points, p90, top10Mean }) {
  if (netWorth > p90) return 10 * (p90 / netWorth) ** tailAlpha({ p90, top10Mean });
  if (netWorth <= points[0].value) return points[0].top;
  const i = points.findIndex((p) => netWorth <= p.value);
  const [a, b] = [points[i - 1], points[i]];
  return a.top + ((netWorth - a.value) / (b.value - a.value)) * (b.top - a.top);
}

/** 화면에 쓰는 정수 %. 1% 안쪽은 더 나누지 않는다. */
export const shownPercent = (top) => Math.min(99, Math.max(1, Math.round(top)));
export const percentText = (top) => (top < 1 ? "상위 1% 이내" : `상위 약 ${shownPercent(top)}%`);

/** 다음 10% 구간까지 남은 금액. 이미 상위 10%면 null */
export function nextStep(netWorth, points) {
  const next = points.find((p) => p.value > netWorth && p.top % 10 === 0);
  return next ? { top: next.top, need: next.value - netWorth } : null;
}

/** 분포 그래프에서 내 구간의 자리. bins 의 from 은 작은 순서 */
export const binOf = (netWorth, bins) => bins.findLastIndex((b) => b.from === null || netWorth >= b.from);

/** 1억 2,345만 원. 만 원 아래는 반올림한다. */
export function formatWon(won) {
  const man = Math.round(Math.abs(won) / 10000);
  const eok = Math.floor(man / 10000);
  const rest = man % 10000;
  const text = [eok && `${eok.toLocaleString("ko-KR")}억`, (rest || !eok) && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ");
  return `${won < 0 && man ? "-" : ""}${text} 원`;
}
