// ============================================================
// 학교 선생님 연봉·호봉 완전 정리 2026
// 기본급: 인사혁신처 2026년 「유치원·초등학교·중학교·고등학교 교원 등의 봉급표」
// 봉급표·세후 추정식: teacherPayTable2026.ts (공무원연금 9% + 건강보험 + 장기요양 + 소득세, 본인 1인 기준)
// ============================================================

import { TEACHER_2027_ANSWER } from "./publicPay2027.ts";
import { TEACHER_PAY_STEPS, estimateTeacherMonthlyNet } from "./teacherPayTable2026.ts";

export type TeacherStep = {
  step: number;
  monthlyBase: number;
  annualGross: number;
  monthlyNetEstimate: number;
  label?: string;
};

export type SchoolLevel = {
  id: "elementary" | "middle" | "high" | "special" | "fixed_term";
  name: string;
  seoHeading: string;
  entryStep: number;
  entryStepBasis: string;
  qualificationNote: string;
  classTeacherNote: string;
  overtimeNote: string;
  characteristics: string[];
  badge: string;
  estimatedEntryMonthly: [number, number];
  colorVar: string;
};

export type TeacherAllowance = {
  name: string;
  amount: string;
  condition: string;
  basis: string;
  type: "fixed" | "role" | "annual";
};

export type PublicPrivateItem = {
  category: string;
  public: string;
  private: string;
  note?: string;
};

export type WorkloadItem = {
  category: string;
  elementary: string;
  middle: string;
  high: string;
};

export type EntryPath = {
  id: string;
  name: string;
  qualification: string;
  entryStep: number;
  entryStepBasis: string;
  description: string;
};

export type TotalCompRow = {
  label: string;
  annualBase: number;
  estimatedMin: number;
  estimatedMax: number;
  note: string;
};

export type TeacherFAQ = {
  q: string;
  a: string;
};

// ─── Hero KPI ──────────────────────────────────────────────
export const TS_META = {
  title: "초등·중·고 선생님 월급표 2026 | 호봉별 연봉·실수령액",
  description:
    "초등학교·중학교·고등학교 선생님 월급을 1~40호봉 공식 봉급표로 확인하세요. 신규 9호봉 월 249만 5,600원, 10년차 336만 1,200원과 담임수당 포함 세후 실수령액 추정.",
} as const;

export const TS_HERO_STATS = {
  increaseRate2026: "3.5%",
  entryStep: 9,
  entryMonthlyBase: 2_495_600,
  step40MonthlyBase: 6_205_700,
  hobongCount: 40,
} as const;

// ─── 전체 호봉표 (1~40호봉) ──────────────────────────────────
const STEP_LABELS: Record<number, string> = {"5":"5호봉","9":"신입(교대·사범대)","10":"10호봉","14":"14호봉","21":"21호봉","30":"30호봉","40":"40호봉"};

export const TEACHER_STEPS: TeacherStep[] = TEACHER_PAY_STEPS.map((row) => ({ ...row, label: STEP_LABELS[row.step] }));

// 대표 구간 (호봉표 요약 패널용)
export const TEACHER_SUMMARY_STEPS = [5, 9, 10, 14, 21, 30, 40].map(
  (s) => TEACHER_STEPS.find((t) => t.step === s)!,
);

// 초임 세전 월급: 봉급 + 교직수당 25만 + 정액급식비 16만(+ 특수교사 12만) ~ 담임수당 20만 포함
function entryMonthlyRange(step: number, extra = 0): [number, number] {
  const base = TEACHER_STEPS[step - 1].monthlyBase + 250_000 + 160_000 + extra;
  return [base, base + 200_000];
}

