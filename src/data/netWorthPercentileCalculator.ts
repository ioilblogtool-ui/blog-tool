export interface NwpPreset {
  id: string;
  label: string;
  summary: string;
  /** NWP_AGES 의 id */
  age: string;
  input: Record<string, string | number | boolean>;
}

export interface NwpFaqItem {
  question: string;
  answer: string;
}

export const NWP_META = {
  slug: "net-worth-percentile-calculator",
  title: "내 순자산 상위 몇 % 계산기",
  seoTitle: "내 순자산 상위 몇 % 계산기 2026 | 나이대별 평균 비교",
  seoDescription:
    "부동산, 예금, 주식과 대출을 입력하면 우리 집 순자산이 전국 상위 몇 %인지 바로 계산. 20대부터 60대까지 나이대별 평균과 중앙값 비교, 상위 10% 기준 금액 포함.",
  dataNote:
    "2026년 가계금융복지조사(국가데이터처·한국은행·금융감독원, 2026년 3월 말 기준)로 계산한 참고용 추정입니다.",
  updatedAt: "2026-12-21",
};

export const NWP_STAT_SOURCE = {
  year: 2026,
  surveyDate: "2026-03-31",
  announced: "2026-12-03",
  sourceName: "국가데이터처·한국은행·금융감독원 2026년 가계금융복지조사",
  sourceUrl: "https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA21",
  ageSourceUrl: "https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA06",
};

const MAN = 10_000;

// 이 금액이면 상위 몇 %인가. P10~P90 은 KOSIS DT_1HDAAA21, 0원과 10억 원은 보도자료 표 1-2.
export const NWP_POINTS = [
  { value: -10_000 * MAN, top: 99.9 },
  { value: 0, top: 97.3 },
  { value: 1_280 * MAN, top: 90 },
  { value: 5_333 * MAN, top: 80 },
  { value: 10_598 * MAN, top: 70 },
  { value: 16_595 * MAN, top: 60 },
  { value: 24_256 * MAN, top: 50 },
  { value: 33_868 * MAN, top: 40 },
  { value: 47_900 * MAN, top: 30 },
  { value: 71_600 * MAN, top: 20 },
  { value: 100_000 * MAN, top: 12.7 },
  { value: 119_500 * MAN, top: 10 },
];

export const NWP_MEAN_STATS = {
  totalAssetAverage: 59_478 * MAN,
  debtAverage: 9_679 * MAN,
  netWorthAverage: 49_799 * MAN,
  netWorthMedian: 24_260 * MAN,
  netWorthYoyChangePercent: 5.6,
  decile10SharePercent: 47.0, // 상위 10% 가구가 가진 순자산 비율
  giniCoefficient: 0.633,
  giniCoefficientPrevYear: 0.625,
};

/** 계산에 쓰는 값 묶음. 상위 10% 가구의 평균은 점유율로 구한다(47.0% × 전체 평균 × 10). */
export const NWP_SURVEY = {
  points: NWP_POINTS,
  p90: 119_500 * MAN,
  top10Mean: (NWP_MEAN_STATS.decile10SharePercent / 10) * NWP_MEAN_STATS.netWorthAverage,
};

// 보도자료 표 1-2. 마이너스는 두 구간(-1억 원 미만 0.1%, -1억~0원 2.6%)을 합쳤다.
export const NWP_BINS = [
  { from: null, label: "마이너스", share: 2.7 },
  { from: 0, label: "0~1억", share: 25.9 },
  ...[15.9, 11.8, 8.4, 6.3, 4.7, 3.6, 3.0, 2.6, 2.4].map((share, i) => ({ from: (i + 1) * 10_000 * MAN, label: `${i + 1}~${i + 2}억`, share })),
  { from: 100_000 * MAN, label: "10억 이상", share: 12.7 },
];

// KOSIS DT_1HDAAA06. 나이는 가구주 기준
export const NWP_AGES = [
  { id: "20", label: "29세 이하", asset: 12_165 * MAN, debt: 3_748 * MAN, mean: 8_417 * MAN, median: 4_600 * MAN },
  { id: "30", label: "30대", asset: 38_883 * MAN, debt: 12_099 * MAN, mean: 26_785 * MAN, median: 15_460 * MAN },
  { id: "40", label: "40대", asset: 66_315 * MAN, debt: 14_294 * MAN, mean: 52_020 * MAN, median: 29_686 * MAN },
  { id: "50", label: "50대", asset: 69_918 * MAN, debt: 11_071 * MAN, mean: 58_848 * MAN, median: 32_320 * MAN },
  { id: "60", label: "60세 이상", asset: 62_565 * MAN, debt: 6_732 * MAN, mean: 55_833 * MAN, median: 25_570 * MAN },
];

