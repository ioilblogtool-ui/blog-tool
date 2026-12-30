// ============================================================
// 경찰관 계급별 봉급·수당·입직 데이터 2026
// 봉급표·월급·연봉: policeFirePayTable2026.ts (공무원보수규정 별표 10)
// ============================================================

import { POLICE_FIRE_2027_ANSWER } from "./publicPay2027.ts";
import { FAST_CAREER, NORMAL_CAREER, OFFICER_CAREER, careerIncome, rankPay, type RankPay } from "./policeFirePayTable2026.ts";

export type PoliceRank = RankPay & {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  representativeStep: number;
  colorHex: string;
};

export type Allowance = {
  name: string;
  amount: string;
  basis: string;
  type: "fixed" | "variable" | "annual";
};

export type EntryMethod = {
  id: string;
  name: string;
  startRank: string;
  salaryNote: string;
  description: string;
};

export type CareerStep = {
  rank: string;
  typicalYears: string;
  note: string;
};

export type LifetimePath = {
  id: string;
  label: string;
  startRankId: string;
  yearlyIncome: number[]; // 30년치 추정 연봉 (만원)
};

// ── 계급 데이터 ──────────────────────────────────────────────
export const POLICE_RANKS: PoliceRank[] = [
  {
    id: "soon-gyeong",
    name: "순경",
    nameEn: "Constable",
    description: "현장 치안 최일선 실무자. 순찰, 교통, 112 신고 대응 등 담당.",
    representativeStep: 7,
    ...rankPay(0, 7),
    colorHex: "#4a90d9",
  },
  {
    id: "gyeong-jang",
    name: "경장",
    nameEn: "Senior Constable",
    description: "순경 승진 후 현장 실무. 팀 내 중간 역할 수행.",
    representativeStep: 7,
    ...rankPay(1, 7),
    colorHex: "#4a90d9",
  },
  {
    id: "gyeong-sa",
    name: "경사",
    nameEn: "Sergeant",
    description: "현장 팀장 역할. 순경·경장 지도 및 사건 처리 주도.",
    representativeStep: 8,
    ...rankPay(2, 8),
    colorHex: "#5b8dd9",
  },
  {
    id: "gyeong-wi",
    name: "경위",
    nameEn: "Inspector",
    description: "지구대·파출소 팀장 또는 경찰서 계장급. 간부 최하위 계급.",
    representativeStep: 8,
    ...rankPay(3, 8),
    colorHex: "#2c5f9e",
  },
  {
    id: "gyeong-gam",
    name: "경감",
    nameEn: "Chief Inspector",
    description: "경찰서 팀장·계장급. 현장과 행정을 연결하는 핵심 간부.",
    representativeStep: 9,
    ...rankPay(4, 9),
    colorHex: "#2c5f9e",
  },
  {
    id: "gyeong-jeong",
    name: "경정",
    nameEn: "Superintendent",
    description: "경찰서 과장급. 부서 실질 운영 책임자.",
    representativeStep: 8,
    ...rankPay(5, 8),
    colorHex: "#1a3f72",
  },
  {
    id: "chong-gyeong",
    name: "총경",
    nameEn: "Senior Superintendent",
    description: "경찰서장(일부) 또는 지방청 과장급. 중간 관리직.",
    representativeStep: 7,
    ...rankPay(6, 7),
    colorHex: "#1a3f72",
  },
  {
    id: "gyeong-mu-gwan",
    name: "경무관",
    nameEn: "Assistant Commissioner",
    description: "경찰서장(대형), 지방청 부장급. 고위 간부 진입.",
    representativeStep: 5,
    ...rankPay(7, 5),
    colorHex: "#0d1f3c",
  },
  {
    id: "chi-an-gam",
    name: "치안감",
    nameEn: "Deputy Commissioner General",
    description: "지방경찰청장, 경찰청 국장급. 고위직 핵심.",
    representativeStep: 4,
    ...rankPay(8, 4),
    colorHex: "#0d1f3c",
  },
  {
    id: "chi-an-jeong-gam",
    name: "치안정감",
    nameEn: "Commissioner General",
    description: "경찰청 차장, 지방청장(서울·경기). 경찰 최상위에 근접.",
    representativeStep: 3,
    ...rankPay(9, 3),
    colorHex: "#0d1f3c",
  },
];

