// ============================================================
// 대학교수 연봉 2026
// 직급별 평균: 교육부 「2021년 전국 4년제 대학 직위별 교원 급여 현황」
//   (강병원 의원실 제출, 교수신문 집계. 4년제 일반대 180곳, 2021년 4월 1일 기준)
//   세전 금액이며 각종 수당과 급여 성격의 연구비가 들어 있다.
//   4년제 대학의 직급별 전국 평균은 이보다 새로운 공개 자료를 찾지 못했다(2026-12-26 확인).
// 대학별 평균: 서울대 교수협의회 보고서(2021년 연봉, 조선비즈 2024-05-28 보도)
// 봉급표: 인사혁신처 2026년 공무원 봉급표 [별표 12]
// ============================================================

export type ProfessorRank = "조교수" | "부교수" | "정교수";
export type SchoolGroupId = "national" | "private" | "seoul" | "metro" | "nonmetro";

export type SchoolGroup = {
  id: SchoolGroupId;
  label: string;
  averages: Record<ProfessorRank, number>;
};

export type UniversityRow = { name: string; full: number; associate: number };
export type NonTenureRow = { name: string; average: number; note: string };
export type ExtraIncomeRow = { source: string; summary: string; detail: string };
export type ProfessorFAQ = { q: string; a: string };

// ─── Meta ─────────────────────────────────────────────────
export const PF_META = {
  title: "대학교수 연봉 2026 | 국립대·사립대 직급별 평균 비교",
  description:
    "정교수 평균 1억 2,014만 원, 부교수 8,805만 원, 조교수 5,930만 원(2021년 교육부 자료). 국립대·사립대와 서울·지방 차이, 서울대·연세대 등 6개 대학 비교표 포함.",
  updatedAt: "2026-12-26",
} as const;

export const PROFESSOR_RANKS: ProfessorRank[] = ["조교수", "부교수", "정교수"];

// ─── 전국 평균 ─────────────────────────────────────────────
export const PF_NATIONWIDE: Record<ProfessorRank, number> = {
  조교수: 59_300_000,
  부교수: 88_050_000,
  정교수: 120_140_000,
};

// 홈 화면의 '차이로 보는 숫자'에서도 쓴다.
export const PF_HERO_STATS = {
  assistantProfAnnual: PF_NATIONWIDE.조교수,
  associateProfAnnual: PF_NATIONWIDE.부교수,
  fullProfAnnual: PF_NATIONWIDE.정교수,
} as const;

// ─── 설립·지역별 평균 ──────────────────────────────────────
export const SCHOOL_GROUPS: SchoolGroup[] = [
  { id: "national", label: "국공립", averages: { 조교수: 78_160_000, 부교수: 95_810_000, 정교수: 114_420_000 } },
  { id: "private", label: "사립", averages: { 조교수: 55_570_000, 부교수: 86_080_000, 정교수: 122_680_000 } },
  { id: "seoul", label: "서울", averages: { 조교수: 68_650_000, 부교수: 100_500_000, 정교수: 138_620_000 } },
  { id: "metro", label: "수도권 전체", averages: { 조교수: 62_510_000, 부교수: 95_370_000, 정교수: 132_090_000 } },
  { id: "nonmetro", label: "비수도권", averages: { 조교수: 56_200_000, 부교수: 82_230_000, 정교수: 111_510_000 } },
];

export const schoolGroup = (id: SchoolGroupId): SchoolGroup => {
  const group = SCHOOL_GROUPS.find((item) => item.id === id);
  if (!group) throw new Error(`SCHOOL_GROUPS에 ${id} 없음`);
  return group;
};

// ─── 대학별 평균 (2021년) ──────────────────────────────────
export const UNIVERSITY_ROWS: UniversityRow[] = [
  { name: "성균관대", full: 190_270_000, associate: 148_040_000 },
  { name: "연세대", full: 184_700_000, associate: 136_140_000 },
  { name: "포스텍", full: 164_090_000, associate: 117_600_000 },
  { name: "고려대", full: 158_310_000, associate: 123_440_000 },
  { name: "KAIST", full: 140_940_000, associate: 105_990_000 },
  { name: "서울대", full: 121_730_000, associate: 99_620_000 },
];

// ─── 비전임교원 평균 (2021년) ──────────────────────────────
export const NON_TENURE_ROWS: NonTenureRow[] = [
  { name: "초빙교원", average: 33_720_000, note: "157개 대학 5,922명. 국공립 3,998만 원, 사립 3,139만 원" },
  { name: "강사", average: 10_510_000, note: "4만 1,026명. 맡은 시간에 따라 금액이 달라집니다" },
  { name: "겸임교원", average: 8_790_000, note: "186개 대학 8,489명. 다른 직장이 있는 경우가 많습니다" },
];

// ─── 2026년 국립대학 교원 봉급표 (월 지급액, 1~33호봉) ─────
export const NATIONAL_PAY_STEPS_2026 = [
  2_379_500, 2_454_300, 2_529_700, 2_604_500, 2_679_900, 2_762_500, 2_844_900, 2_927_700, 3_051_900, 3_176_100, 3_300_500,
  3_424_200, 3_547_700, 3_671_200, 3_816_100, 3_960_900, 4_105_100, 4_249_300, 4_394_200, 4_537_600, 4_681_500, 4_825_500,
  5_013_100, 5_200_300, 5_387_500, 5_574_300, 5_761_100, 5_948_000, 6_090_300, 6_232_600, 6_374_700, 6_516_900, 6_659_200,
];

