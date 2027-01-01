import { GYEONGGI_CHILDCARE_2027, GYEONGGI_CITY_OPEN } from "./gyeonggiChildcare2027.ts";
import { PNCEI_THRESHOLDS_2026, PNCEI_THRESHOLDS_2027 } from "./postnatalCareIncomeEligibility.ts";

export type RegionType = "seoul" | "gyeonggi" | "etc";
export type CareGapReason = "dual_income" | "single_parent" | "multi_child" | "disabled_parent" | "none";

export interface FcacPreset {
  id: string;
  label: string;
  summary: string;
  input: Record<string, string | number | boolean>;
}

export const FCAC_META = {
  slug: "family-care-allowance-calculator",
  title: "가족돌봄수당 계산기 2027",
  seoTitle: "가족돌봄수당 계산기 2027 | 서울·경기 조부모 돌봄 월 지원금",
  seoDescription:
    "지역과 아이 생년월, 건강보험료, 돌봄시간을 입력하면 조부모 돌봄수당을 바로 계산합니다. 2027년 경기 월 20만~40만 원, 서울 월 30만~60만 원, 시·군별 접수 달 포함.",
  dataNote:
    "가족돌봄수당은 지역마다 금액과 조건이 다른 자체 사업입니다. 경기는 2027년 공고, 서울은 서울시 안내(신청 연령표는 2026년 기준)로 계산합니다. 결과는 자가 점검용 추정이며 수급을 확정하지 않습니다.",
  updatedAt: "2027-01-01",
};

export const FCAC_REGION_LABELS: Record<RegionType, string> = {
  seoul: "서울",
  gyeonggi: "경기도",
  etc: "기타 지역",
};

export const FCAC_CARE_GAP_LABELS: Record<CareGapReason, string> = {
  dual_income: "맞벌이",
  single_parent: "한부모",
  multi_child: "다자녀",
  disabled_parent: "장애 부모",
  none: "해당 없음",
};

export const FCAC_INSURANCE_LABELS = {
  employee: "직장",
  local: "지역",
  mixed: "혼합 (직장+지역)",
};

const toIncomeTable = (rows: typeof PNCEI_THRESHOLDS_2027) =>
  Object.fromEntries(rows.map((row) => [
    row.householdSize,
    { employee: row.employeePremiumLimit, local: row.localPremiumLimit, mixed: row.mixedPremiumLimit },
  ]));

// 연도별 기준중위소득 150% 건강보험료 본인부담금 (장기요양보험료 제외).
// 산후도우미 사업에서 쓰는 표라 가족돌봄수당에는 참고 기준이다.
export const FCAC_INCOME_THRESHOLD = {
  2026: toIncomeTable(PNCEI_THRESHOLDS_2026),
  2027: toIncomeTable(PNCEI_THRESHOLDS_2027),
};

export interface FcacRule {
  minAge: number;
  maxAge: number;
  minHours: number;
  amounts: Record<number, number>;
  maxMonths: number;
  /** 신청한 달에서 돌봄을 시작하는 달까지의 차이 */
  careOffset: number;
  /** 맞벌이 부부 합산소득에서 줄여 주는 비율. 확인하지 못한 지역은 0 */
  dualDiscount: number;
  /** 시·군별 접수 시작 달. 미참여는 null */
  cityOpen?: Record<string, string | null>;
}

const SEOUL_AMOUNTS: Record<number, number> = { 1: 300_000, 2: 450_000, 3: 600_000 };

// 서울: 몽땅정보통 "서울형 손주돌봄수당" 안내 (2027-01-01 확인, 신청 연령표는 2026년 기준)
// 기타: 2026년에 여러 지자체가 쓰던 조건으로 참고만 한다
export const FCAC_RULES: Record<RegionType, FcacRule> = {
  seoul: { minAge: 24, maxAge: 36, minHours: 40, amounts: SEOUL_AMOUNTS, maxMonths: 13, careOffset: 1, dualDiscount: 0.25 },
  gyeonggi: {
    minAge: GYEONGGI_CHILDCARE_2027.minAge,
    maxAge: GYEONGGI_CHILDCARE_2027.maxAge,
    minHours: GYEONGGI_CHILDCARE_2027.minHours,
    amounts: GYEONGGI_CHILDCARE_2027.amounts,
    maxMonths: 12,
    careOffset: 1,
    dualDiscount: 0.25,
    cityOpen: GYEONGGI_CITY_OPEN,
  },
  etc: { minAge: 24, maxAge: 36, minHours: 40, amounts: SEOUL_AMOUNTS, maxMonths: 12, careOffset: 0, dualDiscount: 0 },
};

