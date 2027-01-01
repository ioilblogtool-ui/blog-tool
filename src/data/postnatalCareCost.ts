export type PncRegion = "seoul" | "gyeonggi" | "incheon" | "busan" | "daegu" | "daejeon" | "gwangju" | "local";
export type PncBirthType = "single" | "twin" | "triplet_plus" | "quad_plus";
export type PncChildOrder = "first" | "second" | "third_plus";
/** 다태아 관리사 수: base 는 쌍태아 1명·삼태아와 사태아 이상 2명, plus 는 쌍태아 2명·삼태아 3명·사태아 이상 4명 */
export type PncStaff = "base" | "plus";
export type PncIncomeType = "ga" | "tonghap" | "ra" | "unknown";
export type PncServicePeriod = "short" | "standard" | "extended";
export type PncCareTimeType = "day" | "night" | "live_in" | "full_time_24h";
export type PncSourceBadge = "공식" | "참고" | "추정";

export interface PostnatalCareRate {
  year: number;
  birthType: PncBirthType;
  childOrder?: PncChildOrder;
  staff?: PncStaff;
  incomeType: PncIncomeType;
  servicePeriod: PncServicePeriod;
  serviceDays: number;
  totalPrice: number;
  governmentSubsidy: number;
  userPayment: number;
  sourceBadge: PncSourceBadge;
  sourceLabel: string;
}

export interface PostnatalCareOption {
  key: string;
  label: string;
  description: string;
}

export interface PostnatalCareExtraCost {
  careTimeType: PncCareTimeType;
  label: string;
  extraCost: number;
  sourceBadge: PncSourceBadge;
  note: string;
}

export interface PostnatalCareDefaultInput {
  startYear: number;
  region: PncRegion;
  birthType: PncBirthType;
  childOrder: PncChildOrder;
  incomeType: PncIncomeType;
  servicePeriod: PncServicePeriod;
  useVoucher: boolean;
  careTimeType: PncCareTimeType;
  localSubsidy: number;
  privateExtraCost: number;
}

export const POSTNATAL_CARE_DEFAULT_INPUT: PostnatalCareDefaultInput = {
  startYear: 2027,
  region: "seoul",
  birthType: "single",
  childOrder: "first",
  incomeType: "tonghap",
  servicePeriod: "standard",
  useVoucher: true,
  careTimeType: "day",
  localSubsidy: 0,
  privateExtraCost: 0,
};

export const POSTNATAL_START_YEAR_OPTIONS = [2027, 2026];

export const POSTNATAL_REGION_OPTIONS: PostnatalCareOption[] = [
  { key: "seoul", label: "서울", description: "서울 거주 기준. 지자체 추가 지원은 별도 확인 필요" },
  { key: "gyeonggi", label: "경기", description: "150% 초과 가정은 2026년 10월 1일 신청분부터 지원 없음" },
  { key: "incheon", label: "인천", description: "150% 초과 가정은 예외지원 사유가 있어야 함" },
  { key: "busan", label: "부산", description: "광역시 기준 참고" },
  { key: "daegu", label: "대구", description: "광역시 기준 참고" },
  { key: "daejeon", label: "대전", description: "공개표 확인이 비교적 쉬운 지역" },
  { key: "gwangju", label: "광주", description: "광역시 기준 참고" },
  { key: "local", label: "그 외 지역", description: "보건소 기준 직접 확인 권장" },
];

export interface PostnatalOverIncomeRule {
  /** true 면 지원 여부를 확인하지 못한 지역이라 결과에 "확인 필요"를 붙인다 */
  uncertain?: boolean;
  /** true 면 단태아 첫째만 막는다. 둘째 이상과 다태아는 그 자체로 예외지원 사유다 */
  firstSingleOnly: boolean;
  question: string;
  noLabel: string;
  yesLabel: string;
  blockedNote: string;
  blockedText: string;
}

