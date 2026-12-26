// 승무원 연봉 리포트. 금액은 만 원 단위다.
// 항공사는 객실승무원 급여를 따로 공시하지 않는다. 확인할 수 없는 직급별 금액이나 수당 단가는 싣지 않는다.
import { JOBS, SOURCE as MOEL } from "./salaryQuiz.ts";
import { estimateSalaryNet } from "../../public/scripts/payroll-estimate-2026-core.js";

const dart = (rcpNo: string) => `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${rcpNo}`;

export type AirlineRow = {
  id: string;
  name: string;
  /** 2025년 여성 직원 1인 평균 급여 */
  women2025: number;
  /** 2024년 여성 직원 1인 평균 급여 */
  women2024: number;
  /** 여성 직원 평균 근속연수 */
  womenYears: number;
  womenCount: number;
  /** 조종사를 포함한 전 직원 평균 */
  all2025: number;
  note?: string;
  rcpNo: string;
};

/** 2025년 사업보고서 「직원 등의 현황」. 여성 평균이 높은 순서 */
export const AIRLINE_ROWS: AirlineRow[] = [
  { id: "kal", name: "대한항공", women2025: 9_600, women2024: 8_700, womenYears: 17.9, womenCount: 7_238, all2025: 12_300, note: "항공운송사업", rcpNo: "20260318001125" },
  { id: "aar", name: "아시아나항공", women2025: 6_593, women2024: 6_563, womenYears: 16.3, womenCount: 4_277, all2025: 9_263, note: "조종사 제외", rcpNo: "20260318001045" },
  { id: "jin", name: "진에어", women2025: 5_300, women2024: 4_800, womenYears: 6.5, womenCount: 1_117, all2025: 8_200, rcpNo: "20260318000946" },
  { id: "tw", name: "티웨이항공", women2025: 4_700, women2024: 4_600, womenYears: 5.4, womenCount: 1_612, all2025: 6_900, note: "새 이름 트리니티항공", rcpNo: "20260430001376" },
  { id: "jeju", name: "제주항공", women2025: 4_400, women2024: 4_400, womenYears: 7.5, womenCount: 1_540, all2025: 7_100, rcpNo: "20260318001439" },
  { id: "busan", name: "에어부산", women2025: 3_900, women2024: 3_700, womenYears: 7.0, womenCount: 776, all2025: 6_700, rcpNo: "20260317000736" },
];

/** 아시아나항공 남성 운항직(조종사) 평균. 전 직원 평균이 높은 까닭을 보여 준다 */
export const PILOT_AVG_AAR_2025 = 18_501;

const crew = JOBS.find((j) => j.code === "431")!;
/** 고용노동부 조사. 항공기 승무원에 선박·열차 승무원이 더해진 분류다 */
export const CREW_MOEL = {
  year: MOEL.year,
  monthly: Math.round(crew.monthly / 10),
  annual: Math.round((crew.monthly * 12) / 10),
  age: 38.5,
  workers: crew.workers,
};

/** 한국고용정보원 재직자 조사(항공기객실승무원). 직업당 약 30명이 스스로 답한 값 */
export const CREW_SURVEY = { year: 2023, low: 3_000, mid: 3_500, high: 4_000, people: 30 };

/** 2023년 9월 보도에 나온 신입 연봉. 항공사 공식 금액이 아니다 */
export const ENTRY_REPORTED = { year: 2023, min: 3_600, max: 4_000 };

export const KAL_DEAL_2026 = { raisePct: 2.5, bonusMan: 200, bonusPct: 850 };
/** 소득세법 시행령 제16조. 국제선 비행으로 받은 보수의 월 비과세 한도 */
export const OVERSEAS_EXEMPT_MONTHLY = 100;

export const NET_EXAMPLES = [3_600, 4_000, 5_000, 6_500, 8_200, 9_600];
/** 월 실수령(만 원). 1인 가구, 식대 비과세 월 20만 원 */
export const monthlyNetMan = (annualMan: number): number => Math.round(estimateSalaryNet(annualMan * 10_000).monthlyNet / 10_000);

export const formatMan = (man: number): string => {
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  return [eok ? `${eok}억` : "", rest ? `${rest.toLocaleString("ko-KR")}만` : ""].filter(Boolean).join(" ") + " 원";
};

const row = (id: string) => AIRLINE_ROWS.find((a) => a.id === id)!;
export const KAL = row("kal");
export const AAR = row("aar");
export const LCC_ROWS = AIRLINE_ROWS.filter((a) => a.id !== "kal" && a.id !== "aar");
export const LCC_MIN = Math.min(...LCC_ROWS.map((a) => a.women2025));
export const LCC_MAX = Math.max(...LCC_ROWS.map((a) => a.women2025));
const lccRange = `${LCC_MIN.toLocaleString("ko-KR")}만~${formatMan(LCC_MAX)}`;
const entryRange = `${ENTRY_REPORTED.min.toLocaleString("ko-KR")}만~${formatMan(ENTRY_REPORTED.max)}`;