/** 서울과 경기 기준 비교표 */
export const FCAC_COMPARE_ROWS = [
  { label: "사업 이름", seoul: "서울형 손주돌봄수당", gyeonggi: "경기 아이키움지원금" },
  { label: "월 지원금 (1·2·3명)", seoul: "30만 · 45만 · 60만 원", gyeonggi: "20만 · 30만 · 40만 원" },
  { label: "아이 나이", seoul: "24~36개월", gyeonggi: "24~47개월" },
  { label: "월 돌봄시간", seoul: "40시간 이상", gyeonggi: "30시간 이상" },
  { label: "소득", seoul: "중위소득 150% 이하", gyeonggi: "중위소득 150% 이하" },
  { label: "맞벌이", seoul: "합산소득 25% 줄여 판정", gyeonggi: "합산소득 25% 줄여 판정" },
  { label: "돌보는 사람", seoul: "4촌 이내 친인척", gyeonggi: "4촌 이내 친인척, 이웃" },
  { label: "신청", seoul: "매월 1~15일, 다음 달부터 돌봄", gyeonggi: "매월 1~15일, 다음 달부터 돌봄" },
  { label: "참여 지역", seoul: "서울 전체", gyeonggi: "31곳 중 19개 시·군" },
];

export const FCAC_PRESETS: FcacPreset[] = [
  {
    id: "seoul-dual-income",
    label: "서울, 맞벌이",
    summary: "돌봄 시작 달에 24개월 · 가구 3인 · 건강보험료 27만원",
    input: { region: "seoul", childBirthYear: 2025, childBirthMonth: 3, applyYear: 2027, applyMonth: 2, childCount: 1, householdSize: 3, healthInsuranceFee: 270000, careGapReason: "dual_income", monthlyCareHours: 40 },
  },
  {
    id: "gyeonggi-multi-child",
    label: "경기 파주, 다자녀",
    summary: "자녀 2명 돌봄 · 가구 4인 · 건강보험료 33만원",
    input: { region: "gyeonggi", city: "파주", childBirthYear: 2025, childBirthMonth: 1, applyYear: 2027, applyMonth: 1, childCount: 2, householdSize: 4, healthInsuranceFee: 330000, careGapReason: "multi_child", monthlyCareHours: 30 },
  },
  {
    id: "etc-borderline",
    label: "기타 지역, 경계 사례",
    summary: "건강보험료 기준 살짝 초과 · 돌봄시간 부족 가능성",
    input: { region: "etc", childBirthYear: 2025, childBirthMonth: 6, applyYear: 2027, applyMonth: 7, childCount: 1, householdSize: 3, healthInsuranceFee: 320000, careGapReason: "single_parent", monthlyCareHours: 35 },
  },
  {
    id: "seoul-not-eligible-age",
    label: "서울, 아직 24개월 미만",
    summary: "신청 시점이 너무 빠른 케이스",
    input: { region: "seoul", childBirthYear: 2026, childBirthMonth: 1, applyYear: 2027, applyMonth: 6, childCount: 1, householdSize: 3, healthInsuranceFee: 200000, careGapReason: "dual_income", monthlyCareHours: 40 },
  },
];

export const FCAC_FAQ = [
  {
    question: "2027년 경기도 가족돌봄수당은 얼마인가요?",
    answer:
      "경기도는 2027년에 '경기 아이키움지원금'이라는 이름으로 접수합니다. 월 30시간 이상 돌보면 아동 1명 월 20만 원, 2명 30만 원, 3명 40만 원입니다. 나이는 돌봄 달 기준 24~47개월이고, 2027년 12월까지 하는 1년 사업이라 전에 받았어도 새로 신청해야 합니다.",
  },
  {
    question: "경기도에서 신청할 수 없는 시·군은 어디인가요?",
    answer:
      "2027년에는 용인, 고양, 성남, 평택, 안양, 시흥, 의정부, 양주, 안성, 포천, 의왕, 과천 12곳이 참여하지 않습니다. 참여하는 19곳도 접수 시작 달이 달라 수원, 화성, 남양주, 김포, 구리, 양평은 2월, 부천은 6월부터 받습니다. 일정은 바뀔 수 있으니 시·군에 확인하세요.",
  },
  {
    question: "맞벌이는 소득 기준이 다른가요?",
    answer:
      "서울과 경기는 맞벌이 부부의 합산소득을 25% 줄여 중위소득 150% 이하인지 봅니다. 이 계산기는 소득 대신 건강보험료를 받으므로, 보험료가 기준을 넘어도 75%로 줄인 값이 기준 이하이면 '확인 필요'로 표시합니다. 실제 판정은 정부 아이돌봄서비스를 신청해 받은 소득 유형(가~다형)으로 합니다.",
  },
  {
    question: "2027년 소득기준은 얼마인가요?",
    answer:
      "2027년 기준중위소득 150%를 건강보험료로 바꾸면 3인 가구는 직장가입자 월 314,028원, 지역가입자 260,569원이고, 4인 가구는 직장가입자 374,609원, 지역가입자 327,195원입니다. 산후도우미 지원사업에서 쓰는 표를 참고로 가져온 값이며, 가족돌봄수당 공고에 적힌 금액은 아닙니다.",
  },
  {
    question: "언제 신청해야 하나요?",
    answer:
      "서울과 경기는 매월 1일부터 15일까지 신청을 받고 다음 달부터 돌봄을 시작합니다. 아이가 24개월이 되는 달부터 받으려면 23개월일 때 신청하세요. 16일 이후에는 다음 달 접수를 기다려야 해서 한 달 늦어집니다.",
  },
  {
    question: "조부모가 아니어도 받을 수 있나요?",
    answer:
      "서울은 이모, 삼촌 같은 4촌 이내 친인척도 돌볼 수 있습니다. 경기는 4촌 이내 친인척과 이웃 주민까지 됩니다. 다른 지역은 지자체마다 범위가 다릅니다.",
  },
  {
    question: "어린이집에 다녀도 받을 수 있나요?",
    answer:
      "받을 수 있지만 어린이집에 있는 시간은 돌봄시간에서 빠집니다. 서울과 경기 모두 어린이집 이용 아동은 오전 9시부터 오후 4시까지를 인정하지 않습니다. 경기는 유치원 이용 아동의 오전 9시부터 오후 2시까지도 뺍니다.",
  },
];