// 부산은 영도구가 첫째아도 지원한다고 안내한다. 천안은 예외지원 대상만, 군산은 소득 상한이 있다. 확인일 2026-12-29
const uncertainRule = (regionNote: string): PostnatalOverIncomeRule => ({
  uncertain: true,
  firstSingleOnly: true,
  question: "150% 초과 지원 대상인가요",
  noLabel: "모름 또는 아님",
  yesLabel: "예외지원 사유가 있거나 대상이라고 확인함",
  blockedNote: "지원 여부 확인 필요",
  blockedText: `150% 초과 첫째아는 지역마다 지원 여부가 달라 정부지원금을 0원으로 계산했습니다. ${regionNote} 장애·미숙아·희귀질환·미혼모 같은 예외지원 사유가 있으면 지원될 수 있으니 보건소에 확인하고, 대상이면 위의 답을 바꿔 보세요.`,
});
const LOCAL_NOTE = "천안시처럼 예외지원 대상만 받는 곳도 있고, 군산시처럼 소득 상한을 두는 곳도 있습니다.";

/** 기준중위소득 150% 초과 가정을 기본으로 지원하지 않는 지역. 확인일 2026-12-29
 *  경기: 파주시 보건소 공문, 이천·안양·하남·남양주·구리 보건소 안내. 인천: 인천시 안내 */
export const POSTNATAL_OVER_INCOME_RULES: Partial<Record<PncRegion, PostnatalOverIncomeRule>> = {
  gyeonggi: {
    firstSingleOnly: false,
    question: "경기도 신청 시기",
    noLabel: "2026년 10월 1일 이후 신청",
    yesLabel: "9월 30일까지 신청함",
    blockedNote: "경기도 150% 초과 지원 종료",
    blockedText:
      "경기도는 2026년 10월 1일 신청분부터 기준중위소득 150% 초과 가정을 지원하지 않아 정부지원금을 0원으로 계산했습니다. 시군이 따로 돕는 돈이 있으면 지자체 추가 지원금 칸에 넣으세요.",
  },
  incheon: {
    firstSingleOnly: true,
    question: "인천 예외지원 사유",
    noLabel: "해당 없음",
    yesLabel: "있음 (미숙아·장애 산모 등)",
    blockedNote: "예외지원 사유가 없으면 제외",
    blockedText:
      "인천은 150% 초과 가정을 둘째 이상·다태아·미숙아 같은 예외지원 사유가 있을 때 지원해 정부지원금을 0원으로 계산했습니다. 사유가 있는지 보건소에 확인하세요.",
  },
  busan: uncertainRule("부산 영도구는 첫째아도 지원 대상이라고 안내합니다. 다른 구는 다를 수 있습니다."),
  daegu: uncertainRule("대구 동구는 150% 초과 가정도 지원 대상으로 안내합니다. 다른 구·군은 다를 수 있습니다."),
  daejeon: uncertainRule(LOCAL_NOTE),
  gwangju: uncertainRule(LOCAL_NOTE),
  local: uncertainRule(LOCAL_NOTE),
};

export const POSTNATAL_BIRTH_TYPE_OPTIONS: PostnatalCareOption[] = [
  { key: "single", label: "단태아", description: "아이 1명 출산 기준" },
  { key: "twin", label: "쌍태아", description: "쌍둥이 출산 기준" },
  { key: "triplet_plus", label: "삼태아", description: "세쌍둥이, 또는 중증장애 산모의 쌍태아 기준" },
  { key: "quad_plus", label: "사태아 이상", description: "네쌍둥이 이상, 또는 중증장애 산모의 삼태아 이상 기준" },
];

export const POSTNATAL_CHILD_ORDER_OPTIONS: PostnatalCareOption[] = [
  { key: "first", label: "첫째아", description: "첫 출산 기준" },
  { key: "second", label: "둘째아", description: "둘째 출산 기준" },
  { key: "third_plus", label: "셋째아 이상", description: "셋째 이상 출산 기준" },
];

export const POSTNATAL_INCOME_OPTIONS: PostnatalCareOption[] = [
  { key: "ga", label: "자격확인", description: "기초생활수급자·차상위 등 자격확인 유형" },
  { key: "tonghap", label: "150% 이하", description: "기준중위소득 150% 이하 통합 유형" },
  { key: "ra", label: "150% 초과·예외지원", description: "예외지원 대상 또는 150% 초과 유형" },
  { key: "unknown", label: "잘 모르겠음", description: "우선 150% 이하 기준으로 임시 계산" },
];

