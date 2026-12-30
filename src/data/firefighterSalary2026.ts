// ============================================================
// 소방관 계급별 봉급·수당·입직 데이터 2026
// 봉급표·월급·연봉: policeFirePayTable2026.ts (공무원보수규정 별표 10)
// ============================================================

import { POLICE_FIRE_2027_ANSWER } from "./publicPay2027.ts";
import { FAST_CAREER, NORMAL_CAREER, OFFICER_CAREER, careerIncome, rankPay, type RankPay } from "./policeFirePayTable2026.ts";

/** 3교대 현장직 월 교대수당 추정: 계산에 쓰는 값과 범위 */
export const SHIFT_EXTRA = 450_000;
export const SHIFT_EXTRA_RANGE = [300_000, 600_000] as const;

export type FireRank = RankPay & {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  representativeStep: number;
  isShiftWork: boolean;
  shiftNote: string;
  colorHex: string;
};

export type FireAllowance = {
  name: string;
  amount: string;
  basis: string;
  type: "fixed" | "variable" | "annual";
  firefighterOnly: boolean;
};

export type ShiftPattern = {
  id: string;
  name: string;
  cycle: string;
  monthlyShiftExtra: string;
  note: string;
};

export type FireEntryMethod = {
  id: string;
  name: string;
  startRank: string;
  salaryNote: string;
  description: string;
};

export type FireCareerStep = {
  rank: string;
  typicalYears: string;
  note: string;
};

export type FireLifetimePath = {
  id: string;
  label: string;
  yearlyIncome: number[];
};

export type ComparePoint = {
  label: string;
  police: string;
  fire: string;
};

// ── 계급 데이터 ──────────────────────────────────────────────
export const FIRE_RANKS: FireRank[] = [
  {
    id: "so-bang-sa",
    name: "소방사",
    nameEn: "Firefighter",
    description: "현장 최일선 소방관. 화재진압, 구조, 구급 직접 출동 담당.",
    representativeStep: 7,
    ...rankPay(0, 7, SHIFT_EXTRA),
    isShiftWork: true,
    shiftNote: "3교대 근무 (24시간 근무 / 48시간 휴무)",
    colorHex: "#e67e22",
  },
  {
    id: "so-bang-gyo",
    name: "소방교",
    nameEn: "Senior Firefighter",
    description: "소방사 승진 후 현장 실무. 팀 내 중간 역할 수행.",
    representativeStep: 7,
    ...rankPay(1, 7, SHIFT_EXTRA),
    isShiftWork: true,
    shiftNote: "3교대 근무 (24시간 근무 / 48시간 휴무)",
    colorHex: "#e67e22",
  },
  {
    id: "so-bang-jang",
    name: "소방장",
    nameEn: "Fire Sergeant",
    description: "현장 팀장 역할. 소방사·소방교 지도 및 현장 지휘.",
    representativeStep: 8,
    ...rankPay(2, 8, SHIFT_EXTRA),
    isShiftWork: true,
    shiftNote: "3교대 근무 (24시간 근무 / 48시간 휴무)",
    colorHex: "#d35400",
  },
  {
    id: "so-bang-wi",
    name: "소방위",
    nameEn: "Fire Inspector",
    description: "119안전센터 팀장급. 간부 최하위 계급으로 현장·행정 연결.",
    representativeStep: 8,
    ...rankPay(3, 8, SHIFT_EXTRA),
    isShiftWork: true,
    shiftNote: "3교대 또는 2교대 근무 (보직에 따라 다름)",
    colorHex: "#c0392b",
  },
  {
    id: "so-bang-gyeong",
    name: "소방경",
    nameEn: "Fire Lieutenant",
    description: "소방서 팀장·계장급. 행정·현장 지휘 역할.",
    representativeStep: 9,
    ...rankPay(4, 9),
    isShiftWork: false,
    shiftNote: "",
    colorHex: "#c0392b",
  },
  {
    id: "so-bang-ryeong",
    name: "소방령",
    nameEn: "Fire Captain",
    description: "소방서 과장급. 부서 실질 운영 책임자.",
    representativeStep: 8,
    ...rankPay(5, 8),
    isShiftWork: false,
    shiftNote: "",
    colorHex: "#a93226",
  },
  {
    id: "so-bang-jeong",
    name: "소방정",
    nameEn: "Fire Deputy Chief",
    description: "소방서장(일부) 또는 소방본부 과장급. 중간 관리직.",
    representativeStep: 7,
    ...rankPay(6, 7),
    isShiftWork: false,
    shiftNote: "",
    colorHex: "#922b21",
  },
  {
    id: "so-bang-jun-gam",
    name: "소방준감",
    nameEn: "Assistant Fire Commissioner",
    description: "소방서장(대형), 소방본부 부장급. 고위 간부 진입.",
    representativeStep: 5,
    ...rankPay(7, 5),
    isShiftWork: false,
    shiftNote: "",
    colorHex: "#7b241c",
  },
  {
    id: "so-bang-gam",
    name: "소방감",
    nameEn: "Deputy Fire Commissioner General",
    description: "시·도 소방본부장, 소방청 국장급. 고위직 핵심.",
    representativeStep: 4,
    ...rankPay(8, 4),
    isShiftWork: false,
    shiftNote: "",
    colorHex: "#641e16",
  },
  {
    id: "so-bang-jeong-gam",
    name: "소방정감",
    nameEn: "Fire Commissioner General",
    description: "소방청 차장, 대형 시·도 소방본부장. 소방 최상위에 근접.",
    representativeStep: 3,
    ...rankPay(9, 3),
    isShiftWork: false,
    shiftNote: "",
    colorHex: "#4a1408",
  },
];