export const NWP_PRESETS: NwpPreset[] = [
  {
    id: "starter",
    label: "사회초년생",
    summary: "순자산 약 5천만",
    age: "20",
    input: { realEstate: 0, jeonseDeposit: 0, savings: 30000000, domesticStock: 20000000, overseasStock: 0, crypto: 0, pension: 0, debt: 0 },
  },
  {
    id: "newlywed-jeonse",
    label: "신혼부부 전세형",
    summary: "순자산 약 1.5억",
    age: "30",
    input: { realEstate: 0, jeonseDeposit: 300000000, savings: 50000000, domesticStock: 0, overseasStock: 0, crypto: 0, pension: 0, debt: 200000000 },
  },
  {
    id: "capital-owner-30s",
    label: "수도권 자가 30대",
    summary: "순자산 약 3억",
    age: "30",
    input: { realEstate: 700000000, jeonseDeposit: 0, savings: 50000000, domesticStock: 50000000, overseasStock: 0, crypto: 0, pension: 0, debt: 500000000 },
  },
  {
    id: "seoul-owner-loan",
    label: "서울 자가 대출형",
    summary: "순자산 약 10억",
    age: "40",
    input: { realEstate: 1200000000, jeonseDeposit: 0, savings: 60000000, domesticStock: 60000000, overseasStock: 0, crypto: 0, pension: 0, debt: 320000000 },
  },
  {
    id: "financial-asset-rich",
    label: "금융자산가형",
    summary: "순자산 약 12억",
    age: "50",
    input: { realEstate: 600000000, jeonseDeposit: 0, savings: 200000000, domesticStock: 300000000, overseasStock: 150000000, crypto: 50000000, pension: 0, debt: 100000000 },
  },
  {
    id: "debt-heavy",
    label: "부채 초과형",
    summary: "순자산 마이너스",
    age: "20",
    input: { realEstate: 0, jeonseDeposit: 0, savings: 8000000, domesticStock: 0, overseasStock: 0, crypto: 0, pension: 0, debt: 12000000 },
  },
];

export const NWP_FAQ: NwpFaqItem[] = [
  {
    question: "순자산 상위 10%는 얼마부터인가요?",
    answer: "2026년 3월 말 기준으로 11억 9,500만 원입니다. 상위 20%는 7억 1,600만 원, 상위 30%는 4억 7,900만 원, 절반은 2억 4,256만 원부터입니다. 모두 개인이 아니라 가구 기준이며 2026년 가계금융복지조사의 분위 경계값입니다.",
  },
  {
    question: "평균보다 적으면 자산이 적은 편인가요?",
    answer: "꼭 그렇지는 않습니다. 자산이 많은 가구가 평균을 끌어올려서 평균 순자산 4억 9,799만 원은 상위 약 29%에 해당합니다. 내가 가운데쯤인지 알고 싶다면 평균 대신 중앙값 2억 4,260만 원과 비교해 보세요.",
  },
  {
    question: "나이대별로 상위 몇 %인지도 알 수 있나요?",
    answer: "또래 중앙값보다 많은지, 평균의 몇 배인지까지 알 수 있습니다. 공식 조사는 나이대별 중앙값과 평균만 공개하고 상위 10%, 20% 같은 경계값은 공개하지 않습니다. 그래서 또래 안의 순위는 만들어 내지 않았습니다.",
  },
  {
    question: "전세보증금도 자산에 포함되나요?",
    answer: "네. 집주인에게 돌려받을 전세보증금은 자산으로 입력하고, 전세대출 잔액은 부채에 따로 입력합니다. 전세보증금 3억 원에 전세대출이 2억 원이면 순자산에는 1억 원이 더해집니다. 내가 집주인이라면 세입자에게 돌려줄 보증금은 부채입니다.",
  },
  {
    question: "국민연금도 자산에 넣어야 하나요?",
    answer: "넣지 않습니다. 퇴직연금과 개인연금은 지금까지 쌓인 적립금을 입력하면 됩니다. 국민연금은 앞으로 받을 금액이 정해지지 않았고 중간에 찾을 수도 없어 현재 순자산으로 보지 않습니다.",
  },
  {
    question: "부부 자산은 합쳐서 입력해야 하나요?",
    answer: "네. 비교하는 통계가 가구 단위이므로 함께 사는 부부의 집, 예금, 주식, 대출을 모두 더해 입력해야 합니다. 나이대는 생계를 주로 책임지는 가구주의 나이로 고르면 됩니다. 따로 사는 부모님의 자산은 넣지 않습니다.",
  },
  {
    question: "순위는 얼마나 정확한가요?",
    answer: "상위 10%까지는 10%마다 공개된 공식 경계값 사이를 이어서 계산하므로 차이가 작습니다. 그보다 위는 공식 경계값이 없어 상위 10% 가구의 평균에 맞춘 추정입니다. 전국 2만여 가구를 조사한 표본조사라는 점도 함께 봐 주세요.",
  },
];

