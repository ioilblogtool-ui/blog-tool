import { BGS_DAYCARE_SUBSIDY, BGS_HOME_CARE_ALLOWANCE, BGS_PARENTAL_BENEFIT } from "./babyGovernmentSupport.ts";

export type ChildAge = "age0" | "age1" | "age2" | "age3to5";
export type DaycareType = "public" | "private";
export type HomeCareMode = "sitterFull" | "sitterPart" | "shortWork";
export type CompanyPayMode = "AUTO" | "MANUAL";

export type Option<T extends string> = {
  id: T;
  label: string;
  note?: string;
};

export const DVB_CHILD_AGE_OPTIONS: Option<ChildAge>[] = [
  { id: "age0", label: "0세 (0~11개월)" },
  { id: "age1", label: "1세 (12~23개월)" },
  { id: "age2", label: "2세 (24~35개월)" },
  { id: "age3to5", label: "3~5세" },
];

// 금액은 정부지원금 계산기와 같은 표를 쓴다.
export const DVB_DAYCARE_SUBSIDY = BGS_DAYCARE_SUBSIDY as Record<ChildAge, number>;

const parentalBenefit = (age: ChildAge) => BGS_PARENTAL_BENEFIT[age] ?? 0;

// 집에서 돌볼 때 받는 현금: 0~1세는 부모급여, 24~86개월 미만은 가정양육수당
export const DVB_HOME_CARE_ALLOWANCE = Object.fromEntries(
  DVB_CHILD_AGE_OPTIONS.map(({ id }) => [id, parentalBenefit(id) + (BGS_HOME_CARE_ALLOWANCE[id] ?? 0)]),
) as Record<ChildAge, number>;

// 어린이집을 다녀도 부모급여가 보육료보다 많으면 차액을 현금으로 받는다(0세).
export const DVB_DAYCARE_CASH = Object.fromEntries(
  DVB_CHILD_AGE_OPTIONS.map(({ id }) => [id, Math.max(0, parentalBenefit(id) - DVB_DAYCARE_SUBSIDY[id])]),
) as Record<ChildAge, number>;

export type DaycareExtraCostPreset = {
  type: DaycareType;
  label: string;
  defaultExtraCost: number;
  note: string;
};

export const DVB_DAYCARE_TYPE_OPTIONS: DaycareExtraCostPreset[] = [
  {
    type: "public",
    label: "국공립 어린이집",
    defaultExtraCost: 50000,
    note: "특별활동비·차량비가 상대적으로 낮은 편입니다.",
  },
  {
    type: "private",
    label: "민간 어린이집",
    defaultExtraCost: 90000,
    note: "특별활동비·현장학습비·차량비가 추가되는 경우가 많습니다.",
  },
];

export type SitterWagePreset = {
  id: string;
  label: string;
  hourlyWage: number;
  note: string;
};

export const DVB_SITTER_WAGE_PRESETS: SitterWagePreset[] = [
  { id: "gov", label: "정부 아이돌봄 단가", hourlyWage: 12790, note: "2026년 아이돌봄 시간제 기본형 요금" },
  { id: "private", label: "민간 평균 시세", hourlyWage: 15000, note: "민간 매칭 플랫폼 평균 시급 추정" },
  { id: "premium", label: "민간 상급 시세", hourlyWage: 20000, note: "경력·자격증 보유 베이비시터 평균 시급 추정" },
];

export const DVB_HOME_CARE_MODE_OPTIONS: Option<HomeCareMode>[] = [
  { id: "sitterFull", label: "베이비시터(전일)", note: "주 35~45시간 풀타임 돌봄" },
  { id: "sitterPart", label: "베이비시터(반일)", note: "주 15~25시간 반일 돌봄" },
  { id: "shortWork", label: "부모 단축근무", note: "육아기 근로시간 단축으로 부모가 직접 돌봄" },
];

// 육아기 근로시간 단축 급여 정책 — childcareShortTimePay.ts CHILDCARE_SHORT_TIME_PAY_POLICY와 동일 기준
export const DVB_SHORT_WORK_POLICY = {
  year: 2026,
  firstTenHoursCapWage: 2_500_000,
  extraHoursCapWage: 1_600_000,
  minimumBaseWage: 500_000,
  minWeeklyHoursAfter: 15,
  maxWeeklyHoursAfter: 35,
};

export interface DaycareVsBabysitterInput {
  childAge: ChildAge;
  daycareType: DaycareType;
  extraCostMonthly: number;
  homeCareMode: HomeCareMode;
  sitterHourlyWage: number;
  sitterWeeklyHours: number;
  monthlyOrdinaryWage: number;
  weeklyHoursBefore: number;
  weeklyHoursAfter: number;
  companyPayMode: CompanyPayMode;
  manualCompanyPay: number | null;
}

