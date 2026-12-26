// ============================================================
// 대학교수 연봉 계산기 2026
// 평균값은 professorSalary2026.ts(2021년 교육부 자료)를 그대로 쓴다.
// 연차별 연봉이나 대학 등급별 범위는 공개 통계가 없어 추정하지 않는다.
// ============================================================

import { PF_NATIONWIDE, PROFESSOR_RANKS, SCHOOL_GROUPS, type ProfessorRank, type SchoolGroupId } from "./professorSalary2026";

export type CalculatorMode = "fulltime" | "adjunct";
export type SchoolTypeId = "all" | SchoolGroupId;

export interface PscInput {
  mode: CalculatorMode;
  typeId: SchoolTypeId;
  rank: ProfessorRank;
  /** 내 연봉(원). 0이면 입력하지 않은 것으로 본다. */
  mySalary: number;
  perHour: number;
  hoursPerWeek: number;
  weeksPerSemester: number;
  semestersPerYear: number;
}

export interface PscPreset {
  id: string;
  label: string;
  summary: string;
  input: Partial<PscInput>;
}

// ── 메타 ──────────────────────────────────────────
export const PSC_META = {
  slug: "professor-salary-calculator-2026",
  title: "대학교수 연봉 계산기 2026",
  seoTitle: "대학교수 연봉 계산기 2026 | 내 연봉과 평균 차이 바로 계산",
  seoDescription:
    "대학 구분과 직급, 내 연봉을 입력하면 교수 평균보다 얼마나 많고 적은지 바로 계산. 국공립·사립, 서울·비수도권 비교표와 시간강사 강의료 계산 포함.",
  dataNote:
    "평균 연봉은 교육부의 2021년 4년제 일반대 교원 급여 자료를 교수신문이 집계한 금액입니다. 세전이며 각종 수당과 급여 성격의 연구비가 들어 있습니다. 이보다 새로운 직급별 전국 평균은 찾지 못했습니다.",
  updatedAt: "2026-12-26",
};

export const PSC_TYPES: { id: SchoolTypeId; label: string; averages: Record<ProfessorRank, number> }[] = [
  { id: "all", label: "전국 평균", averages: PF_NATIONWIDE },
  ...SCHOOL_GROUPS,
];

export const PSC_RANKS = PROFESSOR_RANKS;

// ── 기본 입력값 ──────────────────────────────────────
export const PSC_DEFAULT_INPUT: PscInput = {
  mode: "fulltime",
  typeId: "all",
  rank: "조교수",
  mySalary: 0,
  perHour: 60_000,
  hoursPerWeek: 6,
  weeksPerSemester: 15,
  semestersPerYear: 2,
};

// ── 프리셋 ────────────────────────────────────────────
export const PSC_PRESETS: PscPreset[] = [
  { id: "all-assistant", label: "전국 조교수", summary: "4년제 일반대 전체 평균", input: { typeId: "all", rank: "조교수" } },
  { id: "national-assistant", label: "국공립 조교수", summary: "사립 조교수보다 높은 편", input: { typeId: "national", rank: "조교수" } },
  { id: "private-full", label: "사립 정교수", summary: "국공립 정교수보다 높은 편", input: { typeId: "private", rank: "정교수" } },
  { id: "seoul-full", label: "서울 정교수", summary: "서울에 있는 대학 평균", input: { typeId: "seoul", rank: "정교수" } },
  { id: "adjunct", label: "시간강사 주 6시간", summary: "시간당 6만 원, 두 학기", input: { mode: "adjunct" } },
];

// ── FAQ ──────────────────────────────────────────────
export const PSC_FAQ: { question: string; answer: string }[] = [
  {
    question: "2026년 교수 평균 연봉인가요?",
    answer:
      "아닙니다. 2021년 4월 기준 평균입니다. 4년제 대학의 직급별 전국 평균은 이보다 새로운 공개 자료를 찾지 못했습니다. 그동안 봉급이 올랐을 수 있으니 지금 연봉과 비교할 때는 이 점을 함께 봐야 합니다.",
  },
  {
    question: "연차별 연봉은 왜 계산하지 않나요?",
    answer:
      "연차별 교수 연봉을 모은 전국 통계를 찾지 못했기 때문입니다. 짐작한 범위를 연차로 나누면 실제와 크게 다를 수 있어 직급별 평균만 씁니다. 국립대학 교원의 호봉별 봉급은 교수 연봉 리포트의 2026년 봉급표에서 볼 수 있습니다.",
  },
  {
    question: "내 연봉에는 무엇을 넣어야 하나요?",
    answer:
      "세금을 떼기 전 1년 동안 받는 급여를 넣으세요. 평균에 각종 수당과 급여 성격의 연구비가 들어 있으므로 같은 기준으로 넣어야 비교가 맞습니다. 과제를 수행하는 데 쓰는 연구과제비는 넣지 않습니다.",
  },
  {
    question: "세후 월급은 왜 나오지 않나요?",
    answer:
      "교수는 공무원연금이나 사학연금에 가입해 일반 직장인과 내는 연금 보험료가 다릅니다. 연금 부담과 부양가족에 따라 세후 금액이 달라져 이 계산기는 세전 금액만 보여드립니다.",
  },
  {
    question: "시간강사 강의료는 얼마로 넣으면 되나요?",
    answer:
      "계약서에 적힌 시간당 강의료를 넣는 것이 가장 정확합니다. 이대학보가 대학알리미를 인용한 2024년 금액은 국립대가 9만~10만 원대, 서울 사립대가 5만~6만 원대입니다. 기본값 6만 원은 계산을 보여드리기 위한 예시입니다.",
  },
  {
    question: "방학 중 임금도 계산에 들어가나요?",
    answer:
      "들어가지 않습니다. 시간당 강의료에 주당 시간, 학기당 주 수, 학기 수를 곱한 금액입니다. 방학 중 임금과 퇴직금, 주휴수당은 계약과 대학에 따라 달라 따로 확인해야 합니다.",
  },
];

