export type PnceiInsuranceType = "employee" | "local" | "mixed";
export type PnceiJudgeMode = "premium" | "income";
export type PnceiBirthType = "single" | "twin" | "triplet_plus";
export type PnceiChildOrder = "first" | "second" | "third_plus";
export type PnceiRegion = "seoul" | "gyeonggi" | "incheon" | "busan" | "daegu" | "daejeon" | "gwangju" | "local";
export type PnceiSourceBadge = "공식" | "추정" | "확인 필요";

export interface PnceiThreshold {
  year: number;
  householdSize: number;
  medianIncome150: number;
  employeePremiumLimit: number;
  localPremiumLimit: number;
  mixedPremiumLimit: number | null;
  sourceBadge: PnceiSourceBadge;
  sourceLabel: string;
}

export interface PnceiOption {
  key: string;
  label: string;
  description: string;
}

export interface PnceiExceptionReason {
  key: string;
  label: string;
  description: string;
  resultMessage: string;
}

export interface PnceiDefaultInput {
  applyYear: number;
  judgeMode: PnceiJudgeMode;
  region: PnceiRegion;
  householdSize: number;
  insuranceType: PnceiInsuranceType;
  motherPremium: number;
  spousePremium: number;
  monthlyIncome: number;
  dualIncome: boolean;
  birthType: PnceiBirthType;
  childOrder: PnceiChildOrder;
  exceptionReasonKeys: string[];
}

export const PNCEI_DEFAULT_INPUT: PnceiDefaultInput = {
  applyYear: 2027,
  judgeMode: "premium",
  region: "seoul",
  householdSize: 3,
  insuranceType: "employee",
  motherPremium: 180000,
  spousePremium: 90000,
  monthlyIncome: 6500000,
  dualIncome: true,
  birthType: "single",
  childOrder: "first",
  exceptionReasonKeys: [],
};