export const DVB_DEFAULT_INPUT: DaycareVsBabysitterInput = {
  childAge: "age1",
  daycareType: "public",
  extraCostMonthly: 50000,
  homeCareMode: "sitterFull",
  sitterHourlyWage: 12790,
  sitterWeeklyHours: 40,
  monthlyOrdinaryWage: 3_000_000,
  weeklyHoursBefore: 40,
  weeklyHoursAfter: 30,
  companyPayMode: "AUTO",
  manualCompanyPay: null,
};

export const DVB_META = {
  slug: "daycare-vs-babysitter-cost-2026",
  title: "어린이집 vs 가정보육 비용 비교 계산기 2026",
  seoTitle: "어린이집 vs 가정보육 비용 비교 계산기 2026 | 정부지원 반영 실질비용 바로 계산",
  description:
    "자녀 나이와 보육 형태를 입력하면 어린이집 순부담액과 베이비시터·단축근무 가정보육 비용을 정부지원금까지 반영해 바로 비교합니다. 월별 비용표 제공.",
  updatedAt: "2026-12-26",
};

export const DVB_FAQ = [
  {
    question: "어린이집 보육료는 부모가 안 내나요?",
    answer:
      "국공립·민간 어린이집 모두 정부 보육료 지원이 시설에 직접 지급되는 구조라 표준 보육료는 부모가 별도로 내지 않는 경우가 많습니다. 다만 특별활동비, 현장학습비, 차량비 등 추가비용은 시설별로 다르게 청구될 수 있습니다.",
  },
  {
    question: "베이비시터 비용이 부모급여보다 항상 비싼가요?",
    answer:
      "풀타임이면 대체로 그렇습니다. 집에서 돌보면 0세는 월 100만 원, 1세는 50만 원의 부모급여를, 24개월부터는 월 10만 원의 가정양육수당을 받습니다. 풀타임 베이비시터는 월 200만 원이 넘는 경우가 많아 순부담액이 어린이집보다 훨씬 큰 경우가 많습니다.",
  },
  {
    question: "단축근무와 베이비시터 중 어느 쪽이 유리한가요?",
    answer:
      "부모의 통상임금, 단축 후 임금손실액, 베이비시터 시세에 따라 달라집니다. 통상임금이 높을수록 단축근무 임금손실이 커질 수 있어, 두 시나리오를 모두 입력해 비교하는 것이 안전합니다.",
  },
  {
    question: "가정양육수당은 몇 세까지 받을 수 있나요?",
    answer:
      "어린이집·유치원·종일제 아이돌봄을 이용하지 않는 24개월부터 86개월 미만 아동이 월 10만 원을 받습니다. 24개월 전에는 가정양육수당 대신 부모급여(0세 100만 원, 1세 50만 원)를 받습니다.",
  },
  {
    question: "이 계산기의 비용은 정확한 금액인가요?",
    answer:
      "아니요. 어린이집 추가비용과 베이비시터 시급은 지역·기관·개인별 편차가 큰 평균값 기준 추정입니다. 실제 비용은 거주 지역, 이용 기관, 계약 조건에 따라 달라질 수 있습니다.",
  },
];

export const DVB_RELATED_LINKS = [
  { href: "/tools/parental-leave-short-work-calculator/", label: "육아휴직 + 육아기 단축근무 계산기" },
  { href: "/tools/childcare-short-time-pay-calculator/", label: "육아기 근로시간 단축 급여 계산기" },
  { href: "/tools/daycare-vs-kindergarten-cost/", label: "어린이집 vs 유치원 비용 계산기" },
  { href: "/tools/birth-support-total/", label: "출산~2세 총지원금 계산기" },
];

export type DvbCta = {
  id: string;
  label: string;
  href: string;
  external?: boolean;
};

export const DVB_DAYCARE_CTA: DvbCta = {
  id: "daycare-waitlist",
  label: "우리 동네 어린이집 대기 확인하기",
  href: "/tools/daycare-waitlist-checklist/",
};

export const DVB_SITTER_CTA: DvbCta = {
  id: "sitter-matching",
  label: "믿을 수 있는 육아도우미 찾기",
  href: "https://www.idolbom.go.kr/",
  external: true,
};

export const DVB_SHORT_WORK_CTA: DvbCta = {
  id: "short-work-detail",
  label: "단축근무 급여 자세히 계산하기",
  href: "/tools/childcare-short-time-pay-calculator/",
};
