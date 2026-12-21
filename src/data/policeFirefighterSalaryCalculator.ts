// ============================================================
// 경찰·소방 계급 호봉 실수령액 계산기
// 기본급: 공무원보수규정 별표 10 (2026.1.2 개정) — 경찰·소방 공통
// 봉급표·직급보조비: policeFirePayTable2026.ts, 월급 계산: police-fire-pay-2026-core.js
// ============================================================

import { JOB_GRADE_SUPPORT, POLICE_FIRE_BASE_2026, POLICE_FIRE_GRADES } from "./policeFirePayTable2026.ts";

export interface PfRankStep {
  step: number;
  monthlyBase: number;
}

export interface PfRank {
  id: string;
  policeLabel: string;
  fireLabel: string;
  equiv: string;
  representativeStep: number;
  maxStep: number;
  steps: PfRankStep[];
}

export interface PfShiftPattern {
  id: string;
  label: string;
  description: string;
  monthlyExtra: number;
}

export interface PfInput {
  org: "police" | "fire";
  rankId: string;
  step: number;
  hasSpouse: boolean;
  childCount: number;
  shiftPatternId: string;
}

export interface PfPreset {
  id: string;
  label: string;
  description: string;
  input: PfInput;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
}

/** 상당 직급, 호봉 수, 봉급표 */
const rankTable = (rank: number) => ({
  equiv: POLICE_FIRE_GRADES[rank].equiv,
  maxStep: POLICE_FIRE_BASE_2026[rank].length,
  steps: POLICE_FIRE_BASE_2026[rank].map((monthlyBase, index) => ({ step: index + 1, monthlyBase })),
});

// ── Meta ──────────────────────────────────────────────────────
export const PF_META = {
  title: "경찰·소방 호봉 실수령액 계산기",
  seoTitle: "경찰 소방 호봉 계산기 - 계급별 월급·실수령액 2026",
  seoDescription:
    "경찰·소방 계급과 호봉을 입력하면 2026년 공식 봉급표로 월급과 세후 실수령액, 연봉을 바로 계산합니다. 가족수당과 교대근무 수당 반영, 주변 호봉 비교 포함.",
  dataNote:
    "봉급은 인사혁신처 2026년 봉급표(공무원보수규정 별표 10)의 공식 금액입니다. 세후 실수령액은 공무원연금·건강보험·본인 1인 소득세를 뺀 추정치입니다.",
} as const;

// ── 공통 수당 상수 ────────────────────────────────────────────
export const PF_ALLOWANCES = {
  spouseAllowance: 40_000,
  childAllowance: 20_000,
} as const;

export const PF_JOB_GRADE_SUPPORT = JOB_GRADE_SUPPORT;

// ── 계급 데이터 (경찰·소방 공통 봉급표) ─────────────────────────
export const PF_RANKS: PfRank[] = [
  {
    id: "rank-09",
    policeLabel: "순경",
    fireLabel: "소방사",
    representativeStep: 7,
    ...rankTable(0),
  },
  {
    id: "rank-08",
    policeLabel: "경장",
    fireLabel: "소방교",
    representativeStep: 7,
    ...rankTable(1),
  },
  {
    id: "rank-07",
    policeLabel: "경사",
    fireLabel: "소방장",
    representativeStep: 8,
    ...rankTable(2),
  },
  {
    id: "rank-06",
    policeLabel: "경위",
    fireLabel: "소방위",
    representativeStep: 8,
    ...rankTable(3),
  },
  {
    id: "rank-05",
    policeLabel: "경감",
    fireLabel: "소방경",
    representativeStep: 9,
    ...rankTable(4),
  },
  {
    id: "rank-04",
    policeLabel: "경정",
    fireLabel: "소방령",
    representativeStep: 8,
    ...rankTable(5),
  },
  {
    id: "rank-03",
    policeLabel: "총경",
    fireLabel: "소방정",
    representativeStep: 7,
    ...rankTable(6),
  },
  {
    id: "rank-02",
    policeLabel: "경무관",
    fireLabel: "소방준감",
    representativeStep: 5,
    ...rankTable(7),
  },
  {
    id: "rank-01",
    policeLabel: "치안감",
    fireLabel: "소방감",
    representativeStep: 4,
    ...rankTable(8),
  },
  {
    id: "rank-vm",
    policeLabel: "치안정감",
    fireLabel: "소방정감",
    representativeStep: 3,
    ...rankTable(9),
  },
];

// ── 소방 교대근무 패턴 ───────────────────────────────────────
export const PF_SHIFT_PATTERNS: PfShiftPattern[] = [
  {
    id: "three-shift",
    label: "3교대 (24시간 근무/48시간 휴무)",
    description: "야간·시간외 수당 포함 추정 월 45만원 추가",
    monthlyExtra: 450_000,
  },
  {
    id: "two-shift",
    label: "2교대 (근무지·보직별 상이)",
    description: "야간·시간외 수당 포함 추정 월 32.5만원 추가",
    monthlyExtra: 325_000,
  },
  {
    id: "admin",
    label: "행정직 (주간 근무)",
    description: "교대수당 없음",
    monthlyExtra: 0,
  },
];