export const FCAC_RELATED_LINKS = [
  { href: "/tools/basic-pension-eligibility-calculator/", label: "기초연금 수급 가능성 계산기" },
  { href: "/tools/livelihood-benefit-income-recognition/", label: "생계급여 소득인정액 계산기" },
  { href: "/tools/parental-leave-pay/", label: "육아휴직급여 계산기" },
  { href: "/tools/daycare-vs-kindergarten-cost/", label: "어린이집 vs 유치원 비용 비교" },
];

export const FCAC_SEO_CONTENT = {
  introTitle: "가족돌봄수당, 지역에 따라 금액과 조건이 다릅니다",
  intro: [
    "가족돌봄수당(조부모 돌봄수당, 손주 돌봄수당)은 부모 대신 조부모나 친척이 아이를 돌볼 때 지자체가 주는 돈입니다. 전국 공통 제도가 아니어서 사는 곳에 따라 금액, 아이 나이, 돌봄시간이 다르고 아예 하지 않는 곳도 있습니다.",
    "2027년 경기도는 '경기 아이키움지원금'으로 접수합니다. 아동 1명 월 20만 원이고 24~47개월 아이를 월 30시간 이상 돌보면 됩니다. 2026년 7월 공고의 월 30만 원, 24~36개월, 월 40시간과 비교하면 금액은 줄고 나이와 시간 조건은 넓어졌습니다.",
    "서울은 아동 1명 월 30만 원, 24~36개월, 월 40시간입니다. 아이가 36개월이 되는 달까지 최대 13개월 받을 수 있어 1명 기준 최대 390만 원입니다.",
    "두 지역 모두 하루 4시간까지만 인정하고 밤 10시부터 아침 6시까지는 빼므로, 월 40시간을 채우려면 적어도 10일, 30시간은 8일이 필요합니다. 맞벌이, 한부모, 다자녀처럼 부모가 직접 돌보기 어려운 사정도 있어야 합니다.",
  ],
  inputPoints: [
    "경기도는 시·군을 고르면 참여 여부와 접수를 시작하는 달이 반영됩니다.",
    "아이 생년월과 신청 달을 넣으면 돌봄을 시작하는 달의 나이와 받을 수 있는 개월 수가 나옵니다.",
    "건강보험료를 넣으면 가구원 수와 가입 유형에 맞는 기준과 비교합니다.",
  ],
  criteria: [
    "경기: 경기민원24의 2027년 경기 아이키움지원금 공고(2027년 1월 1일 확인). 총액은 2027년 12월 돌봄까지만 더합니다.",
    "서울: 몽땅정보통의 서울형 손주돌봄수당 안내(2027년 1월 1일 확인). 신청 연령표는 2026년 기준이며 2027년 공고는 찾지 못했습니다.",
    "기타 지역: 24~36개월, 월 40시간, 월 30만~60만 원, 최대 12개월을 참고 기준으로 씁니다. 실제 조건은 지자체 공고로 확인하세요.",
    "소득: 신청하는 해의 기준중위소득 150% 건강보험료 표(경기 광주시·서울 송파구 보건소)를 참고로 씁니다.",
    "예산이 떨어지면 일찍 끝날 수 있습니다. 결과는 자가 점검용 추정이며 최종 판정은 지자체가 합니다.",
  ],
};

export const FCAC_CONFIG = {
  incomeThreshold: FCAC_INCOME_THRESHOLD,
  rules: FCAC_RULES,
  presets: FCAC_PRESETS,
  labels: {
    region: FCAC_REGION_LABELS,
    careGap: FCAC_CARE_GAP_LABELS,
    insurance: FCAC_INSURANCE_LABELS,
  },
};
