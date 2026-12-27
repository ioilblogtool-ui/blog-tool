// ============================================================
// 간호사 연봉 2026: 정부 조사, 병원간호사회 조사, 공시와 기사에 나온 금액만 싣는다.
// 금액 단위는 만 원. 조사마다 연도와 대상이 달라 항상 함께 적는다. (확인일 2026-12-27)
// 삼성서울병원·서울아산병원 등 사립 대형병원의 병원별 초봉은 공개 자료를 찾지 못해 싣지 않는다.
// ============================================================
import { formatMan, monthlyNetMan } from "./doctorSalary2026.ts";
import { PSS_GRADES } from "./publicServantSalary2026.ts";
import { JOBS, SOURCE as MOEL_SOURCE } from "./salaryQuiz.ts";

export { formatMan, monthlyNetMan };

export const NS_SOURCES = {
  survey2023: {
    label: "보건복지부 제2차 보건의료인력 실태조사",
    note: "2023년 병원·의원 등에서 일한 간호사 평균 연봉. 2026년 9월 발표",
    url: "https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1492074",
  },
  region2023: {
    label: "간호사신문, 지역별 간호사 임금",
    note: "같은 조사의 시도별 평균과 전문간호사 평균. 2026년 11월 기사",
    url: "https://www.nursenews.co.kr/news/articleView.html?idxno=46318",
  },
  newHire2023: {
    label: "후생신보, 신규 간호사 초봉",
    note: "병원간호사회가 병원 200곳을 조사한 2023년 초봉과 중간관리자 연봉. 2025년 3월 기사",
    url: "http://www.whosaeng.com/159824",
  },
  hospital2020: {
    label: "참여연대 월간복지동향, 간호사 임금과 이직률",
    note: "보건복지부 1차 조사(2020년)의 병원 종류별 평균",
    url: "https://peoplepower21.org/welfarenow/1967502",
  },
  career2022: {
    label: "데일리팜, 경력별 간호사 월급",
    note: "고용노동부 2022년 자료. 2023년 8월 기사",
    url: "https://www.dailypharm.com/user/news/24945",
  },
  moel: {
    label: "고용노동부 고용형태별근로실태조사",
    note: `${MOEL_SOURCE.year}년 간호사 월급`,
    url: MOEL_SOURCE.url,
  },
  national2025: {
    label: "메디파나뉴스, 국립병원 신입 초임",
    note: "공공기관 경영정보(알리오)의 2025년 결산. 간호사만이 아니라 신입 직원 전체 평균. 2026년 5월 기사",
    url: "https://www.medipana.com/news/articleView.html?idxno=410686",
  },
  union2025: {
    label: "데일리메디, 국립대병원 20년차 간호사 연봉",
    note: "서울대병원 노조가 낸 자료. 2025년 9월 기사",
    url: "https://www.dailymedi.com/news/news_view.php?wr_id=929378",
  },
  nightLaw: {
    label: "국가법령정보센터, 근로기준법 제56조",
    note: "밤 10시부터 다음 날 아침 6시까지 일하면 통상임금의 50% 이상을 더 준다",
    url: "https://www.law.go.kr/법령/근로기준법/제56조",
  },
} as const;

// ─── 평균 ──────────────────────────────────────────────────
export const NURSE_AVG_2023 = 5_195;
export const NURSE_AVG_2013 = 3_698;
/** 전문간호사 자격이 있는 간호사의 2023년 평균 */
export const SPECIALIST_AVG_2023 = 7_209;

const moel = JOBS.find((job) => job.code === "243")!;
/** 2025년 간호사 월급과 연봉 */
export const NURSE_2025 = { monthly: Math.round(moel.monthly / 10), annual: Math.round((moel.monthly * 12) / 10), hours: moel.hours };

// ─── 신규 간호사 초봉 (2023년) ──────────────────────────────
export const NEW_HIRE_AVG = 4_136;
export const NEW_HIRE_MIN = 3_200;
export const NEW_HIRE_MAX = 5_469;
export const NEW_HIRE_ROWS = [
  { id: "small", name: "200병상 미만", four: 3_622, three: 3_510 },
  { id: "large", name: "2,000병상 이상", four: 5_209, three: 5_373 },
] as const;

// ─── 국립병원 신입 직원 초임 (2025년 결산, 전체 직종) ───────
export const NATIONAL_NEW_HIRE = [
  { name: "서울대병원", annual: 5_375 },
  { name: "경북대병원", annual: 4_549 },
  { name: "부산대병원", annual: 4_500 },
  { name: "건강보험 일산병원", annual: 4_423 },
  { name: "충남대병원", annual: 4_420 },
  { name: "강원대병원", annual: 3_412 },
] as const;
export const NATIONAL_NEW_HIRE_AVG = 4_202;

