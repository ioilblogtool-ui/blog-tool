export type VisitType = "outpatient" | "inpatient";
export type Generation = "gen1" | "gen2" | "gen3" | "gen4" | "gen5";
export type HospitalType = "clinic" | "hospital" | "general" | "tertiary";

export interface GenerationConfig {
  id: Generation;
  label: string;
  coveredCoPayRate: number;
  nonCoveredCoPayRate: number;
  /** 공제를 묶는 방식: all=전부 한 번, visit=급여+비급여 한 번·약제비 따로, split=급여(약 포함)·비급여 각각 */
  grouping: "all" | "visit" | "split";
  outpatientMin: Record<HospitalType, number>;
  medicineMin: number;
  nonCoveredMin: number;
  /** 통원 급여 자기부담률을 건강보험 본인부담률과 비교해 큰 쪽을 쓰는가 */
  usesNhiRate?: boolean;
  note: string;
}

export interface PageFaqItem {
  question: string;
  answer: string;
}

export const MECC_GENERATIONS: GenerationConfig[] = [
  {
    id: "gen1",
    label: "1세대 (~2009년 9월)",
    coveredCoPayRate: 0,
    nonCoveredCoPayRate: 0,
    grouping: "all",
    outpatientMin: { clinic: 5000, hospital: 5000, general: 5000, tertiary: 5000 },
    medicineMin: 0,
    nonCoveredMin: 0,
    note: "표준화 이전이라 회사마다 약관이 다릅니다. 통원 1회 5천원만 빼는 상품을 기본으로 두었으니, 자기부담률이 있으면 아래에서 바꾸세요.",
  },
  {
    id: "gen2",
    label: "2세대 (2009년 10월~2017년 3월)",
    coveredCoPayRate: 0.2,
    nonCoveredCoPayRate: 0.2,
    grouping: "visit",
    outpatientMin: { clinic: 10000, hospital: 15000, general: 15000, tertiary: 20000 },
    medicineMin: 8000,
    nonCoveredMin: 0,
    note: "표준형 20% 기준입니다. 선택형에 가입했다면 증권을 보고 급여 자기부담률을 10%로 바꾸세요.",
  },
  {
    id: "gen3",
    label: "3세대 (2017년 4월~2021년 6월)",
    coveredCoPayRate: 0.2,
    nonCoveredCoPayRate: 0.2,
    grouping: "visit",
    outpatientMin: { clinic: 10000, hospital: 15000, general: 15000, tertiary: 20000 },
    medicineMin: 8000,
    nonCoveredMin: 0,
    note: "급여는 10% 또는 20%(선택형), 비급여는 20%입니다. 도수치료·비급여 주사·MRI 특약은 비급여 자기부담률을 30%로 바꿔 계산하세요.",
  },
  {
    id: "gen4",
    label: "4세대 (2021년 7월~2026년 5월)",
    coveredCoPayRate: 0.2,
    nonCoveredCoPayRate: 0.3,
    grouping: "split",
    outpatientMin: { clinic: 10000, hospital: 10000, general: 20000, tertiary: 20000 },
    medicineMin: 0,
    nonCoveredMin: 30000,
    note: "통원 급여는 20%와 1만원(상급종합·종합병원 2만원) 중 큰 금액, 비급여는 30%와 3만원 중 큰 금액을 뺍니다. 약제비는 급여에 합쳐 계산합니다.",
  },
  {
    id: "gen5",
    label: "5세대 (2026년 5월~)",
    coveredCoPayRate: 0.2,
    nonCoveredCoPayRate: 0.5,
    grouping: "split",
    outpatientMin: { clinic: 10000, hospital: 10000, general: 20000, tertiary: 20000 },
    medicineMin: 0,
    nonCoveredMin: 50000,
    usesNhiRate: true,
    note: "통원 급여는 건강보험 본인부담률·20%·1만~2만원 중 가장 큰 금액을 뺍니다. 비급여는 비중증 특약(50%, 최소 5만원) 기준이며, 중증 비급여는 30%·최소 3만원입니다.",
  },
];

export const MECC_HOSPITALS: { id: HospitalType; label: string }[] = [
  { id: "clinic", label: "의원 (본인부담 30%)" },
  { id: "hospital", label: "병원 (40%)" },
  { id: "general", label: "종합병원 (50%)" },
  { id: "tertiary", label: "상급종합병원 (60%)" },
];

export const MECC_DEFAULT = {
  visitType: "outpatient" as VisitType,
  hospitalType: "clinic" as HospitalType,
  coveredFee: 50000,
  nonCoveredFee: 50000,
  medicineFee: 10000,
  generation: "gen3" as Generation,
  hasNonClaimDiscount: false,
  monthlyPremium: 60000,
  nonClaimDiscountRate: 0.1,
  nonClaimMonthsElapsed: 0,
};

