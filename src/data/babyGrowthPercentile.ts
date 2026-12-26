export type BabySex = "male" | "female";

export interface BabyGrowthInput {
  sex: BabySex;
  birthDate: string;
  measureDate: string;
  weightKg: number;
  heightCm: number;
  headCircumferenceCm: number;
  useCorrectedAge: boolean;
  prematureWeeks: number;
}

export interface FeedingBand {
  id: string;
  label: string;
  monthStart: number;
  monthEnd: number;
  dailyMlPerKgMin: number;
  dailyMlPerKgMax: number;
  feedingsPerDay: string;
  singleFeedMl: string;
  note: string;
}

export interface DevelopmentBand {
  id: string;
  label: string;
  monthStart: number;
  monthEnd: number;
  summary: string;
  currentChecks: string[];
  nextPreview: string[];
  consultFlags: string[];
}

export interface VaccinationBand {
  id: string;
  label: string;
  monthStart: number;
  monthEnd: number;
  currentVaccines: string[];
  nextVaccines: string[];
  note: string;
}

export const PAGE_META = {
  title: "아기 성장 백분위 계산기 | 수유량·발달 체크·예방접종 안내",
  subtitle:
    "몸무게, 키, 머리둘레를 넣으면 아기 성장 백분위를 참고용으로 계산하고 월령별 수유량, 발달 체크, 예방접종 일정을 한 화면에서 확인할 수 있습니다.",
  methodology:
    "WHO 성장 기준(0~24개월)으로 계산하는 참고용 계산기입니다. 실제 진단이나 치료 판단은 반드시 의료진 상담을 우선하세요.",
  caution:
    "백분위 한 번보다 성장 추세가 더 중요합니다. 급격한 감소·정체·증가가 있거나 수유와 발달이 함께 걱정되면 진료를 권장합니다.",
  updatedAt: "2026년 12월 기준",
};

export const BABY_GROWTH_DEFAULT_INPUT: BabyGrowthInput = {
  sex: "male",
  birthDate: "2025-10-01",
  measureDate: "2026-04-01",
  weightKg: 7.6,
  heightCm: 67.2,
  headCircumferenceCm: 43.1,
  useCorrectedAge: false,
  prematureWeeks: 36,
};

export const FEEDING_GUIDES: FeedingBand[] = [
  {
    id: "newborn",
    label: "0~1개월",
    monthStart: 0,
    monthEnd: 1,
    dailyMlPerKgMin: 140,
    dailyMlPerKgMax: 180,
    feedingsPerDay: "6~8회",
    singleFeedMl: "60~120ml",
    note: "신생아는 적은 양을 자주 먹는 패턴이 일반적입니다. 수유 후 처짐, 젖은 기저귀 수, 체중 증가를 함께 보세요.",
  },
  {
    id: "early",
    label: "2~3개월",
    monthStart: 2,
    monthEnd: 3,
    dailyMlPerKgMin: 130,
    dailyMlPerKgMax: 160,
    feedingsPerDay: "5~7회",
    singleFeedMl: "100~160ml",
    note: "먹는 양이 빠르게 늘어나는 시기입니다. 토하거나 너무 보채는 경우 속도와 간격을 함께 점검하세요.",
  },
  {
    id: "peak",
    label: "4~6개월",
    monthStart: 4,
    monthEnd: 6,
    dailyMlPerKgMin: 120,
    dailyMlPerKgMax: 150,
    feedingsPerDay: "5~6회",
    singleFeedMl: "140~220ml",
    note: "총 수유량이 가장 많은 구간입니다. 이유식 시작 전후로 수유량이 조금 흔들려도 추세가 더 중요합니다.",
  },
  {
    id: "mixed",
    label: "7~11개월",
    monthStart: 7,
    monthEnd: 11,
    dailyMlPerKgMin: 90,
    dailyMlPerKgMax: 120,
    feedingsPerDay: "4~5회",
    singleFeedMl: "160~240ml",
    note: "이유식 비중이 늘면서 분유나 모유 수유량이 함께 줄어듭니다. 이유식과 수유를 합쳐 하루 섭취 흐름을 보세요.",
  },
  {
    id: "toddler",
    label: "12~24개월",
    monthStart: 12,
    monthEnd: 24,
    dailyMlPerKgMin: 60,
    dailyMlPerKgMax: 90,
    feedingsPerDay: "2~3회",
    singleFeedMl: "150~240ml",
    note: "식사 비중이 훨씬 커지는 시기입니다. 우유와 유제품, 식사량을 포함해 전체 섭취 균형을 보는 것이 좋습니다.",
  },
];

