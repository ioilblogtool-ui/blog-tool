// 2027 출산지원금 계산기 데이터 (기획: docs/plan/202610/birth-support-money.md, 설계: docs/design/202610/birth-support-money-design.md)
// 금액은 원 단위 정수. 공식 원자료를 런타임에서 비율·곱셈으로 재생성하지 않는다.
import { BGS_DAYCARE_SUBSIDY } from "./babyGovernmentSupport.ts";

export type DataBadge = "공식" | "참고" | "시뮬레이션" | "추정";
export type SystemId = "current" | "reform2027";
export type BirthOrder = 1 | 2 | 3;
export type RegionTier = "capital" | "nonCapital" | "depopPreferred" | "depopSpecial";
export type PreferredChoice = "no" | "yes" | "unknown";
export type CareMode = "home" | "daycare" | "switch12";
export type PeriodMonths = 12 | 24 | 156;

export interface PolicySource {
  id: string;
  org: string;
  title: string;
  url: string;
  publishedAt: string;
  checkedAt: string;
}

export interface MoneyCell {
  amount: number;
  badge: DataBadge;
  verified: boolean;
  sourceId: string;
  note?: string;
}

export interface BsmConfig {
  schemaVersion: 2;
  checkedAt: string;
  /** 새 급여를 적용하는 첫 출생일 */
  reformCutoff: string;
  /** 새 급여를 지급하기 시작하는 날 */
  reformLaunch: string;
  birthDateRange: { min: string; max: string };
  longTermMonths: number;
  sources: Record<string, PolicySource>;
  current: {
    firstMeeting: Record<BirthOrder, MoneyCell>;
    parentBenefit: { age0: MoneyCell; age1: MoneyCell };
    daycareFee: { age0: MoneyCell; age1: MoneyCell };
    childAllowance: Record<RegionTier, MoneyCell>;
  };
  reform2027: {
    welcomeGrant: Record<BirthOrder, MoneyCell>;
    welcomeGrantPreferredAddon: MoneyCell;
    welcomeGrantInstallments: { months: number[]; verified: boolean };
    childBasicAllowance: MoneyCell;
    childBasicAllowancePreferredAddon: MoneyCell;
    homeCareAddon: MoneyCell & { untilMonth: number };
  };
}

export interface BsmScenario {
  id: string;
  label: string;
  input: {
    birthDate: string;
    order: BirthOrder;
    tier: RegionTier;
    preferred: PreferredChoice;
    care: CareMode;
  };
  system: SystemId;
  birthSupport: number;
  total12: number;
  total24: number;
}

const CHECKED_AT = "2026-12-30";

const SOURCES: Record<string, PolicySource> = {
  "mohw-2026-08-28": {
    id: "mohw-2026-08-28",
    org: "보건복지부",
    title: "아이 양육이 어렵지 않도록, 고립은둔 청년에 나아갈 힘이 되도록, 2027년 핵심 청년 예산 발표",
    url: "https://mohw.go.kr/board.es?act=view&bid=0027&list_no=1491722&mid=a10503010100&nPage=1&tag=",
    publishedAt: "2026-08-28",
    checkedAt: CHECKED_AT,
  },
  "korea-2026-09-04-budget": {
    id: "korea-2026-09-04-budget",
    org: "대한민국 정책브리핑",
    title: "복지부 내년 예산 149조 원…생계급여 올리고 지역·필수의료 강화",
    url: "https://www.korea.kr/news/policyNewsView.do?newsId=148971270",
    publishedAt: "2026-09-04",
    checkedAt: CHECKED_AT,
  },
  "mohw-2026-child-allowance": {
    id: "mohw-2026-child-allowance",
    org: "보건복지부",
    title: "아동수당 대상·금액 확대, 4월부터 지급 시작",
    url: "https://mohw.go.kr/board.es?act=view&bid=0027&list_no=1490257&mid=a10503010100&nPage=1&tag=",
    publishedAt: "2026-04",
    checkedAt: CHECKED_AT,
  },
  "korea-parent-benefit": {
    id: "korea-parent-benefit",
    org: "대한민국 정책브리핑",
    title: "올해부터 부모급여 더 받는다…0세 월 100만 원, 1세 50만 원",
    url: "https://www.korea.kr/news/policyNewsView.do?newsId=148924684",
    publishedAt: "2024-01",
    checkedAt: CHECKED_AT,
  },
  "korea-parent-benefit-daycare": {
    id: "korea-parent-benefit-daycare",
    org: "대한민국 정책브리핑",
    title: "복지부 “부모급여, 어린이집 이용 금액의 차액만큼 지급”",
    url: "https://www.korea.kr/news/policyNewsView.do?newsId=148926478",
    publishedAt: "2024-01",
    checkedAt: CHECKED_AT,
  },
  "korea-2024-infant-support": {
    id: "korea-2024-infant-support",
    org: "대한민국 정책브리핑",
    title: "0∼1세 영아기 지원금 2000만원 + α…“저출산 지원 대폭 확대”",
    url: "https://www.korea.kr/news/policyNewsView.do?newsId=148924447",
    publishedAt: "2024-01",
    checkedAt: CHECKED_AT,
  },
  "easylaw-daycare": {
    id: "easylaw-daycare",
    org: "법제처 찾기쉬운 생활법령",
    title: "만 0~5세 보육료 (2026년도 보육사업안내)",
    url: "https://www.easylaw.go.kr/CSA/template/hwp/csm/626/2-3-1-30/parsed/content.view.html",
    publishedAt: "2026",
    checkedAt: CHECKED_AT,
  },
};

