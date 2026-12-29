import { POSTNATAL_CARE_RATES_2027, type PostnatalCareRate } from "./postnatalCareCost.ts";
import { PNCEI_THRESHOLDS_2027 } from "./postnatalCareIncomeEligibility.ts";

export type DataBadge = "공식" | "참고" | "추정";

export type CareType = "center" | "helper" | "hybrid";

export type ComparisonRow = {
  label: string;
  center: string;
  helper: string;
  note?: string;
};

export type CostSummary = {
  id: string;
  label: string;
  period: string;
  costRange: string;
  support: string;
  outOfPocket: string;
  badge: DataBadge;
  note: string;
};

export type DecisionQuestion = {
  id: string;
  question: string;
  yesCareType: CareType;
  /** null 이면 "아니오"가 어느 쪽에도 점수를 주지 않는다 */
  noCareType: CareType | null;
  weight: number;
};

export type RecommendationScenario = {
  id: string;
  title: string;
  recommended: CareType;
  summary: string;
  reasons: string[];
  cautions: string[];
};

export type HybridScenario = {
  id: string;
  title: string;
  composition: string;
  cost: string;
  budgetDirection: string;
  suitableFor: string[];
};

export type SupportStep = {
  title: string;
  detail: string;
};

export type RelatedLink = {
  href: string;
  type: string;
  title: string;
  description: string;
};

export type FaqItem = {
  q: string;
  a: string;
};

/** 산후조리원 2주 기본요금 평균 (원).
 *  한국소비자원 2026-12-22 발표, 2026년 9~10월 홈페이지 게시 요금 (전국 473곳 중 426곳). 확인일 2026-12-29 */
export const PNC_CENTER_COST = { private: 4_360_000, metro: 4_710_000, nonMetro: 3_540_000, public: 1_790_000 };

/** 47만 7천원처럼 읽기 쉬운 금액 */
export const pncWon = (won: number) => {
  const man = Math.floor(won / 10000);
  const cheon = Math.round((won % 10000) / 1000);
  return cheon ? `${man.toLocaleString("ko-KR")}만 ${cheon}천원` : `${man.toLocaleString("ko-KR")}만원`;
};

const helperRate = (match: Partial<PostnatalCareRate>, servicePeriod: PostnatalCareRate["servicePeriod"] = "standard") =>
  POSTNATAL_CARE_RATES_2027.find((rate) =>
    rate.incomeType === "tonghap" && rate.servicePeriod === servicePeriod &&
    Object.entries(match).every(([key, value]) => rate[key as keyof PostnatalCareRate] === value))!;

const FIRST = helperRate({ birthType: "single", childOrder: "first" });
const FIRST_LONG = helperRate({ birthType: "single", childOrder: "first" }, "extended");
const SECOND = helperRate({ birthType: "single", childOrder: "second" });
const THIRD = helperRate({ birthType: "single", childOrder: "third_plus" });
const TWIN = helperRate({ birthType: "twin", staff: "base" });
const TWIN_PLUS = helperRate({ birthType: "twin", staff: "plus" });

/** 산후도우미 2027년 비용 (기준중위소득 150% 이하) */
export const PNC_HELPER_COSTS = [
  { label: "첫째", staff: "", rate: FIRST },
  { label: "첫째 (길게)", staff: "", rate: FIRST_LONG },
  { label: "둘째", staff: "", rate: SECOND },
  { label: "셋째 이상", staff: "", rate: THIRD },
  { label: "쌍둥이", staff: "관리사 1명", rate: TWIN },
  { label: "쌍둥이", staff: "관리사 2명", rate: TWIN_PLUS },
].map(({ label, staff, rate }) => ({
  label,
  detail: [`${rate.serviceDays}일`, staff].filter(Boolean).join(" · "),
  price: rate.totalPrice,
  subsidy: rate.governmentSubsidy,
  payment: rate.userPayment,
}));

// 1주 요금은 공개된 평균이 없어 2주 평균의 절반으로 본다
const HYBRID_COST = PNC_CENTER_COST.private / 2 + FIRST.userPayment;
const COST_GAP = PNC_CENTER_COST.private - FIRST.userPayment;
const PREMIUM_LIMIT_3 = PNCEI_THRESHOLDS_2027.find((row) => row.householdSize === 3)!.employeePremiumLimit.toLocaleString("ko-KR");