export const DEVELOPMENT_GUIDES: DevelopmentBand[] = [
  {
    id: "m0_2",
    label: "0~2개월",
    monthStart: 0,
    monthEnd: 2,
    summary: "시선 맞추기와 반사 반응, 짧은 목 가누기 시작을 보는 시기입니다.",
    currentChecks: [
      "큰 소리에 놀라거나 반응이 있다",
      "얼굴을 잠깐 따라본다",
      "엎드렸을 때 잠시 고개를 든다",
      "울음 외에도 표정 변화가 보인다",
    ],
    nextPreview: ["사회적 미소가 더 분명해진다", "옹알이가 늘어난다", "고개를 더 오래 든다"],
    consultFlags: [
      "수유가 매우 힘들고 깨우기 어렵다",
      "소리나 얼굴 자극에 거의 반응이 없다",
      "전신이 지나치게 축 처지거나 뻣뻣하다",
    ],
  },
  {
    id: "m3_5",
    label: "3~5개월",
    monthStart: 3,
    monthEnd: 5,
    summary: "사회적 미소, 옹알이, 목 가누기 안정성이 늘어나는 구간입니다.",
    currentChecks: [
      "사람을 보고 웃거나 반응한다",
      "소리를 내며 옹알이한다",
      "엎드렸을 때 팔로 버틴다",
      "손을 보고 만지며 관심을 보인다",
    ],
    nextPreview: ["뒤집기 시작", "장난감을 잡고 입으로 가져간다", "낯익은 사람과 낯선 사람 반응 차이가 보인다"],
    consultFlags: [
      "목 가누기가 전혀 되지 않는다",
      "시선 맞춤이 거의 없다",
      "한쪽만 쓰거나 몸의 비대칭이 매우 크다",
    ],
  },
  {
    id: "m6_8",
    label: "6~8개월",
    monthStart: 6,
    monthEnd: 8,
    summary: "뒤집기, 앉기 준비, 물건 탐색이 활발해지는 시기입니다.",
    currentChecks: [
      "뒤집기를 하거나 자세를 바꾼다",
      "물건을 잡고 양손으로 옮긴다",
      "이름이나 친숙한 소리에 반응한다",
      "앉기 자세를 잠시 유지하려고 한다",
    ],
    nextPreview: ["혼자 앉기 안정", "기거나 이동하려는 시도", "낯가림과 분리불안 초기 반응"],
    consultFlags: [
      "물건을 잡으려는 시도가 거의 없다",
      "몸을 거의 뒤집지 않는다",
      "소리와 사람에 대한 반응이 매우 적다",
    ],
  },
  {
    id: "m9_11",
    label: "9~11개월",
    monthStart: 9,
    monthEnd: 11,
    summary: "혼자 앉기, 잡고 서기, 의사 표현이 크게 늘어나는 구간입니다.",
    currentChecks: [
      "혼자 앉아 버틸 수 있다",
      "잡고 서거나 기기 시작한다",
      "간단한 말에 반응한다",
      "물건을 집어 전달하거나 떨어뜨린다",
    ],
    nextPreview: ["첫 걸음 준비", "간단한 손짓과 몸짓", "의미 있는 첫말 시작"],
    consultFlags: [
      "스스로 앉는 자세가 전혀 어렵다",
      "사람과 상호작용이 매우 적다",
      "몸을 움직이려는 시도가 거의 없다",
    ],
  },
  {
    id: "m12_17",
    label: "12~17개월",
    monthStart: 12,
    monthEnd: 17,
    summary: "첫 걸음과 간단한 말, 의도 있는 요청이 늘어나는 시기입니다.",
    currentChecks: [
      "가구를 잡고 걷거나 몇 걸음 걷는다",
      "'맘마', '엄마' 같은 의미 있는 말이 보인다",
      "원하는 것을 손가락으로 가리키거나 손짓한다",
      "간단한 지시에 반응한다",
    ],
    nextPreview: ["걷기 안정", "단어 수 증가", "모방 놀이 시작"],
    consultFlags: [
      "전혀 서려고 하지 않는다",
      "의미 있는 소통 시도가 거의 없다",
      "눈맞춤과 상호작용이 지속적으로 매우 적다",
    ],
  },
  {
    id: "m18_24",
    label: "18~24개월",
    monthStart: 18,
    monthEnd: 24,
    summary: "걷기와 간단한 문장 전 단계, 모방 놀이가 확장되는 구간입니다.",
    currentChecks: [
      "혼자 잘 걷고 방향을 바꾼다",
      "단어 수가 늘고 두 단어 조합을 준비한다",
      "블록 쌓기나 흉내 놀이를 시도한다",
      "원하는 것을 더 분명히 표현한다",
    ],
    nextPreview: ["짧은 두 단어 조합", "계단 오르내리기 시도", "역할 놀이 확장"],
    consultFlags: [
      "걷기 자체가 매우 불안정하거나 어렵다",
      "말과 몸짓을 포함한 의사 표현이 거의 없다",
      "반복 행동이나 반응 저하가 눈에 띄게 크다",
    ],
  },
];