// ── 수당 데이터 ──────────────────────────────────────────────
export const ALLOWANCES: Allowance[] = [
  // 고정 수당
  {
    name: "정액급식비",
    amount: "월 160,000원",
    basis: "공무원수당규정 제18조",
    type: "fixed",
  },
  {
    name: "위험근무수당",
    amount: "월 80,000원",
    basis: "2026 처우개선 (경찰·소방)",
    type: "fixed",
  },
  {
    name: "직급보조비",
    amount: "순경·경장 17.5만 원 ~ 총경 40만 원",
    basis: "공무원수당 등에 관한 규정 별표 15",
    type: "fixed",
  },
  // 변동 수당
  {
    name: "112 출동수당",
    amount: "1일 최대 40,000원",
    basis: "2026 처우개선 보도자료",
    type: "variable",
  },
  {
    name: "비상근무수당",
    amount: "1회 16,000원, 월 최대 180,000원",
    basis: "2026 처우개선 보도자료",
    type: "variable",
  },
  {
    name: "시간외근무수당",
    amount: "근무시간 기준 산정",
    basis: "공무원수당규정",
    type: "variable",
  },
  {
    name: "가족수당",
    amount: "배우자·자녀 수 기준 차등",
    basis: "공무원수당규정",
    type: "variable",
  },
  // 연간 특별 지급
  {
    name: "정근수당",
    amount: "1월·7월, 봉급의 10~50%",
    basis: "공무원수당규정",
    type: "annual",
  },
  {
    name: "명절휴가비",
    amount: "설·추석, 각각 봉급의 60%",
    basis: "공무원수당규정",
    type: "annual",
  },
  {
    name: "연가보상비",
    amount: "미사용 연가 기준",
    basis: "공무원수당규정",
    type: "annual",
  },
  {
    name: "성과상여금",
    amount: "등급별 차등 (S/A/B)",
    basis: "공무원성과급규정",
    type: "annual",
  },
];

// ── 입직 방법 ─────────────────────────────────────────────────
export const ENTRY_METHODS: EntryMethod[] = [
  {
    id: "constable-exam",
    name: "순경 공채",
    startRank: "순경 1호봉",
    salaryNote: "공식 봉급표 기준",
    description:
      "일반 공개경쟁채용시험 합격 후 순경으로 임용. 경찰교육원 기초교육 수료 후 현장 배치.",
  },
  {
    id: "police-university",
    name: "경찰대학",
    startRank: "졸업 후 경위 임용",
    salaryNote: "재학 중 별표 10 비고 기준 별도 지급, 졸업 후 경위 봉급표 적용",
    description:
      "4년제 경찰대학 졸업 후 경위로 임용. 재학 중 별표 10 비고에 따른 금액 지급.",
  },
  {
    id: "officer-candidate",
    name: "경위 공채 (간부후보생)",
    startRank: "임용예정 계급 1호봉의 80%",
    salaryNote: "교육 기간 중 경위 1호봉의 80%, 임용 후 경위 봉급표 적용",
    description:
      "경위 공개경쟁채용시험 합격. 교육 기간 중 임용예정 계급 1호봉의 80% 지급.",
  },
  {
    id: "special",
    name: "특별채용",
    startRank: "분야별 상이",
    salaryNote: "채용 분야·계급별 별도 안내",
    description:
      "법학·사이버·외국어 등 특기 분야 채용. 임용 계급과 급여 기준은 채용 공고 기준.",
  },
];

// ── 승진 경로 ─────────────────────────────────────────────────
export const CAREER_PATH: CareerStep[] = [
  { rank: "순경", typicalYears: "입직 ~ 4년", note: "시험·심사 기준 상이" },
  { rank: "경장", typicalYears: "4 ~ 8년", note: "근무 성적 반영" },
  { rank: "경사", typicalYears: "8 ~ 12년", note: "—" },
  { rank: "경위", typicalYears: "12 ~ 18년", note: "승진 시험 또는 심사" },
  { rank: "경감", typicalYears: "18 ~ 24년", note: "—" },
  { rank: "경정 이상", typicalYears: "24년 이후", note: "심사 위주" },
];