const official = (amount: number, sourceId: string, note?: string): MoneyCell => ({
  amount,
  badge: "공식",
  verified: true,
  sourceId,
  ...(note ? { note } : {}),
});

export const BSM_CONFIG: BsmConfig = {
  schemaVersion: 2,
  checkedAt: CHECKED_AT,
  reformCutoff: "2027-01-01",
  reformLaunch: "2027-07-01",
  birthDateRange: { min: "2026-01-01", max: "2028-12-31" },
  longTermMonths: 156,
  sources: SOURCES,
  current: {
    firstMeeting: {
      1: official(2000000, "korea-2024-infant-support", "국민행복카드 바우처"),
      2: official(3000000, "korea-2024-infant-support", "둘째 이상"),
      3: official(3000000, "korea-2024-infant-support", "둘째 이상"),
    },
    parentBenefit: {
      age0: official(1000000, "korea-parent-benefit"),
      age1: official(500000, "korea-parent-benefit"),
    },
    daycareFee: {
      age0: official(BGS_DAYCARE_SUBSIDY.age0, "easylaw-daycare", "2027년 반별 단가 고시 전"),
      age1: official(BGS_DAYCARE_SUBSIDY.age1, "easylaw-daycare", "2027년 반별 단가 고시 전"),
    },
    childAllowance: {
      capital: official(100000, "mohw-2026-child-allowance"),
      nonCapital: official(105000, "mohw-2026-child-allowance"),
      depopPreferred: official(110000, "mohw-2026-child-allowance"),
      depopSpecial: official(120000, "mohw-2026-child-allowance", "인구감소지역 지역사랑상품권 수령 시 월 1만원 추가는 미반영"),
    },
  },
  reform2027: {
    welcomeGrant: {
      1: official(10000000, "mohw-2026-08-28", "2027년 예산안 발표 기준"),
      2: official(12000000, "mohw-2026-08-28", "2027년 예산안 발표 기준"),
      3: official(15000000, "mohw-2026-08-28", "2027년 예산안 발표 기준"),
    },
    welcomeGrantPreferredAddon: official(5000000, "mohw-2026-08-28", "우대지역 추가"),
    welcomeGrantInstallments: { months: [0, 3, 6, 9], verified: false },
    childBasicAllowance: official(200000, "mohw-2026-08-28", "현금 10만원 + 지역사랑상품권 10만원"),
    childBasicAllowancePreferredAddon: official(100000, "mohw-2026-08-28", "우대지역 월 30만원 발표값을 20만원 + 10만원으로 분해"),
    homeCareAddon: { ...official(300000, "mohw-2026-08-28", "0~1세 어린이집 미이용 시"), untilMonth: 23 },
  },
};