export const PNCEI_THRESHOLDS_2026: PnceiThreshold[] = [
  {
    year: 2026,
    householdSize: 1,
    medianIncome150: 3847000,
    employeePremiumLimit: 138780,
    localPremiumLimit: 68641,
    mixedPremiumLimit: null,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 2,
    medianIncome150: 6299000,
    employeePremiumLimit: 229357,
    localPremiumLimit: 164508,
    mixedPremiumLimit: 232890,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 3,
    medianIncome150: 8039000,
    employeePremiumLimit: 290169,
    localPremiumLimit: 240352,
    mixedPremiumLimit: 296127,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 4,
    medianIncome150: 9743000,
    employeePremiumLimit: 360410,
    localPremiumLimit: 322443,
    mixedPremiumLimit: 374300,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 5,
    medianIncome150: 11336000,
    employeePremiumLimit: 410439,
    localPremiumLimit: 378691,
    mixedPremiumLimit: 432308,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 6,
    medianIncome150: 12834000,
    employeePremiumLimit: 490306,
    localPremiumLimit: 473662,
    mixedPremiumLimit: 535512,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 7,
    medianIncome150: 14273000,
    employeePremiumLimit: 535512,
    localPremiumLimit: 525833,
    mixedPremiumLimit: 584741,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 8,
    medianIncome150: 15712000,
    employeePremiumLimit: 584741,
    localPremiumLimit: 579249,
    mixedPremiumLimit: 634423,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 9,
    medianIncome150: 17151000,
    employeePremiumLimit: 634423,
    localPremiumLimit: 628429,
    mixedPremiumLimit: 712921,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
  {
    year: 2026,
    householdSize: 10,
    medianIncome150: 18590000,
    employeePremiumLimit: 712921,
    localPremiumLimit: 697282,
    mixedPremiumLimit: 838330,
    sourceBadge: "공식",
    sourceLabel: "송파구 보건소 2026년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
  },
];

/** 2027년 표. 출처: 경기 광주시 보건소(남양주시·천안시 표와 대조, 2026-12-29 확인). 소득 / 직장 / 지역 / 혼합 */
export const PNCEI_THRESHOLDS_2027: PnceiThreshold[] = [
  [4104063, 148783, 78389, null],
  [6720968, 243593, 176773, 247533],
  [8577137, 314028, 260569, 321680],
  [10394828, 374609, 327195, 390146],
  [12094529, 451683, 409593, 480371],
  [13693802, 516687, 479217, 565548],
  [15228998, 565548, 532013, 618541],
  [16764194, 618541, 586720, 672348],
  [18299390, 672348, 637321, 750881],
  [19834586, 750881, 706618, 881130],
].map(([medianIncome150, employeePremiumLimit, localPremiumLimit, mixedPremiumLimit], i) => ({
  year: 2027,
  householdSize: i + 1,
  medianIncome150: medianIncome150!,
  employeePremiumLimit: employeePremiumLimit!,
  localPremiumLimit: localPremiumLimit!,
  mixedPremiumLimit,
  sourceBadge: "공식",
  sourceLabel: "경기 광주시 보건소 2027년 건강보험료 본인부담금 기준중위소득 150% 판정기준",
}));

export const PNCEI_APPLY_YEAR_OPTIONS = [2027, 2026];

export const PNCEI_REGION_OPTIONS: PnceiOption[] = [
  { key: "seoul", label: "서울", description: "구별 보건소 기준 확인 필요" },
  { key: "gyeonggi", label: "경기", description: "150% 초과 지원이 끝난 곳이 있음" },
  { key: "incheon", label: "인천", description: "150% 이하와 예외지원" },
  { key: "busan", label: "부산", description: "광역시 기준 참고" },
  { key: "daegu", label: "대구", description: "광역시 기준 참고" },
  { key: "daejeon", label: "대전", description: "구별 기준 확인 필요" },
  { key: "gwangju", label: "광주", description: "광역시 기준 참고" },
  { key: "local", label: "그 외 지역", description: "거주지 보건소 기준 확인" },
];

/** 기준의 95% 이상이면 결과 아래 안내 목록 맨 앞에 나온다. 확인일 2026-12-29 */
export const PNCEI_REGION_NOTES: Partial<Record<PnceiRegion, string>> = {
  gyeonggi:
    "하남·남양주·구리시와 안양·동두천시는 2026년 10월 1일부터 기준중위소득 150% 초과 가정을 지원하지 않는다고 안내합니다. 경기도의 다른 시군도 신청 전에 확인하세요.",
  incheon:
    "인천시는 기준중위소득 150% 이하 가정을 지원하고, 초과 가정은 둘째 이상·다태아 같은 예외지원 사유가 있을 때 지원한다고 안내합니다.",
};

export const PNCEI_INSURANCE_OPTIONS: PnceiOption[] = [
  { key: "employee", label: "직장가입자", description: "직장 건강보험료 기준" },
  { key: "local", label: "지역가입자", description: "지역 건강보험료 기준" },
  { key: "mixed", label: "혼합", description: "직장+지역 혼합 세대 기준" },
];

export const PNCEI_BIRTH_TYPE_OPTIONS: PnceiOption[] = [
  { key: "single", label: "단태아", description: "아이 1명 출산 기준" },
  { key: "twin", label: "쌍태아", description: "쌍둥이 출산 기준" },
  { key: "triplet_plus", label: "삼태아 이상", description: "세쌍둥이 이상 기준" },
];

export const PNCEI_CHILD_ORDER_OPTIONS: PnceiOption[] = [
  { key: "first", label: "첫째아", description: "첫 출산 기준" },
  { key: "second", label: "둘째아", description: "둘째 출산 기준" },
  { key: "third_plus", label: "셋째아 이상", description: "셋째 이상 출산 기준" },
];

export const PNCEI_EXCEPTION_REASONS: PnceiExceptionReason[] = [
  {
    key: "multiple_birth",
    label: "다태아",
    description: "쌍태아·삼태아 이상은 서비스 기간과 지원 기준이 달라질 수 있습니다.",
    resultMessage: "다태아는 서비스 기간과 제공 인력 기준이 달라질 수 있어 보건소 확인이 필요합니다.",
  },
  {
    key: "premature_or_congenital",
    label: "미숙아·선천성이상아",
    description: "입원·퇴원일 기준으로 신청 기간이 달라질 수 있습니다.",
    resultMessage: "미숙아·선천성이상아는 신청 기간과 지원 기준을 별도로 확인하세요.",
  },
  {
    key: "rare_disease",
    label: "희귀난치성질환 산모",
    description: "예외지원 대상 여부를 확인해야 합니다.",
    resultMessage: "희귀난치성질환 산모는 예외지원 대상 여부를 보건소에서 확인하세요.",
  },
  {
    key: "disabled",
    label: "장애 산모·신생아",
    description: "장애 산모 또는 장애 신생아는 예외지원 가능성이 있습니다.",
    resultMessage: "장애 산모·신생아는 예외지원 또는 추가지원 여부를 확인하세요.",
  },
  {
    key: "immigrant_or_single_mother",
    label: "결혼이민·미혼모",
    description: "지자체 기준에 따라 예외지원 확인이 필요할 수 있습니다.",
    resultMessage: "결혼이민·미혼모 가정은 지자체 예외지원 기준을 확인하세요.",
  },
];

export const PNCEI_REFERENCE_CARDS = [
  {
    href: "https://www.gjcity.go.kr/depart/contents.do?mId=0805070100",
    source: "경기 광주시 보건소",
    title: "2027년 건강보험료 본인부담금 150% 기준",
    desc: "1~10인 가구의 2027년 기준표와 직장·지역 가입자별 합산 방법을 확인할 수 있습니다.",
  },
  {
    href: "https://www.songpa.go.kr/ehealth/contents.do?key=4569",
    source: "송파구 보건소",
    title: "2026년 건강보험료 본인부담금 150% 판정기준",
    desc: "가구원 수별 소득기준과 직장·지역·혼합 건강보험료 기준표를 확인할 수 있습니다.",
  },
  {
    href: "https://www.guro.go.kr/health/contents.do?key=1329",
    source: "구로구 보건소",
    title: "산모·신생아 건강관리 지원 대상",
    desc: "가형, 통합형, 라형 구분과 모든 출산가정 지원 안내를 확인할 수 있습니다.",
  },
  {
    href: "https://www.hanam.go.kr/health/contents.do?key=956",
    source: "하남시 보건소",
    title: "경기 지역 150% 초과 지원 종료 안내",
    desc: "2026년 10월 1일 이후 신청자는 기준중위소득 150%를 넘으면 지원하지 않는다는 공지입니다.",
  },
  {
    href: "https://www.incheon.go.kr/earlychild/EC020102",
    source: "인천시",
    title: "산모신생아 건강관리 지원 대상",
    desc: "150% 이하 가정과 예외지원 대상을 확인할 수 있습니다.",
  },
  {
    href: "https://www.bokjiro.go.kr/",
    source: "복지로",
    title: "복지서비스 신청 확인",
    desc: "실제 신청과 최종 자격 판정은 복지로와 거주지 보건소 안내를 기준으로 확인합니다.",
  },
];

export const PNCEI_RELATED_LINKS = [
  { href: "/tools/postnatal-care-cost/", label: "산후도우미 본인부담금 계산하기" },
  { href: "/reports/postnatal-care-comparison-2026/", label: "산후도우미 vs 산후조리원 비교" },
  { href: "/reports/postpartum-center-cost-2026/", label: "산후조리원 2주 비용 보기" },
  { href: "/tools/birth-support-money/", label: "지역별 출산지원금 계산하기" },
  { href: "/tools/welfare-benefit-eligibility/", label: "복지급여 가능성 확인하기" },
];

export const PNCEI_FAQ = [
  {
    question: "산후도우미 지원금은 누구나 받을 수 있나요?",
    answer:
      "기준중위소득 150% 이하 가정은 지원 대상입니다. 150%를 넘으면 사는 곳에 따라 다릅니다. 서울 송파구와 구로구는 모든 출산가정을 지원하고, 인천은 둘째 이상·다태아 같은 예외지원 사유가 있어야 합니다. 경기 하남·남양주·구리·안양·동두천시는 2026년 10월 1일부터 150% 초과 가정 지원을 끝냈습니다.",
  },
  {
    question: "산후도우미 소득기준은 월급으로 보나요, 건강보험료로 보나요?",
    answer:
      "실무에서는 건강보험료 본인부담금 기준표로 판단하는 경우가 많습니다. 월소득은 참고로 볼 수 있지만 실제 신청에서는 직장가입자, 지역가입자, 혼합 세대별 건강보험료 기준과 자격확인 여부가 중요합니다.",
  },
  {
    question: "맞벌이 부부는 건강보험료를 어떻게 합산하나요?",
    answer:
      "서울 송파구 안내로는 둘 다 직장가입자이거나 둘 다 지역가입자이면 보험료가 낮은 배우자의 보험료를 50%만 더하고, 직장과 지역이 섞이면 전액 더합니다. 계산기도 이 기준을 씁니다. 경기 광주시는 조금 다릅니다. 지역가입자는 사업자일 때만 맞벌이로 보고, 이때는 직장과 지역이 섞여도 낮은 쪽을 50%만 더합니다. 지역가입자가 있는 부부는 보건소에 확인하세요.",
  },
  {
    question: "건강보험료 기준에 장기요양보험료가 포함되나요?",
    answer:
      "송파구 보건소의 2026년 기준표는 노인장기요양보험료 미포함 금액이라고 안내합니다. 계산기에 입력할 때도 건강보험료 본인부담금 기준으로 입력하고, 장기요양보험료는 제외해 확인하는 편이 안전합니다.",
  },
  {
    question: "기준중위소득 150%를 넘으면 지원을 못 받나요?",
    answer:
      "사는 곳에 따라 다릅니다. 서울 송파구와 구로구처럼 150% 초과 가정을 라형으로 지원하는 곳이 있고, 경기 하남·남양주·구리·안양·동두천시처럼 2026년 10월 1일부터 지원하지 않는 곳도 있습니다. 둘째 이상, 다태아, 미숙아, 장애 산모·신생아 등은 예외지원이 되는 지역이 있으니 보건소에 먼저 물어보세요.",
  },
  {
    question: "지원 가능하면 실제 본인부담금은 얼마인가요?",
    answer:
      "본인부담금은 소득 구간뿐 아니라 태아 유형, 출산 순위, 서비스 기간, 지자체 추가지원, 제공기관 추가비에 따라 달라집니다. 이 페이지에서는 소득기준을 먼저 판단하고 산후도우미 비용 계산기로 이어서 계산하도록 설계했습니다.",
  },
  {
    question: "건강보험료가 기준 근처이면 어떻게 해야 하나요?",
    answer:
      "기준의 95~105% 안팎이면 경계 구간으로 표시합니다. 보험료 산정월, 장기요양보험료 포함 여부, 맞벌이 합산, 세대 구성에 따라 달라질 수 있으므로 신청 전 보건소에서 최신 기준표로 확인해야 합니다.",
  },
  {
    question: "가구원 수에 태아도 포함하나요?",
    answer:
      "포함합니다. 구리시 보건소는 태아, 산모, 배우자, 미혼 자녀를 가구원으로 센다고 안내합니다. 첫째를 임신한 부부라면 3인, 자녀가 한 명 있는 부부가 둘째를 임신했다면 4인입니다. 자녀가 본인 이름으로 건강보험에 따로 가입했다면 빼고, 주민등록과 건강보험에 함께 오른 부모 등은 더합니다.",
  },
  {
    question: "2027년에 신청하면 기준이 달라지나요?",
    answer:
      "기준이 올라 대상이 조금 넓어집니다. 직장가입자 기준으로 3인 가구는 월 건강보험료 290,169원에서 314,028원으로, 4인 가구는 360,410원에서 374,609원으로 오릅니다. 신청 연도를 바꾸면 해당 연도 표로 계산합니다. 12월 말이나 1월 초에 신청한다면 어느 해 기준인지 보건소에 확인하세요.",
  },
  {
    question: "산후도우미 신청은 언제 해야 하나요?",
    answer:
      "일반적으로 출산 예정일 40일 전부터 출산 후 60일 이내 신청 안내가 많이 쓰입니다. 미숙아 또는 선천성 이상아 입원 등 특수한 경우에는 퇴원일 기준으로 달라질 수 있으므로 거주지 보건소 기준을 확인해야 합니다.",
  },
];

export const PNCEI_SEO = {
  title: "산후도우미 소득기준 계산기 2027 | 건강보험료로 바로 확인",
  description:
    "가구원 수와 부부 건강보험료를 입력하면 2027년 산후도우미 정부지원 기준중위소득 150% 이하인지 바로 확인합니다. 4인 직장 기준 374,609원, 맞벌이 합산과 지역별 안내 포함.",
};
