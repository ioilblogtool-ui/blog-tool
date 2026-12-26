// 은퇴하고 30년 버티기. 설계: docs/design/202612/retire-30-years-design.md
import { MARKET_HISTORY } from "./retireMarketHistory.ts";

export const RT_META = {
  slug: "retire-30-years",
  h1: "은퇴하고 30년 버티기",
  lead: "50세에 9억원으로 은퇴했습니다. 80세까지 바닥내지 않고 얼마나 누릴 수 있을까요?",
  title: "은퇴 게임 2026 | 9억원으로 30년 버틸 수 있을까",
  description:
    "9억원으로 은퇴해 80세까지 버티는 3분 게임. 숨겨진 실제 주식·채권·물가 30년을 겪으며 생활비를 월 200만~500만원 중에 고르고, 끝나면 은퇴한 연도 공개. 시대별 최대 생활비 표 제공.",
  ogImage: "/og/play/retire-30-years.png",
};

export const MIXES = [
  { share: 1, name: "주식만", hint: "크게 오르고 크게 떨어져요" },
  { share: 0.6, name: "주식 60 채권 40", hint: "중간쯤 흔들려요" },
  { share: 0.2, name: "주식 20 채권 80", hint: "덜 흔들리지만 덜 불어요" },
];

export const GATES = [
  { spend: 200, name: "졸졸", icon: "💧" },
  { spend: 350, name: "적당히", icon: "🚰" },
  { spend: 500, name: "활짝", icon: "🌊" },
];

/** 30년을 버틴 사람의 칭호. 쓸 수 있던 돈 가운데 쓴 비율(%)이 높은 순서 */
export const RANKS = [
  { min: 95, name: "물길의 달인", line: "쓸 만큼 쓰면서도 바닥을 보이지 않았어요." },
  { min: 80, name: "노련한 물지기", line: "거의 다 누렸어요. 조금만 더 열어도 됐어요." },
  { min: 60, name: "조심스러운 물지기", line: "안전하게 버텼어요. 조금 더 써도 괜찮았어요." },
  { min: 0, name: "꽉 잠근 수도꼭지", line: "돈은 지켰지만 누릴 수 있던 날이 많이 남았어요." },
];

/** 결과에 보여 줄 사건. 은퇴 기간에 들어 있는 것만 고른다. */
export const EVENTS = [
  { year: 1973, name: "1차 석유파동" },
  { year: 1979, name: "2차 석유파동" },
  { year: 1987, name: "블랙 먼데이" },
  { year: 2000, name: "닷컴 거품 붕괴" },
  { year: 2008, name: "세계 금융위기" },
  { year: 2020, name: "코로나19" },
];

export const GAME_CONFIG = { history: MARKET_HISTORY, gates: GATES, ranks: RANKS, events: EVENTS };