export const POSTNATAL_SERVICE_PERIOD_OPTIONS: PostnatalCareOption[] = [
  { key: "short", label: "단축", description: "첫째 5일, 둘째 이상·쌍태아 10일, 삼태아 이상 15일" },
  { key: "standard", label: "표준", description: "첫째 10일, 둘째 이상·쌍태아 15일, 삼태아 이상 25일" },
  { key: "extended", label: "연장", description: "첫째 15일, 둘째 이상·쌍태아 20일, 삼태아 이상 40일" },
];

export const POSTNATAL_CARE_TIME_OPTIONS: PostnatalCareExtraCost[] = [
  {
    careTimeType: "day",
    label: "주간형",
    extraCost: 0,
    sourceBadge: "추정",
    note: "정부지원 방문형 기본 시간대 기준",
  },
  {
    careTimeType: "night",
    label: "야간형",
    extraCost: 150000,
    sourceBadge: "추정",
    note: "야간 연장 또는 별도 야간 돌봄을 가정한 편집부 추정값",
  },
  {
    careTimeType: "live_in",
    label: "입주형",
    extraCost: 300000,
    sourceBadge: "추정",
    note: "입주형 또는 고강도 돌봄 옵션을 가정한 편집부 추정값",
  },
  {
    careTimeType: "full_time_24h",
    label: "24시간형",
    extraCost: 500000,
    sourceBadge: "추정",
    note: "24시간 돌봄 또는 프리미엄 관리사를 가정한 편집부 추정값",
  },
];

interface RateRow {
  birthType: PncBirthType;
  childOrder?: PncChildOrder;
  staff?: PncStaff;
  days: number[];
  price: number[];
  subsidy: Record<"ga" | "tonghap" | "ra", number[]>;
}

// 태아 유형·출산 순위별 서비스 가격과 정부지원금 (천원). 단축·표준·연장 순서.
// 다태아는 출산 순위가 아니라 관리사 수로 나뉜다.
// 2026년 출처: 구로구 보건소, 대구 동구 보건소 2026년 표
const RATE_TABLE_2026: RateRow[] = [
  { birthType: "single", childOrder: "first", days: [5, 10, 15], price: [732, 1464, 2196], subsidy: { ga: [659, 1165, 1525], tonghap: [569, 1002, 1303], ra: [456, 764, 1035] } },
  { birthType: "single", childOrder: "second", days: [10, 15, 20], price: [1464, 2196, 2928], subsidy: { ga: [1345, 1794, 2094], tonghap: [1165, 1525, 1767], ra: [943, 1193, 1440] } },
  { birthType: "single", childOrder: "third_plus", days: [10, 15, 20], price: [1464, 2196, 2928], subsidy: { ga: [1374, 1838, 2154], tonghap: [1195, 1548, 1797], ra: [973, 1236, 1499] } },
  { birthType: "twin", staff: "base", days: [10, 15, 20], price: [1832, 2748, 3664], subsidy: { ga: [1758, 2357, 2771], tonghap: [1572, 2050, 2436], ra: [1274, 1605, 1952] } },
  { birthType: "twin", staff: "plus", days: [10, 15, 20], price: [2848, 4272, 5696], subsidy: { ga: [2614, 3478, 4289], tonghap: [2369, 3165, 3915], ra: [2004, 2698, 3353] } },
  { birthType: "triplet_plus", staff: "base", days: [15, 25, 40], price: [5544, 9240, 14784], subsidy: { ga: [5431, 8303, 12088], tonghap: [4983, 7368, 11039], ra: [4253, 6337, 9540] } },
  { birthType: "triplet_plus", staff: "plus", days: [15, 25, 40], price: [6408, 10680, 17088], subsidy: { ga: [6278, 9596, 13968], tonghap: [5759, 8514, 12755], ra: [4914, 7321, 11020] } },
];