// 직전 2년 동안 보험금을 받지 않으면 다음 1년 보험료 10% 할인 (금융위원회 2021-06-29 보도자료)
export const NON_CLAIM_DISCOUNT_PERIOD_MONTHS = 24;

export const MECC_EXCLUDED_ITEMS: string[] = [
  "치과 치료 (충치·발치·임플란트·교정·보철)",
  "미용·성형 목적 시술 (쌍꺼풀·지방흡입 등)",
  "한방 치료 (일부 예외적 입원 제외)",
  "라식·라섹·드림렌즈 등 시력교정술",
  "예방접종·건강검진·종합검진",
  "임신·출산 관련 (제왕절개 일부 제외)",
  "보조기구 (안경·보청기·틀니 등)",
];

export const MECC_CLAIM_STEPS: string[] = [
  "진료비 영수증 및 세부내역서 발급 (병원 원무과)",
  "진단서는 입원 또는 특정 상병 시 요구됨",
  "보험사 앱 / 팩스 / 방문 창구로 청구",
  "소액(통상 3만원 미만)은 간소화 서류로 처리 가능한 경우 많음",
  "지급 소요 기간: 평균 3~7 영업일 이내",
];

export const MECC_FAQ: PageFaqItem[] = [
  {
    question: "소액 실손 청구하면 보험료가 오르나요?",
    answer: "세대마다 다릅니다. 4세대는 1년 동안 받은 비급여 보험금이 100만원 이상이면 다음 해 비급여 보험료가 100~300% 할증되고, 없으면 5% 안팎 할인됩니다. 급여만 청구한 금액은 여기에 들어가지 않습니다. 또 직전 2년 동안 보험금을 받지 않으면 다음 1년 보험료를 10% 깎아 주는 상품이 많아, 소액 청구로 이 할인을 놓칠 수 있습니다.",
  },
  {
    question: "치과 치료비도 실손으로 청구할 수 있나요?",
    answer: "대부분의 치과 치료는 실손보험 지급 대상 외입니다. 충치·임플란트·교정·보철은 제외되며, 악관절 질환 등 구강외과 수술 일부만 예외적으로 인정될 수 있습니다. 개별 약관을 확인하거나 보험사에 사전 문의하세요.",
  },
  {
    question: "3세대와 4세대 실손의 차이는 무엇인가요?",
    answer: "3세대는 급여 10~20%, 비급여 20%(도수치료·주사·MRI 특약 30%)이고 통원 최소 공제는 병원 규모에 따라 1만~2만원, 약제비는 8천원입니다. 4세대는 급여 20%, 비급여 30%이며 통원 최소 공제가 급여 1만~2만원, 비급여 3만원이라 비급여 소액 청구는 환급이 적거나 없습니다.",
  },
  {
    question: "비급여 MRI는 실손 청구가 가능한가요?",
    answer: "1~3세대 실손 가입자는 의사 지시에 따른 비급여 MRI를 대부분 청구할 수 있습니다. 4세대는 MRI·CT 등이 비급여 특별약관으로 분리되어 있어 해당 특약 가입 여부를 먼저 확인해야 합니다.",
  },
  {
    question: "통원과 입원의 청구 방식이 다른가요?",
    answer: "네. 통원은 자기부담률로 계산한 금액과 최소 공제금액 중 큰 금액을 빼고 받습니다. 입원은 건강보험이 보통 80%를 부담하고, 최소 공제금액 없이 자기부담률만 적용하며 입원 기간 합산 청구가 일반적입니다. 입원의 경우 환급 금액이 커서 청구 실익이 분명한 경우가 대부분입니다.",
  },
];

export const MECC_RELATED_LINKS = [
  {
    label: "실손보험 환급액 계산기 (세대별)",
    href: "/tools/silson-insurance-refund-calculator/",
    external: false,
  },
  {
    label: "건강보험 보장 범위 안내 — 국민건강보험",
    href: "https://www.nhis.or.kr/",
    external: true,
  },
  {
    label: "실손의료보험 표준약관 — 금융감독원",
    href: "https://www.fss.or.kr/",
    external: true,
  },
];

export const MECC_META = {
  slug: "medical-expense-claim-worth-calculator",
  title: "병원비 실손 청구하면 얼마 돌려받을까? 실비 청구 계산기 2026",
  description:
    "진료비·비급여·약제비 입력하면 실손보험 예상 환급액과 무청구 할인 손실을 비교해 청구 실익을 바로 계산합니다. 세대별 자기부담률 자동 반영.",
  updatedAt: "2026-12-25",
  caution:
    "본 계산기는 참고용이며 실제 지급액은 약관·가입 조건·상품별 특약에 따라 다를 수 있습니다. 정확한 금액은 해당 보험사에 문의하세요.",
};
