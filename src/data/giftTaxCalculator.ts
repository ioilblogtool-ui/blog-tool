export const GTC_META = {
  slug: "gift-tax-calculator",
  title: "증여세 계산기",
  seoTitle: "증여세 계산기 2026 | 자녀·배우자 증여세 바로 계산",
  description:
    "증여금액과 관계 입력하면 2026년 증여세 공제 한도·과세표준·납부세액 바로 계산. 10년 합산과세, 혼인·출산 공제 1억, 신고세액공제 3% 반영, 금액별 예시표 포함.",
  updatedAt: "2026-12",
  caution:
    "이 계산기는 일반적인 증여세 추정용입니다. 공익법인 증여, 창업자금, 영농증여, 가업승계 등 특례는 반영되지 않습니다. 신고·납부 전 반드시 세무 전문가에게 확인하세요.",
};

export const GTC_DEFAULTS = {
  giftAmount: 100_000_000,
  priorGiftAmount: 0,
  relation: "child_adult",
};

export const GTC_RELATIONS = [
  { value: "spouse", label: "배우자", deduction: 600_000_000, note: "10년간 6억 공제" },
  { value: "child_adult", label: "성인 자녀 (만 19세 이상)", deduction: 50_000_000, note: "10년간 5,000만 공제" },
  { value: "child_marriage", label: "자녀 혼인·출산 증여 (부모→성인 자녀)", deduction: 150_000_000, extraDeduction: 100_000_000, note: "기본 5,000만 + 혼인·출산 1억 공제(이번에 처음 쓰는 경우)" },
  { value: "child_minor", label: "미성년 자녀 (만 19세 미만)", deduction: 20_000_000, note: "10년간 2,000만 공제" },
  { value: "parent", label: "부모 → 자녀 외 직계비속", deduction: 50_000_000, note: "10년간 5,000만 공제" },
  { value: "ascendant", label: "자녀 → 부모 (직계존속)", deduction: 50_000_000, note: "10년간 5,000만 공제" },
  { value: "other_kin", label: "기타 친족 (형제·사촌 등)", deduction: 10_000_000, note: "10년간 1,000만 공제" },
  { value: "none", label: "타인 (특수관계 없음)", deduction: 0, note: "공제 없음" },
];

export const GTC_TAX_BRACKETS = [
  { limit: 100_000_000, rate: 0.1, deduction: 0, label: "1억 이하" },
  { limit: 500_000_000, rate: 0.2, deduction: 10_000_000, label: "1억 초과 ~ 5억 이하" },
  { limit: 1_000_000_000, rate: 0.3, deduction: 60_000_000, label: "5억 초과 ~ 10억 이하" },
  { limit: 3_000_000_000, rate: 0.4, deduction: 160_000_000, label: "10억 초과 ~ 30억 이하" },
  { limit: Infinity, rate: 0.5, deduction: 460_000_000, label: "30억 초과" },
];

export const GTC_QUICK_AMOUNTS = [
  { label: "2,000만", value: 20_000_000 },
  { label: "5,000만", value: 50_000_000 },
  { label: "1억", value: 100_000_000 },
  { label: "3억", value: 300_000_000 },
  { label: "5억", value: 500_000_000 },
  { label: "10억", value: 1_000_000_000 },
];

export const GTC_SIMULATION_CASES = [
  {
    label: "성인 자녀 5,000만 증여",
    relation: "성인 자녀",
    giftAmount: 50_000_000,
    priorGift: 0,
    deduction: 50_000_000,
    taxBase: 0,
    tax: 0,
    totalNote: "비과세 — 공제 한도 이내",
  },
  {
    label: "성인 자녀 1억 증여",
    relation: "성인 자녀",
    giftAmount: 100_000_000,
    priorGift: 0,
    deduction: 50_000_000,
    taxBase: 50_000_000,
    tax: 4_850_000,
    totalNote: "신고세액공제 3% 적용",
  },
  {
    label: "성인 자녀 3억 증여",
    relation: "성인 자녀",
    giftAmount: 300_000_000,
    priorGift: 0,
    deduction: 50_000_000,
    taxBase: 250_000_000,
    tax: 38_800_000,
    totalNote: "신고세액공제 3% 적용",
  },
  {
    label: "배우자 6억 증여",
    relation: "배우자",
    giftAmount: 600_000_000,
    priorGift: 0,
    deduction: 600_000_000,
    taxBase: 0,
    tax: 0,
    totalNote: "비과세 — 배우자 공제 한도 이내",
  },
  {
    label: "배우자 10억 증여",
    relation: "배우자",
    giftAmount: 1_000_000_000,
    priorGift: 0,
    deduction: 600_000_000,
    taxBase: 400_000_000,
    tax: 67_900_000,
    totalNote: "신고세액공제 3% 적용",
  },
  {
    label: "미성년 자녀 5,000만 증여",
    relation: "미성년 자녀",
    giftAmount: 50_000_000,
    priorGift: 0,
    deduction: 20_000_000,
    taxBase: 30_000_000,
    tax: 2_910_000,
    totalNote: "신고세액공제 3% 적용",
  },
];

