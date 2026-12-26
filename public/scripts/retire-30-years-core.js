// 은퇴하고 30년 버티기 계산. 화면과 검사 스크립트, 페이지의 표가 함께 쓴다. 금액 단위는 만원.
export const START = 90000;
export const START_AGE = 50;
export const YEARS = 30;
export const YEARS_PER_TURN = 2;
export const TURNS = YEARS / YEARS_PER_TURN;
export const SPENDS = [200, 350, 500];

/** 끝까지 버틸 자료가 있는 시작 연도의 위치 수 */
export const eraCount = (history) => history.length - YEARS + 1;

/** 한 해 동안 돈이 몇 배가 되는지. 물가를 뺀 값이다. */
export const realGrowth = ([, stock, bond, inflation], stockShare) =>
  (1 + (stockShare * stock + (1 - stockShare) * bond) / 100) / (1 + inflation / 100);

/** 2년을 보낸다. 해마다 생활비를 먼저 꺼내고, 남은 돈이 시장을 따라 움직인다. */
export function playTurn(history, era, turn, asset, spend, stockShare) {
  const points = [];
  for (let i = 0; i < YEARS_PER_TURN; i += 1) {
    const year = turn * YEARS_PER_TURN + i;
    if (asset < spend * 12) return { asset: 0, points: [...points, 0], brokeAge: START_AGE + year };
    asset = (asset - spend * 12) * realGrowth(history[era + year], stockShare);
    points.push(asset);
  }
  return { asset, points, brokeAge: null };
}

/** 지난 2년의 주식, 채권, 물가 변화(%) */
export function turnMarket(history, era, turn) {
  const rows = history.slice(era + turn * YEARS_PER_TURN, era + (turn + 1) * YEARS_PER_TURN);
  const [stock, bond, inflation] = [1, 2, 3].map((col) => (rows.reduce((acc, row) => acc * (1 + row[col] / 100), 1) - 1) * 100);
  return { stock, bond, inflation };
}

/** 앞날을 다 알고 매달 똑같이 썼다면 30년을 버틸 수 있었던 최대 월 생활비 */
export function maxSteadySpend(history, era, stockShare) {
  let growth = 1;
  let need = 0;
  for (let year = 0; year < YEARS; year += 1) {
    need += 1 / growth;
    growth *= realGrowth(history[era + year], stockShare);
  }
  return START / need / 12;
}

/** 한국 날짜 기준 오늘의 번호. 2026-12-26이 1번. */
export const dailyNumber = (now = Date.now()) =>
  Math.floor((now + 9 * 3600e3) / 864e5) - Math.floor(Date.UTC(2026, 11, 26) / 864e5) + 1;

/** 번호마다 다른 시대. 한 바퀴를 돌 때까지 겹치지 않는다. */
export const DAILY_STEP = 13;
export const dailyEra = (number, count) => ((number * DAILY_STEP + 5) % count + count) % count;

/** 아직 버티지 못한 시대에서 고른다. 다 버텼으면 아무 시대나. 방금 한 시대는 피한다. */
export function pickEra(history, cleared, last, random = Math.random) {
  const all = [...Array(eraCount(history)).keys()].filter((era) => era !== last);
  const left = all.filter((era) => !cleared.includes(history[era][0]));
  const pool = left.length ? left : all;
  return pool[Math.floor(random() * pool.length)];
}

/** 버틴 사람의 점수(%). 쓸 수 있던 돈 가운데 얼마나 썼는지. */
export const scoreOf = (average, maxSteady) => Math.round((average / Math.min(maxSteady, SPENDS.at(-1))) * 100);

/** 정해진 번호에서 늘 같은 순서로 나오는 난수. 오늘의 시대는 모두에게 같은 사건이 나온다. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const EVENTS_PER_GAME = 6;
/** 선택의 결과가 돌아올 때까지의 차례 수(4년) */
export const LATER_TURNS = 2;

/** 겹치지 않는 사건 여섯 개와 나올 차례. 마지막 사건의 결과도 게임 안에 돌아온다. */
export function planEvents(total, seed) {
  const random = seeded(seed);
  const deck = [...Array(total).keys()];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, EVENTS_PER_GAME).map((event, slot) => ({ event, turn: 1 + slot * 2 + Math.floor(random() * 2) }));
}

/** 선택한 지 4년 뒤의 결과. 경기에 달린 일은 그동안 주식이 올랐는지로 정한다. */
export function laterOutcome(later, history, era, turn) {
  if (!later.up) return later;
  let growth = 1;
  for (let i = 1; i <= LATER_TURNS; i += 1) growth *= 1 + turnMarket(history, era, turn - i).stock / 100;
  return growth > 1 ? later.up : later.down;
}

export const MANY_HEARTS = 8;

/** 결말 하나를 고른다. 위에 있을수록 먼저 본다. */
export function endingOf({ brokeAge, score, hearts, asset, spends }) {
  if (brokeAge !== null) {
    if (hearts >= MANY_HEARTS) return "memories-left";
    if (brokeAge < 65) return "early";
    return brokeAge >= 75 ? "almost" : "dry";
  }
  if (score >= 95 && hearts >= MANY_HEARTS) return "perfect";
  if (spends.every((spend) => spend === SPENDS[0])) return "tight";
  if (asset < 10000) return "landing";
  if (hearts >= MANY_HEARTS) return "memory";
  if (asset >= START * 3) return "ocean";
  if (score >= 95) return "master";
  return score >= 75 ? "keeper" : "careful";
}

export function formatMan(man) {
  const rounded = man >= 10000 ? Math.round(man / 100) * 100 : Math.round(man);
  const eok = Math.floor(rounded / 10000);
  const rest = rounded % 10000;
  return `${[eok && `${eok}억`, (rest || !eok) && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ")}원`;
}

export const formatPercent = (value) => {
  const rounded = Math.round(value);
  return `${rounded > 0 ? "+" : rounded < 0 ? "−" : ""}${Math.abs(rounded)}%`;
};