export const PNC_META = {
  slug: "postnatal-care-comparison-2026",
  title: "산후도우미 vs 산후조리원 비용 비교",
  seoTitle: "산후도우미 vs 산후조리원 비용 2026·2027 | 얼마 차이 날까",
  seoDescription:
    `산후조리원 2주는 평균 ${pncWon(PNC_CENTER_COST.private)}, 산후도우미 10일은 지원금을 빼고 ${pncWon(FIRST.userPayment)}입니다. 2027년 가격으로 둘째·쌍둥이 비용과 조리원 1주 병행 비용까지 비교합니다.`,
  updatedAt: "2026-12-29",
  dataNote:
    "산후조리원 요금은 한국소비자원이 2026년 9~10월 홈페이지 게시 요금을 조사한 평균입니다. 산후도우미 비용은 2027년 1월 1일 이후 시작하는 서비스의 공식 가격표입니다.",
};

export const PNC_HERO_STATS = [
  {
    label: "민간 산후조리원 2주",
    value: `평균 ${pncWon(PNC_CENTER_COST.private)}`,
    note: `일반실. 수도권 ${pncWon(PNC_CENTER_COST.metro)}, 그 밖 ${pncWon(PNC_CENTER_COST.nonMetro)}`,
    badge: "공식" as DataBadge,
  },
  {
    label: "공공 산후조리원 2주",
    value: `평균 ${pncWon(PNC_CENTER_COST.public)}`,
    note: "전국에 25곳뿐 (2025년 하반기)",
    badge: "공식" as DataBadge,
  },
  {
    label: "산후도우미 10일",
    value: pncWon(FIRST.userPayment),
    note: "첫째, 소득 150% 이하, 2027년 가격",
    badge: "공식" as DataBadge,
  },
  {
    label: "민간 조리원과의 차이",
    value: `약 ${pncWon(COST_GAP)}`,
    note: "첫째, 소득 150% 이하일 때",
    badge: "참고" as DataBadge,
  },
];

export const PNC_COMPARISON_ROWS: ComparisonRow[] = [
  { label: "이용 장소", center: "전문 시설 입소", helper: "자택 방문" },
  { label: "대표 기간", center: "보통 2주", helper: "평일 5~20일 (삼태아 이상은 최대 40일)" },
  { label: "평균 비용", center: `민간 ${pncWon(PNC_CENTER_COST.private)}, 공공 ${pncWon(PNC_CENTER_COST.public)}`, helper: `첫째 10일 ${pncWon(FIRST.userPayment)} (지원금을 뺀 금액)` },
  { label: "비용 구조", center: "대부분 본인부담, 일부 지자체 지원", helper: "정부 바우처 + 본인부담금" },
  { label: "식사", center: "조리원 식사 제공", helper: "가정식 또는 일부 지원" },
  { label: "신생아 케어", center: "24시간 관리 체계", helper: "정해진 방문 시간 내 관리" },
  { label: "산모 회복", center: "휴식·마사지·수유교육 집중", helper: "집 환경과 가족 지원에 따라 차이" },
  { label: "배우자 역할", center: "상대적으로 적음", helper: "가정 돌봄 참여 가능" },
  { label: "주요 리스크", center: "고비용, 감염 우려, 예약 경쟁", helper: "매칭 품질 편차, 집안 환경 영향" },
];

export const PNC_COST_SUMMARY: CostSummary[] = [
  {
    id: "center-private",
    label: "민간 산후조리원 일반실",
    period: "2주 평균",
    costRange: pncWon(PNC_CENTER_COST.private),
    support: "이용료를 깎아 주는 전국 공통 지원은 없음",
    outOfPocket: "전액. 마사지 등은 따로",
    badge: "공식",
    note: "가장 싼 곳은 168만원, 가장 비싼 곳은 2,900만원으로 차이가 큽니다.",
  },
  {
    id: "center-public",
    label: "공공 산후조리원",
    period: "2주 평균",
    costRange: pncWon(PNC_CENTER_COST.public),
    support: "지자체가 운영해 요금이 낮음",
    outOfPocket: "전액. 지역 주민 감면은 시설마다 다름",
    badge: "공식",
    note: "전국 472곳 가운데 25곳뿐이라 예약 방법과 거주 조건부터 확인하세요.",
  },
  {
    id: "helper-standard",
    label: "산후도우미 (첫째)",
    period: `${FIRST.serviceDays}일`,
    costRange: pncWon(FIRST.userPayment),
    support: `${pncWon(FIRST.totalPrice)} 중 ${pncWon(FIRST.governmentSubsidy)}`,
    outOfPocket: pncWon(FIRST.userPayment),
    badge: "공식",
    note: "기준중위소득 150% 이하, 2027년에 시작하는 서비스 기준입니다.",
  },
];