// ── 내부 링크 ─────────────────────────────────────────
export const PSC_RELATED_LINKS: { href: string; label: string; description: string }[] = [
  { href: "/reports/professor-salary-2026/", label: "대학교수 연봉 2026 리포트", description: "6개 대학 평균과 2026년 국립대학 교원 봉급표를 봅니다." },
  { href: "/reports/teacher-salary-2026/", label: "교사 연봉·호봉 완전 정리 2026", description: "초중고 교사의 호봉별 월급을 봅니다." },
  { href: "/reports/doctor-salary-2026/", label: "의사 연봉 완전 비교 2026", description: "전문직 연봉을 비교합니다." },
  { href: "/tools/doctor-salary-calculator/", label: "의사 연봉·실수령 계산기", description: "의사 연봉과 세후 금액을 계산합니다." },
  { href: "/reports/public-servant-salary-2026/", label: "공무원 9급 연봉 2026", description: "일반직 공무원의 봉급표를 봅니다." },
];

// ── SEO 텍스트 ────────────────────────────────────────
export const PSC_SEO_CONTENT = {
  introTitle: "내 연봉은 교수 평균과 얼마나 다를까",
  intro: [
    "이 계산기는 대학 구분과 직급을 고르면 해당하는 교수들의 평균 연봉을 보여주고, 내 연봉을 넣으면 평균과의 차이를 계산합니다. 평균은 2021년 4월 기준 교육부 자료로, 4년제 일반대 180곳의 급여를 교수신문이 집계한 금액입니다. 전국 평균은 정교수 1억 2,014만 원, 부교수 8,805만 원, 조교수 5,930만 원입니다. 세금을 떼기 전이며 각종 수당과 급여 성격의 연구비가 들어 있습니다.",
    "같은 직급이라도 대학 구분에 따라 순서가 바뀝니다. 조교수는 국공립이 7,816만 원으로 사립 5,557만 원보다 많고, 정교수는 사립이 1억 2,268만 원으로 국공립 1억 1,442만 원보다 많습니다. 서울 정교수 평균은 1억 3,862만 원으로 비수도권보다 2,711만 원 높습니다. 비교표에서 선택한 구분과 나머지 구분의 차이를 한 번에 볼 수 있습니다.",
    "연차별 예상 연봉은 계산하지 않습니다. 연차에 따른 교수 연봉을 모은 전국 통계를 찾지 못했고, 짐작한 범위를 나눠 보여드리면 실제와 크게 다를 수 있기 때문입니다. 평균은 2021년 금액이라 지금 받는 연봉과 비교하면 그동안의 인상분만큼 내 연봉이 높아 보일 수 있습니다. 임용이나 이직을 준비한다면 지원하는 대학의 보수 규정과 계약서를 함께 확인하세요.",
    "시간강사는 연봉이 아니라 시간당 강의료로 받기 때문에 따로 계산합니다. 시간당 강의료에 주당 강의 시간, 학기당 주 수, 학기 수를 곱합니다. 예를 들어 시간당 6만 원으로 주 6시간씩 15주, 두 학기를 강의하면 1,080만 원입니다. 방학 중 임금과 퇴직금, 주휴수당은 계약에 따라 달라 넣지 않았습니다. 계약서에 적힌 시간당 금액과 실제 강의 주 수로 바꿔 넣으면 더 정확합니다.",
  ],
  inputPoints: [
    "대학 구분은 전국, 국공립, 사립, 서울, 수도권 전체, 비수도권 가운데 고릅니다.",
    "내 연봉은 세전 금액을 만 원 단위로 넣습니다. 비워두면 평균만 보여드립니다.",
    "시간강사는 시간당 강의료, 주당 시간, 학기당 주 수, 학기 수를 넣습니다.",
  ],
  criteria: [
    "평균 연봉: 교육부 2021년 자료, 4년제 일반대 180곳, 2021년 4월 1일 기준",
    "세전 금액이며 각종 수당과 급여 성격의 연구비 포함",
    "월 환산은 평균 연봉을 12로 나눈 금액으로, 실제 월급과 다를 수 있음",
    "시간강사 계산에는 방학 중 임금, 퇴직금, 주휴수당 미포함",
  ],
};

// ── 클라이언트 스크립트에 주입할 설정 객체 ──────────────
export const PSC_CLIENT_CONFIG = {
  types: PSC_TYPES,
  ranks: PSC_RANKS,
  presets: PSC_PRESETS,
  defaultInput: PSC_DEFAULT_INPUT,
};
