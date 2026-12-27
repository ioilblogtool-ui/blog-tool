// ============================================================
// 약사 연봉 2026: 공개 조사, 국세청 신고 자료, 기사에 나온 병원 채용 공고 금액만 싣는다.
// 금액 단위는 만 원. 조사마다 연도와 대상이 달라 항상 함께 적는다. (확인일 2026-12-27)
// 약국에서 일하는 약사만 따로 낸 평균, 제약회사 약사 평균은 공개 자료를 찾지 못해 싣지 않는다.
// ============================================================
import { formatMan, monthlyNetMan } from "./doctorSalary2026.ts";
import { PSS_GRADES } from "./publicServantSalary2026.ts";
import { JOBS, SOURCE as MOEL_SOURCE } from "./salaryQuiz.ts";

export { formatMan, monthlyNetMan };

export const PH_SOURCES = {
  survey2023: {
    label: "보건복지부 제2차 보건의료인력 실태조사",
    note: "2023년 요양기관(병원·약국 등) 약사 평균 연봉. 2026년 9월 발표",
    url: "https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1492074",
  },
  workplace: {
    label: "약사공론, 약사 인력 10년 변화",
    note: "같은 조사의 근무처별 인원과 평균 나이",
    url: "https://www.kpanews.co.kr/news/articleView.html?idxno=545024",
  },
  moel: {
    label: "고용노동부 고용형태별근로실태조사",
    note: `${MOEL_SOURCE.year}년 약사 및 한약사 월급. 월급을 받는 사람만 조사`,
    url: MOEL_SOURCE.url,
  },
  career2022: {
    label: "데일리팜, 경력별 약사 월급",
    note: "고용노동부 2022년 자료. 2023년 8월 기사",
    url: "https://www.dailypharm.com/newsView.html?ID=303572",
  },
  ownerIncome: {
    label: "데일리팜, 약사 사업소득",
    note: "국세청 2024년 신고 자료. 한약사 포함",
    url: "https://www.dailypharm.com/user/news/341421",
  },
  ownerRegion: {
    label: "데일리팜, 지역별 약사 사업소득",
    note: "같은 국세청 자료의 시도별 평균",
    url: "https://www.dailypharm.com/user/news/341462",
  },
  jobs202501: {
    label: "데일리팜, 대학병원 약사 채용",
    note: "2025년 1월 3일 기사",
    url: "https://www.dailypharm.com/user/news/9610",
  },
  jobs202412: {
    label: "데일리팜, 종합병원 약사 구인",
    note: "2024년 12월 10일 기사",
    url: "https://www.dailypharm.com/user/news/10307",
  },
  jobs202409: {
    label: "데일리팜, 지방병원 약사 구인",
    note: "2024년 9월 24일 기사",
    url: "https://www.dailypharm.com/user/news/13125",
  },
  jobs202402: {
    label: "데일리팜, 대학병원 약사 채용",
    note: "2024년 2월 14일 기사",
    url: "https://www.dailypharm.com/newsView.html?ID=308839",
  },
  officer: {
    label: "청년의사, 약무직 특수업무수당 인상",
    note: "2026년 1월부터 월 14만 원",
    url: "http://www.docdocdoc.co.kr/news/articleView.html?idxno=3035320",
  },
} as const;

// ─── 평균 ──────────────────────────────────────────────────
export const PHARMACIST_AVG_2023 = 8_426;
export const PHARMACIST_AVG_2020 = 8_416;

const moel = JOBS.find((job) => job.code === "242")!;
/** 월급 받는 약사(한약사 포함)의 2025년 월급과 연봉 */
export const EMPLOYED_2025 = {
  monthly: Math.round(moel.monthly / 10),
  annual: Math.round((moel.monthly * 12) / 10),
  hours: moel.hours,
  workers: moel.workers,
};

// ─── 대학병원 채용 공고 (연봉이 높은 순서) ──────────────────
export type HospitalPosting = {
  id: string; name: string; area: string; metro: boolean; annual: number; orMore?: boolean; date: string; note: string; source: keyof typeof PH_SOURCES;
};

