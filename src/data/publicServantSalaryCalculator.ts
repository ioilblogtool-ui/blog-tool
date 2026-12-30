// 공무원 호봉 실수령액 계산기 (9급/8급/7급)
// 봉급표: publicServantSalary2026.ts, 월급 계산: public-servant-pay-2026-core.js
import { SERVANT_2027_ANSWER } from "./publicPay2027";
import { PSS_ENTRY_NET_MAN, PSS_GRADES } from "./publicServantSalary2026";

export interface PscStepRow {
  step: number;
  monthlyBase: number;
}

export interface PscGrade {
  id: "9" | "8" | "7";
  label: string;
  jobGradeSupport: number;
  maxStep: number;
  steps: PscStepRow[];
}

export interface PscInput {
  grade: "9" | "8" | "7";
  step: number;
  hasSpouse: boolean;
  childCount: number;
}

export interface PscPreset {
  id: string;
  label: string;
  description: string;
  input: PscInput;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
}

// ── Meta ──────────────────────────────────────────────────────
export const PSC_META = {
  title: "공무원 호봉 실수령액 계산기",
  seoTitle: "공무원 호봉 계산기 - 9급·8급·7급 월급·실수령액 2026",
  seoDescription:
    "9급·8급·7급 호봉과 가족 수를 입력하면 2026년 공식 봉급표로 월급과 세후 실수령액, 연봉을 바로 계산합니다. 자녀수당과 정근수당, 명절휴가비 반영 포함.",
  dataNote:
    "봉급은 인사혁신처 2026년 봉급표(공무원보수규정 별표 3)의 공식 금액입니다. 세후 실수령액은 공무원연금·건강보험·본인 1인 소득세를 뺀 추정치입니다.",
} as const;

// ── 직급별 호봉표 ────────────────────────────────────────────
export const PSC_GRADES: PscGrade[] = PSS_GRADES.map((g) => ({
  id: g.id,
  label: g.name,
  jobGradeSupport: g.jobGradeSupport,
  maxStep: g.maxHobong,
  steps: g.hobong.map(({ no, monthlyBase }) => ({ step: no, monthlyBase })),
}));

// ── 기본 입력값 ──────────────────────────────────────────────
export const PSC_DEFAULT_INPUT: PscInput = {
  grade: "9",
  step: 1,
  hasSpouse: false,
  childCount: 0,
};

// ── 프리셋 ──────────────────────────────────────────────────
export const PSC_PRESETS: PscPreset[] = [
  {
    id: "new-9",
    label: "9급 신규 임용",
    description: "9급 1호봉, 미혼",
    input: { grade: "9", step: 1, hasSpouse: false, childCount: 0 },
  },
  {
    id: "9-5year",
    label: "9급 5년차",
    description: "9급 6호봉, 미혼",
    input: { grade: "9", step: 6, hasSpouse: false, childCount: 0 },
  },
  {
    id: "8-10year",
    label: "8급 10년차",
    description: "8급 11호봉, 배우자 + 자녀 1명",
    input: { grade: "8", step: 11, hasSpouse: true, childCount: 1 },
  },
  {
    id: "7-15year",
    label: "7급 15년차",
    description: "7급 16호봉, 배우자 + 자녀 2명",
    input: { grade: "7", step: 16, hasSpouse: true, childCount: 2 },
  },
  {
    id: "7-30step",
    label: "7급 30호봉",
    description: "7급 30호봉, 배우자 + 자녀 1명",
    input: { grade: "7", step: 30, hasSpouse: true, childCount: 1 },
  },
];

// ── FAQ ──────────────────────────────────────────────────────
export const PSC_FAQ: FaqItem[] = [
  {
    question: "9급 1호봉 실수령액은 얼마인가요?",
    answer:
      `2026년 9급 1호봉 봉급은 2,133,000원입니다. 직급보조비(17만 5천원)·정액급식비(16만원)·정근수당 가산금(3만원)을 더하고 연금·건강보험·세금을 빼면 약 ${PSS_ENTRY_NET_MAN}만원입니다. 가족수당이 있으면 더 늘어납니다.`,
  },
  {
    question: "2027년 공무원 월급은 얼마나 오르나요?",
    answer: SERVANT_2027_ANSWER,
  },
  {
    question: "8급·7급 봉급표는 9급과 다른가요?",
    answer:
      "네. 직급마다 봉급표가 다르고 직급보조비도 9급·8급은 17만 5천원, 7급은 18만원입니다. 이 계산기는 세 직급 모두 인사혁신처 공식 봉급표의 1~31호봉을 씁니다.",
  },
  {
    question: "가족수당은 어떻게 계산되나요?",
    answer:
      "배우자는 월 4만원, 자녀는 첫째 5만원, 둘째 8만원, 셋째부터 한 명에 12만원입니다. 배우자와 자녀 2명이면 월 17만원입니다. 부양가족으로 등록돼 있어야 받습니다.",
  },
  {
    question: "정근수당 가산금은 누가 받나요?",
    answer:
      "모든 공무원이 근무연수에 따라 매달 받습니다. 5년 미만 3만원, 5년 5만원, 10년 6만원, 15년 8만원, 20년 11만원, 25년부터 13만원입니다. 이 계산기는 근무연수를 호봉에서 1을 뺀 햇수로 봅니다.",
  },
  {
    question: "연봉에 포함된 명절휴가비와 정근수당은 무엇인가요?",
    answer:
      "명절휴가비는 설과 추석에 봉급의 60%씩 나옵니다. 정근수당은 1월과 7월에 봉급의 10~50%씩 나오며 10년부터 50%입니다. 두 항목 모두 연봉 계산에 들어 있습니다.",
  },
];

// ── 관련 링크 ────────────────────────────────────────────────
export const PSC_RELATED_LINKS: RelatedLink[] = [
  { href: "/reports/public-servant-salary-2026/", label: "공무원 9급 연봉·실수령액 가이드 2026" },
  { href: "/tools/teacher-salary-calculator/", label: "교사 호봉 실수령액 계산기" },
  { href: "/tools/salary-tier/", label: "연봉 티어 계산기" },
  { href: "/tools/salary/", label: "연봉 실수령 계산기" },
  { href: "/reports/police-salary-2026/", label: "경찰관 계급별 연봉 2026" },
  { href: "/reports/firefighter-salary-2026/", label: "소방관 계급별 연봉 2026" },
];