// 2027년 1월 1일 이후 이용자부터 적용. 출처: 대구 동구·천안시 보건소 2027년 표 (2026-12-29 확인)
const RATE_TABLE_2027: RateRow[] = [
  { birthType: "single", childOrder: "first", days: [5, 10, 15], price: [756, 1512, 2268], subsidy: { ga: [680, 1203, 1575], tonghap: [588, 1035, 1345], ra: [471, 789, 1069] } },
  { birthType: "single", childOrder: "second", days: [10, 15, 20], price: [1512, 2268, 3024], subsidy: { ga: [1389, 1852, 2163], tonghap: [1203, 1575, 1825], ra: [973, 1232, 1487] } },
  { birthType: "single", childOrder: "third_plus", days: [10, 15, 20], price: [1512, 2268, 3024], subsidy: { ga: [1419, 1898, 2224], tonghap: [1235, 1599, 1856], ra: [1005, 1276, 1549] } },
  { birthType: "twin", staff: "base", days: [10, 15, 20], price: [1888, 2832, 3776], subsidy: { ga: [1812, 2429, 2855], tonghap: [1620, 2113, 2511], ra: [1313, 1654, 2012] } },
  { birthType: "twin", staff: "plus", days: [10, 15, 20], price: [2928, 4392, 5856], subsidy: { ga: [2687, 3576, 4409], tonghap: [2436, 3254, 4025], ra: [2060, 2774, 3448] } },
  { birthType: "triplet_plus", staff: "base", days: [15, 25, 40], price: [5688, 9480, 15168], subsidy: { ga: [5572, 8519, 12402], tonghap: [5113, 7559, 11325], ra: [4363, 6501, 9788] } },
  { birthType: "triplet_plus", staff: "plus", days: [15, 25, 40], price: [6588, 10980, 17568], subsidy: { ga: [6454, 9866, 14361], tonghap: [5921, 8753, 13113], ra: [5052, 7527, 11330] } },
];

// 사태아 이상(D형). 출처: 대구 동구 보건소 2026·2027년 표, 구로구 보건소 2027년 표 (2027-01-01 확인)
const RATE_TABLE_QUAD_2026: RateRow[] = [
  { birthType: "quad_plus", staff: "base", days: [15, 25, 40], price: [5976, 9960, 15936], subsidy: { ga: [5854, 8952, 13035], tonghap: [5372, 7946, 11906], ra: [4586, 6836, 10293] } },
  { birthType: "quad_plus", staff: "plus", days: [15, 25, 40], price: [8544, 14240, 22784], subsidy: { ga: [8369, 12789, 18604], tonghap: [7674, 11338, 16978], ra: [6542, 9740, 14655] } },
];
const RATE_TABLE_QUAD_2027: RateRow[] = [
  { birthType: "quad_plus", staff: "base", days: [15, 25, 40], price: [6144, 10240, 16384], subsidy: { ga: [6019, 9204, 13401], tonghap: [5523, 8170, 12241], ra: [4715, 7029, 10583] } },
  { birthType: "quad_plus", staff: "plus", days: [15, 25, 40], price: [8784, 14640, 23424], subsidy: { ga: [8604, 13149, 19127], tonghap: [7889, 11656, 17455], ra: [6725, 10014, 15067] } },
];

const toRates = (table: RateRow[], year: number): PostnatalCareRate[] => table.flatMap((row) =>
  (["ga", "tonghap", "ra"] as const).flatMap((incomeType) =>
    (["short", "standard", "extended"] as const).map((servicePeriod, i) => ({
      year,
      birthType: row.birthType,
      childOrder: row.childOrder,
      staff: row.staff,
      incomeType,
      servicePeriod,
      serviceDays: row.days[i],
      totalPrice: row.price[i] * 1000,
      governmentSubsidy: row.subsidy[incomeType][i] * 1000,
      userPayment: (row.price[i] - row.subsidy[incomeType][i]) * 1000,
      sourceBadge: "공식" as const,
      sourceLabel: `${year}년 산모·신생아 건강관리 지원사업 공개표`,
    })),
  ),
);

export const POSTNATAL_CARE_RATES_2026 = toRates(RATE_TABLE_2026, 2026);
export const POSTNATAL_CARE_RATES_2027 = toRates(RATE_TABLE_2027, 2027);
export const POSTNATAL_CARE_RATES_QUAD = [...toRates(RATE_TABLE_QUAD_2026, 2026), ...toRates(RATE_TABLE_QUAD_2027, 2027)];