// ─── 경력별 월급 (2022년, 만 원) ────────────────────────────
export const CAREER_ROWS = [
  { id: "under1", label: "1년 미만", monthly: 302.9 },
  { id: "1to3", label: "1~3년", monthly: 347.9 },
  { id: "3to5", label: "3~5년", monthly: 371.9 },
  { id: "5to10", label: "5~10년", monthly: 400.8 },
  { id: "over10", label: "10년 이상", monthly: 491.7 },
] as const;
export const CAREER_RISE = Math.round((CAREER_ROWS[4].monthly / CAREER_ROWS[0].monthly - 1) * 100);

// ─── 병원 종류별 (2020년 평균 연봉과 이직률, 2023년 중간관리자 연봉) ──
export const HOSPITAL_ROWS = [
  { id: "tertiary", name: "상급종합병원", detail: "대형 대학병원", annual: 6_047, turnover: 10.7, manager: 8_338 },
  { id: "general", name: "종합병원", detail: "100병상 이상", annual: 4_876, turnover: 16.2, manager: 6_293 },
  { id: "hospital", name: "병원", detail: "30병상 이상", annual: 3_964, turnover: 27.3, manager: 4_697 },
  { id: "care", name: "요양병원", detail: "장기 입원 환자", annual: 3_444, turnover: 35.0, manager: 5_117 },
] as const;
export const NURSE_AVG_2020 = 4_745;
export const MANAGER_AVG_2023 = 6_639;

// ─── 20년차 국립대병원 간호사 (2025년 노조 자료) ────────────
export const SNUH_YEARS = [
  { label: "1년차", annual: 4_871 },
  { label: "5년차", annual: 5_298 },
  { label: "20년차", annual: 6_392 },
] as const;
export const YEAR20_ROWS = [
  { name: "경북대치과병원", annual: 8_033 },
  { name: "제주대병원", annual: 7_757 },
  { name: "충북대병원", annual: 7_577 },
  { name: "경북대병원", annual: 7_268 },
  { name: "강원대병원", annual: 6_400 },
  { name: "서울대병원", annual: SNUH_YEARS[2].annual },
] as const;

// ─── 지역별 (2023년) ───────────────────────────────────────
export const REGION_ROWS = [
  { name: "서울", annual: 5_899 },
  { name: "강원", annual: 5_401 },
  { name: "충남", annual: 5_256 },
  { name: "경기", annual: 5_170 },
  { name: "울산", annual: 5_103 },
  { name: "부산", annual: 4_784 },
  { name: "경남", annual: 4_709 },
  { name: "제주", annual: 4_670 },
  { name: "경북", annual: 4_667 },
  { name: "전남", annual: 4_403 },
] as const;

// ─── 나이트 수당 예시 ──────────────────────────────────────
/** 밤 10시~아침 6시 8시간 가운데 쉬는 시간 1시간을 뺀 7시간 */
export const NIGHT_HOURS = 7;
export const NIGHT_EXAMPLES = [13_000, 15_000, 18_000].map((hourly) => ({ hourly, perShift: hourly * 0.5 * NIGHT_HOURS }));
export const NIGHT_SHIFTS = 6;

// ─── 간호직 공무원 ─────────────────────────────────────────
const grade8 = PSS_GRADES.find((grade) => grade.id === "8")!.hobong[0];
export const OFFICER_8_BASE = grade8.monthlyBase;
/** 8급 1호봉 봉급 + 직급보조비 + 급식비 */
export const OFFICER_8_MONTHLY = grade8.monthlyGross;

// ─── 문구 ──────────────────────────────────────────────────
const num = (n: number) => n.toLocaleString("ko-KR");
const small = NEW_HIRE_ROWS[0];
const large = NEW_HIRE_ROWS[1];
const [tertiary, general, hospital, care] = HOSPITAL_ROWS;
const night = NIGHT_EXAMPLES[1];

export const NS_META = {
  title: "간호사 연봉 2026 | 신규 초봉·경력별 월급·병원별 비교",
  description: `간호사 평균 연봉은 ${formatMan(NURSE_AVG_2023)}, 신규 초봉은 평균 ${formatMan(NEW_HIRE_AVG)}. 병원 규모별 초봉, 1년 미만부터 10년 이상까지 경력별 월급, 지역별 차이와 세후 실수령 비교.`,
  updatedAt: "2026-12-27",
};

