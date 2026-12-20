/**
 * raise-child-to-20-core.js — 아이 스무 살까지 키우기 순수 계산 모듈
 * DOM·window 접근 금지. 브라우저, 페이지 빌드, scripts/check-raise-child-to-20.mjs 가 함께 사용한다.
 * 금액 단위는 모두 만원, 기간 단위는 월(만 0세 0개월 = 0).
 */

const TOTAL_MONTHS = 240;
const sum = (list) => list.reduce((a, b) => a + b, 0);

/** 선택지 값이 해당 월에 쓰이는 금액 */
export function costAt(question, value, month) {
  if (month < question.from || month >= question.to) return 0;
  switch (question.mode) {
    case "monthly": return value; // 매달
    case "spread": return value / (question.to - question.from); // 기간 총액을 고르게
    case "once": return month === question.from ? value : 0; // 시작 달 한 번
    case "yearly": return (month - question.from) % 12 === 0 ? value : 0; // 12개월마다
    default: throw new Error(`알 수 없는 지출 방식: ${question.mode}`);
  }
}

/** 선택지 하나의 전체 기간 금액 */
export function fullCost(question, value) {
  let total = 0;
  for (let m = question.from; m < question.to; m += 1) total += costAt(question, value, m);
  return total;
}

export function createGame(config) {
  const { questions, support } = config;

  // 조사 평균에는 분유·학원비가 이미 들어 있다. "중" 선택의 월평균을 빼서 기본 생활비를 구해 이중 계산을 막는다.
  const stages = config.stages.map((stage) => {
    const middle = sum(
      questions
        .filter((q) => !q.outsideSurvey && q.from >= stage.from && q.to <= stage.to)
        .map((q) => fullCost(q, q.options[1].value)),
    );
    return { ...stage, base: stage.average - middle / (stage.to - stage.from) };
  });

  /** 같은 판 번호면 항상 같은 사건이 나온다. */
  const eventsFor = (gameId) =>
    config.eventSlots.map((slot, i) => {
      let x = (gameId + 1) * 7919 + i * 104729;
      x = (x ^ (x >>> 7)) * 31 + i;
      return { after: slot.after, month: slot.month, ageLabel: slot.ageLabel, ...slot.pool[Math.abs(x >>> 3) % slot.pool.length] };
    });

  /** 선택을 n개 마쳤을 때 시간이 어디까지 흘렀는지 */
  const monthAfter = (count) => (count === 0 ? 0 : count >= questions.length ? TOTAL_MONTHS : questions[count].from);

  const careIndex = questions.findIndex((q) => q.homeCareOption !== undefined);

  function simulate(picks, { budget = 0, savings = 0, gameId = null } = {}) {
    const upto = monthAfter(picks.length);
    const events = gameId === null ? [] : eventsFor(gameId);
    const years = Array.from({ length: 20 }, () => config.categories.map(() => 0));
    const items = questions.map(() => 0);
    const r = { years, items, base: 0, aid: 0, gift: 0, eventCost: 0, earned: 0, balance: savings, lowest: savings, total: 0 };

    for (let m = 0; m < TOTAL_MONTHS; m += 1) {
      const year = years[Math.floor(m / 12)];
      const passed = m < upto;
      let out = 0;
      if (passed) {
        const { base } = stages.find((s) => m < s.to);
        year[0] += base;
        r.base += base;
        out += base;
        let aid = m < support.allowanceMonths ? support.monthlyAllowance : 0;
        if (m < 12 && m % 3 === 0) aid += support.welcomeGrant / 4;
        if (m < support.homeCareMonths && picks[careIndex] === questions[careIndex].homeCareOption) aid += support.homeCareAddon;
        r.aid += aid;
        r.earned += budget;
        r.balance += budget + aid;
      }
      questions.forEach((q, i) => {
        if (picks[i] === undefined) return;
        // 방금 고른 1회성 지출은 시간이 흐르기 전에도 바로 반영한다.
        if (!passed && !(m === upto && m === q.from && q.mode === "once")) return;
        const cost = costAt(q, q.options[picks[i]].value, m);
        year[q.category] += cost;
        items[i] += cost;
        out += cost;
      });
      if (passed) {
        for (const e of events) {
          if (e.month !== m || picks.length <= e.after) continue;
          if (e.amount < 0) {
            year[1] -= e.amount;
            r.eventCost -= e.amount;
            out -= e.amount;
          } else {
            r.gift += e.amount;
            r.balance += e.amount;
          }
        }
      }
      r.balance -= out;
      r.lowest = Math.min(r.lowest, r.balance);
    }
    r.total = sum(years.flat());
    return r;
  }

  /** 육아 스타일: 설계 문서 6절 표의 위에서부터 먼저 맞는 것 */
  function styleOf(picks) {
    const tiers = picks.map((p) => (p === 3 ? 0 : p)); // "바로 취업"은 하로 센다
    const count = (tier) => tiers.filter((t) => t === tier).length;
    const pick = (id) => picks[questions.findIndex((q) => q.id === id)];
    const [low, mid, high] = [count(0), count(1), count(2)];
    const highIn = (ids) => ids.filter((id) => pick(id) === 2).length;
    let key = "balance";
    if (low >= 10) key = "thrifty";
    else if (high >= 10) key = "fullOption";
    else if (mid >= 10) key = "balance";
    else if (low >= 4 && high >= 4) key = "pushPull";
    else if (highIn(["elementary", "middle", "high"]) >= 2) key = "academy";
    else if (highIn(["postpartum", "gear", "formula", "diaper", "care", "party"]) >= 3) key = "vip";
    else if (pick("trip") === 2) key = "memories";
    else if (low > high) key = "planner";
    else if (high > low) key = "cheerleader";
    return config.styles[key];
  }

  /** 이미 본 사건 수: 선택 개수만으로 정해지므로 되돌리기에도 쓴다. */
  const eventsSeenBefore = (count) => config.eventSlots.filter((slot) => count >= slot.after + 1).length;

  return { stages, eventsFor, simulate, styleOf, eventsSeenBefore };
}

/** 만원 → "1억 8,391만원" */
export function formatMan(value) {
  const n = Math.round(Math.abs(value));
  const eok = Math.floor(n / 10000);
  const rest = n % 10000;
  const text = eok ? `${eok}억${rest ? ` ${rest.toLocaleString("ko-KR")}만` : ""}` : `${rest.toLocaleString("ko-KR")}만`;
  return `${value < 0 && n ? "−" : ""}${text}원`;
}