export const PNC_DECISION_QUESTIONS: DecisionQuestion[] = [
  {
    id: "first_birth",
    question: "첫째 출산이고 신생아 돌봄 경험이 거의 없나요?",
    yesCareType: "center",
    noCareType: "helper",
    weight: 2,
  },
  {
    id: "budget_sensitive",
    question: "2주 조리원 비용이 예산에서 큰 부담인가요?",
    yesCareType: "helper",
    noCareType: "center",
    weight: 2,
  },
  {
    id: "family_support",
    question: "배우자나 가족이 낮 시간 돌봄을 함께 할 수 있나요?",
    yesCareType: "helper",
    noCareType: "center",
    weight: 1,
  },
  {
    id: "home_child",
    question: "집에 돌봐야 할 첫째 아이가 있나요?",
    yesCareType: "helper",
    noCareType: "center",
    weight: 2,
  },
  {
    id: "recovery_priority",
    question: "산모 휴식과 회복 공간을 최우선으로 두나요?",
    yesCareType: "center",
    noCareType: "helper",
    weight: 2,
  },
  {
    id: "hybrid_possible",
    question: "조리원 1주 + 도우미 2주처럼 병행할 예산과 일정이 있나요?",
    yesCareType: "hybrid",
    noCareType: null,
    weight: 0,
  },
];

export const PNC_RESULT_COPY: Record<CareType, { title: string; copy: string; cta: string; href: string }> = {
  center: {
    title: "산후조리원 우선 검토",
    copy: "초기 회복, 신생아 케어 교육, 산모 휴식 확보가 중요한 조건입니다. 2주 비용과 추가비를 먼저 확인하세요.",
    cta: "산후조리원 비용 비교 보기",
    href: "/reports/postpartum-center-cost-2026/",
  },
  helper: {
    title: "산후도우미 우선 검토",
    copy: "가정 동선 유지와 비용 절감이 중요한 조건입니다. 정부지원 대상 여부와 제공기관 매칭 품질을 확인하세요.",
    cta: "산후도우미 비용 계산하기",
    href: "/tools/postnatal-care-cost/",
  },
  hybrid: {
    title: "조리원 + 산후도우미 병행 검토",
    copy: "초기 회복과 퇴소 후 적응을 모두 고려해야 하는 조건입니다. 조리원 1주 + 도우미 2주 같은 절충안을 비교하세요.",
    cta: "산후도우미 비용 계산하기",
    href: "/tools/postnatal-care-cost/",
  },
};