// ─── 학교급 비교 ───────────────────────────────────────────
export const SCHOOL_LEVELS: SchoolLevel[] = [
  {
    id: "elementary",
    name: "초등교사",
    seoHeading: "초등학교 교사 연봉",
    entryStep: 9,
    entryStepBasis: "교육대학교 4년 졸업 기준",
    qualificationNote: "초등 정교사 2급 → 시도교육청 임용고시",
    classTeacherNote: "거의 전원 담임 배정",
    overtimeNote: "시간외수당 상대적으로 적음",
    characteristics: ["전 과목 담당", "학부모 소통 비중 높음", "생활지도 중심"],
    badge: "담임 체감 큼",
    estimatedEntryMonthly: entryMonthlyRange(9),
    colorVar: "--ts-color-elementary",
  },
  {
    id: "middle",
    name: "중학교 교사",
    seoHeading: "중학교 교사 월급",
    entryStep: 9,
    entryStepBasis: "사범대 4년 기준 (비사범계 교직이수는 8호봉)",
    qualificationNote: "중등 정교사 2급(표시과목) → 임용고시",
    classTeacherNote: "담임 여부 학교별 배정",
    overtimeNote: "방과후·자율학습 등 발생 가능",
    characteristics: ["표시과목 전담", "시험·평가 비중 높음", "진학지도 시작"],
    badge: "과목 차이 큼",
    estimatedEntryMonthly: entryMonthlyRange(9),
    colorVar: "--ts-color-middle",
  },
  {
    id: "high",
    name: "고등학교 교사",
    seoHeading: "고등학교 교사 월급",
    entryStep: 9,
    entryStepBasis: "사범대 4년 기준",
    qualificationNote: "중등 정교사 2급(표시과목) → 임용고시",
    classTeacherNote: "담임 여부 학교별 배정",
    overtimeNote: "야자 지도·입시 상담 등 시간외수당 증가 가능",
    characteristics: ["내신·수능 연계 높음", "입시 진학 부담 큼", "과목별 편차 큼"],
    badge: "입시 부담 큼",
    estimatedEntryMonthly: entryMonthlyRange(9),
    colorVar: "--ts-color-high",
  },
  {
    id: "special",
    name: "특수교사",
    seoHeading: "특수교사 연봉",
    entryStep: 10,
    entryStepBasis: "특수교육 관련학과 졸업 (+1호봉 가산)",
    qualificationNote: "특수 정교사 2급 → 임용고시",
    classTeacherNote: "소규모 학급 담임",
    overtimeNote: "특수교사 수당 월 12만원 추가",
    characteristics: ["특수학교·특수학급 배치", "+1호봉 가산 적용", "수당 추가 지급"],
    badge: "+1호봉 가산",
    estimatedEntryMonthly: entryMonthlyRange(10, 120_000),
    colorVar: "--ts-color-special",
  },
  {
    id: "fixed_term",
    name: "기간제교사",
    seoHeading: "기간제교사 월급",
    entryStep: 8,
    entryStepBasis: "경력 없음 기준 (경력 인정 시 호봉 조정)",
    qualificationNote: "정교사 자격증(2급 이상) 보유",
    classTeacherNote: "담임 배정 학교별 상이",
    overtimeNote: "시간제는 근무시간 비례 지급",
    characteristics: ["호봉 산정 후 고정급 원칙", "공무원연금 미적용", "계약 만료·갱신 구조"],
    badge: "고정급 원칙",
    estimatedEntryMonthly: entryMonthlyRange(8),
    colorVar: "--ts-color-fixed",
  },
];

// ─── 수당 ──────────────────────────────────────────────────
export const TEACHER_ALLOWANCES: TeacherAllowance[] = [
  // 고정
  { name: "교직수당",    amount: "월 250,000원",    condition: "전 교사 공통",             basis: "공무원수당규정 별표 11",             type: "fixed" },
  { name: "정액급식비",  amount: "월 160,000원",    condition: "전 공무원 공통",            basis: "공무원수당규정 제18조",       type: "fixed" },
  { name: "교원연구비",  amount: "월 60,000~75,000원", condition: "경력 5년 미만 7만 5천원, 5년 이상·보직 6만원 (참고: 국립학교 기준, 교육청별로 다를 수 있음)", basis: "교육부훈령 「교원연구비 지급에 관한 규정」", type: "fixed" },
  // 역할
  { name: "담임수당",    amount: "월 200,000원",    condition: "담임교사 배정 시",          basis: "공무원수당규정 별표 11",             type: "role" },
  { name: "보직수당",    amount: "월 150,000원",    condition: "교무·연구·학생부장 등",      basis: "공무원수당규정 별표 11",             type: "role" },
  { name: "특수교사 수당", amount: "월 120,000원",  condition: "특수학교·특수학급 배치 시",  basis: "공무원수당규정 별표 11",             type: "role" },
  // 연간
  { name: "명절휴가비",  amount: "본봉의 60% (연 2회)", condition: "설·추석",            basis: "공무원수당규정",             type: "annual" },
  { name: "성과상여금",  amount: "S·A·B 등급제 차등",  condition: "연 1회",             basis: "공무원성과급규정",           type: "annual" },
  { name: "정근수당",    amount: "연 2회 (1월·7월)",  condition: "근속 연수 기준 차등",     basis: "공무원수당규정",             type: "annual" },
  { name: "연가보상비",  amount: "미사용 연가 기준",    condition: "해당 연도 미사용 연가 발생 시", basis: "공무원수당규정",         type: "annual" },
];