export const NWP_SEO_CONTENT = {
  introTitle: "우리 집 순자산, 전국에서 어디쯤일까요?",
  intro: [
    "부동산, 전세보증금, 예금, 주식, 코인, 연금 적립금을 더하고 대출을 빼면 순자산이 나옵니다. 이 계산기는 그 금액을 2026년 가계금융복지조사의 전국 가구 분포에 놓고 상위 몇 %인지 보여 줍니다. 조사는 국가데이터처와 한국은행, 금융감독원이 2만여 가구를 대상으로 했고, 자산과 부채는 2026년 3월 말 기준입니다.",
    "올해 조사에서 가구의 평균 자산은 5억 9,478만 원, 평균 부채는 9,679만 원, 평균 순자산은 4억 9,799만 원입니다. 그런데 한가운데 있는 가구의 순자산인 중앙값은 2억 4,260만 원으로 평균의 절반 정도입니다. 순자산 3억 원 미만인 가구가 56.4%이고, 10억 원 이상인 가구는 12.7%입니다.",
    "상위 10%에 들려면 순자산이 11억 9,500만 원 이상이어야 합니다. 상위 20%는 7억 1,600만 원, 상위 30%는 4억 7,900만 원, 상위 40%는 3억 3,868만 원부터입니다. 뉴스에 나오는 상위 10% 가구의 평균 자산은 이 기준보다 훨씬 크기 때문에, 평균 금액을 진입 기준으로 착각하지 않도록 주의해야 합니다.",
    "나이대를 고르면 또래 가구와도 비교합니다. 순자산 중앙값은 29세 이하 4,600만 원, 30대 1억 5,460만 원, 40대 2억 9,686만 원, 50대 3억 2,320만 원, 60세 이상 2억 5,570만 원입니다. 나이는 가구주를 기준으로 하며, 부모와 함께 사는 사람은 부모 가구에 포함되므로 29세 이하의 값은 따로 사는 청년 가구의 모습입니다.",
    "순위는 10%마다 공개된 공식 경계값 사이를 이어서 구합니다. 상위 10%보다 위는 공식 경계값이 없어, 상위 10% 가구가 전체 순자산의 47.0%를 가졌다는 통계에 맞춰 추정합니다. 추정한 구간은 결과에도 표시하고, 1% 안쪽은 더 잘게 나누지 않습니다.",
    "순자산의 대부분이 살고 있는 집이라면 순위가 높아도 당장 쓸 수 있는 돈은 적을 수 있습니다. 결과에 나오는 자산 구성과 부채비율도 함께 확인해 보세요. 집값은 산 가격이 아니라 지금 팔 수 있는 시세로 넣어야 통계와 기준이 맞습니다.",
  ],
  inputPoints: [
    "자산과 부채를 입력하면 순자산과 전국 상위 %가 바로 나옵니다.",
    "나이대를 고르면 또래의 중앙값, 평균과 비교합니다.",
    "다음 10% 구간까지 남은 금액과 자산 구성, 부채비율도 볼 수 있습니다.",
  ],
  criteria: [
    "2026년 가계금융복지조사(2026년 3월 말 기준, 12월 3일 발표)를 사용합니다.",
    "비교 단위는 개인이 아니라 가구이며, 나이대는 가구주의 나이입니다.",
    "상위 10%까지는 공식 분위 경계값 사이를 이은 값, 그 위는 추정값입니다.",
    "부동산과 금융자산 금액은 직접 입력한 값으로 계산합니다.",
  ],
};

export const NWP_RELATED_LINKS = [
  { href: "/reports/korea-rich-top10-assets/", label: "한국 부자 TOP 10 자산 비교 리포트" },
  { href: "/reports/us-rich-top10-patterns/", label: "세계 부자 TOP 10 성공 패턴 리포트" },
  { href: "/tools/fire-calculator/", label: "파이어족 계산기" },
  { href: "/tools/home-purchase-fund/", label: "내집마련 자금 계산기" },
];