export const PNC_RECOMMENDATION_SCENARIOS: RecommendationScenario[] = [
  {
    id: "first-birth",
    title: "첫째 출산, 돌봄 경험이 적은 가정",
    recommended: "center",
    summary: "산후조리원 2주 또는 조리원 1주 + 도우미 병행을 우선 검토합니다.",
    reasons: ["신생아 케어와 수유 교육을 집중적으로 받을 수 있음", "산모가 회복에 집중하기 쉬움"],
    cautions: ["시설별 감염관리와 추가비 항목을 확인해야 함", "예약 경쟁이 높을 수 있음"],
  },
  {
    id: "second-plus",
    title: "둘째 이상 출산, 첫째 돌봄이 필요한 가정",
    recommended: "helper",
    summary: "가정 동선을 유지하면서 산후도우미를 쓰는 방식이 현실적입니다.",
    reasons: ["첫째 아이와 분리되는 부담을 줄일 수 있음", "정부지원 적용 시 실부담금이 낮아질 수 있음"],
    cautions: ["도우미 매칭 품질과 교체 기준을 사전에 확인해야 함"],
  },
  {
    id: "twins",
    title: "쌍태아·다태아 출산",
    recommended: "hybrid",
    summary: "초기 회복은 조리원, 퇴소 후 적응은 산후도우미로 나누는 병행형을 검토합니다.",
    reasons: ["돌봄 강도가 높아 한 가지 방식만으로 부족할 수 있음", "서비스 기간과 지원금이 단태아와 다를 수 있음"],
    cautions: ["조리원 추가요금과 도우미 인력 기준을 별도로 확인해야 함"],
  },
  {
    id: "spouse-leave",
    title: "배우자 육아휴직 또는 재택 지원 가능",
    recommended: "helper",
    summary: "산후도우미와 배우자 돌봄을 조합하면 비용과 적응 측면의 균형이 좋습니다.",
    reasons: ["집에서 생활 루틴을 빠르게 만들 수 있음", "야간·주말 돌봄 공백을 가족이 보완할 수 있음"],
    cautions: ["배우자 역할 분담표를 출산 전에 정해야 함"],
  },
];

export const PNC_HYBRID_SCENARIOS: HybridScenario[] = [
  {
    id: "center-2w",
    title: "산후조리원 2주",
    composition: "조리원 2주 + 퇴소 후 가족 돌봄",
    cost: `${pncWon(PNC_CENTER_COST.private)}`,
    budgetDirection: `민간 일반실 평균입니다. 공공이면 ${pncWon(PNC_CENTER_COST.public)}입니다.`,
    suitableFor: ["첫째 출산", "회복 지원이 부족한 가정", "수유·목욕 교육이 필요한 가정"],
  },
  {
    id: "helper-3w",
    title: "산후도우미 3주",
    composition: "산후도우미 연장형 15일 + 배우자 또는 가족 지원",
    cost: pncWon(FIRST_LONG.userPayment),
    budgetDirection: "첫째, 소득 150% 이하일 때 지원금을 빼고 내는 돈입니다.",
    suitableFor: ["둘째 이상", "집에서 회복하고 싶은 가정", "첫째 아이 동선 유지가 필요한 가정"],
  },
  {
    id: "hybrid-1w-2w",
    title: "조리원 1주 + 산후도우미 2주",
    composition: "초기 회복은 시설, 퇴소 후 적응은 자택",
    cost: `약 ${pncWon(HYBRID_COST)} (추정)`,
    budgetDirection: "조리원 1주를 2주 평균의 절반으로 보고 도우미 10일을 더했습니다. 1주 요금은 조리원마다 다릅니다.",
    suitableFor: ["예산 부담이 있는 첫째 출산", "쌍태아·다태아", "퇴소 후 돌봄 공백이 걱정되는 가정"],
  },
];

export const PNC_SUPPORT_STEPS: SupportStep[] = [
  {
    title: "신청 시점",
    detail: "출산 예정일 40일 전부터 출산 후 60일까지 보건소나 복지로에서 신청합니다. 미숙아 등은 기한이 다를 수 있습니다.",
  },
  {
    title: "지원 기준",
    detail: `기준중위소득 150% 이하가 기본입니다. 2027년 3인 직장가입자 가구는 월 건강보험료 ${PREMIUM_LIMIT_3}원까지입니다. 150%를 넘으면 지역에 따라 지원이 없을 수 있고, 경기도는 지원하지 않습니다.`,
  },
  {
    title: "이용 기간",
    detail: "첫째는 5·10·15일, 둘째 이상과 쌍둥이는 10·15·20일 가운데 고릅니다. 길수록 하루당 지원금이 줄어 내는 돈이 빨리 늘어납니다.",
  },
  {
    title: "제공기관",
    detail: "가격보다 관리사 교체 기준, 후기, 매칭 속도, 쌍태아 대응 가능 여부를 함께 봐야 합니다.",
  },
];

