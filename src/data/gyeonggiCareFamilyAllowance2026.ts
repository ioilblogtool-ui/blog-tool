// ============================================================
// 경기도 가족돌봄수당 (2027년 사업 이름: 경기 아이키움지원금)
// 공고 값은 gyeonggiChildcare2027.ts 에 있다
// ============================================================
import { GYEONGGI_CHILDCARE_2027 } from "./gyeonggiChildcare2027.ts";

export type AllowanceBadge = "공식" | "참고";

export interface GfcaMeta {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  applyPeriodLabel: string;
  applyUrl: string;
  publishedAt: string;
  updatedAt: string;
  notice: string;
}

export interface GfcaCondition {
  id: string;
  label: string;
  value: string;
  detail: string;
  badge: AllowanceBadge;
  icon: string;
}

export interface GfcaAmountCard {
  childCount: number;
  label: string;
  monthlyAmountWon: number;
  annualEstimateWon: number;
  note: string;
  isHighlight: boolean;
}

export interface GfcaAgeRow {
  applyMonth: string;
  careMonth: string;
  birthMonthRange: string;
}

export interface GfcaDocument {
  id: string;
  category: "행정공동이용" | "돌봄조력자" | "양육공백" | "기타";
  label: string;
  required: boolean;
  note?: string;
}

export interface GfcaHelperCard {
  type: "친인척형" | "이웃형";
  condition: string;
  examples: string;
  caution?: string;
}

export interface GfcaFaqItem {
  q: string;
  a: string;
}

export interface GfcaRelatedLink {
  href: string;
  label: string;
  description: string;
}

// ============================================================
// META
// ============================================================

export const GFCA_META: GfcaMeta = {
  slug: "gyeonggi-family-care-allowance-2026",
  title: "2027년 경기 아이키움지원금 (가족돌봄수당)",
  seoTitle: "경기 아이키움지원금 2027 | 가족돌봄수당 금액·시군·신청 달",
  seoDescription:
    "경기도 가족돌봄수당은 2027년에 경기 아이키움지원금으로 접수합니다. 아동 1명 월 20만 원, 24~47개월, 월 30시간 조건과 참여 시·군 19곳의 접수 시작 달, 출생월별 신청 시기를 확인하세요.",
  applyPeriodLabel: "2027년 1월 접수: 1월 1일(금) 10:00 ~ 1월 15일(금) 18:00",
  applyUrl: GYEONGGI_CHILDCARE_2027.url,
  publishedAt: "2026-07-01",
  updatedAt: GYEONGGI_CHILDCARE_2027.checkedAt,
  notice:
    "경기민원24의 2027년 공고를 2027년 1월 1일에 확인해 정리했습니다. 자격은 사는 시·군이 최종 판정합니다. 예산이 떨어지면 일찍 끝나고, 접수 시기와 지원 내용이 바뀔 수 있습니다.",
};

// ============================================================
// 지원 조건
// ============================================================

export const GFCA_CONDITIONS: GfcaCondition[] = [
  {
    id: "age",
    label: "아이 나이",
    value: "생후 24~47개월",
    detail: "신청일이 아니라 돌보는 달의 나이로 봅니다",
    badge: "공식",
    icon: "👶",
  },
  {
    id: "income",
    label: "소득",
    value: "중위소득 150% 이하",
    detail: "맞벌이는 부부 합산소득을 25% 줄여 판정합니다",
    badge: "공식",
    icon: "💰",
  },
  {
    id: "address",
    label: "주소",
    value: "참여 시·군 거주",
    detail: "신청일에 양육자(부 또는 모)와 아이가 참여 시·군의 같은 주소에 살아야 합니다",
    badge: "공식",
    icon: "📍",
  },
  {
    id: "caretime",
    label: "돌봄시간",
    value: "월 30시간 이상",
    detail: "하루 4시간까지 인정. 맞벌이·다자녀 등 양육공백 가정",
    badge: "공식",
    icon: "⏰",
  },
];

/** 2026년 7월 공고와 2027년 공고의 차이 */
export const GFCA_CHANGES = [
  { label: "아동 1명", before: "월 30만 원", after: "월 20만 원" },
  { label: "아동 2명", before: "월 45만 원", after: "월 30만 원" },
  { label: "아동 3명", before: "월 60만 원", after: "월 40만 원" },
  { label: "아이 나이", before: "24~36개월", after: "24~47개월" },
  { label: "월 돌봄시간", before: "40시간 이상", after: "30시간 이상" },
];

// ============================================================
// 지원 금액
// ============================================================

export const GFCA_AMOUNTS: GfcaAmountCard[] = [1, 2, 3].map((childCount) => ({
  childCount,
  label: `아동 ${childCount}명`,
  monthlyAmountWon: GYEONGGI_CHILDCARE_2027.amounts[childCount],
  annualEstimateWon: GYEONGGI_CHILDCARE_2027.amounts[childCount] * 12,
  note: "월 30시간 이상 돌봤을 때",
  isHighlight: childCount === 1,
}));