export const BSM_TIER_OPTIONS: { value: RegionTier; label: string }[] = [
  { value: "capital", label: "수도권" },
  { value: "nonCapital", label: "비수도권" },
  { value: "depopPreferred", label: "인구감소지역(우대)" },
  { value: "depopSpecial", label: "인구감소지역(특별)" },
];

export const BSM_SCENARIOS: BsmScenario[] = [
  { id: "s1", label: "2026년생 첫째, 집에서 돌봄", input: { birthDate: "2026-12-31", order: 1, tier: "capital", preferred: "no", care: "home" }, system: "current", birthSupport: 2000000, total12: 15200000, total24: 22400000 },
  { id: "s2", label: "2027년생 첫째, 집에서 돌봄", input: { birthDate: "2027-01-01", order: 1, tier: "capital", preferred: "no", care: "home" }, system: "reform2027", birthSupport: 10000000, total12: 16000000, total24: 22000000 },
  { id: "s3", label: "2026년생 첫째, 어린이집", input: { birthDate: "2026-12-31", order: 1, tier: "capital", preferred: "no", care: "daycare" }, system: "current", birthSupport: 2000000, total12: 8192000, total24: 9392000 },
  { id: "s4", label: "2027년생 첫째, 어린이집", input: { birthDate: "2027-01-01", order: 1, tier: "capital", preferred: "no", care: "daycare" }, system: "reform2027", birthSupport: 10000000, total12: 12400000, total24: 14800000 },
  { id: "s5", label: "2027년생 둘째, 집에서 돌봄", input: { birthDate: "2027-07-01", order: 2, tier: "capital", preferred: "no", care: "home" }, system: "reform2027", birthSupport: 12000000, total12: 18000000, total24: 24000000 },
  { id: "s6", label: "2027년생 셋째, 우대지역, 집에서 돌봄", input: { birthDate: "2027-07-01", order: 3, tier: "nonCapital", preferred: "yes", care: "home" }, system: "reform2027", birthSupport: 20000000, total12: 27200000, total24: 34400000 },
];

// 장기 참고(만 13세 미만, 156개월) 검증값: 수도권·첫째·가정보육. 차이 1,280만원은 복지부 보도자료 예시와 일치.
export const BSM_LONG_TERM_CHECK = { current: 35600000, reform2027: 48400000, diff: 12800000 };

/** 아직 정해지지 않은 것과 계산에서 처리한 방식 */
export const BSM_PENDING_CHECKS = [
  { label: "법 개정", status: "아동수당법 개정안은 법제사법위원회를 통과하고 본회의 의결을 남겨 두고 있습니다(2026년 12월 29일 기준). 예산은 확정됐습니다.", calc: "법안과 정부 발표 금액으로 계산했습니다." },
  { label: "상반기 출생아 정산", status: "기존 급여를 먼저 받고 7월 이후 차액을 받습니다. 항목별 정산 방법과 지급일은 시행령에서 정해집니다.", calc: "새 급여 총액에서 먼저 받은 현금·바우처를 뺐습니다." },
  { label: "우대지역 명단", status: "인구감소지역을 중심으로 정할 계획이며 명단은 나오지 않았습니다.", calc: "직접 고르게 하고, 모르면 두 금액을 함께 보여줍니다." },
  { label: "가정보육 추가금", status: "0~1세에게 월 30만원을 더 줍니다. 중간에 어린이집으로 옮길 때의 기준은 나오지 않았습니다.", calc: "집에서 돌본 달만 더했습니다." },
  { label: "2027년 보육료", status: "0~2세 단가를 6% 올리는 예산이 확정됐지만 반별 금액은 고시 전입니다.", calc: "2026년 단가를 썼습니다. 단가가 오르면 2026년생 0세가 받는 현금 차액은 줄어듭니다." },
];

