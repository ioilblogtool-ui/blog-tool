// 돈 성격 테스트 (/play/money-personality/)
// 자체 기준 3개로 8유형을 만든 재미용 테스트다. 기존 성격검사의 이름, 문항, 유형 코드를 쓰지 않는다.
// 기준마다 문항 4개(무게 2·1·1·1, 합계 5)라 동점이 나오지 않는다.

export type MoneyAxis = { label: string; poles: [string, string]; descriptions: [string, string]; match: { same: [string, string]; different: string } };
export type MoneyQuestion = { axis: 0 | 1 | 2; weight: 1 | 2; question: string; options: { text: string; pole: 0 | 1 }[] };
export type MoneyType = { name: string; line: string; strength: string; leak: string; mission: string; links: { href: string; label: string }[] };

export const AXES: MoneyAxis[] = [
  {
    label: "언제 쓰나",
    poles: ["지금", "나중"],
    descriptions: ["오늘의 만족에 값을 치릅니다.", "내일의 여유를 위해 남겨 둡니다."],
    match: {
      same: ["둘 다 오늘이 소중합니다. 만나면 즐겁고 통장은 조용해집니다.", "둘 다 아끼는 쪽이라 돈으로 다툴 일이 적습니다. 가끔은 기념일에 힘을 줘 보세요."],
      different: "한 명은 쓰고 한 명은 남깁니다. 함께 쓸 돈과 각자 쓸 돈을 나누면 편합니다.",
    },
  },
  {
    label: "얼마나 과감한가",
    poles: ["안전", "과감"],
    descriptions: ["아는 길로 확실하게 갑니다.", "모르는 길도 일단 가 봅니다."],
    match: {
      same: ["둘 다 돌다리를 두드립니다. 큰 실수는 없지만 결정이 늦어질 수 있습니다.", "둘 다 일단 해 보는 쪽입니다. 큰돈을 쓰기 전에는 하루만 쉬어 가세요."],
      different: "한 명은 가속, 한 명은 브레이크입니다. 큰 결정 앞에서 서로에게 꼭 필요합니다.",
    },
  },
  {
    label: "어떻게 정하나",
    poles: ["계획대로", "그때그때"],
    descriptions: ["정해 둔 순서대로 씁니다.", "상황을 보고 바로 정합니다."],
    match: {
      same: ["여행 가기 전에 표가 두 개 생깁니다. 총무는 번갈아 맡으세요.", "아무도 예약을 안 했습니다. 그래도 어떻게든 재미있습니다."],
      different: "계획하는 사람이 큰 틀을, 다른 한 명이 빈 시간을 맡으면 딱 맞습니다.",
    },
  },
];

export const QUESTIONS: MoneyQuestion[] = [
  { axis: 0, weight: 2, question: "생각지 못한 50만원이 들어왔어요", options: [
    { text: "드디어 그걸 살 수 있다", pole: 0 },
    { text: "없던 돈이니 그대로 모은다", pole: 1 }] },
  { axis: 1, weight: 1, question: "처음 가 본 식당, 뭘 시킬까요?", options: [
    { text: "아무도 모르는 신메뉴", pole: 1 },
    { text: "후기가 가장 많은 대표 메뉴", pole: 0 }] },
  { axis: 2, weight: 2, question: "다음 주에 제주도로 떠나요", options: [
    { text: "맛집 지도와 예산표까지 완성", pole: 0 },
    { text: "비행기표 샀으면 준비 끝", pole: 1 }] },
  { axis: 0, weight: 1, question: "3만원짜리 티셔츠가 마음에 쏙 들어요", options: [
    { text: "장바구니에 넣고 일주일 재운다", pole: 1 },
    { text: "입고 나갈 날이 벌써 떠올랐다", pole: 0 }] },
  { axis: 1, weight: 2, question: "100만원을 1년 동안 맡긴다면?", options: [
    { text: "조금이라도 확실히 늘어나는 쪽", pole: 0 },
    { text: "흔들려도 크게 늘 수 있는 쪽", pole: 1 }] },
  { axis: 2, weight: 1, question: "이번 달에 얼마 썼는지 아나요?", options: [
    { text: "그건 통장만 안다", pole: 1 },
    { text: "만원 단위까지 안다", pole: 0 }] },
  { axis: 0, weight: 1, question: "유난히 힘들었던 날, 퇴근길이에요", options: [
    { text: "택시 타고 맛있는 걸 시킨다", pole: 0 },
    { text: "버스 타고 집에서 라면을 끓인다", pole: 1 }] },
  { axis: 1, weight: 1, question: "갖고 싶던 게임기가 중고로 반값이에요", options: [
    { text: "반값이면 모험할 만하다", pole: 1 },
    { text: "보증되는 새 제품이 마음 편하다", pole: 0 }] },
  { axis: 2, weight: 1, question: "마트에 우유 하나 사러 갔어요", options: [
    { text: "우유만 들고 나온다", pole: 0 },
    { text: "나올 때 봉투가 두 개다", pole: 1 }] },
  { axis: 0, weight: 1, question: "딱 한 명에게 선물할 수 있다면?", options: [
    { text: "걱정 많은 10년 뒤의 나", pole: 1 },
    { text: "오늘도 고생한 지금의 나", pole: 0 }] },
  { axis: 1, weight: 1, question: "두 회사에 동시에 합격했어요", options: [
    { text: "월급이 매달 똑같은 회사", pole: 0 },
    { text: "성과급이 들쭉날쭉하지만 큰 회사", pole: 1 }] },
  { axis: 2, weight: 1, question: "모임 회비가 5만원 남았어요", options: [
    { text: "바로 2차 가자!", pole: 1 },
    { text: "다음 모임 비용으로 적어 둔다", pole: 0 }] },
];