// ============================================================
// 신청 달별 출생월. 2026년 12월부터 2027년 11월까지 신청하고 다음 달부터 돌본다
// ============================================================

const monthText = (index: number) => `${Math.floor(index / 12)}년 ${(index % 12) + 1}월`;
const FIRST_APPLY = 2026 * 12 + 11;

export const GFCA_AGE_TABLE: GfcaAgeRow[] = Array.from({ length: 12 }, (_, i) => {
  const care = FIRST_APPLY + i + 1;
  return {
    applyMonth: monthText(care - 1),
    careMonth: monthText(care),
    birthMonthRange: `${monthText(care - GYEONGGI_CHILDCARE_2027.maxAge)}생 ~ ${monthText(care - GYEONGGI_CHILDCARE_2027.minAge)}생`,
  };
});

// ============================================================
// 돌봄조력자 유형
// ============================================================

export const GFCA_HELPER_CARDS: GfcaHelperCard[] = [
  {
    type: "친인척형",
    condition: "4촌 이내 친인척",
    examples: "조부모, 삼촌·이모 등 4촌 이내",
    caution: "친인척이 직접 지원금을 받으려면 경기도 주민이어야 합니다",
  },
  {
    type: "이웃형",
    condition: "이웃주민",
    examples: "같은 아파트·동네 거주 이웃",
    caution: "이웃주민 증빙을 위해 주민등록초본 사본을 제출해야 합니다",
  },
];

// ============================================================
// 필요서류
// ============================================================

export const GFCA_DOCUMENTS: GfcaDocument[] = [
  // 행정정보공동이용
  {
    id: "doc-01",
    category: "행정공동이용",
    label: "주민등록등본 사본",
    required: true,
    note: "신청일로부터 1주일 이내 발급본, 실거주지 기재본",
  },
  {
    id: "doc-02",
    category: "행정공동이용",
    label: "건강보험자격득실확인서",
    required: true,
  },
  {
    id: "doc-03",
    category: "행정공동이용",
    label: "한부모자격정보",
    required: false,
    note: "해당자에 한함",
  },
  {
    id: "doc-04",
    category: "행정공동이용",
    label: "장애인자격정보",
    required: false,
    note: "해당자에 한함",
  },
  // 돌봄조력자
  {
    id: "doc-05",
    category: "돌봄조력자",
    label: "돌봄조력자 신분증 사본",
    required: true,
    note: "주민등록증, 운전면허증, 여권 등",
  },
  {
    id: "doc-06",
    category: "돌봄조력자",
    label: "가족관계증명서 사본",
    required: false,
    note: "친인척인 경우",
  },
  {
    id: "doc-07",
    category: "돌봄조력자",
    label: "주민등록초본 사본",
    required: false,
    note: "이웃주민인 경우 또는 친인척 수령자 경기도 거주 확인용",
  },
  {
    id: "doc-08",
    category: "돌봄조력자",
    label: "돌봄조력자 수령 통장사본",
    required: false,
    note: "돌봄조력자가 수당을 수령하는 경우에 한함",
  },
  // 양육공백
  {
    id: "doc-09",
    category: "양육공백",
    label: "정부 아이돌봄서비스 결정 결과 (사회보장급여)",
    required: true,
    note: "소득과 양육공백 확인용. 올해 발행분이어야 하고 가~다형(중위소득 150%)까지 신청할 수 있습니다",
  },
  // 기타 (최종 선정자)
  {
    id: "doc-10",
    category: "기타",
    label: "아동학대 교육 이수증",
    required: false,
    note: "최종 선정자에 한함",
  },
  {
    id: "doc-11",
    category: "기타",
    label: "슬기로운 안전생활 교육 이수증",
    required: false,
    note: "최종 선정자에 한함",
  },
];

// ============================================================
// FAQ
// ============================================================