export const HOSPITAL_POSTINGS: HospitalPosting[] = [
  { id: "dankook", name: "단국대병원", area: "충남 천안", metro: false, annual: 8_700, date: "2024년 2월", note: "정규직, 수당 포함", source: "jobs202402" },
  { id: "sch-gumi", name: "순천향대 구미병원", area: "경북 구미", metro: false, annual: 8_040, date: "2025년 1월", note: "주간 근무, 당직·연장 수당 별도", source: "jobs202501" },
  { id: "cha-gumi", name: "차의과대 구미차병원", area: "경북 구미", metro: false, annual: 8_000, date: "2024년 12월", note: "주간 초임, 월 2회 당직", source: "jobs202412" },
  { id: "wonkwang", name: "원광대병원", area: "전북 익산", metro: false, annual: 7_700, date: "2025년 1월", note: "정규직, 면허 취득 예정자도 지원 가능", source: "jobs202501" },
  { id: "inha", name: "인하대병원", area: "인천", metro: true, annual: 7_177, date: "2024년 9월", note: "정규직, 월세 일부 지원", source: "jobs202409" },
  { id: "wonju", name: "원주세브란스기독병원", area: "강원 원주", metro: false, annual: 7_000, orMore: true, date: "2024년 9월", note: "정규직, 야간·시간외 수당 별도", source: "jobs202409" },
  { id: "bundang-cha", name: "분당차병원", area: "경기 성남", metro: true, annual: 6_500, date: "2024년 2월", note: "정규직", source: "jobs202402" },
  { id: "gil", name: "가천대 길병원", area: "인천", metro: true, annual: 6_400, date: "2024년 9월", note: "정규직", source: "jobs202409" },
];

/** 신규 약사 기준이라고 밝힌 공고 */
export const NEW_HIRE_INHA_2024 = 6_476;

/** 야간 전담 약사가 한 번 일하고 받는 돈 (만 원) */
export const NIGHT_POSTINGS = [
  { name: "차의과대 구미차병원", perShift: 75, date: "2024년 12월" },
  { name: "순천향대 구미병원", perShift: 69.75, date: "2024년 9월" },
  { name: "가천대 길병원", perShift: 60, date: "2024년 9월" },
] as const;
/** 길병원 공고의 월 평균 근무 횟수 */
export const NIGHT_SHIFTS_PER_MONTH = 10;

const postingAmounts = HOSPITAL_POSTINGS.map((p) => p.annual);
export const POSTING_MIN = Math.min(...postingAmounts);
export const POSTING_MAX = Math.max(...postingAmounts);

// ─── 근무처별 인원 (2023년) ─────────────────────────────────
export const WORKPLACE_ROWS = [
  { name: "약국", people: 32_906, age: 49.4 },
  { name: "상급종합병원", people: 2_387, age: 34.8 },
  { name: "종합병원", people: 2_121, age: 39.9 },
  { name: "요양병원", people: 1_634, age: 57.2 },
  { name: "병원", people: 1_350, age: 51.9 },
] as const;
export const WORKPLACE_TOTAL = 40_748;

// ─── 경력별 월급 (2022년, 만 원) ────────────────────────────
/** 5~10년 금액은 기사에 단위가 잘못 적혀 있어 싣지 않는다 */
export const CAREER_ROWS = [
  { id: "under1", label: "1년 미만", monthly: 432.5 },
  { id: "1to3", label: "1~3년", monthly: 456.8 },
  { id: "3to5", label: "3~5년", monthly: 478.6 },
  { id: "over10", label: "10년 이상", monthly: 514.2 },
] as const;

// ─── 약국을 운영하는 약사의 사업소득 (국세청 2024년, 만 원) ──
export const OWNER_2024 = { people: 27_640, average: 10_116, previous: 10_288, top1: 72_143, top10: 32_917, male: 10_456, female: 9_765 } as const;

export const OWNER_REGIONS = [
  { name: "울산", income: 12_448 },
  { name: "충북", income: 12_156 },
  { name: "전남", income: 11_865 },
  { name: "경북", income: 11_769 },
  { name: "경남", income: 11_090 },
  { name: "인천", income: 10_095 },
  { name: "부산", income: 9_974 },
  { name: "제주", income: 9_722 },
  { name: "경기", income: 9_632 },
  { name: "서울", income: 9_283 },
] as const;

export const OWNER_AGES = [
  { label: "40세 미만", male: 9_027, female: 7_567 },
  { label: "40대", male: 12_209, female: 10_706 },
  { label: "50대", male: 12_316, female: 11_186 },
  { label: "60세 이상", male: 9_129, female: 8_972 },
] as const;

// ─── 약무직 공무원 ─────────────────────────────────────────
const grade7 = PSS_GRADES.find((grade) => grade.id === "7")!.hobong[0];
export const OFFICER_ALLOWANCE = 140_000;
export const OFFICER_7_BASE = grade7.monthlyBase;
/** 7급 1호봉 봉급 + 직급보조비 + 급식비 + 약무직 특수업무수당 */
export const OFFICER_7_MONTHLY = grade7.monthlyGross + OFFICER_ALLOWANCE;

// ─── 문구 ──────────────────────────────────────────────────
const num = (n: number) => n.toLocaleString("ko-KR");
const range = `${num(POSTING_MIN)}만~${num(POSTING_MAX)}만 원`;

export const PH_META = {
  title: "약사 연봉 2026 | 대학병원·약국·개국 약사 비교",
  description: `약사 평균 연봉은 ${formatMan(PHARMACIST_AVG_2023)}, 대학병원 채용 공고는 ${range}. 월급 받는 약사와 약국 주인의 소득, 경력별 월급, 지역별 차이와 세후 실수령까지 비교.`,
  updatedAt: "2026-12-27",
};

