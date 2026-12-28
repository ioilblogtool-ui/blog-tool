import { estimateSalaryNet } from "../../public/scripts/payroll-estimate-2026-core.js";
import { publicServantPay } from "../../public/scripts/public-servant-pay-2026-core.js";
import { formatMan, monthlyNetMan } from "./insuranceSalaryBonusComparison2026.ts";
import { PUBLIC_STARTING_PAY } from "./publicStartingPay2026.ts";
import { PSS_GRADES } from "./publicServantSalary2026.ts";

export { formatMan, monthlyNetMan, PUBLIC_STARTING_PAY };

export const NES_SOURCES = {
  alio: { label: "알리오 공공기관 경영정보", url: "https://www.alio.go.kr/item/itemOrganList.do?reportFormRootNo=20601", note: "공공기관 신입사원 초임, 2026년 1분기 공시" },
  kefSize: { label: "한국마케팅신문", url: "https://mknews.kr/?mid=view&no=41617", note: "경총이 분석한 회사 규모별 대졸 초임, 2023년" },
  hynix: { label: "뉴스핌", url: "https://www.newspim.com/news/view/20260625001099", note: "SK하이닉스 신입 월 급여, 2025년" },
  lge: { label: "머니투데이", url: "https://www.mt.co.kr/industry/2025/03/12/2025031217232888704", note: "LG전자 노사가 합의한 대졸 초임, 2025년 3월" },
  samsung: { label: "아이뉴스24", url: "https://www.inews24.com/view/1540538", note: "삼성전자 반도체 부문 대졸 초임, 2022년 11월" },
  lgGroup: { label: "핀포인트뉴스", url: "https://www.pinpointnews.co.kr/news/articleView.html?idxno=186059", note: "LG그룹 계열사 대졸 초임, 2023년 3월" },
  daiso: { label: "이코노미스트", url: "https://economist.co.kr/article/view/ecn202603270036", note: "아성다이소가 밝힌 대졸 초임, 2026년 3월" },
  daewon: { label: "대원산업 채용공고", url: "https://www.dwsu.co.kr/ko/careers/recruit/view/13/", note: "대졸 초임 연봉, 2026년 상반기" },
  bank: { label: "머니투데이", url: "https://www.mt.co.kr/finance/2026/05/06/2026050519515940588", note: "국책은행과 시중은행 초봉, 2026년 5월" },
  hyundai: { label: "더퍼블릭", url: "https://www.thepublic.kr/news/articleView.html?idxno=229748", note: "현대차 신입 연봉 추산, 2024년 7월" },
} as const;

const HYNIX_MONTHLY = 450.5;

/** 회사 발표, 채용공고, 노사 합의처럼 근거가 있는 초봉(만 원, 세전). 성과급은 들어 있지 않다. 금액이 높은 순 */
export const COMPANY_ROWS = [
  { name: "대원산업", pay: 5_500, when: "2026년 상반기", note: "채용공고 금액" },
  { name: "SK하이닉스", pay: Math.round(HYNIX_MONTHLY * 12), when: "2025년", note: `월 ${HYNIX_MONTHLY}만 원 × 12개월` },
  { name: "LG전자", pay: 5_300, when: "2025년 3월", note: "노사 합의 금액" },
  { name: "삼성전자 반도체", pay: 5_300, when: "2022년 11월", note: "사내 공지 금액" },
  { name: "LG화학", pay: 5_100, when: "2023년 3월", note: "사무직, 언론 보도" },
  { name: "LG에너지솔루션", pay: 5_100, when: "2023년 3월", note: "사무직, 언론 보도" },
  { name: "LG이노텍", pay: 5_100, when: "2023년 3월", note: "사무직, 언론 보도" },
  { name: "LG CNS", pay: 5_000, when: "2023년 3월", note: "사무직, 언론 보도" },
  { name: "아성다이소", pay: 4_800, when: "2026년 3월", note: "인턴을 마친 뒤 금액" },
];
export const companyOf = (name: string) => COMPANY_ROWS.find((row) => row.name === name)!;

