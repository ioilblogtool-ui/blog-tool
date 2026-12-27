// ============================================================
// 의사 연봉 2026: 공개 조사에 나온 금액만 싣는다.
// 금액 단위는 만 원. 조사마다 연도와 대상이 달라 year·basis 를 함께 적는다.
// 세후 금액은 연봉 실수령액 계산기와 같은 식(estimateSalaryNet)으로 계산한 추정값이다.
// ============================================================
import { estimateSalaryNet } from "../../public/scripts/payroll-estimate-2026-core.js";
import { JOBS, SOURCE as MOEL_SOURCE } from "./salaryQuiz.ts";

export type Source = { label: string; note: string; url: string };

export const DR_SOURCES = {
  survey2023: {
    label: "보건복지부 제2차 보건의료인력 실태조사",
    note: "2023년 연봉, 2026년 9월 발표. 주 40시간 이상 상근 의사, 인턴·레지던트 제외",
    url: "https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1492074",
  },
  survey2020: {
    label: "보건복지부 제1차 보건의료인력 실태조사",
    note: "2020년 연봉, 2022년 7월 발표. 개원의·봉직의, 성별 평균",
    url: "https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=372084",
  },
  clinic2020: {
    label: "청년의사, 의원 표시과목별 평균 임금",
    note: "제1차 실태조사의 2020년 전공과별 의원 의사 연봉",
    url: "https://www.docdocdoc.co.kr/news/articleView.html?idxno=2024855",
  },
  specialist2020: {
    label: "세계일보, 진료과별 의사 연봉 편차",
    note: "제1차 실태조사의 2020년 전문의 연봉(의원·병원 모두 포함)",
    url: "https://www.segye.com/newsView/20240225501644",
  },
  clinic2022: {
    label: "조세일보, 의사 인력 임금 추이",
    note: "보건복지부가 2024년 5월 법원에 낸 2022년 의원 의사 연봉",
    url: "https://m.joseilbo.com/news/view.htm?newsid=516711",
  },
  clinic2022b: {
    label: "머니투데이, 의사 평균연봉 3억 돌파",
    note: "같은 자료의 정신건강의학과 연봉",
    url: "https://news.mt.co.kr/mtview.php?no=2024051423110083448",
  },
  resident2022: {
    label: "청년의사, 2022년 전공의 실태조사",
    note: "대한전공의협의회 조사. 연차별·전공별 세후 월급",
    url: "https://www.docdocdoc.co.kr/news/articleView.html?idxno=3002141",
  },
  resident2026: {
    label: "청년의사, 2026년 전공의 임금 실태조사",
    note: "수련병원 58곳 전공의 204명의 2026년 4~9월 급여명세서",
    url: "https://www.docdocdoc.co.kr/news/articleView.html?idxno=3045494",
  },
  professor2025: {
    label: "세계일보, 국립대병원 의사 수와 연봉",
    note: "국회 제출 자료. 2025년에 책정된 평균 연봉",
    url: "https://v.daum.net/v/20250527053055876",
  },
  moel2025: {
    label: "고용노동부 고용형태별근로실태조사",
    note: "2025년 6월 기준 의료 진료 전문가의 월 임금총액",
    url: "https://stathtml.moel.go.kr/statHtml/statHtml.do?conn_path=I3&orgId=118&tblId=DT_118N_PAYM41",
  },
} satisfies Record<string, Source>;

// ─── 표시 도구 ──────────────────────────────────────────────
/** 만 원 → "2억 8,518만 원" */
export const formatMan = (man: number) => {
  const eok = Math.floor(man / 10_000);
  const rest = Math.round(man % 10_000);
  if (!eok) return `${rest.toLocaleString("ko-KR")}만 원`;
  return rest ? `${eok}억 ${rest.toLocaleString("ko-KR")}만 원` : `${eok}억 원`;
};

/** 연봉(만 원)을 전부 월급으로 받을 때의 월 실수령(만 원). 1인 가구, 2026년 요율 */
export const monthlyNetMan = (annualMan: number, year = "2026") => Math.round(estimateSalaryNet(annualMan * 10_000, { year }).monthlyNet / 10_000);