export const FA_META = {
  title: "승무원 연봉 2026 | 대한항공·LCC 평균 급여 비교",
  description: `승무원 평균 연봉은 ${formatMan(CREW_MOEL.annual)}입니다. 대한항공, 아시아나, 제주항공, 진에어 등 6개 항공사의 평균 급여와 신입 초봉, 월 실수령을 비교하고 국제선 비과세까지 정리했습니다.`,
};

export const STATUS_ROWS = [
  { name: "대한항공·아시아나항공", text: "2026년 12월 17일 합병을 마쳤습니다. 임금과 복지는 대한항공 기준으로 맞추고, 앞으로 3년 동안 두 회사 출신을 따로 승진시키기로 했습니다." },
  { name: "진에어·에어부산·에어서울", text: "진에어로 합칩니다. 합병일은 2027년 3월 16일로 예정돼 있습니다." },
  { name: "티웨이항공", text: "2026년 8월 새 이름 트리니티항공을 발표했습니다." },
];

export const PAY_PARTS = [
  { name: "기본급", text: "직급과 호봉에 따라 정해집니다. 대한항공은 2026년 4월분부터 임금 총액 기준 2.5% 안에서 직급별로 올렸습니다." },
  { name: "비행수당", text: "비행한 시간만큼 받습니다. 휴가나 교육으로 비행이 줄면 월급도 줄어듭니다." },
  { name: "상여금", text: `대한항공의 상여는 연 ${KAL_DEAL_2026.bonusPct}%로 보도됐습니다. 인턴 기간에는 정규직과 다를 수 있습니다.` },
  { name: "해외 체류비", text: "해외에서 머무는 동안의 식비 등으로 받는 돈입니다. 급여와 따로 달러로 들어오고, 도시와 머문 시간에 따라 다릅니다." },
];

export const FA_SOURCES = [
  ...AIRLINE_ROWS.map((a) => ({ label: `${a.name} 2025년 사업보고서`, href: dart(a.rcpNo) })),
  { label: `고용노동부 고용형태별노동실태조사 ${MOEL.year}년`, href: MOEL.url },
  { label: "한국고용정보원 재직자 조사 2023년 (대입정보포털)", href: "https://www.adiga.kr/jbp/jnf/jobInfoDetail.do?menuId=PCJBPJNF2000&searchCrSeClsfCd=D999&searchCrCd=K000007506" },
  { label: "신입 연봉 보도, 여행톡톡 2023년 9월", href: "https://www.tourtoctoc.com/news/articleView.html?idxno=2075" },
  { label: "대한항공 2026년 임금 합의, 인사이트 2026년 7월", href: "https://www.insight.co.kr/news/561850" },
  { label: "대한항공 상여 850%, 더팩트 2025년 6월", href: "https://news.tf.co.kr/read/economy/2217076.htm" },
  { label: "통합 뒤 처우와 승진, 참여와혁신 2026년 12월", href: "https://www.laborplus.co.kr/news/articleView.html?idxno=42024" },
  { label: "통합 진에어 일정, 재경일보 2026년 12월", href: "https://news.jkn.co.kr/post/1171767" },
  { label: "대한항공 객실승무원 채용 공고 2026년 2월", href: "https://job.incruit.com/jobdb_info/jobpost.asp?job=2602090003448" },
  { label: "대한항공 객실승무원 채용 공고 2026년 10월", href: "https://linkareer.com/activity/354598" },
  { label: "국외근로 비과세, 소득세법 시행령 제16조", href: "https://www.law.go.kr/법령/소득세법시행령/제16조" },
];