// ── 수당 데이터 ──────────────────────────────────────────────
export const FIRE_ALLOWANCES: FireAllowance[] = [
  // 소방 전용 수당
  {
    name: "출동가산금 (화재·구조·구급)",
    amount: "1일 최대 40,000원",
    basis: "2026 처우개선 보도자료",
    type: "variable",
    firefighterOnly: true,
  },
  {
    name: "비상근무수당",
    amount: "1회 16,000원, 월 최대 180,000원",
    basis: "2026 처우개선 보도자료",
    type: "variable",
    firefighterOnly: true,
  },
  {
    name: "현장 직무 관련 수당",
    amount: "직무·보직별 별도 지급",
    basis: "공무원수당규정",
    type: "variable",
    firefighterOnly: true,
  },
  // 공통 고정 수당
  {
    name: "정액급식비",
    amount: "월 160,000원",
    basis: "공무원수당규정 제18조",
    type: "fixed",
    firefighterOnly: false,
  },
  {
    name: "위험근무수당",
    amount: "월 80,000원",
    basis: "2026 처우개선 (경찰·소방)",
    type: "fixed",
    firefighterOnly: false,
  },
  {
    name: "직급보조비",
    amount: "소방사·소방교 17.5만 원 ~ 소방정 40만 원",
    basis: "공무원수당 등에 관한 규정 별표 15",
    type: "fixed",
    firefighterOnly: false,
  },
  {
    name: "야간근무수당",
    amount: "근무시간 기준 산정",
    basis: "공무원수당규정",
    type: "variable",
    firefighterOnly: false,
  },
  {
    name: "시간외근무수당",
    amount: "근무시간 기준 산정",
    basis: "공무원수당규정",
    type: "variable",
    firefighterOnly: false,
  },
  {
    name: "가족수당",
    amount: "가족 구성에 따라 차등",
    basis: "공무원수당규정",
    type: "variable",
    firefighterOnly: false,
  },
  // 연간 특별 지급
  {
    name: "정근수당",
    amount: "1월·7월, 봉급의 10~50%",
    basis: "공무원수당규정",
    type: "annual",
    firefighterOnly: false,
  },
  {
    name: "명절휴가비",
    amount: "설·추석, 각각 봉급의 60%",
    basis: "공무원수당규정",
    type: "annual",
    firefighterOnly: false,
  },
  {
    name: "연가보상비",
    amount: "미사용 연가 기준",
    basis: "공무원수당규정",
    type: "annual",
    firefighterOnly: false,
  },
  {
    name: "성과상여금",
    amount: "등급별 차등 (S/A/B)",
    basis: "공무원성과급규정",
    type: "annual",
    firefighterOnly: false,
  },
];