// 표준예방접종일정표 기준. https://nip.kdca.go.kr/
export const VACCINATION_GUIDES: VaccinationBand[] = [
  {
    id: "birth",
    label: "출생 직후",
    monthStart: 0,
    monthEnd: 0,
    currentVaccines: ["B형간염 1차", "BCG(결핵, 생후 4주 이내)"],
    nextVaccines: ["1개월 B형간염 2차"],
    note: "출생 직후 접종 여부와 다음 예약 시점을 같이 확인해두면 편합니다.",
  },
  {
    id: "m1",
    label: "1개월",
    monthStart: 1,
    monthEnd: 1,
    currentVaccines: ["B형간염 2차"],
    nextVaccines: ["2개월 DTaP-IPV-Hib·폐렴구균·로타바이러스 1차"],
    note: "BCG를 아직 맞지 않았다면 바로 병원에 문의하세요.",
  },
  {
    id: "m2",
    label: "2~3개월",
    monthStart: 2,
    monthEnd: 3,
    currentVaccines: ["DTaP-IPV-Hib 1차", "폐렴구균 1차", "로타바이러스 1차"],
    nextVaccines: ["4개월 2차 접종"],
    note: "로타바이러스 1차는 생후 14주 6일까지 맞아야 합니다.",
  },
  {
    id: "m4",
    label: "4~5개월",
    monthStart: 4,
    monthEnd: 5,
    currentVaccines: ["DTaP-IPV-Hib 2차", "폐렴구균 2차", "로타바이러스 2차"],
    nextVaccines: ["6개월 3차 접종"],
    note: "이전 접종과 간격이 맞는지 함께 확인하세요.",
  },
  {
    id: "m6",
    label: "6~11개월",
    monthStart: 6,
    monthEnd: 11,
    currentVaccines: ["DTaP-IPV-Hib 3차", "폐렴구균 3차", "B형간염 3차", "로타바이러스 3차(3회 접종 백신만)", "인플루엔자(6개월부터, 유행철)"],
    nextVaccines: ["12~15개월 MMR·수두·폐렴구균·Hib 추가"],
    note: "6개월에 맞는 접종입니다. 이미 지났다면 빠진 접종이 있는지 확인하세요. 로타바이러스는 생후 8개월까지 마쳐야 합니다.",
  },
  {
    id: "m12",
    label: "12~14개월",
    monthStart: 12,
    monthEnd: 14,
    currentVaccines: ["MMR 1차", "수두 1회", "폐렴구균 4차", "Hib 4차", "A형간염 1차", "일본뇌염 1차"],
    nextVaccines: ["15~18개월 DTaP 4차", "일본뇌염·A형간염 후속 접종"],
    note: "돌 무렵 접종 종류가 많아져 누락 체크가 특히 중요합니다. MMR·수두·폐렴구균·Hib는 15개월까지 맞습니다.",
  },
  {
    id: "m15",
    label: "15~18개월",
    monthStart: 15,
    monthEnd: 18,
    currentVaccines: ["DTaP 4차", "A형간염·일본뇌염 후속 접종(12~23개월)"],
    nextVaccines: ["24~35개월 일본뇌염 후속 접종"],
    note: "12~15개월 접종(MMR·수두·폐렴구균·Hib)을 모두 맞았는지 함께 확인하세요.",
  },
  {
    id: "m19",
    label: "19~24개월",
    monthStart: 19,
    monthEnd: 24,
    currentVaccines: ["A형간염 2차", "일본뇌염 2차(불활성화 백신)"],
    nextVaccines: ["24~35개월 일본뇌염 후속 접종", "만 4~6세 추가 접종"],
    note: "백신 종류와 이전 이력에 따라 일정이 달라질 수 있어 예방접종도우미 확인이 가장 정확합니다.",
  },
];