// ─── 공립 vs 사립 ───────────────────────────────────────────
export const PUBLIC_PRIVATE: PublicPrivateItem[] = [
  { category: "봉급표",     public: "국가 교원 봉급표 (단일)",       private: "동일 봉급표 적용 (원칙)" },
  { category: "연금",       public: "공무원연금",                   private: "사학연금 (수준 유사)" },
  { category: "정년",       public: "62세 보장",                   private: "학교법인 규정에 따라 상이", note: "참고" },
  { category: "복지·수당",  public: "전국 균일",                   private: "학교별 편차 큼",            note: "참고" },
  { category: "안정성",     public: "높음",                       private: "학교 재정에 따라 리스크",    note: "참고" },
  { category: "인사·전보",  public: "5년 단위 순환전보 (교육청)",    private: "동일 학교 장기 근무 가능" },
];

// ─── 업무 강도 비교 ─────────────────────────────────────────
export const WORKLOAD_COMPARISON: WorkloadItem[] = [
  { category: "생활지도",    elementary: "높음",    middle: "중간~높음", high: "중간" },
  { category: "학부모 소통",  elementary: "높음",    middle: "중간",     high: "중간" },
  { category: "시험·평가",   elementary: "중간",    middle: "높음",     high: "매우 높음" },
  { category: "진학상담",    elementary: "낮음",    middle: "중간",     high: "매우 높음" },
  { category: "입시 부담",   elementary: "낮음",    middle: "중간",     high: "높음" },
  { category: "행정 업무",   elementary: "중간~높음", middle: "중간",    high: "중간" },
];

// ─── 진입 경로 ─────────────────────────────────────────────
export const ENTRY_PATHS: EntryPath[] = [
  {
    id: "elementary",
    name: "초등 임용고시",
    qualification: "초등 정교사 2급",
    entryStep: 9,
    entryStepBasis: "교대 4년 졸업",
    description: "전국 17개 시도교육청 별도 시험. 교대 졸업 후 해당 시도교육청 응시.",
  },
  {
    id: "secondary-major",
    name: "중등 임용고시 (사범대)",
    qualification: "중등 정교사 2급 (표시과목)",
    entryStep: 9,
    entryStepBasis: "사범계 4년 졸업",
    description: "표시과목별 인원 선발. 국어·수학·영어·과학 등 과목별 경쟁률 상이.",
  },
  {
    id: "secondary-education",
    name: "중등 임용고시 (교직이수)",
    qualification: "중등 정교사 2급 (비사범계)",
    entryStep: 8,
    entryStepBasis: "비사범계 4년 + 교직과목 이수",
    description: "사범대보다 1호봉 낮게 시작. 교직이수 학점 충족 필요.",
  },
  {
    id: "special",
    name: "특수교사 임용고시",
    qualification: "특수 정교사 2급",
    entryStep: 10,
    entryStepBasis: "특수교육 관련학과 졸업 (+1호봉)",
    description: "특수학교 또는 일반학교 특수학급 배치. 별도 가산 호봉 적용.",
  },
  {
    id: "fixed-term",
    name: "기간제교사",
    qualification: "정교사 자격증 (2급 이상)",
    entryStep: 8,
    entryStepBasis: "경력 없음 기준",
    description: "학교 단위 계약 채용. 공무원연금 미적용, 호봉 산정 후 고정급 원칙.",
  },
];

// ─── 경력별 빠른 답 (첫 화면) ─────────────────────────────
const CLASS_TEACHER_TAXABLE = 450_000; // 교직수당 25만 + 담임수당 20만
const MEAL = 160_000; // 정액급식비 (비과세)

/** 매년 1호봉씩 오른다고 볼 때 경력별 담임교사 월급 */
export const TEACHER_QUICK_ANSWERS = [
  { label: "신규", step: 9 },
  { label: "10년차", step: 19 },
  { label: "20년차", step: 29 },
  { label: "30년차", step: 39 },
].map(({ label, step }) => {
  const monthlyBase = TEACHER_STEPS[step - 1].monthlyBase;
  return {
    label,
    step,
    monthlyBase,
    monthlyGross: monthlyBase + CLASS_TEACHER_TAXABLE + MEAL,
    monthlyNet: estimateTeacherMonthlyNet(monthlyBase + CLASS_TEACHER_TAXABLE, MEAL),
  };
});