export const PH_INTRO = [
  `약사 연봉을 찾으면 자료마다 금액이 다릅니다. 보건복지부 조사 평균은 ${formatMan(PHARMACIST_AVG_2023)}이고, 고용노동부 조사로 계산하면 ${formatMan(EMPLOYED_2025.annual)}입니다. 고용노동부는 월급을 받는 사람만 조사하고 한약사도 함께 셉니다. 어느 한쪽이 틀린 것이 아니라 조사한 사람이 다르므로, 내 상황에 가까운 쪽을 보면 됩니다.`,
  `대학병원 약사 연봉은 병원 종류별로 나눈 정부 통계가 없습니다. 그래서 채용 기사에 금액이 나온 병원만 모았고, 범위는 ${range}입니다. 당직비와 야간 수당을 넣은 금액인지 뺀 금액인지가 병원마다 다르므로, 공고를 비교할 때는 총액보다 포함된 수당부터 확인해야 합니다.`,
  `약국을 직접 운영하는 약사는 월급이 아니라 사업소득을 얻습니다. 2024년 평균은 ${formatMan(OWNER_2024.average)}으로 임대료와 직원 월급, 약값을 뺀 뒤 세금을 내기 전 금액입니다. 상위 10%가 평균 ${formatMan(OWNER_2024.top10)}을 벌어 평균을 끌어올리므로, 보통 약국의 소득은 평균보다 낮을 수 있습니다.`,
  "약국에 고용된 약사만 따로 낸 평균과 제약회사 약사 평균은 공개된 조사를 찾지 못해 싣지 않았습니다. 구인 글이나 추정 글에 나오는 금액은 세후 월급인지 세전 연봉인지 섞여 있는 경우가 많습니다. 제안을 받았다면 세전 금액, 주당 근무시간, 퇴직금 포함 여부를 같은 기준으로 맞춰 비교하세요.",
];

export const PHARMACIST_FAQ = [
  {
    q: "약사 평균 연봉은 얼마인가요?",
    a: `보건복지부 조사에서 2023년 병원과 약국 등에서 일하는 약사의 평균 연봉은 세전 ${formatMan(PHARMACIST_AVG_2023)}입니다. 전부 월급으로 받는다고 보면 2026년 요율로 한 달 실수령은 약 ${num(monthlyNetMan(PHARMACIST_AVG_2023))}만 원으로 추정됩니다.`,
  },
  {
    q: "대학병원 약사 초봉은 얼마인가요?",
    a: `인하대병원은 2024년 2월 신규 약사 기준 연봉을 ${formatMan(NEW_HIRE_INHA_2024)}으로 공고했고, 구미차병원은 2024년 12월 주간 초임을 8,000만 원으로 공고했습니다. 서울의 대형 대학병원은 공고에 금액을 적지 않는 곳이 많아 지원 전에 병원에 확인해야 합니다.`,
  },
  {
    q: "지방 병원이 연봉을 더 많이 주나요?",
    a: "모은 공고에서는 그랬습니다. 인천과 성남의 병원은 6,400만~7,177만 원, 천안·구미·익산·원주의 병원은 7,000만~8,700만 원이었습니다. 다만 병원 8곳의 공고라 전국 평균으로 볼 수는 없습니다.",
  },
  {
    q: "약국을 차리면 얼마나 버나요?",
    a: `국세청에 신고한 2024년 약사(한약사 포함) 사업소득은 평균 ${formatMan(OWNER_2024.average)}입니다. 비용을 빼고 세금을 내기 전 금액입니다. 시도별로는 울산이 ${formatMan(OWNER_REGIONS[0].income)}으로 가장 높고 서울이 ${formatMan(OWNER_REGIONS[OWNER_REGIONS.length - 1].income)}으로 가장 낮습니다.`,
  },
  {
    q: "경력이 쌓이면 월급이 많이 오르나요?",
    a: "의사나 간호사보다 적게 오릅니다. 2022년 고용노동부 자료에서 1년 미만은 월 432만 5천 원, 10년 이상은 514만 2천 원으로 약 19% 차이였습니다. 같은 자료에서 간호사는 62%, 의사는 83% 차이가 났습니다.",
  },
  {
    q: "공무원 약사는 얼마를 받나요?",
    a: `7급 1호봉이라면 봉급과 직급보조비, 급식비, 약무직 특수업무수당을 더해 세전 월 약 ${num(Math.round(OFFICER_7_MONTHLY / 10_000))}만 원입니다. 특수업무수당은 2026년 1월부터 월 7만 원에서 14만 원으로 올랐습니다. 명절휴가비와 성과상여금은 따로 받습니다.`,
  },
];