export const GFCA_FAQ: GfcaFaqItem[] = [
  {
    q: "경기 아이키움지원금과 가족돌봄수당은 다른 사업인가요?",
    a: "조부모, 친인척, 이웃이 아이를 돌볼 때 주는 경기도 지원금으로, 2027년에는 '경기 아이키움지원금'이라는 이름으로 접수합니다. 1년 단위 사업이라 2026년에 받았더라도 새로 신청해야 합니다.",
  },
  {
    q: "2027년에는 얼마를 받나요?",
    a: "월 30시간 이상 돌보면 아동 1명 월 20만 원, 2명 30만 원, 3명 40만 원입니다. 2026년 7월 공고의 30만 원, 45만 원, 60만 원보다 줄었습니다.",
  },
  {
    q: "신청할 수 없는 시·군은 어디인가요?",
    a: "용인, 고양, 성남, 평택, 안양, 시흥, 의정부, 양주, 안성, 포천, 의왕, 과천 12곳은 2027년 사업에 참여하지 않습니다. 수원, 부천, 김포는 2027년에 참여하며 수원과 김포는 2월, 부천은 6월부터 접수합니다.",
  },
  {
    q: "아이 나이는 언제를 기준으로 보나요?",
    a: "돌보는 달을 기준으로 24개월부터 47개월까지입니다. 신청 다음 달부터 돌보므로 아이가 23개월일 때 신청하면 24개월이 되는 달부터 받을 수 있습니다.",
  },
  {
    q: "맞벌이가 아니면 신청할 수 없나요?",
    a: "맞벌이 말고도 다자녀, 한부모, 장애인 가정처럼 부모가 직접 돌보기 어려운 사정이 있으면 신청할 수 있습니다. 정부 아이돌봄서비스 결정 결과로 확인합니다.",
  },
  {
    q: "조부모가 경기도에 살지 않아도 되나요?",
    a: "지원금을 양육자가 받으면 조부모의 주소는 상관없습니다. 조부모가 직접 받으려면 주민등록상 경기도 주민이어야 합니다.",
  },
  {
    q: "지원금을 받으면 기초생활수급 자격에 영향이 있나요?",
    a: "있을 수 있습니다. 공고는 이 지원금이 소득인정액에 들어가, 받는 사람이 기초생활수급자면 자격을 잃거나 급여가 줄 수 있다고 안내합니다. 신청할 때 양육자와 돌봄조력자 중 받을 사람을 고를 수 있습니다.",
  },
  {
    q: "어린이집에 다니는 아이도 되나요?",
    a: "됩니다. 다만 어린이집 이용 아동은 오전 9시부터 오후 4시까지, 유치원 이용 아동은 오전 9시부터 오후 2시까지를 돌봄시간에서 뺍니다. 주말과 공휴일은 사유를 밝혀야 인정됩니다.",
  },
  {
    q: "방문 신청도 되나요?",
    a: "경기민원24에서 온라인으로 신청합니다. 양육자(부 또는 모)만 신청할 수 있고 크롬이나 엣지 브라우저를 권장합니다.",
  },
];

// ============================================================
// 관련 링크
// ============================================================

export const GFCA_RELATED_LINKS: GfcaRelatedLink[] = [
  {
    href: "/tools/family-care-allowance-calculator/",
    label: "가족돌봄수당 계산기",
    description: "시·군과 아이 나이, 건강보험료로 받을 돈 계산",
  },
  {
    href: "/tools/postnatal-care-income-eligibility/",
    label: "산후도우미 지원금 소득기준 계산기",
    description: "건강보험료로 산후도우미 정부지원 대상 여부 확인",
  },
  {
    href: "/tools/postnatal-care-cost/",
    label: "산후도우미 비용 계산기",
    description: "정부지원 유형별 산후도우미 본인부담금 계산",
  },
  {
    href: "/tools/birth-support-money/",
    label: "출산지원금 계산기",
    description: "출산 직후부터 2세까지 받을 수 있는 지원금 합산",
  },
  {
    href: "/reports/baby-formula-brand-cost-comparison-2026/",
    label: "분유 브랜드별 비용 비교 2026",
    description: "월령별 분유 1개월·12개월 비용 비교",
  },
  {
    href: "/compare/welfare/",
    label: "지원금 비교 허브",
    description: "청년·출산·복지 지원금 상황별 모음",
  },
];

// ============================================================
// SEO 콘텐츠
// ============================================================

export const GFCA_SEO_INTRO = [
  "경기도는 조부모, 친인척, 이웃이 아이를 돌보는 가정에 지원금을 줍니다. 2027년에는 '경기 아이키움지원금'이라는 이름으로 접수하며, 아동 1명 월 20만 원, 2명 30만 원, 3명 40만 원입니다.",
  "2026년보다 금액은 줄었지만 대상은 47개월까지 늘고 돌봄시간은 월 30시간으로 줄었습니다. 2026년에 36개월이 넘어 끝난 아이도 다른 조건이 맞으면 47개월까지 다시 신청할 수 있습니다.",
  "참여하는 시·군도 바뀌었습니다. 수원, 부천, 김포가 들어오고 용인, 성남, 안양 등 12곳은 참여하지 않습니다. 참여 시·군이라도 접수를 시작하는 달이 달라 늦게 시작하는 곳은 올해 받을 수 있는 개월 수가 적습니다.",
  "신청은 매월 1일부터 15일까지 받고 다음 달부터 돌봄을 시작합니다. 서류로 정부 아이돌봄서비스의 소득 유형 결정 결과를 내야 하니 먼저 받아 두세요. 그 서비스를 실제로 이용하는 아이는 이 지원금을 받지 못합니다.",
];

export const GFCA_SEO_CRITERIA = [
  "2027년 조건, 시·군, 접수 달은 경기민원24의 '2027년 경기 아이키움지원금' 공고를 따랐습니다(2027년 1월 1일 확인).",
  "2026년 값은 이 페이지가 2026년 7월 1일에 정리한 당시 공고 기준입니다.",
  "연간 최대 금액은 2027년 1월부터 12월까지 매달 받았을 때의 추정값입니다.",
  "출생월 계산은 한국 날짜로 16일부터는 다음 달 접수로 넘겨 계산합니다.",
];