/** 150% 이하·표준형 본인부담금의 2026년과 2027년 비교 (원) */
export const POSTNATAL_YEAR_COMPARE = [
  { label: "첫째아 10일", match: { birthType: "single", childOrder: "first" } },
  { label: "둘째아 15일", match: { birthType: "single", childOrder: "second" } },
  { label: "셋째아 이상 15일", match: { birthType: "single", childOrder: "third_plus" } },
  { label: "쌍태아 15일 (관리사 1명)", match: { birthType: "twin", staff: "base" } },
].map(({ label, match }) => {
  const payment = (rates: PostnatalCareRate[]) =>
    rates.find((rate) =>
      rate.incomeType === "tonghap" && rate.servicePeriod === "standard" && rate.birthType === match.birthType &&
      (match.childOrder ? rate.childOrder === match.childOrder : rate.staff === match.staff))!.userPayment;
  return { label, y2026: payment(POSTNATAL_CARE_RATES_2026), y2027: payment(POSTNATAL_CARE_RATES_2027) };
});


export const POSTNATAL_COST_FAQ = [
  {
    question: "산후도우미 비용은 평균 얼마인가요?",
    answer:
      "정부지원 산모·신생아 건강관리 서비스는 태아 유형, 출산 순위, 소득 구간, 이용 기간에 따라 달라집니다. 2027년 단태아 첫째아 표준형 10일은 총 151만 2천 원이고, 기준중위소득 150% 이하이면 정부지원금 103만 5천 원을 뺀 47만 7천 원을 냅니다. 2026년에 시작하는 서비스는 총 146만 4천 원, 본인부담 46만 2천 원입니다.",
  },
  {
    question: "정부지원 바우처를 받으면 실제로 얼마를 내나요?",
    answer:
      "총 서비스 가격에서 정부지원금을 뺀 금액이 기본 본인부담금입니다. 여기에 지자체 추가 지원금, 야간·입주형 추가금, 제공기관 추가 비용이 반영되면 최종 결제 금액이 달라질 수 있습니다.",
  },
  {
    question: "기준중위소득 150%를 넘으면 지원을 못 받나요?",
    answer:
      "기본 지원은 기준중위소득 150% 이하가 중심이지만, 둘째아 이상, 다태아, 미숙아, 희귀난치성질환 산모, 장애 산모 등은 예외 지원 대상이 될 수 있습니다. 사는 곳에 따라 다릅니다. 서울 송파구와 구로구는 150% 초과 가정도 지원하고, 인천과 천안은 예외지원 사유가 있어야 합니다. 경기도는 2026년 10월 1일 신청분부터 150% 초과 가정 지원을 끝냈습니다. 거주지 보건소에 먼저 확인하세요.",
  },
  {
    question: "2027년 산후도우미 가격은 얼마나 올랐나요?",
    answer:
      "첫째아 표준형 10일 가격은 146만 4천 원에서 151만 2천 원으로 4만 8천 원 올랐습니다. 150% 이하 정부지원금도 100만 2천 원에서 103만 5천 원으로 3만 3천 원 올라, 본인부담금은 1만 5천 원 늘어난 47만 7천 원입니다.",
  },
  {
    question: "네쌍둥이 이상이면 산후도우미 비용이 얼마인가요?",
    answer:
      "2027년 표준형 25일에 관리사 2명이면 총 1,024만 원이고, 기준중위소득 150% 이하이면 정부지원금 817만 원을 뺀 207만 원을 냅니다. 관리사 4명이면 총 1,464만 원, 본인부담 298만 4천 원입니다. 세쌍둥이와 가격표가 다르므로 출산 유형에서 '사태아 이상'을 고르세요.",
  },
  {
    question: "12월에 신청하고 1월에 이용하면 어느 해 가격인가요?",
    answer:
      "서비스를 시작한 해의 가격을 씁니다. 경기 광주시는 2026년에 신청했어도 2027년에 서비스를 시작하면 2027년 가격을 적용한다고 안내하고, 서울 관악구도 실제 이용 시작일을 기준으로 봅니다.",
  },
  {
    question: "산후도우미 신청은 언제 해야 하나요?",
    answer:
      "지자체 안내 기준으로 보통 출산 예정일 40일 전부터 출산 후 60일 이내 신청할 수 있습니다. 미숙아 또는 선천성 이상아 입원 등 특수한 경우는 퇴원일 기준으로 별도 기한이 적용될 수 있습니다.",
  },
  {
    question: "산후조리원과 산후도우미 중 어느 쪽이 저렴한가요?",
    answer:
      "비용만 보면 정부지원 바우처를 적용한 산후도우미가 더 낮을 가능성이 큽니다. 다만 산후조리원은 숙박, 식사, 신생아실, 산모 회복 프로그램이 포함되므로 회복 환경과 가족 지원 여부까지 함께 비교해야 합니다.",
  },
  {
    question: "야간형이나 입주형도 정부지원 기준에 포함되나요?",
    answer:
      "정부지원 표준 서비스와 민간 추가 옵션은 구분해서 봐야 합니다. 야간형, 입주형, 주말 이용, 프리미엄 관리사 비용은 제공기관별로 달라질 수 있어 계산기에서는 추정값 또는 직접 입력값으로 처리합니다.",
  },
];

