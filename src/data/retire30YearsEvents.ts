// 은퇴 게임의 인생 사건. 금액(만원)은 재미를 위한 설정이며 통계가 아니다.
// 모든 사건은 선택지가 둘이고, 하나는 돈이 거의 들지 않아야 한다(돈이 없어도 진행되게).
export type Outcome = { text: string; money: number; hearts?: number };
export type EventOption = {
  label: string;
  money: number;
  hearts: number;
  /** 저수지에 띄울 추억 */
  icon?: string;
  /** 4년 뒤에 돌아오는 결과. up/down 이면 그동안 주식이 올랐는지로 갈린다. */
  later?: Outcome | { up: Outcome; down: Outcome };
};
export type LifeEvent = { id: string; icon: string; title: string; text: string; options: [EventOption, EventOption] };

export const LIFE_EVENTS: LifeEvent[] = [
  {
    id: "trip", icon: "✈️", title: "친구들이 유럽에 가자고 해요", text: "더 늦으면 무릎이 허락하지 않을 거래요.",
    options: [{ label: "같이 간다", money: -1500, hearts: 2, icon: "🗼" }, { label: "엽서나 보내 줘", money: 0, hearts: 0 }],
  },
  {
    id: "boiler", icon: "🔥", title: "한겨울에 보일러가 멈췄어요", text: "기사님이 한숨을 쉽니다. 많이 오래됐대요.",
    options: [
      { label: "새것으로 바꾼다", money: -800, hearts: 1 },
      { label: "테이프로 버틴다", money: -50, hearts: 0, later: { text: "테이프로 버티던 보일러가 터져 아랫집까지 물이 샜어요.", money: -2000 } },
    ],
  },
  {
    id: "checkup", icon: "🩺", title: "건강검진 결과가 애매해요", text: "지금 치료하면 금방 끝난다고 합니다.",
    options: [
      { label: "바로 치료한다", money: -600, hearts: 1 },
      { label: "다음에 갈게요", money: 0, hearts: 0, later: { text: "미루던 치료가 수술이 됐어요. 다행히 잘 끝났습니다.", money: -2500 } },
    ],
  },
  {
    id: "friend", icon: "🥐", title: "친구가 빵집에 투자해 달래요", text: "빵은 정말 맛있어요. 장사는 경기에 달렸고요.",
    options: [
      { label: "3,000만원 넣는다", money: -3000, hearts: 1, icon: "🥐", later: { up: { text: "경기가 좋아 빵집에 줄이 섰어요. 친구가 돈을 불려 돌려줬습니다.", money: 5000, hearts: 1 }, down: { text: "불경기에 빵집이 문을 닫았어요. 식빵만 잔뜩 받았습니다.", money: 0 } } },
      { label: "빵만 사 먹는다", money: -20, hearts: 0 },
    ],
  },
  {
    id: "cafe", icon: "☕", title: "동네 카페에서 일해 보재요", text: "일주일에 사흘, 2년 동안입니다.",
    options: [{ label: "앞치마를 두른다", money: 1800, hearts: 0, icon: "☕" }, { label: "손님으로 간다", money: -100, hearts: 1 }],
  },
  {
    id: "dog", icon: "🐶", title: "강아지가 자꾸 따라와요", text: "눈이 마주쳤습니다. 큰일입니다.",
    options: [{ label: "가족이 된다", money: -1000, hearts: 2, icon: "🐶" }, { label: "좋은 집을 찾아 준다", money: 0, hearts: 1 }],
  },
  {
    id: "wedding", icon: "💒", title: "조카가 결혼해요", text: "어릴 때 업어 키운 그 조카입니다.",
    options: [{ label: "통 크게 보탠다", money: -1500, hearts: 2, icon: "💐" }, { label: "마음을 담은 봉투", money: -100, hearts: 1 }],
  },
  {
    id: "guitar", icon: "🎸", title: "기타를 배우고 싶어졌어요", text: "학창 시절의 꿈이 다시 떠올랐습니다.",
    options: [{ label: "학원에 등록한다", money: -600, hearts: 2, icon: "🎸" }, { label: "영상을 보고 혼자 친다", money: -30, hearts: 0 }],
  },
  {
    id: "car", icon: "🚗", title: "차가 길에서 멈췄어요", text: "20년을 함께 달린 차입니다.",
    options: [{ label: "새 차를 산다", money: -3500, hearts: 1, icon: "🚙" }, { label: "차 없이 산다", money: 200, hearts: 0 }],
  },
  {
    id: "house", icon: "🏡", title: "작은 집으로 옮길까요?", text: "방이 남습니다. 추억도 많이 남아 있고요.",
    options: [{ label: "옮기고 차액을 챙긴다", money: 7000, hearts: -1 }, { label: "이 집에 산다", money: 0, hearts: 1 }],
  },
  {
    id: "scam", icon: "📱", title: "한 달에 5%를 보장한대요", text: "모르는 번호로 온 문자입니다. 오늘만 받는다네요.",
    options: [
      { label: "2,000만원 보낸다", money: -2000, hearts: 0, later: { text: "보장한다던 그 번호는 없는 번호가 됐어요. 사기였습니다.", money: 0, hearts: -1 } },
      { label: "차단하고 신고한다", money: 0, hearts: 1 },
    ],
  },
  {
    id: "camping", icon: "🏕️", title: "캠핑카가 눈에 밟혀요", text: "바닷가에서 눈뜨는 아침을 상상했습니다.",
    options: [{ label: "산다", money: -6000, hearts: 3, icon: "🚐" }, { label: "하루만 빌린다", money: -100, hearts: 1, icon: "🏕️" }],
  },
  {
    id: "book", icon: "📖", title: "내 이야기를 책으로 내고 싶어요", text: "출판사는 없습니다. 원고는 천 쪽입니다.",
    options: [
      { label: "직접 펴낸다", money: -500, hearts: 1, icon: "📖", later: { text: "동네 책방에서 입소문이 났어요. 인세가 들어왔습니다.", money: 700, hearts: 1 } },
      { label: "서랍에 넣는다", money: 0, hearts: 0 },
    ],
  },
  {
    id: "garden", icon: "🥬", title: "주말 텃밭 자리가 났어요", text: "상추는 배신하지 않는다고 합니다.",
    options: [
      { label: "밭을 빌린다", money: -200, hearts: 1, icon: "🥬", later: { text: "상추가 너무 잘 자라 온 동네에 나눠 줬어요.", money: 0, hearts: 1 } },
      { label: "상추는 마트에서", money: 0, hearts: 0 },
    ],
  },
];