// ── 교대근무 구조 ─────────────────────────────────────────────
export const SHIFT_PATTERNS: ShiftPattern[] = [
  {
    id: "three-shift",
    name: "3교대",
    cycle: "24시간 근무 / 48시간 휴무 순환",
    monthlyShiftExtra: "야간·시간외 수당 포함 추정 월 30~60만 원",
    note: "현장 출동 빈도에 따라 출동가산금 추가 발생",
  },
  {
    id: "two-shift",
    name: "2교대",
    cycle: "근무지 및 보직에 따라 다름",
    monthlyShiftExtra: "야간·시간외 수당 포함 추정 월 20~45만 원",
    note: "지역·보직별 차이 있음",
  },
  {
    id: "admin",
    name: "행정직",
    cycle: "주간 근무 (08:00~18:00 내외)",
    monthlyShiftExtra: "교대수당 없음",
    note: "소방경 이상 행정·지휘 보직 중심",
  },
];

// ── 경찰 vs 소방 비교 포인트 ─────────────────────────────────
export const COMPARE_POINTS: ComparePoint[] = [
  { label: "봉급표 기준", police: "공무원보수규정 별표 10", fire: "동일 (별표 10)" },
  { label: "위험근무수당", police: "월 80,000원", fire: "월 80,000원" },
  { label: "현장 출동수당", police: "112 출동수당 1일 최대 4만 원", fire: "출동가산금 1일 최대 4만 원" },
  { label: "핵심 수당 변수", police: "야간·초과근무, 112 수당", fire: "교대근무, 출동가산금, 야간수당" },
  { label: "체감 연봉 차이", police: "교대 없는 내근직 기준", fire: "교대 현장직은 소폭 높게 추정" },
];

// ── 승진 경로 ─────────────────────────────────────────────────
export const FIRE_CAREER_PATH: FireCareerStep[] = [
  { rank: "소방사", typicalYears: "입직 ~ 4년", note: "시험·심사 기준 상이" },
  { rank: "소방교", typicalYears: "4 ~ 8년", note: "근무 성적 반영" },
  { rank: "소방장", typicalYears: "8 ~ 12년", note: "—" },
  { rank: "소방위", typicalYears: "12 ~ 18년", note: "승진 시험 또는 심사" },
  { rank: "소방경", typicalYears: "18 ~ 24년", note: "—" },
  { rank: "소방령 이상", typicalYears: "24년 이후", note: "심사 위주" },
];

// ── 입직 방법 ─────────────────────────────────────────────────
export const FIRE_ENTRY_METHODS: FireEntryMethod[] = [
  {
    id: "firefighter-exam",
    name: "소방사 공채",
    startRank: "소방사 1호봉",
    salaryNote: "공식 봉급표 기준",
    description: "일반 공개경쟁채용. 합격 후 소방학교 교육 수료 후 현장 배치.",
  },
  {
    id: "officer-candidate",
    name: "소방간부후보생",
    startRank: "교육 중 소방위 1호봉의 80%",
    salaryNote: "임용예정 계급 1호봉의 80%, 임용 후 소방위 봉급표 적용",
    description: "소방위 공채. 교육 기간 중 임용예정 계급 1호봉의 80% 지급.",
  },
  {
    id: "career-special",
    name: "경력경쟁채용",
    startRank: "직급별 상이",
    salaryNote: "채용 직급별 별도 안내",
    description: "의료·구조·화학 등 전문 분야 특채. 임용 직급과 급여는 채용 공고 기준.",
  },
  {
    id: "mandatory",
    name: "의무소방원",
    startRank: "별도 체계",
    salaryNote: "별표 10 비고 기준 별도 지급",
    description: "사회복무요원 유사 형태. 경력 후 소방공무원 임용 시 경력 인정 가능.",
  },
];