/** 경총 분석(고용노동부 조사 원자료), 2023년. 만 34세 이하 대졸 정규직 신입. base 는 초과근무수당을 뺀 금액, all 은 넣은 금액 */
export const SIZE_ROWS = [
  { name: "300인 이상", base: 5_001, all: 5_302 },
  { name: "30~299인", base: 3_595, all: 3_735 },
  { name: "5~29인", base: 3_070, all: 3_138 },
  { name: "5인 미만", base: 2_731, all: 2_750 },
  { name: "전체 평균", base: 3_675, all: 3_810 },
];
export const BIG_PAY = SIZE_ROWS[0].base;

export const STATE_ROWS = PUBLIC_STARTING_PAY.filter((row) => row[1] === "공기업");
const average = (rows: typeof PUBLIC_STARTING_PAY) => Math.round(rows.reduce((sum, row) => sum + row[2], 0) / rows.length);
export const PUBLIC_COUNT = PUBLIC_STARTING_PAY.length;
export const PUBLIC_AVG = average(PUBLIC_STARTING_PAY);
export const STATE_AVG = average(STATE_ROWS);
export const PUBLIC_OVER_4000 = PUBLIC_STARTING_PAY.filter((row) => row[2] >= 4_000).length;
export const PUBLIC_OVER_5000 = PUBLIC_STARTING_PAY.filter((row) => row[2] >= 5_000).length;
export const publicOf = (name: string) => PUBLIC_STARTING_PAY.find((row) => row[0] === name)!;
export const PUBLIC_SHOWN = 20;

const man = (won: number) => Math.round(won / 10_000);

// 9급 1호봉은 공무원 봉급표 리포트와 같은 봉급·수당으로 계산한다. 초과근무수당과 성과상여금은 뺀다
const GRADE9 = PSS_GRADES[0];
const GRADE9_PAY = publicServantPay({ base: GRADE9.hobong[0].monthlyBase, support: GRADE9.jobGradeSupport, years: 0 });
export const GRADE9_YEAR = man(GRADE9_PAY.annualGross);
export const GRADE9_NET = man(GRADE9_PAY.annualNet / 12);

/** 연봉별 월 실수령 표(만 원 단위 연봉, 원 단위 금액) */
export const NES_NET_ROWS = [3000, 3500, 4000, 4500, 5000, 5500, 6000, 7000, 8000].map((annualMan) => {
  const { monthlyGross, insuranceTotal, incomeTax, localTax, monthlyNet } = estimateSalaryNet(annualMan * 10_000);
  return { annualMan, monthlyGross, insuranceTotal, tax: incomeTax + localTax, monthlyNet };
});

export const NES_DEFAULT_SALARY = 4_500;

const ibk = publicOf("IBK기업은행");
const hynix = companyOf("SK하이닉스");
const lge = companyOf("LG전자");

export const NES_META = {
  slug: "new-employee-salary-2026",
  title: "신입 초봉 순위 2026 | 공기업·대기업 대졸 초임 비교",
  description: `SK하이닉스 ${formatMan(hynix.pay)}, LG전자 ${formatMan(lge.pay)} 등 확인된 대기업 초봉과 공공기관 ${PUBLIC_COUNT}곳의 신입 초임 순위. 내 연봉을 넣으면 월 실수령과 순위도 계산.`,
  updatedAt: "2026년 12월 28일",
};