export const PNC_CHECKLIST = [
  "조리원 기본요금과 추가요금을 분리해서 확인했다",
  "보호자 식사, 마사지, 신생아 추가 케어 비용을 확인했다",
  "산후도우미 바우처 신청 가능 기간을 확인했다",
  "소득 구간과 예외지원 대상 여부를 확인했다",
  "도우미 제공기관의 교체 기준과 후기 기준을 확인했다",
  "배우자 육아휴직 또는 가족 지원 일정을 정했다",
  "퇴소 후 첫 1주일의 식사·청소·야간 돌봄 계획을 세웠다",
];

export const PNC_SAVING_TIPS = [
  "산후조리원은 기본요금보다 추가 마사지, 보호자 식사, 신생아 추가 케어 비용을 먼저 확인합니다.",
  "서울 고가 조리원이 부담되면 공공 산후조리원, 수도권 대체권, 조리원 1주 조합을 함께 비교합니다.",
  "산후도우미는 정부지원 대상 여부를 먼저 확인하고, 민간 프리미엄 서비스와 구분해서 견적을 봅니다.",
  "배우자 육아휴직이나 가족 지원이 가능하면 산후도우미 기간을 늘리는 방식이 비용 대비 효율적일 수 있습니다.",
  "쌍태아·다태아는 조리원 추가요금과 도우미 인력 기준이 달라질 수 있으므로 단태아 견적으로 판단하지 않습니다.",
];

/** 숫자의 근거. 확인일 2026-12-29 */
export const PNC_SOURCES: RelatedLink[] = [
  {
    href: "https://www.etoday.co.kr/news/view/2663924",
    type: "이투데이 2026-12-22",
    title: "한국소비자원 산후조리원 요금 조사",
    description: "민간 일반실 2주 436만원, 공공 179만원, 수도권 471만원, 비수도권 354만원.",
  },
  {
    href: "https://www.senmoney.co.kr/news/39616",
    type: "센머니 2026-12-22",
    title: "같은 조사의 최저·최고 요금",
    description: "473곳 중 426곳 조사. 민간 최저 168만원, 최고 2,900만원.",
  },
  {
    href: "https://v.daum.net/v/20260314141002681",
    type: "JIBS 2026-03-14",
    title: "보건복지부 2025년 하반기 현황",
    description: "전국 472곳 중 공공 25곳. 일반실 평균 372만원은 공공까지 포함한 값입니다.",
  },
  {
    href: "https://www.dong.daegu.kr/health/contents.do?mid=0408020403",
    type: "대구 동구 보건소",
    title: "2027년 산후도우미 가격표",
    description: "2027년 1월 1일 이후 이용자부터 적용하는 가격, 지원금, 본인부담금.",
  },
];

export const PNC_RELATED_LINKS: RelatedLink[] = [
  {
    href: "/tools/postnatal-care-cost/",
    type: "계산기",
    title: "산후도우미 비용 계산기",
    description: "지역, 소득, 이용 기간을 넣어 내가 낼 돈을 바로 계산합니다.",
  },
  {
    href: "/tools/postnatal-care-income-eligibility/",
    type: "계산기",
    title: "산후도우미 소득기준 계산기",
    description: "건강보험료로 2027년 지원 대상인지 확인합니다.",
  },
  {
    href: "/reports/postpartum-center-cost-2026/",
    type: "관련 리포트",
    title: "산후조리원 비용 비교",
    description: "공공·민간, 일반실·특실 비용을 더 자세히 비교합니다.",
  },
  {
    href: "/tools/birth-support-total/",
    type: "계산기",
    title: "출산~2세 총지원금 계산기",
    description: "거주지와 출생 시점을 기준으로 받을 수 있는 지원금 흐름을 확인합니다.",
  },
  {
    href: "/tools/parental-leave-pay/",
    type: "계산기",
    title: "육아휴직 급여 계산기",
    description: "산후조리 이후 이어지는 월별 현금흐름을 함께 계산합니다.",
  },
  {
    href: "/reports/baby-cost-guide-first-year/",
    type: "관련 리포트",
    title: "신생아~돌까지 육아 비용 총정리",
    description: "조리원 이후 1년 동안 이어지는 분유, 기저귀, 병원비까지 봅니다.",
  },
];