export const EXTERNAL_REFERENCE_LINKS = [
  {
    title: "질병관리청 예방접종도우미",
    desc: "실제 접종 이력과 국가예방접종 일정을 가장 정확하게 확인할 때 참고",
    url: "https://nip.kdca.go.kr/",
  },
  {
    title: "국가건강정보포털 영유아 성장·영양",
    desc: "수유, 이유식, 성장 평가에 대한 기본 건강정보를 볼 때 참고",
    url: "https://health.kdca.go.kr/",
  },
  {
    title: "대한소아청소년과학회",
    desc: "영유아 발달과 성장 관련 전문 학회 자료를 볼 때 참고",
    url: "https://www.pediatrics.or.kr/",
  },
];

export const PAGE_FAQ = [
  {
    question: "아기 성장 백분위는 평균보다 낮으면 문제인가요?",
    answer:
      "꼭 그렇지는 않습니다. 백분위는 현재 위치를 보는 참고값이고, 더 중요한 것은 시간이 지나면서 성장 곡선을 크게 벗어나지 않는지입니다. 한 번의 수치보다 추세를 같이 보세요.",
  },
  {
    question: "몸무게와 키, 머리둘레 중 무엇을 먼저 봐야 하나요?",
    answer:
      "보통은 세 항목을 함께 봅니다. 몸무게만 낮거나, 키와 머리둘레는 괜찮은데 체중만 크게 떨어지는지처럼 조합이 더 중요할 수 있습니다.",
  },
  {
    question: "조산아는 교정 월령으로 봐야 하나요?",
    answer:
      "조산으로 태어난 경우 초기에는 교정 월령으로 보는 것이 도움이 될 수 있습니다. 이 계산기에서도 조산 주수와 교정 월령 옵션을 넣어 참고할 수 있게 구성했습니다.",
  },
  {
    question: "수유량은 체중만 넣으면 정확한가요?",
    answer:
      "정확한 처방이 아니라 참고 범위를 보는 용도입니다. 수유량은 아이 컨디션, 이유식 진행, 수유 간격에 따라 달라지므로 젖은 기저귀 수, 체중 증가, 먹는 패턴을 함께 봐야 합니다.",
  },
  {
    question: "발달 체크에서 하나가 안 되면 바로 상담해야 하나요?",
    answer:
      "한 항목만으로 바로 판단하기보다는 월령 오차, 기질 차이, 반복 관찰이 중요합니다. 다만 여러 영역이 함께 느리거나 이전에 하던 것을 잃는 경우는 상담을 권장합니다.",
  },
  {
    question: "예방접종 일정은 이 계산기만 보면 되나요?",
    answer:
      "아닙니다. 이 페이지는 월령별 참고 흐름을 보여주는 도구이고, 실제 접종 이력과 병원 예약은 질병관리청 예방접종도우미나 진료기관 확인이 가장 정확합니다.",
  },
];

export const relatedLinks = [
  { href: "/tools/formula-cost/", label: "아기 분유 값 계산기" },
  { href: "/tools/diaper-cost/", label: "아기 기저귀 값 계산기" },
  { href: "/tools/birth-support-total/", label: "출산~2세 총지원금 계산기" },
  { href: "/tools/parental-leave-pay/", label: "육아휴직 급여 계산기" },
];

export const BABY_AFFILIATE_PRODUCTS = [
  {
    tag: "기록 도구",
    title: "아기 성장 측정 기록 노트",
    desc: "몸무게, 키, 머리둘레를 정기적으로 기록할 때 쓰기 좋은 기본형 노트",
    href: "https://link.coupang.com/a/eiku9a",
  },
  {
    tag: "체중 측정",
    title: "신생아·아기 체중계",
    desc: "집에서 몸무게 추세를 볼 때 자주 찾는 체중계 검색 링크",
    href: "https://link.coupang.com/a/eikr3x",
  },
  {
    tag: "수유 기록",
    title: "아기 수유 기록 용품",
    desc: "수유량과 수유 간격을 함께 기록할 때 보기 좋은 검색 링크",
    href: "https://link.coupang.com/a/eikufk",
  },
  {
    tag: "건강 관리",
    title: "비접촉 체온계",
    desc: "컨디션 변화와 성장 기록을 같이 볼 때 자주 함께 찾는 품목",
    href: "https://link.coupang.com/a/eiktve",
  },
];