export const BSM_META = {
  slug: "birth-support-money",
  title: "출산지원금 계산기 2027 | 부모급여·아동수당 총액 바로 계산",
  description:
    "출생일과 출생순위를 입력하면 첫 1년·두 돌까지 받는 출산지원금을 바로 계산합니다. 2027년생 아이맞이지원금과 2026년생 부모급여·아동수당 비교표도 볼 수 있습니다.",
  h1: "2027 출산지원금 계산기",
  heroDescription: "출생일을 넣으면 첫만남이용권·부모급여·아동수당과 2027년생이 받을 새 급여를 두 돌까지 더해 봅니다.",
  updatedAt: CHECKED_AT,
};

export const BSM_NOTICE_LINES = [
  "2027년 1월 1일 이후 태어난 아이는 아이맞이지원금과 아동기본수당을 받을 예정입니다. 예산은 확정됐고 법안은 국회 본회의 의결을 남겨 두고 있습니다(2026년 12월 29일 기준).",
  "시·군·구 출산지원금과 어린이집 보육료 바우처는 합계에 넣지 않았습니다. 결과는 예상액입니다.",
];

export const BSM_INTRO = [
  "출산지원금은 아이가 태어난 해에 따라 달라집니다. 2026년 12월 31일까지 태어난 아이는 첫만남이용권 200만~300만원과 부모급여, 아동수당을 받습니다. 2027년 1월 1일 이후 태어난 아이는 아이맞이지원금 1,000만~1,500만원과 아동기본수당 월 20만원을 받을 예정입니다. 예산은 확정됐지만 근거 법안은 아직 본회의 의결을 남겨 두고 있습니다.",
  "새 급여는 2027년 7월부터 나옵니다. 1~6월에 태어난 아이는 첫만남이용권과 부모급여, 아동수당을 먼저 받고, 7월 이후 새 급여와의 차액을 정산받습니다. 1월에 태어난 첫째를 집에서 돌보면 6월까지 약 860만원을 먼저 받고, 두 돌까지 총액은 2,200만원으로 7월 이후 출생아와 같습니다.",
  "집에서 돌보는 첫째라면 두 돌까지 받는 돈은 2026년생 2,240만원, 2027년생 2,200만원으로 비슷합니다. 차이는 어린이집에 보낼 때 큽니다. 2026년생은 부모급여에서 보육료를 빼고 받아 약 939만원이고, 2027년생은 아이맞이지원금이 그대로 나와 1,480만원입니다. 두 경우 모두 보육료는 따로 지원됩니다.",
  "두 돌이 지난 뒤에도 차이가 이어집니다. 2027년생은 13세가 되기 전까지 월 20만원을, 2026년생은 월 10만~12만원을 받습니다. 시·군·구가 주는 출산지원금은 지역마다 금액과 거주 조건이 달라 이 합계에 넣지 않았으니, 지역별 비교 리포트에서 확인한 뒤 더해 보세요.",
];

export const BSM_INPUT_POINTS = [
  "출생일을 넣으면 2026년생과 2027년생 기준을 자동으로 나눠 계산합니다.",
  "집에서 돌볼 때와 어린이집에 보낼 때 받는 금액을 바꿔 가며 볼 수 있습니다.",
  "이미 태어난 아이는 나이별 월 지원금 표에서 지금 받는 금액을 확인할 수 있습니다.",
];

export const BSM_CRITERIA = [
  "2026년생: 첫만남이용권 첫째 200만원·둘째부터 300만원, 부모급여 0세 월 100만원·1세 월 50만원, 아동수당 지역별 월 10만~12만원.",
  "2027년생: 아이맞이지원금 1,000만·1,200만·1,500만원(우대지역 500만원 추가), 아동기본수당 월 20만원(우대지역 30만원), 집에서 돌보는 0~1세 월 30만원 추가.",
  "어린이집에 다니는 2026년생의 부모급여는 2026년 보육료(0세 58만 4천원, 1세 51만 5천원)를 뺀 금액입니다.",
  "아이맞이지원금은 태어난 달부터 3개월마다 네 번 똑같이 나눠 받는다고 가정했습니다.",
];