// ─── 2023년 평균 ────────────────────────────────────────────
export const DOCTOR_AVG_2023 = 28_518;

export const HOSPITAL_ROWS = [
  { id: "hospital", name: "병원", detail: "30병상 이상 중소병원", annual: 35_427 },
  { id: "clinic", name: "의원", detail: "동네 의원. 원장과 고용된 의사 모두 포함", annual: 32_599 },
  { id: "general", name: "종합병원", detail: "100병상 이상", annual: 25_145 },
  { id: "tertiary", name: "상급종합병원", detail: "대형 대학병원", annual: 19_976 },
] as const;

export const OTHER_JOBS_2023 = [
  { name: "의사", annual: DOCTOR_AVG_2023, href: null },
  { name: "치과의사", annual: 20_277, href: null },
  { name: "한의사", annual: 10_368, href: null },
  { name: "약사", annual: 8_426, href: "/reports/pharmacist-salary-2026/" },
  { name: "간호사", annual: 5_195, href: "/reports/nurse-salary-2026/" },
] as const;

// ─── 개원의·봉직의, 성별 (2020년) ───────────────────────────
export const OWNER_2020 = 29_428;
export const EMPLOYED_2020 = 18_539;
export const MALE_2020 = 24_825;
export const FEMALE_2020 = 17_287;

// ─── 월급 받는 의료 진료 전문가 (2025년) ────────────────────
const moelDoctor = JOBS.find((j) => j.code === "241")!;
/** 월 임금총액(만 원)과 12개월 환산 연봉(만 원). 연봉 맞히기 게임과 같은 값 */
export const MOEL_DOCTOR = {
  year: MOEL_SOURCE.year,
  monthly: Math.round(moelDoctor.monthly / 10),
  annual: Math.round((moelDoctor.monthly * 12) / 10),
};

// ─── 전공과별 ───────────────────────────────────────────────
export type SpecialtyRow = {
  name: string;
  /** 의원 의사, 2020년 */
  clinic2020?: number;
  /** 의원 의사, 2022년 (공개된 과만) */
  clinic2022?: number;
  /** 전문의 전체, 2020년 (공개된 과만) */
  specialist2020?: number;
};

/** 2020년 의원 연봉이 높은 순서. 의원 값이 없는 과는 맨 뒤 */
export const SPECIALTY_ROWS: SpecialtyRow[] = [
  { name: "흉부외과", clinic2020: 48_799, specialist2020: 22_600 },
  { name: "안과", clinic2020: 45_836, clinic2022: 61_500, specialist2020: 38_900 },
  { name: "정형외과", clinic2020: 40_284, clinic2022: 47_100, specialist2020: 37_600 },
  { name: "재활의학과", clinic2020: 37_933, specialist2020: 28_000 },
  { name: "신경외과", clinic2020: 37_064, specialist2020: 32_600 },
  { name: "마취통증의학과", clinic2020: 34_431, clinic2022: 39_100 },
  { name: "영상의학과", clinic2020: 31_864 },
  { name: "피부과", clinic2020: 30_263, specialist2020: 28_500 },
  { name: "신경과", clinic2020: 30_067 },
  { name: "외과", clinic2020: 29_612, specialist2020: 22_400 },
  { name: "내과", clinic2020: 27_171, clinic2022: 36_700 },
  { name: "비뇨의학과", clinic2020: 26_363 },
  { name: "산부인과", clinic2020: 25_923, specialist2020: 23_700 },
  { name: "정신건강의학과", clinic2020: 23_581, clinic2022: 27_700 },
  { name: "성형외과", clinic2020: 23_208 },
  { name: "이비인후과", clinic2020: 16_929, clinic2022: 41_300 },
  { name: "가정의학과", clinic2020: 14_972 },
  { name: "소아청소년과", clinic2020: 10_875, specialist2020: 13_500 },
  { name: "응급의학과", specialist2020: 23_400 },
];

// ─── 인턴·레지던트 ──────────────────────────────────────────
export const RESIDENT_NET_AVG_2022 = 398;
export const MONTHLY_HOURS = 209;
export const MINIMUM_WAGE_2026 = 10_320;
export const RESIDENT_HOURLY_AVG_2026 = 12_716;