// ─── 총보상 패키지 (추정) ─────────────────────────────────
// 최소: 봉급 12개월 + 교직수당·정액급식비 12개월 + 명절휴가비(봉급 60% × 2회)
// 최대: 최소 + 담임수당 20만·보직수당 15만 12개월
function compRow(label: string, step: number): TotalCompRow {
  const { monthlyBase, annualGross } = TEACHER_STEPS[step - 1];
  const estimatedMin = annualGross + (250_000 + MEAL) * 12 + monthlyBase * 1.2;
  return {
    label: `${label} (${step}호봉)`,
    annualBase: annualGross,
    estimatedMin,
    estimatedMax: estimatedMin + (200_000 + 150_000) * 12,
    note: "정근수당·성과상여금·시간외수당 제외",
  };
}

export const TOTAL_COMP: TotalCompRow[] = [
  compRow("신규", 9),
  compRow("10년차", 19),
  compRow("20년차", 29),
  compRow("30년차", 39),
];

// ─── FAQ ──────────────────────────────────────────────────
export const TEACHER_FAQ: TeacherFAQ[] = [
  {
    q: "초등교사와 고등학교 교사 본봉이 정말 같나요?",
    a: "네. 인사혁신처 「교원 봉급표」는 초·중·고 구분 없이 단일 표를 적용합니다. 같은 호봉이면 기본급은 완전히 동일합니다. 체감 차이는 수당 구조(담임·보직)와 업무 환경에서 발생합니다.",
  },
  {
    q: "임용고시 붙으면 첫 달 월급이 얼마예요?",
    a: "교대·사범대 졸업 → 9호봉 시작 기준, 기본급 2,495,600원에 교직수당 250,000원 + 정액급식비 160,000원 + 담임수당 200,000원(담임 시) 합산 시 세전 약 310만원 내외. 공무원연금 기여금 9%와 건강보험·세금을 빼면 실수령은 월 265만원 안팎으로 추정됩니다(부양가족 없음).",
  },
  {
    q: "2027년 교사 월급은 얼마나 오르나요?",
    a: TEACHER_2027_ANSWER,
  },
  {
    q: "10년 버티면 교사 연봉은 얼마나 되나요?",
    a: "9호봉 시작 기준 매년 1호봉씩 상승하면 10년 후 19호봉. 기본급은 월 3,361,200원, 12개월이면 약 4,033만원입니다. 교직수당·정액급식비·명절휴가비를 더하면 약 4,929만원, 담임과 보직까지 맡으면 약 5,349만원으로 추정됩니다. 정근수당과 성과상여금은 제외한 값입니다.",
  },
  {
    q: "기간제교사도 호봉표 적용받나요?",
    a: "원칙적으로 동일한 교원 봉급표를 적용합니다. 경력 없을 경우 통상 8~9호봉 시작. 단, 공무원연금이 적용되지 않고, 시간제 기간제는 정상근무 봉급월액 기준 근무시간 비례로 지급됩니다.",
  },
  {
    q: "담임을 맡으면 월급 차이가 큰가요?",
    a: "담임수당 월 200,000원이 추가됩니다. 연간으로 환산하면 약 240만원 차이. 초등교사는 대부분 담임을 맡기 때문에 중·고교 비담임 교사보다 이 금액만큼 고정적으로 많이 받습니다.",
  },
  {
    q: "사립학교 교사와 공립학교 교사 연봉은 많이 다른가요?",
    a: "봉급표 자체는 공립·사립 동일 기준을 원칙으로 합니다. 다만 일부 사립은 학교 자체 수당을 추가 지급하기도 하며, 연금은 공립(공무원연금)과 사립(사학연금)이 구분됩니다. 안정성은 공립이 일반적으로 높다고 봅니다.",
  },
  {
    q: "1급 정교사(1정)가 되면 월급이 오르나요?",
    a: "1정 자격 자체로 추가되는 수당은 없습니다. 호봉은 1정·2정 여부와 무관하게 매년 근무 경력에 따라 자동으로 승급됩니다. 다만 1정 자격연수는 보통 교사 임용 후 3년차 전후로 이수하며, 보직교사(부장)나 수석교사 임용 자격 요건에 포함되는 경우가 있어 장기적인 보직·승진 경로와 연결됩니다.",
  },
];
