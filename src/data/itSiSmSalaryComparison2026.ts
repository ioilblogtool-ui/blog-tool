import { formatMan, monthlyNetMan } from "./insuranceSalaryBonusComparison2026.ts";

export { formatMan, monthlyNetMan };

export const dartUrl = (rcpNo: string) => `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${rcpNo}`;

export type SiCompany = {
  name: string;
  /** 1인 평균 급여(만 원). 2025년, 2024년, 2023년 순 */
  pay: [number, number, number];
  /** 평균 근속(년) */
  tenure: number;
  people: number;
  /** 연결 영업이익(억 원). 2025년, 2024년 순 */
  profit: [number, number];
  /** 2025년 사업보고서 접수번호 */
  rcpNo: string;
};

/** 사업보고서 "직원 등의 현황" 합계 행과 "요약재무정보". 2026-12-28 에 원문 확인. 2025년 평균 급여가 높은 순 */
export const SI_COMPANIES: SiCompany[] = [
  { name: "삼성SDS", pay: [13_800, 13_400, 13_000], tenure: 17.2, people: 11_219, profit: [9_571, 9_111], rcpNo: "20260310002989" },
  { name: "LG CNS", pay: [11_600, 11_600, 11_100], tenure: 12.9, people: 6_890, profit: [5_518, 5_129], rcpNo: "20260316000832" },
  { name: "한화시스템", pay: [10_800, 10_000, 9_200], tenure: 10.7, people: 4_855, profit: [1_199, 2_193], rcpNo: "20260513000644" },
  { name: "포스코DX", pay: [10_000, 10_100, 11_000], tenure: 14.9, people: 2_103, profit: [604, 1_090], rcpNo: "20260417000431" },
  { name: "현대오토에버", pay: [9_900, 10_100, 9_400], tenure: 6.8, people: 5_753, profit: [2_553, 2_244], rcpNo: "20260318001324" },
  { name: "DB", pay: [9_088, 8_525, 7_988], tenure: 7.6, people: 975, profit: [416, 296], rcpNo: "20260323001119" },
  { name: "미라콤아이앤씨", pay: [8_900, 8_900, 8_400], tenure: 11.6, people: 1_728, profit: [3, 54], rcpNo: "20260331000544" },
  { name: "롯데이노베이트", pay: [8_200, 8_200, 7_300], tenure: 9.5, people: 2_887, profit: [314, 257], rcpNo: "20260313000002" },
  { name: "신세계I&C", pay: [7_900, 7_500, 7_200], tenure: 7.2, people: 1_323, profit: [491, 370], rcpNo: "20260316001238" },
  { name: "아이티센엔텍", pay: [6_621, 6_376, 5_977], tenure: 2.9, people: 1_176, profit: [209, 94], rcpNo: "20260318001626" },
];

/** 같은 회사 안의 업무별 평균 급여(만 원). 사업보고서가 남녀를 나눠 적어 그대로 옮김 */
export const DIVISION_ROWS = [
  { company: "롯데이노베이트", division: "SI", men: 9_100, women: 7_800 },
  { company: "롯데이노베이트", division: "SM", men: 8_200, women: 7_400 },
  { company: "한화시스템", division: "ICT", men: 10_800, women: 8_700 },
  { company: "한화시스템", division: "방산", men: 11_300, women: 8_700 },
  { company: "현대오토에버", division: "IT", men: 10_500, women: 8_700 },
  { company: "현대오토에버", division: "차량용 소프트웨어", men: 10_000, women: 8_200 },
  { company: "포스코DX", division: "IT", men: 10_700, women: 8_700 },
  { company: "포스코DX", division: "엔지니어링", men: 10_100, women: 7_900 },
];

export const SI_SOURCES = {
  dart: { label: "전자공시시스템(DART)", url: "https://dart.fss.or.kr/", note: `IT서비스 회사 ${SI_COMPANIES.length}곳의 2023~2025년 사업보고서 직원 현황과 요약재무정보` },
  lgcns: { label: "핀포인트뉴스", url: "https://www.pinpointnews.co.kr/news/articleView.html?idxno=186059", note: "LG CNS 대졸 초임, 2023년 3월" },
} as const;

export const siOf = (name: string) => SI_COMPANIES.find((row) => row.name === name)!;
export const OVER_100M = SI_COMPANIES.filter((row) => row.pay[0] >= 10_000).length;
export const LG_CNS_STARTER = 5_000;
export const SI_DEFAULT_SALARY = 7_000;

const divisionOf = (company: string, division: string) => DIVISION_ROWS.find((row) => row.company === company && row.division === division)!;
export const LOTTE_SI = divisionOf("롯데이노베이트", "SI");
export const LOTTE_SM = divisionOf("롯데이노베이트", "SM");

const sds = siOf("삼성SDS");
const cns = siOf("LG CNS");
const autoever = siOf("현대오토에버");
const hanwha = siOf("한화시스템");
const posco = siOf("포스코DX");
const last = SI_COMPANIES.at(-1)!;

export const SI_META = {
  slug: "it-si-sm-salary-comparison-2026",
  title: "SI 기업 연봉 순위 2026 | 삼성SDS·LG CNS·현대오토에버",
  description: `삼성SDS ${formatMan(sds.pay[0])}, LG CNS ${formatMan(cns.pay[0])} 등 IT서비스 회사 ${SI_COMPANIES.length}곳의 평균 연봉을 사업보고서로 비교. SI와 SM 연봉 차이, 근속 연수, 월 실수령 포함.`,
  updatedAt: "2026년 12월 28일",
};