export const FA_INTRO = [
  `승무원 연봉을 찾으면 3,500만 원부터 1억 원까지 금액이 제각각입니다. 항공사가 객실승무원 급여를 따로 공개하지 않기 때문입니다. 이 글은 확인할 수 있는 자료만 모았습니다. 고용노동부 ${CREW_MOEL.year}년 조사에서 승무원의 평균 월급은 상여를 포함해 ${CREW_MOEL.monthly}만 원, 연봉으로는 ${formatMan(CREW_MOEL.annual)}입니다. 평균 나이가 ${CREW_MOEL.age}세이므로 신입이 받는 금액은 이보다 훨씬 적습니다.`,
  `항공사별 차이는 사업보고서의 여성 직원 평균으로 비교했습니다. 객실승무원이 많이 속해 있고 조종사의 영향이 작아 전 직원 평균보다 승무원 급여에 가깝습니다. 대한항공이 ${formatMan(KAL.women2025)}으로 가장 높고 저비용항공사는 ${lccRange}입니다. 다만 사무직과 공항 직원도 섞여 있어 승무원만의 평균은 아닙니다.`,
  `대한항공과 저비용항공사의 차이에는 근속연수도 들어 있습니다. 대한항공 여성 직원은 평균 ${KAL.womenYears}년을 일했고 저비용항공사는 5~8년 정도입니다. 같은 연차끼리 비교하면 격차는 표보다 작을 수 있습니다. 아시아나항공은 근속연수가 대한항공과 비슷한데도 여성 직원 평균이 ${formatMan(KAL.women2025 - AAR.women2025)} 적었습니다.`,
  `신입 초봉은 채용 공고에 나오지 않습니다. 대한항공 공고에도 급여는 회사 내규에 따른다고만 적혀 있습니다. ${ENTRY_REPORTED.year}년 보도에서는 ${entryRange}으로 소개됐습니다. 비행시간과 노선에 따라 달라지는 직업이라 같은 연차라도 달마다 받는 돈이 다르므로, 지원할 때는 인턴 기간의 급여와 정규직 전환 조건을 함께 물어보는 편이 좋습니다.`,
];

export const FA_CRITERIA = [
  "항공사별 금액은 2025년 사업보고서의 여성 직원 1인 평균 급여입니다. 대한항공은 항공운송사업, 아시아나항공은 조종사를 뺀 직원이 기준입니다.",
  "대한항공, 진에어, 제주항공은 비과세 소득을 뺀 금액으로 공시합니다. 국제선 비행으로 비과세를 받은 승무원은 실제로 받은 돈이 더 많습니다.",
  "고용노동부 조사의 승무원에는 선박과 열차 승무원도 들어 있습니다. 연봉은 월임금총액에 12를 곱했고, 전년도 상여가 포함됩니다.",
  "월 실수령은 부양가족이 없는 1인 가구가 연봉을 열두 달로 나눠 받는다고 보고 2026년 세금과 4대보험을 뺀 추정액입니다.",
];

export const FA_FAQ = [
  {
    question: "승무원 초봉은 얼마인가요?",
    answer: `항공사가 공개한 금액은 없습니다. ${ENTRY_REPORTED.year}년 보도에서는 신입 연봉이 ${entryRange}으로 소개됐습니다. 연봉 ${formatMan(ENTRY_REPORTED.min)}이면 월 실수령은 약 ${monthlyNetMan(ENTRY_REPORTED.min)}만 원입니다.`,
  },
  {
    question: "대한항공 승무원 연봉은 얼마인가요?",
    answer: `객실승무원만의 평균은 공시하지 않습니다. 가장 가까운 자료는 항공운송사업 여성 직원 평균으로, 2025년에 ${formatMan(KAL.women2025)}이고 평균 근속연수는 ${KAL.womenYears}년입니다. 전 직원 평균 ${formatMan(KAL.all2025)}에는 조종사가 들어 있어 승무원 연봉으로 보면 안 됩니다.`,
  },
  {
    question: "LCC 승무원 연봉은 얼마나 차이 나나요?",
    answer: `여성 직원 평균으로 보면 ${LCC_ROWS.map((a) => `${a.name} ${formatMan(a.women2025)}`).join(", ")}입니다. 대한항공보다 ${formatMan(KAL.women2025 - LCC_MAX)}에서 ${formatMan(KAL.women2025 - LCC_MIN)} 적지만, 근속연수가 짧은 영향도 있습니다.`,
  },
  {
    question: "승무원은 세금을 덜 내나요?",
    answer: `국제선 비행으로 받은 보수는 월 ${OVERSEAS_EXEMPT_MONTHLY}만 원까지 소득세가 붙지 않습니다. 국내선만 비행한 달에는 해당하지 않고, 한도를 다 쓰지 못해도 다음 달로 넘어가지 않습니다.`,
  },
  {
    question: "대한항공 승무원은 처음부터 정규직인가요?",
    answer: "아닙니다. 2026년 채용은 인턴으로 뽑는 방식이었고, 상반기 공고에는 인턴 기간이 2년으로 적혀 있습니다. 이후 정규직 전환을 검토합니다. 하반기 공고의 어학 기준은 토익 550점 또는 토익스피킹·오픽 IM 이상이었습니다.",
  },
  {
    question: "아시아나항공 승무원 연봉은 통합 뒤에 오르나요?",
    answer: "회사와 노조는 임금과 복지를 대한항공 기준으로 맞추기로 협의했다고 밝혔습니다. 개인별로 얼마나 오르는지는 공개되지 않았고, 아시아나항공에서 일한 경력을 어떻게 인정할지를 두고 노조의 우려도 나왔습니다.",
  },
];