export const BSM_FAQ = [
  {
    question: "2027년에 아이를 낳으면 출산지원금 얼마 받나요?",
    answer:
      "첫째를 집에서 돌보면 두 돌까지 약 2,200만원입니다. 아이맞이지원금 1,000만원, 아동기본수당 480만원, 가정보육 추가금 720만원을 더한 금액이며 법안이 통과된다는 전제입니다.",
  },
  {
    question: "2027년 1~6월에 태어나도 새 지원금을 받나요?",
    answer:
      "네, 법안은 2027년 1월 1일 출생아부터 적용합니다. 6월까지는 첫만남이용권·부모급여·아동수당을 먼저 받고, 7월 이후 새 급여와의 차액을 정산받습니다.",
  },
  {
    question: "2026년 12월에 태어난 아이도 새 지원금을 받나요?",
    answer:
      "아니요, 2026년 12월 31일까지 태어난 아이는 기존 제도를 그대로 적용받습니다. 부모급여는 두 돌 전까지, 아동수당은 단계적으로 늘어나는 나이 기준에 따라 계속 받습니다.",
  },
  {
    question: "2027년 부모급여와 아동수당은 얼마인가요?",
    answer:
      "2026년까지 태어난 아이는 부모급여로 0세 월 100만원, 1세 월 50만원을 받습니다. 아동수당은 10세 미만까지 월 10만~12만원이고, 인구감소지역에서 상품권으로 받으면 1만원이 더해집니다.",
  },
  {
    question: "어린이집에 보내면 지원금이 줄어드나요?",
    answer:
      "2026년생은 부모급여에서 보육료를 뺀 금액만 현금으로 받습니다. 2026년 단가로 0세는 월 41만 6천원이고 1세는 없습니다. 2027년생은 가정보육 추가금 월 30만원만 빠집니다.",
  },
  {
    question: "첫째·둘째·셋째 지원금은 얼마나 다른가요?",
    answer:
      "2027년생 아이맞이지원금은 첫째 1,000만원, 둘째 1,200만원, 셋째부터 1,500만원입니다. 2026년생 첫만남이용권은 첫째 200만원, 둘째부터 300만원이고 월 급여는 출생순위와 관계없이 같습니다.",
  },
  {
    question: "출산지원금은 따로 신청해야 하나요?",
    answer:
      "2027년 1월 21일 이후 태어난 아이는 아동수당·부모급여·첫만남이용권을 따로 신청하지 않아도 되도록 법이 바뀝니다. 그 전에 태어났다면 출생 후 60일 안에 신청해야 태어난 달부터 받습니다. 시·군·구 지원금은 별도로 신청하세요.",
  },
  {
    question: "육아휴직 급여나 지자체 출산지원금도 포함되나요?",
    answer:
      "아니요, 이 계산은 정부가 아이에게 주는 현금과 바우처만 더합니다. 육아휴직 급여는 육아휴직 계산기에서, 지자체 지원금은 지역별 비교 리포트에서 확인하세요.",
  },
];

export const BSM_REFERENCE_LINKS = [
  { title: "2027년 예산 확정: 1월 1일 출생아부터 소급 지원", source: "보건복지부", href: "https://m.korea.kr/briefing/pressReleaseView.do?newsId=156792116" },
  { title: "아이맞이지원금·아동기본수당 금액 발표", source: "보건복지부", href: SOURCES["mohw-2026-08-28"].url },
  { title: "법안 진행 상황과 상반기 출생아 정산", source: "베이비뉴스", href: "https://www.ibabynews.com/news/articleView.html?idxno=159194" },
  { title: "2027년 1월 21일부터 신청 절차 폐지", source: "제주교통복지신문", href: "https://www.jejutwn.com/news/article.html?no=465259" },
  { title: "2026년 연령별 보육료", source: "법제처", href: SOURCES["easylaw-daycare"].url },
];

export const BSM_RELATED_LINKS = [
  { href: "/reports/birth-support-by-region-2026/", label: "2026 지역별 출산지원금 비교" },
  { href: "/reports/childbirth-benefits-changes-2027/", label: "2027 부모급여·아동수당 변경 정리" },
  { href: "/tools/parental-leave-pay/", label: "육아휴직 급여 계산기" },
  { href: "/tools/pregnancy-birth-cost/", label: "임신 출산 비용 계산기" },
  { href: "/tools/postnatal-care-cost/", label: "산후도우미 비용 계산기" },
];