export const NS_INTRO = [
  `간호사 연봉은 공무원처럼 정해진 봉급표가 없어 병원마다 다릅니다. 보건복지부 조사에서 2023년 평균은 ${formatMan(NURSE_AVG_2023)}이었고, 고용노동부의 2025년 월급으로 계산하면 ${formatMan(NURSE_2025.annual)}입니다. 두 금액 모두 신규부터 수간호사까지 합친 평균이므로, 갓 입사한 간호사라면 이보다 낮은 것이 보통입니다.`,
  `신규 초봉은 병원 크기에 따라 차이가 큽니다. 병원간호사회가 병원 200곳을 조사한 2023년 결과에서 4년제 졸업자의 초봉은 200병상 미만이 평균 ${formatMan(small.four)}, 2,000병상 이상이 ${formatMan(large.four)}이었습니다. 1년에 ${num(large.four - small.four)}만 원 차이입니다. 가장 낮은 곳은 ${formatMan(NEW_HIRE_MIN)}, 가장 높은 곳은 ${formatMan(NEW_HIRE_MAX)}이었습니다.`,
  `병원 종류별 평균은 2020년 조사까지만 공개된 금액을 찾았습니다. 상급종합병원 ${formatMan(tertiary.annual)}, 종합병원 ${formatMan(general.annual)}, 병원 ${formatMan(hospital.annual)}, 요양병원 ${formatMan(care.annual)} 순서입니다. 지금은 금액이 올랐겠지만 순서를 가늠하는 데는 쓸 수 있습니다. 이직률은 반대로 요양병원이 가장 높고 상급종합병원이 가장 낮았습니다.`,
  "서울아산병원, 삼성서울병원, 세브란스병원처럼 큰 사립병원의 병원별 초봉은 공식 자료가 없어 싣지 않았습니다. 인터넷에 도는 금액은 나이트 수당과 성과급을 넣었는지에 따라 같은 병원도 수백만 원씩 다릅니다. 합격한 병원을 비교할 때는 기본급, 나이트 횟수와 수당, 상여금이 각각 얼마인지 나눠서 확인하세요.",
];

export const NURSE_FAQ = [
  {
    q: "간호사 평균 연봉은 얼마인가요?",
    a: `보건복지부 조사에서 2023년 평균은 세전 ${formatMan(NURSE_AVG_2023)}입니다. 전부 월급으로 받는다고 보면 2026년 요율로 한 달 실수령은 약 ${num(monthlyNetMan(NURSE_AVG_2023))}만 원으로 추정됩니다. 전문간호사 자격이 있는 간호사의 평균은 ${formatMan(SPECIALIST_AVG_2023)}이었습니다.`,
  },
  {
    q: "신규 간호사 초봉은 얼마인가요?",
    a: `2023년 병원 200곳의 4년제 졸업자 초봉은 평균 ${formatMan(NEW_HIRE_AVG)}이고, 2026년 요율로 한 달 실수령은 약 ${num(monthlyNetMan(NEW_HIRE_AVG))}만 원입니다. 200병상 미만은 평균 ${formatMan(small.four)}, 2,000병상 이상은 ${formatMan(large.four)}이었습니다.`,
  },
  {
    q: "빅5 병원 간호사 초봉은 얼마인가요?",
    a: `병원별 공식 금액을 찾은 곳은 서울대병원뿐입니다. 2025년 결산에서 신입 직원 초임은 ${formatMan(NATIONAL_NEW_HIRE[0].annual)}이었는데, 간호사 말고 다른 직종도 섞인 평균입니다. 노조가 낸 자료에서 1년차 간호사는 ${formatMan(SNUH_YEARS[0].annual)}이었습니다. 다른 네 병원은 채용 공고나 병원에 직접 확인해야 합니다.`,
  },
  {
    q: "경력이 쌓이면 월급이 얼마나 오르나요?",
    a: `고용노동부 2022년 자료에서 1년 미만은 월 ${CAREER_ROWS[0].monthly}만 원, 5~10년은 ${CAREER_ROWS[3].monthly}만 원, 10년 이상은 ${CAREER_ROWS[4].monthly}만 원이었습니다. 1년 미만과 10년 이상의 차이는 ${CAREER_RISE}%입니다. 같은 사람이 받은 돈을 따라간 것이 아니라 그해에 일한 간호사를 경력별로 나눈 평균입니다.`,
  },
  {
    q: "나이트 수당은 얼마나 되나요?",
    a: `직원이 5명 이상인 병원은 밤 10시부터 아침 6시까지 일한 시간에 통상시급의 50% 이상을 더 줘야 합니다. 통상시급이 ${num(night.hourly)}원이고 쉬는 시간을 뺀 ${NIGHT_HOURS}시간을 일하면 한 번에 ${num(night.perShift)}원, 한 달 ${NIGHT_SHIFTS}번이면 ${num(night.perShift * NIGHT_SHIFTS)}원입니다. 병원이 따로 주는 수당이 있으면 더 많아집니다.`,
  },
  {
    q: "보건소에서 일하는 간호직 공무원은 얼마를 받나요?",
    a: `8급 1호봉이라면 2026년 봉급 ${num(OFFICER_8_BASE)}원에 직급보조비와 급식비를 더해 세전 월 ${num(OFFICER_8_MONTHLY)}원입니다. 명절휴가비, 성과상여금, 간호직에게 주는 수당은 따로 받고, 병원 경력이 있으면 더 높은 호봉에서 시작할 수 있습니다.`,
  },
];
