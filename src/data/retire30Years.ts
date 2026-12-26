// 은퇴하고 30년 버티기. 설계: docs/design/202612/retire-30-years-design.md
import { LIFE_EVENTS } from "./retire30YearsEvents.ts";
import { MARKET_HISTORY } from "./retireMarketHistory.ts";

export const RT_META = {
  slug: "retire-30-years",
  h1: "은퇴하고 30년 버티기",
  lead: "50세에 9억원으로 은퇴했습니다. 80세까지 바닥내지 않고 얼마나 누릴 수 있을까요?",
  title: "은퇴 게임 2026 | 9억원으로 30년 버틸 수 있을까",
  description:
    "9억원으로 은퇴해 80세까지 버티는 3분 게임. 숨겨진 실제 주식·채권·물가 30년을 겪으며 생활비와 인생 사건을 고르면 12가지 결말이 나옵니다. 시대별 최대 생활비 표 제공.",
  ogImage: "/og/play/retire-30-years.png",
};

export const MIXES = [
  { share: 1, short: "주식 100", name: "주식만", hint: "크게 오르고 크게 떨어져요" },
  { share: 0.6, short: "주식 60", name: "주식 60 채권 40", hint: "중간쯤 흔들려요" },
  { share: 0.2, short: "주식 20", name: "주식 20 채권 80", hint: "덜 흔들리지만 덜 불어요" },
];

export const GATES = [
  { spend: 200, name: "졸졸", icon: "💧" },
  { spend: 350, name: "적당히", icon: "🚰" },
  { spend: 500, name: "활짝", icon: "🌊" },
];

/** 결말. 고르는 조건은 retire-30-years-core.js 의 endingOf 에 있다. */
export const ENDINGS = [
  { id: "perfect", icon: "🏆", name: "완벽한 은퇴", line: "돈도 추억도 남김없이 누렸어요. 더 바랄 게 없습니다." },
  { id: "memory", icon: "📸", name: "추억 부자", line: "앨범이 모자라요. 통장보다 이야기가 두둑합니다." },
  { id: "master", icon: "🌊", name: "물길의 달인", line: "쓸 만큼 쓰면서도 바닥을 보이지 않았어요." },
  { id: "keeper", icon: "🚰", name: "노련한 물지기", line: "꽤 누리고 든든하게 남겼어요." },
  { id: "careful", icon: "🛟", name: "조심스러운 물지기", line: "안전하게 버텼어요. 조금 더 써도 괜찮았어요." },
  { id: "ocean", icon: "🐳", name: "바다가 된 저수지", line: "고래가 이사 왔어요. 처음보다 세 배 넘게 불었습니다." },
  { id: "landing", icon: "🪂", name: "아슬아슬 착륙", line: "80세 생일에 딱 맞춰 거의 다 썼어요. 심장은 괜찮으세요?" },
  { id: "tight", icon: "🔒", name: "꽉 잠근 수도꼭지", line: "한 번도 수문을 더 열지 않았어요. 자물쇠도 놀랐습니다." },
  { id: "almost", icon: "🏁", name: "결승선 앞에서", line: "조금만 더 가면 됐는데요. 한 번만 덜 열었더라면." },
  { id: "dry", icon: "🏜️", name: "바닥난 저수지", line: "가뭄을 만났을 때 수문을 줄였어야 했나 봐요." },
  { id: "early", icon: "💸", name: "화끈한 은퇴", line: "짧고 굵게 썼어요. 이제 이력서를 쓸 시간입니다." },
  { id: "memories-left", icon: "🎞️", name: "돈은 가고 추억은 남고", line: "통장은 비었지만 이야기는 밤새 할 수 있어요." },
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

export const GAME_CONFIG = { history: MARKET_HISTORY, gates: GATES, endings: ENDINGS, lifeEvents: LIFE_EVENTS, events: EVENTS };