export const POSTNATAL_COST_SEO = {
  title: "산후도우미 비용 계산기 2026·2027 | 지원금 빼고 내가 낼 돈",
  description:
    "지역, 소득 구간, 출산 유형을 고르면 2027년 산후도우미 정부지원금과 내가 낼 돈을 바로 계산합니다. 2026년 가격 비교, 경기도 150% 초과 지원 종료, 야간·입주형 추가 비용까지 반영합니다.",
};

export const POSTNATAL_RELATED_LINKS = [
  { href: "/reports/postpartum-center-cost-2026/", label: "산후조리원 2주 비용과 비교하기" },
  { href: "/tools/pregnancy-birth-cost/", label: "임신·출산 전후 총비용 계산하기" },
  { href: "/reports/baby-cost-guide-first-year/", label: "신생아 첫해 육아비용 확인하기" },
  { href: "/reports/fetal-insurance-guide-2026/", label: "출산 전 보험 체크하기" },
  { href: "/tools/parental-leave-short-work-calculator/", label: "육아기 근무·소득 흐름 계산하기" },
];

export const POSTNATAL_REFERENCE_CARDS = [
  {
    href: "https://www.dong.daegu.kr/health/contents.do?mid=0408020403",
    source: "대구 동구 보건소",
    title: "2027년 서비스 가격과 정부지원금",
    desc: "2027년 1월 1일 이후 이용자부터 적용하는 가격표를 소득 유형별로 확인할 수 있습니다.",
  },
  {
    href: "https://www.cheonan.go.kr/dhealth/sub03_06_03_01.do",
    source: "천안시 동남구보건소",
    title: "2027년 기준표와 예외지원 대상",
    desc: "2027년 가격표와 함께 150%를 넘어도 신청할 수 있는 예외지원 대상을 안내합니다.",
  },
  {
    href: "https://www.songpa.go.kr/ehealth/contents.do?key=4569",
    source: "송파구 보건소",
    title: "2026년 산모·신생아 건강관리 지원사업 공개표",
    desc: "태아 유형, 출산 순위, 소득 구간별 서비스 가격과 정부지원금을 확인할 수 있습니다.",
  },
  {
    href: "https://www.guro.go.kr/health/contents.do?key=1329",
    source: "구로구 보건소",
    title: "2027년 바우처 지원 금액",
    desc: "사태아 이상까지 가격, 정부지원금, 본인부담금을 유형별로 확인할 수 있습니다.",
  },
  {
    href: "https://clinic.paju.go.kr/webcontent/ckeditor/2026/9/15/3d72744c-776b-4688-aa72-5072f5f5e1e1.pdf",
    source: "파주시 보건소",
    title: "경기도 150% 초과 지원 종료 안내문",
    desc: "2026년 10월 1일 신청분부터 150% 초과 가정은 지원하지 않는다는 안내입니다.",
  },
  {
    href: "https://www.incheon.go.kr/earlychild/EC020102",
    source: "인천시",
    title: "산모신생아 건강관리 지원 대상",
    desc: "150% 이하 가정과 예외지원 대상을 확인할 수 있습니다.",
  },
  {
    href: "https://www.changwon.go.kr/cwportal/13763.web",
    source: "창원시",
    title: "신청 기간과 바우처 유효기간",
    desc: "출산 예정일 40일 전부터 출산 후 60일 이내 신청, 출산일로부터 90일 유효기간을 안내합니다.",
  },
];