// ── 생애 소득 경로 ────────────────────────────────────────────
export const FIRE_LIFETIME_PATHS: FireLifetimePath[] = [
  {
    id: "firefighter-3shift-normal",
    label: "소방사 입직 · 3교대 · 근속승진",
    yearlyIncome: careerIncome(NORMAL_CAREER, SHIFT_EXTRA),
  },
  {
    id: "firefighter-3shift-fast",
    label: "소방사 입직 · 3교대 · 빠른 승진",
    yearlyIncome: careerIncome(FAST_CAREER, SHIFT_EXTRA),
  },
  {
    id: "officer-normal",
    label: "소방위 입직 · 보통 승진",
    yearlyIncome: careerIncome(OFFICER_CAREER),
  },
];

// ── Hero KPI ─────────────────────────────────────────────────
export const FIRE_HERO_STATS = {
  rankCount: 11,
  salaryIncreaseRate: "3.5%",
  juniorIncreaseRate: "6.6%",
  firefighterBase1Str: "213.3만 원",
} as const;

// ── FAQ ──────────────────────────────────────────────────────
export const FIRE_FAQ: { q: string; a: string }[] = [
  {
    q: "소방사 초봉은 얼마인가요?",
    a: "2026년 기준 소방사 1호봉 기본급은 2,133,000원(공무원보수규정 별표 10)입니다. 직급보조비(17.5만 원), 정액급식비(16만 원), 위험근무수당(8만 원), 정근수당 가산금(3만 원)을 더하면 세전 약 258만 원, 세후 약 223만 원입니다. 3교대 현장 근무 시 야간·시간외·출동가산금이 추가되어 실수령은 더 높아질 수 있습니다.",
  },
  {
    q: "2027년 소방관 월급은 얼마나 오르나요?",
    a: POLICE_FIRE_2027_ANSWER,
  },
  {
    q: "소방관 월급은 기본급만 받나요?",
    a: "아닙니다. 기본급 외에 정액급식비(월 16만 원), 위험근무수당(월 8만 원), 출동가산금(1일 최대 4만 원), 야간·시간외근무수당 등 다수 수당이 지급됩니다. 3교대 현장 근무자는 교대 관련 수당 비중이 커서 기본급 대비 실수령 차이가 큽니다.",
  },
  {
    q: "소방관은 교대근무 수당이 얼마나 중요한가요?",
    a: "소방관 연봉에서 가장 큰 변수 중 하나입니다. 3교대(24시간 근무/48시간 휴무) 현장직은 야간근무수당, 시간외근무수당, 출동가산금이 기본급에 추가됩니다. 출동 빈도가 높은 센터 근무자는 동일 계급 행정직보다 연간 수십만~수백만 원 차이가 날 수 있습니다.",
  },
  {
    q: "소방간부후보생은 몇 계급으로 시작하나요?",
    a: "소방간부후보생은 교육 기간 중 임용예정 계급(소방위) 1호봉의 80% 상당 금액을 받으며, 임용 후에는 소방위 봉급표가 적용됩니다.",
  },
  {
    q: "경찰과 소방 중 어느 쪽이 더 많이 받나요?",
    a: "경찰과 소방은 같은 공무원보수규정 별표 10을 사용하므로 동일 계급·호봉이면 기본급은 같습니다. 다만 소방 3교대 현장직은 야간·시간외·출동가산금 비중이 높아 체감 연봉이 소폭 높게 추정됩니다. 경찰은 112 출동수당, 소방은 출동가산금이 각각 차별화 수당입니다.",
  },
];

// ── SEO 메타 ─────────────────────────────────────────────────
export const FF_META = {
  title: "소방관 계급별 연봉·수당 비교 2026 | 비교계산소",
  description:
    "2026년 소방공무원 계급별 기본급, 호봉표, 수당, 예상 실수령액을 한눈에 비교합니다. 소방사부터 소방정감까지 공식 봉급표로 정리하고 2027년 인상 내용도 담았습니다.",
  updatedAt: "2026-12-30",
} as const;