// ── 생애 소득 시뮬레이션 경로 ────────────────────────────────
// 2026년 봉급표로 계산한 연차별 세전 연봉 (만원), 1~30년차
export const LIFETIME_PATHS: LifetimePath[] = [
  {
    id: "constable-normal",
    label: "순경 입직 · 근속승진",
    startRankId: "soon-gyeong",
    yearlyIncome: careerIncome(NORMAL_CAREER),
  },
  {
    id: "constable-fast",
    label: "순경 입직 · 빠른 승진",
    startRankId: "soon-gyeong",
    yearlyIncome: careerIncome(FAST_CAREER),
  },
  {
    id: "inspector-normal",
    label: "경위 입직 · 보통 승진",
    startRankId: "gyeong-wi",
    yearlyIncome: careerIncome(OFFICER_CAREER),
  },
];

// ── Hero KPI ─────────────────────────────────────────────────
export const HERO_STATS = {
  rankCount: 11,
  salaryIncreaseRate: "3.5%",
  constableBase1Str: "213.3만 원",
  constableNetStr: "약 223만 원",
} as const;

// ── FAQ ──────────────────────────────────────────────────────
export const POLICE_FAQ: { q: string; a: string }[] = [
  {
    q: "경위와 경감 월급은 얼마인가요?",
    a: "2026년 봉급표에서 경위는 1호봉 250만 7,700원, 10호봉 349만 700원, 20호봉 439만 9,300원입니다. 경감은 1호봉 269만 8,600원, 10호봉 382만 800원, 20호봉 476만 8,800원입니다. 수당을 뺀 봉급만의 금액입니다.",
  },
  {
    q: "경찰 순경 초봉은 얼마인가요?",
    a: "2026년 기준 순경 1호봉 기본급은 2,133,000원(공무원보수규정 별표 10)입니다. 여기에 직급보조비(17.5만 원), 정액급식비(16만 원), 위험근무수당(8만 원), 정근수당 가산금(3만 원)을 더하면 세전 약 258만 원, 세후 약 223만 원입니다. 시간외·출동 수당을 받으면 더 늘어납니다.",
  },
  {
    q: "2027년 경찰 월급은 얼마나 오르나요?",
    a: POLICE_FIRE_2027_ANSWER,
  },
  {
    q: "경찰대 졸업하면 몇 계급으로 시작하나요?",
    a: "경찰대학 졸업 후 경위로 임용됩니다. 재학 중에는 공무원보수규정 별표 10 비고에 따른 별도 금액이 지급되며, 졸업 후 임용 시 경위 봉급표가 적용됩니다.",
  },
  {
    q: "경찰 월급은 기본급만 받나요?",
    a: "아닙니다. 기본급 외에 정액급식비(월 16만 원), 위험근무수당(월 8만 원), 직급보조비, 정근수당(1월·7월), 명절휴가비(설·추석 각 60%), 성과상여금 등 다수 수당이 지급됩니다. 이 때문에 실제 체감 보수는 기본급보다 높습니다.",
  },
  {
    q: "경찰과 소방 연봉은 어느 쪽이 더 높은가요?",
    a: "경찰과 소방 모두 공무원보수규정 별표 10을 동일하게 적용받습니다. 같은 계급·호봉이라면 기본급은 같습니다. 다만 근무지, 특수수당, 초과근무 여부에 따라 체감 연봉 차이가 날 수 있습니다.",
  },
  {
    q: "경찰 호봉은 몇 년마다 오르나요?",
    a: "1년 근무할 때마다 1호봉씩 오르며, 승급일은 매월 1일입니다. 승진하면 새 계급의 봉급표에서 1호봉 낮은 호봉을 받습니다. 군복무·공무원 경력 등 경력 환산에 따라 초임 호봉이 높아질 수 있습니다.",
  },
];

// ── SEO 메타 ─────────────────────────────────────────────────
export const PS_META = {
  title: "2026 경찰 봉급표·월급 | 순경 초봉부터 호봉별 실수령액",
  description:
    "2026년 경찰 봉급표를 순경부터 치안정감까지 호봉별로 확인하세요. 순경 1호봉은 월 213만 3,000원이며, 경장·경사·경위·경감의 수당 포함 월급과 세후 실수령액, 2027년 인상 내용도 확인합니다.",
  updatedAt: "2026-12-30",
} as const;