/** net2022: 세후 월급(만 원, 당직비 포함 실제 수령), hourly2026: 2026년 통상시급(원, 당직·시간외수당 제외) */
export const RESIDENT_ROWS = [
  { name: "인턴", net2022: 393, hourly2026: 12_098 },
  { name: "레지던트 1년차", net2022: 401, hourly2026: 12_117 },
  { name: "레지던트 2년차", net2022: 403, hourly2026: 12_624 },
  { name: "레지던트 3년차", net2022: 397, hourly2026: 13_111 },
  { name: "레지던트 4년차", net2022: 398, hourly2026: 13_164 },
] as const;
/** 통상시급 × 209시간 = 당직·시간외수당을 뺀 세전 월급(만 원) */
export const baseMonthlyMan = (hourly: number) => Math.round((hourly * MONTHLY_HOURS) / 10_000);

export const RESIDENT_SPECIALTY_2022 = { highest: [["흉부외과", 605], ["외과", 512]], lowest: [["직업환경의학과", 355], ["정신건강의학과", 362]] } as const;

// ─── 국립대병원 교수 (2025년 책정) ──────────────────────────
export const PROFESSOR_ROWS = [
  { hospital: "서울대병원", professor: "겸직교수 1억 5,600만 원, 임상교수 2억 7,300만 원", contract: "1억 8,000만 원" },
  { hospital: "강원대병원", professor: "겸직교수 1억 1,514만 원, 임상교수 1억 7,066만 원", contract: "촉탁의 3억 2,000만 원" },
  { hospital: "제주대병원", professor: "겸직교수 1억 6,700만 원", contract: "2억 4,400만 원" },
  { hospital: "경상국립대병원", professor: "1억 5,000만~1억 6,000만 원", contract: "본원 2억 8,000만 원, 분원 3억 2,700만 원" },
] as const;

// ─── 문구 ───────────────────────────────────────────────────
const hosp = Object.fromEntries(HOSPITAL_ROWS.map((h) => [h.id, h.annual])) as Record<(typeof HOSPITAL_ROWS)[number]["id"], number>;
const spec = (name: string) => SPECIALTY_ROWS.find((s) => s.name === name)!;
const ratio = (a: number, b: number) => Math.round((a / b) * 100);

export const DR_META = {
  title: "의사 연봉 2026 | 전공과·병원별 평균과 월급 비교",
  description: `의사 평균 연봉 ${formatMan(DOCTOR_AVG_2023)}(2023년 조사). 상급종합병원부터 동네 의원까지, 안과·정형외과 등 전공과별 연봉과 인턴·레지던트 월급, 세후 월 실수령을 표로 비교.`,
} as const;

export const DR_INTRO = [
  `보건복지부가 2026년 9월에 발표한 조사에서 의사의 평균 연봉은 ${formatMan(DOCTOR_AVG_2023)}이었습니다. 2023년 한 해 소득이고, 주 40시간 이상 일하는 의사만 계산했습니다. 인턴과 레지던트는 빠져 있어서 갓 졸업한 의사까지 넣은 평균보다 높습니다. 전부 월급으로 받는다고 보고 세금과 4대보험을 빼면 한 달에 약 ${monthlyNetMan(DOCTOR_AVG_2023).toLocaleString("ko-KR")}만 원입니다.`,
  `큰 병원에서 일할수록 연봉이 높을 것 같지만 결과는 반대였습니다. 상급종합병원 의사는 ${formatMan(hosp.tertiary)}으로 가장 적었고, 중소 규모 병원 의사는 ${formatMan(hosp.hospital)}으로 가장 많았습니다. 전공의까지 넣은 평균 연령은 상급종합병원이 39.2세, 의원이 51.1세라서 나이와 경력 차이도 섞여 있습니다. 같은 나이의 의사를 비교한 금액이 아니라는 점을 함께 봐야 합니다.`,
  `전공과별 금액은 공개된 연도가 달라 표에서 연도를 나눠 적었습니다. 2020년은 코로나19로 병원을 찾는 사람이 줄었던 해라서 이비인후과와 소아청소년과의 금액이 특히 낮습니다. 이비인후과 의원은 2020년 ${formatMan(spec("이비인후과").clinic2020!)}에서 2022년 ${formatMan(spec("이비인후과").clinic2022!)}으로 크게 바뀌었습니다. 한 해의 순위만 보고 전공과의 소득을 판단하면 틀리기 쉽습니다.`,
  `이 페이지에는 조사나 국회 제출 자료에 나온 금액만 실었습니다. 전임의(펠로우) 평균이나 2023년 전공과별 평균처럼 공개된 자료를 찾지 못한 항목은 비워 두었습니다. 조사 연봉은 건강보험료를 매기는 월급(보수월액)을 기준으로 계산한 값이라, 개인 의원 원장이 실제로 남기는 돈과는 차이가 날 수 있습니다.`,
];