export const SI_INTRO = [
  `SI는 기업이나 관공서의 전산 시스템을 새로 만드는 일이고, SM은 만든 시스템을 운영하고 고치는 일입니다. 삼성SDS, LG CNS, 현대오토에버 같은 대기업 계열 IT서비스 회사는 두 가지를 함께 합니다. 이 페이지는 사업보고서를 내는 ${SI_COMPANIES.length}곳의 2025년 평균 연봉을 비교합니다. 가장 높은 삼성SDS는 ${formatMan(sds.pay[0])}, 가장 낮은 ${last.name}은 ${formatMan(last.pay[0])}입니다.`,
  `평균 연봉을 볼 때는 근속 연수를 함께 봐야 합니다. 삼성SDS는 평균 ${sds.tenure}년, 포스코DX는 ${posco.tenure}년을 다닌 직원들의 평균이라 신입이나 대리급이 받는 금액보다 훨씬 높습니다. 현대오토에버는 평균 근속이 ${autoever.tenure}년으로 짧은데도 평균이 ${formatMan(autoever.pay[0])}입니다. 연차가 비슷한 직원끼리 비교하면 순위가 달라질 수 있습니다.`,
  `회사 실적이 좋아졌다고 평균 연봉이 바로 오르지는 않습니다. 현대오토에버는 2025년에 영업이익이 늘었지만 평균 급여는 ${formatMan(autoever.pay[1] - autoever.pay[0])} 줄었고, 한화시스템은 영업이익이 줄었지만 평균 급여는 ${formatMan(hanwha.pay[0] - hanwha.pay[1])} 올랐습니다. 성과급은 보통 전년 실적으로 다음 해에 받고, 직원 구성이 바뀌어도 평균이 움직이기 때문입니다.`,
  `이직을 생각한다면 회사 이름보다 맡을 일을 먼저 확인하는 것이 좋습니다. 같은 회사 안에서도 새로 만드는 일과 운영하는 일의 평균 급여가 다르고, 고객사에 나가서 일하는지에 따라 근무 조건도 달라집니다. 처우를 협의할 때는 계약 연봉, 성과급, 연장근로수당이 연봉에 포함되는지를 나눠서 물어보세요.`,
];

export const SI_FAQ = [
  { q: "SI 기업 중 평균 연봉이 가장 높은 곳은 어디인가요?", a: `2025년 사업보고서 기준으로 삼성SDS가 ${formatMan(sds.pay[0])}으로 가장 높습니다. LG CNS가 ${formatMan(cns.pay[0])}, 한화시스템이 ${formatMan(hanwha.pay[0])}으로 뒤를 잇습니다. 한화시스템 금액에는 방산 부문 직원도 들어 있습니다.` },
  { q: "SI와 SM은 연봉이 얼마나 차이 나나요?", a: `두 업무를 나눠 공시하는 롯데이노베이트를 보면 2025년 남자 직원 평균은 SI ${formatMan(LOTTE_SI.men)}, SM ${formatMan(LOTTE_SM.men)}이고 여자 직원은 SI ${formatMan(LOTTE_SI.women)}, SM ${formatMan(LOTTE_SM.women)}입니다. SI 직원의 근속이 더 길어서 같은 연차의 차이는 이보다 작을 수 있습니다.` },
  { q: "현대오토에버 평균 연봉은 얼마인가요?", a: `2025년 평균은 ${formatMan(autoever.pay[0])}입니다. 2024년 ${formatMan(autoever.pay[1])}보다 조금 줄었습니다. 평균 근속은 ${autoever.tenure}년으로 삼성SDS나 LG CNS보다 짧습니다.` },
  { q: "SI 대기업 신입 초봉은 얼마인가요?", a: `신입 초봉은 공시하지 않아 대부분 알 수 없습니다. 언론 보도로 확인되는 곳은 LG CNS로, 2023년 3월 대졸 사무직 기준 ${formatMan(LG_CNS_STARTER)}입니다. 그 뒤 인상됐을 수 있어 지금 금액은 채용 절차에서 확인해야 합니다.` },
  { q: "CJ올리브네트웍스, KT ds, SK AX는 왜 없나요?", a: "세 회사는 상장하지 않아 직원 평균 급여를 적은 사업보고서를 내지 않습니다. 같은 기준으로 비교할 금액이 없어 순위에 넣지 않았습니다. 미라콤아이앤씨는 상장사가 아니지만 사업보고서를 내고 있어 넣었습니다." },
  { q: "평균 연봉에 성과급이 들어 있나요?", a: "들어 있습니다. 사업보고서의 급여 총액은 회사가 세무서에 신고하는 근로소득이 기준이라 기본급, 수당, 상여금, 성과급을 모두 더한 금액입니다. 퇴직금은 들어 있지 않습니다." },
];

export const SI_AFFILIATES = [
  { tag: "업무 환경", title: "듀얼 모니터 암", desc: "모니터 두 대의 높이와 위치를 바꿀 수 있는 거치대", url: "https://link.coupang.com/a/edjhxN" },
  { tag: "이직 준비", title: "개발자 면접 정리 노트", desc: "프로젝트 경험과 기술을 정리할 때 쓰는 노트", url: "https://link.coupang.com/a/edjigv" },
  { tag: "키보드", title: "기계식 키보드", desc: "문서와 코드를 오래 입력하는 사람을 위한 키보드", url: "https://link.coupang.com/a/edjjlX" },
];