const link = (slug: string, label: string) => ({ href: `/tools/${slug}/`, label });

// 순서 = 나중(4) + 과감(2) + 그때그때(1)
export const TYPES: MoneyType[] = [
  { name: "예산 안의 미식가", line: "쓸 돈은 정해 두고, 그 안에서는 제대로 즐깁니다.",
    strength: "즐기면서도 선을 지킵니다. 쓰고 나서 후회하는 일이 적습니다.",
    leak: "예산이 남으면 꼭 다 쓰고 맙니다.",
    mission: "이번 달 예산에서 남은 돈 만원만 따로 옮겨 두기",
    links: [link("travel-savings-goal-calculator", "여행 적금 목표 계산기"), link("delivery-vs-cooking-cost", "배달 vs 직접 요리 비용 계산기")] },
  { name: "소확행 수집가", line: "커피, 디저트, 귀여운 소품. 작은 행복을 모으는 사람입니다.",
    strength: "큰돈 들이지 않고 기분을 바꾸는 법을 압니다.",
    leak: "5천원짜리 결제가 모여 월말에 존재감을 드러냅니다.",
    mission: "지난주 만원 이하 결제만 모두 더해 보기",
    links: [link("delivery-vs-cooking-cost", "배달 vs 직접 요리 비용 계산기"), link("ai-subscription-cost", "AI 도구 월비용 계산기")] },
  { name: "한 방 기획자", line: "평소엔 조용하다가 공연, 여행 앞에서 크게 터뜨립니다.",
    strength: "기억에 남을 일에 돈을 모아 쓸 줄 압니다.",
    leak: "본 행사보다 그 앞뒤로 붙는 돈이 더 큽니다.",
    mission: "다음 큰 지출에 교통비와 식비까지 미리 적어 보기",
    links: [link("overseas-travel-cost", "해외여행 총비용 계산기"), link("travel-savings-goal-calculator", "여행 적금 목표 계산기")] },
  { name: "월급날 불꽃놀이", line: "월급이 들어온 날 밤하늘이 가장 화려합니다.",
    strength: "재미있는 일은 늘 이 사람이 먼저 시작합니다.",
    leak: "월급날부터 사흘이 한 달을 정합니다.",
    mission: "다음 월급날, 쓰기 전에 만원 먼저 빼 두기",
    links: [link("salary", "연봉 실수령액 계산기"), link("overseas-travel-cost", "해외여행 총비용 계산기")] },
  { name: "통장 정리 장인", line: "통장마다 이름이 있고, 돈마다 갈 곳이 있습니다.",
    strength: "갑자기 돈 쓸 일이 생겨도 놀라지 않습니다.",
    leak: "아끼는 데 시간을 너무 많이 씁니다. 100원 아끼려고 30분을 쓴 적이 있습니다.",
    mission: "이번 주에 나를 위해 만원 기분 좋게 쓰기",
    links: [link("youth-savings-maturity-calculator", "청년 적금 만기 수령액 계산기"), link("national-pension-calculator", "국민연금 예상수령액 계산기")] },
  { name: "잔액 지킴이", line: "모으려고 한 건 아닌데, 안 썼더니 모였습니다.",
    strength: "유행이나 할인에 잘 흔들리지 않습니다.",
    leak: "어디에 얼마가 있는지 몰라 돈이 놀고 있습니다.",
    mission: "안 쓰는 통장 잔액 한 번 확인하기",
    links: [link("youth-savings-maturity-calculator", "청년 적금 만기 수령액 계산기"), link("travel-savings-goal-calculator", "여행 적금 목표 계산기")] },
  { name: "미래 건축가", line: "10년 뒤 집의 설계도를 벌써 그리고 있습니다.",
    strength: "멀리 보고, 흔들려도 계획으로 돌아옵니다.",
    leak: "나중만 보다가 오늘의 즐거움을 자꾸 미룹니다.",
    mission: "올해 안에 할 즐거운 일 하나를 계획표에 넣기",
    links: [link("fire-calculator", "파이어족 계산기"), link("dca-investment-calculator", "적립식 투자 수익 비교 계산기")] },
  { name: "기회 사냥꾼", line: "좋은 소식이 들리면 누구보다 먼저 움직입니다.",
    strength: "남들이 망설일 때 먼저 알아보고 배웁니다.",
    leak: "자주 옮겨 다니는 사이 수수료와 세금이 쌓입니다.",
    mission: "마음이 급한 결정은 하룻밤 자고 다시 보기",
    links: [link("dca-investment-calculator", "적립식 투자 수익 비교 계산기"), link("overseas-stock-capital-gains-tax-calculator", "해외주식 양도소득세 계산기")] },
];

// 두 유형이 같은 기준의 개수(0~3)로 정하는 궁합 이름
export const MATCH_NAMES = ["정반대 콤비", "서로 배우는 사이", "손발이 맞는 사이", "통장 쌍둥이"];

export const TEST_CONFIG = {
  axes: AXES.map(({ poles, match }) => ({ poles, match })),
  questions: QUESTIONS,
  types: TYPES,
  matchNames: MATCH_NAMES,
};

export const MP_META = {
  slug: "money-personality",
  title: "돈 성격 테스트 2026 | 12문항으로 내 소비 유형 바로 확인",
  h1: "돈 성격 테스트",
  lead: "둘 중 끌리는 쪽을 12번 고르면 내 지갑 캐릭터가 나옵니다. 1분이면 끝나요.",
  description: "보너스, 여행, 장보기 같은 12가지 상황에서 끌리는 쪽을 고르면 8가지 소비 유형 중 내 유형을 바로 확인. 강점과 돈이 새는 곳, 친구와 돈 궁합 보기까지 포함.",
  ogImage: "/og/play/money-personality.png",
};