export const PNC_FAQ: FaqItem[] = [
  {
    q: "산후조리원 평균 비용이 자료마다 다른 이유는 무엇인가요?",
    a: "조사 대상과 시기가 다르기 때문입니다. 436만원은 한국소비자원이 2026년 9~10월 민간 일반실 게시 요금을 모은 평균입니다. 372만원은 보건복지부가 집계한 2025년 하반기 일반실 평균으로 공공까지 들어 있습니다. 286만 5천원은 2023년에 출산한 산모가 평균 12.6일 동안 실제로 쓴 돈입니다. 지금 예약한다면 436만원이 가장 가깝습니다.",
  },
  {
    q: "산후조리원과 산후도우미 중 어느 쪽이 더 저렴한가요?",
    a: `산후도우미가 쌉니다. 민간 산후조리원 일반실 2주는 평균 ${pncWon(PNC_CENTER_COST.private)}이고, 산후도우미 10일은 첫째이면서 기준중위소득 150% 이하일 때 ${pncWon(FIRST.userPayment)}을 냅니다. 약 ${pncWon(COST_GAP)} 차이입니다. 지원금을 받지 못해도 10일 전체 가격은 ${pncWon(FIRST.totalPrice)}입니다. 다만 도우미는 낮에만 오고, 조리원은 밤에도 아기를 돌봐 주므로 같은 서비스는 아닙니다.`,
  },
  {
    q: "첫째 출산이면 산후조리원이 꼭 필요한가요?",
    a: `꼭 필요한 것은 아닙니다. 아기를 돌본 경험이 적고 밤에 도와줄 사람이 없다면 도움이 됩니다. 비용이 부담되면 조리원 1주와 산후도우미 10일을 묶는 방법이 있습니다. 조리원 1주를 2주 평균의 절반으로 보면 약 ${pncWon(HYBRID_COST)}입니다.`,
  },
  {
    q: "둘째 이상 출산이면 산후도우미가 더 나은가요?",
    a: "첫째 아이 돌봄과 가정 동선 유지가 중요하다면 산후도우미가 현실적인 선택이 될 수 있습니다. 다만 산모가 충분히 쉴 수 있는 공간과 가족의 역할 분담이 준비되어 있어야 합니다.",
  },
  {
    q: "산후도우미 정부지원은 누구나 받을 수 있나요?",
    a: "기준중위소득 150% 이하면 받을 수 있습니다. 150%를 넘으면 사는 곳에 따라 다릅니다. 서울 송파구와 구로구는 지원하고, 경기도는 2026년 10월 1일 신청분부터 지원하지 않습니다. 둘째 이상이나 쌍둥이는 예외로 지원하는 지역이 많으니 보건소에 확인하세요.",
  },
  {
    q: "산후조리원 비용은 정부지원으로 차감되나요?",
    a: "산후도우미처럼 이용료를 바로 깎아 주는 전국 공통 지원은 없습니다. 첫만남이용권으로 결제할 수 있는지는 조리원에 먼저 물어보세요. 경기도 산후조리비 50만원은 2026년 12월 31일 출생아까지이고, 산후조리비를 주는 시군구도 있습니다.",
  },
  {
    q: "산후도우미는 야간에도 이용할 수 있나요?",
    a: "정부지원 서비스는 정해진 방문 시간과 서비스 유형을 기준으로 운영됩니다. 야간·입주형·프리미엄 서비스는 민간 업체 별도 상품일 수 있으므로 비용과 지원 적용 여부를 구분해야 합니다.",
  },
  {
    q: "쌍둥이 출산은 어떤 방식을 추천하나요?",
    a: `손이 많이 가므로 조리원과 산후도우미를 이어서 쓰는 방법을 검토할 만합니다. 2027년 쌍둥이 산후도우미 15일은 소득 150% 이하일 때 관리사 1명이면 ${pncWon(TWIN.userPayment)}, 2명이면 ${pncWon(TWIN_PLUS.userPayment)}을 냅니다. 조리원은 쌍둥이 추가 요금이 있는지 먼저 물어보세요.`,
  },
  {
    q: "산후우울감이 걱정되면 어떤 기준을 우선해야 하나요?",
    a: "비용보다 산모의 수면, 정서적 지지, 돌봄 공백을 우선해야 합니다. 우울감이 지속되거나 일상 기능에 영향을 준다면 산부인과, 정신건강복지센터, 보건소 등 전문기관 상담을 권장합니다.",
  },
];
