// ============================================================
// 교사 호봉 실수령액 계산기
// 기본급/세후 추정 데이터는 teacherSalary2026 리포트와 동일한
// 2026년 인사혁신처 교원 봉급표 기준을 재사용한다.
// ============================================================

import { TEACHER_2027_ANSWER } from "./publicPay2027.ts";
import { TEACHER_PAY_STEPS } from "./teacherPayTable2026.ts";

export interface TeacherCalcStep {
  step: number;
  monthlyBase: number;
  annualGross: number;
  monthlyNetEstimate: number;
}

export interface TeacherCalcInput {
  step: number;
  classTeacher: boolean;
  position: boolean;
  specialEducation: boolean;
  careerUnder5: boolean;
  fixedTerm: boolean;
}

export interface TeacherCalcPreset {
  id: string;
  label: string;
  description: string;
  input: Partial<TeacherCalcInput>;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
}

export const TSC_META = {
  title: "교사 호봉 실수령액 계산기",
  seoTitle: "교사 월급 계산기 2026 | 호봉별 세후 실수령액 바로 계산",
  seoDescription:
    "호봉과 담임·보직 여부를 입력하면 2026년 봉급표 기준 교사 월급과 세후 실수령액, 연봉을 바로 계산. 기간제교사의 국민연금·고용보험 공제와 명절휴가비 반영 포함.",
  dataNote:
    "기본급은 인사혁신처 2026년 「유치원·초등학교·중학교·고등학교 교원 등의 봉급표」 기준입니다. 세후 실수령액은 부양가족 없음 기준 추정치입니다. 정규 교사는 공무원연금 기여금 9%, 기간제교사는 국민연금과 고용보험을 뺍니다. 교원연구비는 교육부훈령(국립학교) 금액이라 공립은 교육청마다 다를 수 있습니다.",
};

// ─── 호봉표 (1~40호봉) — 교사 리포트와 같은 공용 표 ───
export const TSC_STEPS: TeacherCalcStep[] = TEACHER_PAY_STEPS;

// ─── 수당 (공무원수당규정 기준, 월 금액) ───
export const TSC_ALLOWANCES = {
  dutyAllowance: 250_000, // 교직수당 (전 교사 공통)
  mealAllowance: 160_000, // 정액급식비
  // 교원연구비: 교육부훈령 제437호 별표 1 (국립학교 기준, 공립은 교육청별로 다를 수 있음)
  researchAllowanceJunior: 75_000, // 경력 5년 미만
  researchAllowanceSenior: 60_000, // 경력 5년 이상, 보직교사
  classTeacherAllowance: 200_000, // 담임수당
  positionAllowance: 150_000, // 보직수당 (교무·연구·학생부장 등)
  specialEducationAllowance: 120_000, // 특수교사 수당
  holidayBonusRate: 0.6, // 명절휴가비 = 본봉 × 0.6 × 2회
};

export const TSC_DEFAULT_INPUT: TeacherCalcInput = {
  step: 9,
  classTeacher: true,
  position: false,
  specialEducation: false,
  careerUnder5: true,
  fixedTerm: false,
};

