// 2026 공무원 9급·8급·7급 봉급과 실수령액
// 봉급: 인사혁신처 2026년 봉급표, 공무원보수규정 별표 3 (확인일 2026-12-22)
// https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/
// 월급·세후 계산: public-servant-pay-2026-core.js
import { SERVANT_2027_ANSWER } from "./publicPay2027.ts";
import { publicServantPay } from "../../public/scripts/public-servant-pay-2026-core.js";

export interface HobongRow {
  no: number;
  monthlyBase: number;
  /** 직급보조비·정액급식비·정근수당 가산금을 더한 세전 월급 */
  monthlyGross: number;
  monthlyNet: number;
}

export interface GradeData {
  id: "9" | "8" | "7";
  name: string;
  jobGradeSupport: number;  // 직급보조비 (원)
  maxHobong: number;
  hobong: HobongRow[];
}

export interface Allowance {
  name: string;
  amountLabel: string;
  note: string;
  basis: string;
  type: "fixed" | "variable" | "annual";
}

export interface RaiseHistoryItem {
  year: number;
  ratePercent: number;
  noteLabel?: string;
}

export interface CareerMilestone {
  label: string;
  grade: string;
  hobong: number;
  monthlyBase: number;
  monthlyNet: number;
}

export interface CompareItem {
  category: string;
  publicServant: string;
  bigCorp: string;
  smeCorp: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

// ── Meta ──────────────────────────────────────────────────────
export const PSS_META = {
  title: "2026 공무원 봉급표·월급 | 9급 초봉부터 호봉별 실수령액",
  description:
    "2026년 공식 봉급표로 9급·8급·7급의 1호봉부터 31호봉까지 월급과 세후 실수령액을 확인하세요. 직급보조비와 가족수당, 정근수당을 반영한 계산기 포함.",
} as const;

/** 봉급표의 1호봉부터 31호봉까지. 근무연수는 (호봉 - 1)년으로 본다 */
const hobongRows = (support: number, bases: number[]): HobongRow[] =>
  bases.map((monthlyBase, index) => {
    const { monthlyGross, monthlyNet } = publicServantPay({ base: monthlyBase, support, years: index });
    return { no: index + 1, monthlyBase, monthlyGross, monthlyNet };
  });

const grade = (id: GradeData["id"], jobGradeSupport: number, bases: number[]): GradeData => ({
  id,
  name: `${id}급`,
  jobGradeSupport,
  maxHobong: bases.length,
  hobong: hobongRows(jobGradeSupport, bases),
});

export const PSS_GRADES: GradeData[] = [
  grade("9", 175_000, [2133000, 2147600, 2168000, 2194000, 2226100, 2264600, 2309900, 2367500, 2456700, 2542700, 2624400, 2705900, 2783900, 2859800, 2932300, 3002300, 3070800, 3134500, 3197300, 3257000, 3313400, 3367600, 3419200, 3468800, 3516000, 3558700, 3595600, 3631000, 3665100, 3698400, 3731100]),
  grade("8", 175_000, [2162100, 2195700, 2233800, 2276600, 2331700, 2412900, 2519600, 2622400, 2720300, 2813000, 2902700, 2990300, 3074500, 3155100, 3232400, 3307100, 3376800, 3444300, 3509300, 3571100, 3630200, 3686900, 3740800, 3792900, 3842300, 3890300, 3930200, 3968700, 4005100, 4040300, 4074600]),
  grade("7", 180_000, [2317100, 2367900, 2423800, 2485200, 2567100, 2682600, 2798700, 2915800, 3027100, 3133300, 3233400, 3331900, 3425300, 3514500, 3599900, 3680600, 3758100, 3832100, 3902000, 3968400, 4031800, 4091600, 4149600, 4204500, 4256500, 4306500, 4348700, 4388000, 4426100, 4462400, 4496500]),
];

const [GRADE_9, GRADE_8, GRADE_7] = PSS_GRADES;
const man = (won: number) => Math.round(won / 10_000).toLocaleString("ko-KR");
/** 9급 1호봉 세후 월급(만 원) */
export const PSS_ENTRY_NET_MAN = man(GRADE_9.hobong[0].monthlyNet);

// ── 대표 구간 (요약 테이블용) ─────────────────────────────────
export const PSS_SUMMARY_HOBONG = [1, 5, 10, 15, 20, 31].map((n) => GRADE_9.hobong[n - 1]);

// ── 수당 구조 ────────────────────────────────────────────────
export const PSS_ALLOWANCES: Allowance[] = [
  // 고정 수당
  {
    name: "직급보조비",
    amountLabel: "9급·8급 17.5만 원 · 7급 18만 원",
    note: "매월 고정 지급",
    basis: "공무원수당 등에 관한 규정 제18조의6",
    type: "fixed",
  },
  {
    name: "정액급식비",
    amountLabel: "월 16만 원",
    note: "2026년 2만 원 인상 (기존 14만 원 → 16만 원)",
    basis: "공무원수당 등에 관한 규정 제18조",
    type: "fixed",
  },
  {
    name: "가족수당",
    amountLabel: "배우자 4만 원 · 첫째 5만 원 · 둘째 8만 원 · 셋째부터 12만 원",
    note: "그 밖의 부양가족은 1명당 2만 원",
    basis: "공무원수당 등에 관한 규정 별표 5",
    type: "fixed",
  },
  {
    name: "민원업무수당",
    amountLabel: "민원실 7만 원 · 온라인 민원 3만 원",
    note: "2026년 민원실은 5만 원에서 7만 원으로 인상, 비대면·온라인 담당자는 신설",
    basis: "인사혁신처 2026년 보수 개정 보도자료",
    type: "fixed",
  },
  // 변동 수당
  {
    name: "시간외근무수당",
    amountLabel: "9급 시간당 약 1만 900원 (월 최대 57시간)",
    note: "9급·8급은 10호봉 봉급의 60%를 209시간으로 나눠 1.5배, 7급은 55%로 계산",
    basis: "공무원수당 등에 관한 규정 제15조",
    type: "variable",
  },
  {
    name: "정근수당",
    amountLabel: "봉급의 10~50% (근무연수별)",
    note: "1월과 7월에 각각 지급. 2년 미만 10%, 5년 25%, 10년부터 50%",
    basis: "공무원수당 등에 관한 규정 제7조",
    type: "variable",
  },
  {
    name: "정근수당 가산금",
    amountLabel: "월 3만~13만 원",
    note: "매월 지급. 5년 미만 3만, 5년 5만, 10년 6만, 15년 8만, 20년 11만, 25년부터 13만 원",
    basis: "공무원수당 등에 관한 규정 별표 2",
    type: "variable",
  },
  {
    name: "특수업무수당",
    amountLabel: "직무·기관별 상이 (월 수만 원~수십만 원)",
    note: "맡은 업무에 따라 지급",
    basis: "공무원수당 등에 관한 규정",
    type: "variable",
  },
  // 연간 특별 지급
  {
    name: "명절휴가비",
    amountLabel: "설·추석 각각 봉급의 60%",
    note: "연 2회 지급. 기준일 재직자 대상",
    basis: "공무원수당 등에 관한 규정 제18조의3",
    type: "annual",
  },
  {
    name: "연가보상비",
    amountLabel: "1일당 봉급의 86% ÷ 30",
    note: "미사용 연가 일수에 따라 지급. 연 최대 20일",
    basis: "공무원수당 등에 관한 규정 제18조의5",
    type: "annual",
  },
  {
    name: "성과상여금",
    amountLabel: "지급기준액의 0~172.5%",
    note: "직급별 지급기준액에 평가 등급별 비율을 곱함. 비율은 기관마다 다름",
    basis: "공무원수당 등에 관한 규정 제7조의2",
    type: "annual",
  },
];

// ── 봉급 인상률 추이 ─────────────────────────────────────────
export const PSS_RAISE_HISTORY: RaiseHistoryItem[] = [
  { year: 2017, ratePercent: 3.5 },
  { year: 2018, ratePercent: 2.6 },
  { year: 2019, ratePercent: 1.8 },
  { year: 2020, ratePercent: 2.8 },
  { year: 2021, ratePercent: 0.9, noteLabel: "코로나" },
  { year: 2022, ratePercent: 1.4 },
  { year: 2023, ratePercent: 1.7 },
  { year: 2024, ratePercent: 2.5 },
  { year: 2025, ratePercent: 3.0, noteLabel: "9급 초임 6.6%" },
  { year: 2026, ratePercent: 3.5, noteLabel: "7~9급 초임 6.6%" },
  { year: 2027, ratePercent: 3.9, noteLabel: "7~9급 초임 5.9%" },
];

// ── 20년 커리어 시뮬레이션 ───────────────────────────────────
// 매년 1호봉 승급, 승진하면 1호봉 내려감. 5년차 8급, 12년차 7급 가정
const milestone = (label: string, year: number, g: GradeData, hobong: number): CareerMilestone => {
  const base = g.hobong[hobong - 1].monthlyBase;
  const { monthlyNet } = publicServantPay({ base, support: g.jobGradeSupport, years: year - 1 });
  return { label, grade: g.name, hobong, monthlyBase: base, monthlyNet };
};
export const PSS_CAREER_MILESTONES: CareerMilestone[] = [
  milestone("신규 임용", 1, GRADE_9, 1),
  milestone("3년차", 3, GRADE_9, 3),
  milestone("5년차 (8급 승진)", 5, GRADE_8, 4),
  milestone("8년차", 8, GRADE_8, 7),
  milestone("12년차 (7급 승진)", 12, GRADE_7, 10),
  milestone("20년차", 20, GRADE_7, 18),
];

// ── 민간 vs 공무원 비교 ──────────────────────────────────────
export const PSS_COMPARE: CompareItem[] = [
  { category: "신규 초봉",     publicServant: "봉급 213만 원/월 (9급 1호봉)", bigCorp: "300~400만 원/월",    smeCorp: "180~250만 원/월" },
  { category: "정년",          publicServant: "60세 법정 정년 보장",     bigCorp: "사실상 50대 초반",   smeCorp: "실질 정년 불확실" },
  { category: "연금",          publicServant: "공무원연금 (유리한 구조)", bigCorp: "국민연금",           smeCorp: "국민연금" },
  { category: "고용 안정성",   publicServant: "매우 높음",               bigCorp: "중간~높음",          smeCorp: "낮음~중간" },
  { category: "육아휴직",      publicServant: "1~3년 (유연한 사용)",     bigCorp: "사용 가능 (편차)",   smeCorp: "사용 어려운 경우 多" },
  { category: "성과급·보너스", publicServant: "성과상여금 제한적",        bigCorp: "PS·PI 등 고액 가능", smeCorp: "명절 상여 수준" },
  { category: "워라밸",        publicServant: "높음 (기관별 편차)",       bigCorp: "중간 (직무별)",      smeCorp: "낮음~중간" },
];

// ── FAQ ──────────────────────────────────────────────────────
export const PSS_FAQ: FaqItem[] = [
  {
    q: "9급 공무원 첫 달 월급(세후)은 얼마인가요?",
    a: `2026년 9급 1호봉 봉급은 2,133,000원입니다. 직급보조비 17만 5천 원, 정액급식비 16만 원, 정근수당 가산금 3만 원을 더하면 세전 ${GRADE_9.hobong[0].monthlyGross.toLocaleString("ko-KR")}원이고, 공무원연금·건강보험·소득세를 빼면 약 ${PSS_ENTRY_NET_MAN}만 원입니다. 가족수당과 시간외근무수당은 따로 더해집니다.`,
  },
  {
    q: "호봉은 어떻게 올라가나요?",
    a: "공무원은 원칙적으로 1년에 1호봉씩 자동 승급합니다. 다만 징계·병가·육아휴직 기간은 호봉 산정에서 일부 제외될 수 있습니다. 군 복무 경력·민간 경력 등 인정 경력에 따라 초임 호봉이 1호봉 이상 시작할 수 있습니다.",
  },
  {
    q: "공무원 연금은 얼마나 공제되나요?",
    a: "공무원연금 기여금은 기준소득월액의 9%입니다. 기준소득월액은 봉급에 과세 수당을 더한 소득으로 정해져, 9급 1호봉은 월 약 21만 원입니다. 회사원의 국민연금 본인 부담(4.75%)보다 많이 내는 대신 가입 제도와 받는 금액이 다릅니다.",
  },
  {
    q: "지방직과 국가직 급여 차이가 있나요?",
    a: "기본급(봉급)은 동일한 공무원보수규정이 적용되어 차이가 없습니다. 다만 지역수당·특수지 근무수당은 근무 지역에 따라 다르며, 일부 지방자치단체는 자체 복리후생비를 추가 지급하는 경우가 있습니다.",
  },
  {
    q: "수습 기간 월급은 어떻게 되나요?",
    a: "임용된 시보 공무원은 해당 직급의 봉급표대로 받습니다. 80%라는 말은 시보로 임용되기 전 교육훈련 기간에 1호봉 봉급의 80%를 줄 수 있다는 규정에서 나온 것입니다. 실무수습 기간의 지급액은 임용 예정 기관에 확인하세요.",
  },
  {
    q: "성과상여금은 얼마나 받나요?",
    a: "직급별로 정해진 지급기준액에 평가 등급별 비율을 곱해 0~172.5%를 받습니다. 개인의 호봉 봉급에 곱하는 방식이 아닙니다. 등급별 비율과 인원은 기관마다 달라 이 페이지의 연봉에는 넣지 않았습니다.",
  },
  {
    q: "2027년 공무원 월급은 얼마나 오르나요?",
    a: SERVANT_2027_ANSWER,
  },
  {
    q: "공무원 연봉은 매년 오르나요?",
    a: "해마다 1호봉씩 오르고, 정부가 봉급표를 올리면 그만큼 더 오릅니다. 2026년에는 공무원 보수가 3.5% 올랐고 7~9급 초임은 6.6% 올랐습니다. 9급은 한 호봉이 오를 때 월 봉급이 약 1만 5천~9만 원 늘어납니다.",
  },
];
