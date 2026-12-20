// 연봉 맞히기의 문제 뽑기와 금액 계산. 화면(DOM)을 쓰지 않아 빌드, 브라우저, 검사가 함께 쓴다.

export const ROUNDS = 20;
/** 최근에 나온 직업을 다시 내지 않는 개수 */
export const REST = 6;
/** 5문제마다 바뀌는 두 연봉의 비율 범위. 뒤로 갈수록 비슷해진다. */
export const LEVELS = [[1.6, 99], [1.25, 1.7], [1.12, 1.35], [1.05, 1.18]];

/** 월임금총액(천원)을 세전 연봉(만원)으로 */
export const annualOf = (monthly) => Math.round((monthly * 12) / 10);

/** 18762 → "1억 8,762만 원" */
export function formatMan(man) {
  const eok = Math.floor(man / 10000);
  const rest = man % 10000;
  const parts = [];
  if (eok) parts.push(`${eok}억`);
  if (rest || !eok) parts.push(`${rest.toLocaleString("ko-KR")}만`);
  return `${parts.join(" ")} 원`;
}

/** 두 직업 중 더 많이 버는 쪽의 자리(0 또는 1) */
export const winnerOf = (jobs, [a, b]) => (jobs[a].monthly > jobs[b].monthly ? 0 : 1);

/** round(0부터)에 맞는 난이도의 직업 두 개를 뽑는다. recent 는 최근에 나온 직업 번호. */
export function pickPair(jobs, round, recent, random = Math.random) {
  const [min, max] = LEVELS[Math.min(Math.floor(round / 5), LEVELS.length - 1)];
  const resting = new Set(recent.slice(-REST));
  const pairs = [];
  for (let a = 0; a < jobs.length; a += 1) {
    if (resting.has(a)) continue;
    for (let b = a + 1; b < jobs.length; b += 1) {
      if (resting.has(b)) continue;
      const [low, high] = [jobs[a].monthly, jobs[b].monthly].sort((x, y) => x - y);
      if (high / low >= min && high / low <= max) pairs.push([a, b]);
    }
  }
  const pair = pairs[Math.floor(random() * pairs.length)];
  return random() < 0.5 ? pair : [pair[1], pair[0]];
}

export const rankOf = (ranks, streak) => ranks.find((r) => streak >= r.min);