export const TSC_PRESETS: TeacherCalcPreset[] = [
  {
    id: "new-elementary",
    label: "신입 초등교사 (9호봉)",
    description: "교대 졸업 후 첫 발령, 담임 배정 기준",
    input: { step: 9, classTeacher: true, position: false, specialEducation: false, careerUnder5: true, fixedTerm: false },
  },
  {
    id: "new-secondary",
    label: "신입 중·고 교사 (9호봉)",
    description: "사범대 졸업 후 첫 발령, 비담임 기준",
    input: { step: 9, classTeacher: false, position: false, specialEducation: false, careerUnder5: true, fixedTerm: false },
  },
  {
    id: "mid-career",
    label: "10년차 교사 (19호봉)",
    description: "매년 1호봉 승급 가정, 담임 포함",
    input: { step: 19, classTeacher: true, position: false, specialEducation: false, careerUnder5: false, fixedTerm: false },
  },
  {
    id: "head-teacher",
    label: "부장교사 (21호봉)",
    description: "보직(부장) 수당 포함 기준",
    input: { step: 21, classTeacher: false, position: true, specialEducation: false, careerUnder5: false, fixedTerm: false },
  },
  {
    id: "senior-teacher",
    label: "30호봉 교사",
    description: "20년 이상 재직, 담임 미포함 기준",
    input: { step: 30, classTeacher: false, position: false, specialEducation: false, careerUnder5: false, fixedTerm: false },
  },
  {
    id: "fixed-term",
    label: "기간제교사 (8호봉)",
    description: "경력 인정 없이 시작, 국민연금·고용보험 공제",
    input: { step: 8, classTeacher: true, position: false, specialEducation: false, careerUnder5: true, fixedTerm: true },
  },
];

export const TSC_FAQ: FaqItem[] = [
  {
    question: "초등교사와 고등학교 교사 호봉 계산 방식이 다른가요?",
    answer:
      "아닙니다. 인사혁신처 「교원 봉급표」는 초·중·고 구분 없이 단일 표를 적용합니다. 같은 호봉이면 기본급은 완전히 동일하며, 담임·보직 수당 차이만 실수령액에 반영됩니다.",
  },
  {
    question: "임용 첫 해 9호봉 기준 실수령액은 얼마인가요?",
    answer:
      "9호봉 기본급 2,495,600원에 교직수당 25만원, 정액급식비 16만원, 교원연구비 7만 5천원(경력 5년 미만), 담임수당 20만원(담임 시)을 더하면 월 합계는 3,180,600원이며, 공무원연금 기여금 9%와 건강보험·세금을 뺀 세후 실수령은 약 272만원으로 추정됩니다.",
  },
  {
    question: "2027년 교사 월급은 얼마나 오르나요?",
    answer: TEACHER_2027_ANSWER,
  },
  {
    question: "담임을 맡으면 1년에 얼마나 더 받나요?",
    answer:
      "담임수당은 월 200,000원으로, 세전 기준 연 240만원이 추가됩니다. 초등교사는 대부분 담임을 맡기 때문에 비담임 교사보다 이 금액만큼 고정적으로 더 받게 됩니다.",
  },
  {
    question: "기간제교사도 같은 방식으로 계산되나요?",
    answer:
      "봉급표는 같지만 떼는 돈이 다릅니다. 기간제교사는 공무원연금 9% 대신 국민연금 4.75%와 고용보험 0.9%를 냅니다. 기간제교사 칸을 켜면 이 기준으로 계산합니다. 8호봉 담임, 경력 5년 미만이면 세후 약 279만원으로 추정되고, 같은 조건의 정규 교사는 약 271만원입니다. 매달 덜 떼는 대신 나중에 받는 연금 제도가 다릅니다.",
  },
  {
    question: "명절휴가비는 왜 연봉에 포함되나요?",
    answer:
      "명절휴가비(설·추석 연 2회, 본봉의 60%씩)는 공무원수당규정상 정기적으로 지급되는 항목이라 연봉 계산에 포함했습니다. 실제 지급 시점은 명절 시기에 맞춰 별도로 지급됩니다.",
  },
];

export const TSC_RELATED_LINKS: RelatedLink[] = [
  { href: "/reports/teacher-salary-2026/", label: "교사 월급표 2026 리포트" },
  { href: "/tools/salary-tier/", label: "연봉 티어 계산기" },
  { href: "/tools/salary/", label: "연봉 실수령액 계산기" },
  { href: "/reports/police-salary-2026/", label: "경찰 월급표 2026" },
  { href: "/reports/firefighter-salary-2026/", label: "소방관 월급표 2026" },
  { href: "/reports/nurse-salary-2026/", label: "간호사 연봉 2026" },
];