export const GTC_FAQ = [
  {
    question: "자녀에게 증여할 수 있는 비과세 한도는 얼마인가요?",
    answer:
      "성인 자녀(만 19세 이상)는 10년간 5,000만 원, 미성년 자녀(만 19세 미만)는 10년간 2,000만 원까지 공제됩니다. 이 한도를 초과하는 금액에 대해 증여세가 부과됩니다. 10년 단위로 한도가 리셋되므로, 장기 계획으로 분할 증여하는 전략이 활용됩니다.",
  },
  {
    question: "증여세 세율은 어떻게 되나요?",
    answer:
      "증여세는 과세표준(증여액 – 공제액)에 따라 누진 세율이 적용됩니다. 1억 이하 10%, 1억 초과~5억 이하 20%, 5억 초과~10억 이하 30%, 10억 초과~30억 이하 40%, 30억 초과 50%입니다. 기한 내 신고 시 산출세액의 3%를 공제(신고세액공제)받습니다.",
  },
  {
    question: "배우자 증여 공제 한도는 얼마인가요?",
    answer:
      "배우자 간 증여는 10년간 6억 원까지 증여세 없이 가능합니다. 6억 원을 초과하는 금액에 대해서만 증여세가 부과됩니다.",
  },
  {
    question: "10년 이내 증여한 금액이 있으면 어떻게 되나요?",
    answer:
      "같은 사람(부모는 아버지·어머니 합산)에게 10년 안에 받은 증여액은 이번 증여에 합산해 과세표준을 다시 계산하고, 이전 증여 때 계산된 세액을 빼서 이번 세금을 정합니다(10년 합산과세). 그래서 나눠 받아도 10년 안이라면 높은 세율 구간을 피할 수 없습니다. 예를 들어 성인 자녀가 5년 전 1억, 이번에 1억을 받으면 합산 과세표준 1.5억에 20% 구간이 적용돼, 이번 증여분 세금은 신고세액공제 후 약 1,455만 원입니다(1억만 따로 받을 때는 약 485만 원).",
  },
  {
    question: "혼인·출산 증여공제 1억 원은 어떻게 적용되나요?",
    answer:
      "2024년부터 부모 등 직계존속이 자녀에게 혼인신고일 전후 2년 이내 또는 자녀 출생일(입양신고일)부터 2년 이내에 증여하면 기본 공제 5,000만 원과 별도로 1억 원을 추가 공제합니다. 혼인과 출산을 합쳐 평생 1억 원 한도이므로, 성인 자녀는 최대 1억 5,000만 원까지 증여세 없이 받을 수 있습니다. 관계에서 '자녀 혼인·출산 증여'를 선택하면 이 기준으로 계산합니다.",
  },
  {
    question: "증여세 신고 기한은 언제인가요?",
    answer:
      "증여를 받은 날이 속하는 달의 말일로부터 3개월 이내에 신고·납부해야 합니다. 기한 내 신고 시 산출세액의 3%(신고세액공제)를 절약할 수 있습니다.",
  },
  {
    question: "부동산 증여 시 증여재산 평가는 어떻게 하나요?",
    answer:
      "부동산은 시가(실거래가·감정평가액)를 원칙으로 하며, 시가 산정이 어려울 때는 기준시가(공시가격)를 사용합니다. 아파트의 경우 유사 매매 사례가 시가로 인정될 수 있습니다. 이 계산기에서는 입력한 금액을 증여재산 가액으로 사용합니다.",
  },
  {
    question: "자녀에게 분할 증여하면 절세가 되나요?",
    answer:
      "네, 증여세는 10년 단위로 공제 한도가 초기화되므로 자녀가 어릴 때부터 10년 주기로 나눠 증여하면 세 부담을 줄일 수 있습니다. 예를 들어 태어날 때 2,000만 원(미성년 공제), 성인이 된 후 5,000만 원(성인 공제)을 증여하면 각 구간에서 비과세가 가능합니다.",
  },
];

export const GTC_RELATED_LINKS = [
  { label: "양도소득세 계산기", href: "/tools/capital-gains-tax-calculator/" },
  { label: "부동산 취득세 계산기", href: "/tools/real-estate-acquisition-tax/" },
  { label: "아파트 보유세 계산기", href: "/tools/apartment-holding-tax/" },
  { label: "연말정산 세금 환급 계산기", href: "/tools/year-end-tax-refund-calculator/" },
  { label: "국내 주식 양도소득세 계산기", href: "/tools/domestic-stock-capital-gains-tax/" },
];

export const GTC_SOURCE_LINKS = [
  { label: "국세청 홈택스 — 증여세 신고", href: "https://www.hometax.go.kr" },
  { label: "상속세 및 증여세법", href: "https://www.law.go.kr/법령/상속세및증여세법" },
];