export const NES_INTRO = [
  `대기업 신입 초봉은 회사가 스스로 밝힐 때만 정확히 알 수 있습니다. 사업보고서에는 전체 직원의 평균 연봉만 나오고 신입 연봉은 나오지 않습니다. 그래서 이 페이지는 회사 발표, 채용공고, 노사 합의, 언론 보도로 금액과 시점을 확인할 수 있는 ${COMPANY_ROWS.length}곳만 실었습니다. 인터넷에 떠도는 초봉표의 추정 금액은 넣지 않았습니다.`,
  `공공기관은 다릅니다. 모든 기관이 신입사원 초임을 알리오에 해마다 공개하고, 대졸 사무직에 군 경력과 근무 경력이 없는 사람이라는 같은 기준을 씁니다. 2025년 금액을 보면 공공기관 ${PUBLIC_COUNT}곳 평균은 ${formatMan(PUBLIC_AVG)}, 그중 공기업 ${STATE_ROWS.length}곳 평균은 ${formatMan(STATE_AVG)}입니다. 가장 높은 곳은 ${ibk[0]}으로 ${formatMan(ibk[2])}입니다.`,
  `두 표를 비교할 때는 성과급을 조심해야 합니다. 공공기관 초임에는 시간외수당과 성과급이 이미 들어 있지만, 대기업 초봉에는 성과급이 들어 있지 않습니다. SK하이닉스나 삼성전자처럼 성과급이 큰 회사는 실제로 받는 돈이 초봉보다 훨씬 많아질 수 있고, 실적이 나쁜 해에는 초봉만 받을 수도 있습니다.`,
  `회사 크기에 따른 차이도 큽니다. 한국경영자총협회가 2023년 자료를 분석한 결과 직원 300인 이상 회사의 대졸 초임은 평균 ${formatMan(BIG_PAY)}이었고, 5인 미만 회사는 ${formatMan(SIZE_ROWS[3].base)}이었습니다. 전체 평균은 ${formatMan(SIZE_ROWS[4].base)}이라 대기업 초봉만 보고 시장 평균을 짐작하면 실제보다 높게 잡게 됩니다.`,
];

export const NES_FAQ = [
  { q: "2026년 대기업 신입 초봉은 얼마인가요?", a: `금액이 확인된 곳은 대체로 4,800만~5,500만 원입니다. SK하이닉스는 2025년 월 ${HYNIX_MONTHLY}만 원으로 1년이면 약 ${formatMan(hynix.pay)}, LG전자는 2025년 기준 ${formatMan(lge.pay)}입니다. 모두 성과급을 뺀 금액입니다.` },
  { q: "네이버, 카카오, 현대자동차 초봉은 왜 순위에 없나요?", a: "회사가 신입 초봉을 공개하지 않아 믿을 만한 금액을 찾지 못했습니다. 연봉 사이트마다 1,000만 원 넘게 차이가 나기도 합니다. 현대자동차는 2024년에 성과금을 더해 최고 9,000만 원이 넘을 것이라는 보도가 있었지만 추산 금액이라 순위에 넣지 않았습니다." },
  { q: "공기업 중 초봉이 가장 높은 곳은 어디인가요?", a: `2025년 기준 ${STATE_ROWS[0][0]}이 ${formatMan(STATE_ROWS[0][2])}으로 가장 높고, ${STATE_ROWS[1][0]}가 ${formatMan(STATE_ROWS[1][2])}으로 뒤를 잇습니다. 공기업이 아닌 공공기관까지 넓히면 ${ibk[0]}이 ${formatMan(ibk[2])}으로 1위입니다.` },
  { q: "공공기관 초임에 성과급이 들어 있나요?", a: "들어 있습니다. 기본급, 고정수당, 시간외수당 같은 실적수당, 급여성 복리후생비, 성과상여금을 모두 더한 1년 금액입니다. 2026년 금액은 예산이라 경영평가 성과급이 빠져 있어 2025년보다 낮은 기관도 있습니다." },
  { q: "초봉 5,000만 원이면 한 달에 얼마를 받나요?", a: `2026년 보험료율로 계산하면 약 ${monthlyNetMan(5_000)}만 원입니다. 4,000만 원이면 약 ${monthlyNetMan(4_000)}만 원입니다. 1인 가구가 연봉을 12달에 똑같이 나눠 받고 식대 20만 원에 세금이 붙지 않는다고 본 추정액입니다.` },
  { q: "9급 공무원 초봉은 얼마인가요?", a: `2026년 9급 1호봉은 수당을 더해 1년에 약 ${formatMan(GRADE9_YEAR)}입니다. 공무원연금과 건강보험, 세금을 빼면 월평균 약 ${GRADE9_NET}만 원을 받습니다. 초과근무수당과 성과상여금은 뺀 금액이라 실제로는 더 받을 수 있습니다.` },
];