// ── 기본 입력값 ──────────────────────────────────────────────
export const PF_DEFAULT_INPUT: PfInput = {
  org: "police",
  rankId: "rank-09",
  step: 1,
  hasSpouse: false,
  childCount: 0,
  shiftPatternId: "three-shift",
};

// ── 프리셋 ──────────────────────────────────────────────────
export const PF_PRESETS: PfPreset[] = [
  {
    id: "police-new",
    label: "순경 신규 임용",
    description: "경찰 순경 1호봉, 미혼",
    input: { org: "police", rankId: "rank-09", step: 1, hasSpouse: false, childCount: 0, shiftPatternId: "three-shift" },
  },
  {
    id: "fire-3shift",
    label: "소방사 3교대 5년차",
    description: "소방 소방사 6호봉, 3교대",
    input: { org: "fire", rankId: "rank-09", step: 6, hasSpouse: false, childCount: 0, shiftPatternId: "three-shift" },
  },
  {
    id: "police-sergeant",
    label: "경사 대표 호봉",
    description: "경찰 경사 8호봉, 배우자 + 자녀 1명",
    input: { org: "police", rankId: "rank-07", step: 8, hasSpouse: true, childCount: 1, shiftPatternId: "three-shift" },
  },
  {
    id: "fire-inspector",
    label: "소방위 대표 호봉",
    description: "소방 소방위 8호봉, 2교대, 배우자 + 자녀 1명",
    input: { org: "fire", rankId: "rank-06", step: 8, hasSpouse: true, childCount: 1, shiftPatternId: "two-shift" },
  },
  {
    id: "police-chief-inspector",
    label: "경감 대표 호봉",
    description: "경찰 경감 9호봉, 배우자 + 자녀 2명",
    input: { org: "police", rankId: "rank-05", step: 9, hasSpouse: true, childCount: 2, shiftPatternId: "admin" },
  },
];

// ── FAQ ──────────────────────────────────────────────────────
export const PF_FAQ: FaqItem[] = [
  {
    question: "경찰과 소방의 기본급은 같나요?",
    answer:
      "네. 경찰과 소방 모두 공무원보수규정 별표 10을 동일하게 적용받습니다. 같은 계급 상당·호봉이라면 기본급은 완전히 같으며, 차이는 소방의 교대근무수당(야간·시간외 포함)에서 주로 발생합니다.",
  },
  {
    question: "순경/소방사 1호봉 실수령액은 얼마인가요?",
    answer:
      "2026년 기준 1호봉 기본급은 2,133,000원입니다. 직급보조비(17.5만원)·정액급식비(16만원)·위험근무수당(8만원)·정근수당 가산금(3만원)을 더하면 세전 257만 8,000원이고, 연금·건강보험·소득세를 빼면 약 223만원입니다. 소방 3교대라면 교대수당이 추가되어 더 높아집니다.",
  },
  {
    question: "소방 교대근무수당은 얼마나 되나요?",
    answer:
      "3교대(24시간 근무/48시간 휴무)는 야간·시간외 수당을 포함해 월 약 30~60만원, 2교대는 약 20~45만원이 추가되는 것으로 추정됩니다. 이 계산기에서는 각각 45만원, 32.5만원을 대표값으로 사용합니다. 행정직 보직은 교대수당이 없습니다.",
  },
  {
    question: "정근수당가산금·정근수당은 어떻게 반영되나요?",
    answer:
      "정근수당은 근무연수에 따라 봉급의 10~50%를 1월과 7월에 지급하며 연봉에 포함됩니다. 정근수당 가산금은 근무연수에 따라 매달 3만~13만원이 나오며 월급에 포함됩니다. 이 계산기는 호봉에서 1을 뺀 햇수를 근무연수로 봅니다.",
  },
  {
    question: "계급이 올라가면 실수령액은 얼마나 늘어나나요?",
    answer:
      "계급이 오르면 기본급뿐 아니라 직급보조비도 함께 상승합니다. 예를 들어 10호봉 봉급은 순경 268만 900원, 경위 349만 700원으로 81만원가량 차이 나고, 직급보조비는 17.5만원에서 18.5만원으로 1만원 늘어납니다. 승진하면 호봉은 1호봉 내려갑니다.",
  },
];

// ── 관련 링크 ────────────────────────────────────────────────
export const PF_RELATED_LINKS: RelatedLink[] = [
  { href: "/reports/police-salary-2026/", label: "경찰관 계급별 연봉 2026" },
  { href: "/reports/firefighter-salary-2026/", label: "소방관 계급별 연봉 2026" },
  { href: "/tools/public-servant-salary-calculator/", label: "공무원 호봉 실수령액 계산기" },
  { href: "/tools/teacher-salary-calculator/", label: "교사 호봉 실수령액 계산기" },
  { href: "/tools/salary-tier/", label: "연봉 티어 계산기" },
  { href: "/tools/salary/", label: "연봉 실수령 계산기" },
];