// ─── 연구비·외부 수입 ──────────────────────────────────────
export const EXTRA_INCOME: ExtraIncomeRow[] = [
  { source: "연구과제비", summary: "과제비 총액은 소득이 아닙니다", detail: "장비·재료비와 학생 인건비 등으로 쓰는 돈입니다. 교수 개인은 규정에 따라 연구수당 등을 받을 수 있습니다." },
  { source: "산학협력·기술이전", summary: "계약과 학교 규정에 따라 다릅니다", detail: "기업 과제나 특허에서 생긴 수입은 학교와 나누는 비율이 대학마다 다릅니다." },
  { source: "강연·자문·인세", summary: "연봉과 별개인 비정기 수입", detail: "분야와 인지도에 따라 차이가 커서 평균을 내기 어렵습니다." },
];

// ─── 출처 ──────────────────────────────────────────────────
export const PF_SOURCES = [
  { label: "직급별·국공립·사립 평균", publisher: "교수신문 2021년 12월 27일", href: "https://www.kyosu.net/news/articleView.html?idxno=83025" },
  { label: "서울·수도권·비수도권 평균", publisher: "교수신문 2021년 12월 27일", href: "https://www.kyosu.net/news/articleView.html?idxno=83030" },
  { label: "강사·초빙·겸임교원 평균", publisher: "교수신문 2022년 1월 4일", href: "https://www.kyosu.net/news/articleView.html?idxno=83353" },
  { label: "6개 대학 평균 연봉", publisher: "조선비즈 2024년 5월 28일", href: "https://v.daum.net/v/96Q5CkWAzA" },
  { label: "2026년 국립대학 교원 봉급표", publisher: "인사혁신처", href: "https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/" },
];

// ─── FAQ ──────────────────────────────────────────────────
export const PROFESSOR_FAQ: ProfessorFAQ[] = [
  {
    q: "대학교수 평균 연봉은 얼마인가요?",
    a: "2021년 교육부 자료 기준 4년제 일반대 정교수 평균은 1억 2,014만 원, 부교수는 8,805만 원, 조교수는 5,930만 원입니다. 세금을 떼기 전 금액이고 각종 수당과 급여 성격의 연구비가 들어 있습니다.",
  },
  {
    q: "국립대 교수와 사립대 교수 중 누가 더 많이 받나요?",
    a: "직급에 따라 다릅니다. 정교수는 사립이 1억 2,268만 원으로 국공립 1억 1,442만 원보다 많습니다. 조교수는 반대로 국공립이 7,816만 원, 사립이 5,557만 원으로 국공립이 2,259만 원 많습니다. 부교수도 국공립이 973만 원 많습니다.",
  },
  {
    q: "서울대 교수 연봉은 얼마인가요?",
    a: "2021년 기준 정교수 평균 1억 2,173만 원, 부교수 9,962만 원, 조교수 8,848만 원입니다. 서울대 교수협의회 보고서를 인용한 보도에 나온 금액입니다. 같은 자료에서 연세대 정교수는 1억 8,470만 원, 성균관대 정교수는 1억 9,027만 원이었습니다.",
  },
  {
    q: "연구교수 연봉은 얼마인가요?",
    a: "연구교수만 따로 집계한 전국 평균은 찾지 못했습니다. 대학이나 연구과제와 맺는 계약에 따라 금액이 달라집니다. 비전임교원 가운데 초빙교원의 2021년 평균은 3,372만 원이지만 연구교수의 평균은 아니므로, 채용 공고에 적힌 금액을 확인하는 편이 정확합니다.",
  },
  {
    q: "시간강사는 얼마를 받나요?",
    a: "강사의 2021년 평균은 연 1,051만 원입니다. 맡은 시간에 따라 달라지는 금액이라 전임교수 연봉과 바로 비교하기 어렵습니다. 이대학보가 대학알리미를 인용한 2024년 시간당 강의료는 국립대가 9만~10만 원대, 서울 사립대가 5만~6만 원대입니다.",
  },
  {
    q: "2026년 교수 연봉은 이 금액보다 높나요?",
    a: "올랐을 가능성이 있지만 확인된 전국 평균은 없습니다. 4년제 대학의 직급별 평균은 2021년보다 새로운 공개 자료를 찾지 못했습니다. 그래서 물가나 인상률로 부풀리지 않고 2021년 금액을 그대로 보여드립니다. 2026년 금액이 확정된 것은 국립대학 교원 봉급표입니다.",
  },
  {
    q: "연구비가 연봉에 포함되나요?",
    a: "이 페이지의 직급별 평균에는 급여 성격의 연구비가 들어 있습니다. 과제를 수행하는 데 쓰는 연구과제비는 다릅니다. 장비·재료비와 학생 인건비 등으로 쓰는 돈이라 과제비 총액을 교수의 소득으로 보면 안 됩니다.",
  },
];