export const DOCTOR_FAQ = [
  {
    q: "의사 평균 연봉은 얼마인가요?",
    a: `보건복지부 조사에서 2023년 평균은 ${formatMan(DOCTOR_AVG_2023)}입니다. 인턴과 레지던트는 뺀 금액입니다. 고용노동부의 ${MOEL_DOCTOR.year}년 조사에서 월급을 받는 의료 진료 전문가의 연봉은 ${formatMan(MOEL_DOCTOR.annual)}이었습니다. 이 조사에는 의사 외에 치과의사와 한의사, 수의사도 들어 있고 병원을 직접 운영하는 원장은 빠져 있어 금액이 더 낮습니다.`,
  },
  {
    q: "인턴과 레지던트 월급은 얼마인가요?",
    a: `대한전공의협의회의 2022년 조사에서 세후 월급은 인턴 평균 ${RESIDENT_ROWS[0].net2022}만 원, 레지던트 1년차 ${RESIDENT_ROWS[1].net2022}만 원이었습니다. 2026년 조사는 시급으로 발표됐습니다. 인턴의 통상시급은 ${RESIDENT_ROWS[0].hourly2026.toLocaleString("ko-KR")}원이고, 월 ${MONTHLY_HOURS}시간으로 환산하면 당직비를 빼고 세전 약 ${baseMonthlyMan(RESIDENT_ROWS[0].hourly2026)}만 원입니다.`,
  },
  {
    q: "연봉이 가장 높은 전공과는 어디인가요?",
    a: `2022년 의원 의사 중에서는 안과가 ${formatMan(spec("안과").clinic2022!)}으로 가장 많았고 정형외과 ${formatMan(spec("정형외과").clinic2022!)}, 이비인후과 ${formatMan(spec("이비인후과").clinic2022!)} 순이었습니다. 2020년에는 흉부외과 의원이 1위였지만, 흉부외과 이름으로 문을 연 의원이 50여 곳뿐이라 전체 흉부외과 의사의 소득으로 보기는 어렵습니다.`,
  },
  {
    q: "개원의와 봉직의(페이닥터) 중 누가 더 많이 버나요?",
    a: `2020년 조사에서 개원의는 ${formatMan(OWNER_2020)}, 봉직의는 ${formatMan(EMPLOYED_2020)}이었습니다. 봉직의 연봉이 개원의의 ${ratio(EMPLOYED_2020, OWNER_2020)}% 수준입니다. 2023년 조사의 발표 자료에는 이 구분이 없습니다. 개원의는 개원할 때 든 돈과 대출 이자를 따로 감당해야 하므로 연봉만으로 비교하기는 어렵습니다.`,
  },
  {
    q: "대학병원 교수 연봉은 얼마인가요?",
    a: "2025년에 책정된 국립대병원 연봉을 보면 서울대병원 겸직교수가 1억 5,600만 원, 제주대병원 겸직교수가 1억 6,700만 원입니다. 강원대병원과 경상국립대병원에서는 계약직 의사의 연봉이 정규직 교수보다 1억 원 넘게 많았습니다. 사립대병원은 공개된 평균을 찾지 못해 싣지 않았습니다.",
  },
  {
    q: "의대에 들어가서 전문의가 되기까지 몇 년 걸리나요?",
    a: "의대 6년, 인턴 1년, 레지던트 3~4년을 더하면 입학부터 보통 10~11년입니다. 졸업한 뒤로 세면 4~5년입니다. 군 복무 기간과 전임의(펠로우) 과정은 넣지 않은 기간입니다.",
  },
];
