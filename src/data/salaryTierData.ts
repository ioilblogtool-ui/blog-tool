import { COMPANY_PAY } from "./companyPay2025.ts";
import { formatMan, monthlyNetMan } from "./insuranceSalaryBonusComparison2026.ts";
import { WAGE_BINS, WAGE_PEOPLE, WAGE_YEAR } from "./wageDistribution2024.ts";
import { TIERS, cutMan, percentText, tierOf, topPercent } from "../../public/scripts/salary-tier-core.js";

export { COMPANY_PAY, WAGE_BINS, WAGE_PEOPLE, WAGE_YEAR, formatMan, monthlyNetMan, percentText, tierOf, topPercent };

const cut = (top: number) => cutMan(top, WAGE_BINS) as number;
export const topOf = (man: number) => topPercent(man * 10_000, WAGE_BINS) as number;

const CUTS = { S: cut(10), A: cut(30), B: cut(50) };
export const MEDIAN = CUTS.B;
/** 총급여 합계 9,432,577억 원 ÷ 근로자 수 */
export const AVERAGE = Math.round((9_432_577 * 10_000) / WAGE_PEOPLE);
export const DEFAULT_SALARY = 6000;
export const PRESETS = [3000, 4000, 5000, 6000, 8000, 10_000];

/** 금액이 큰 순서. 상위 % 경계는 구간 평균을 이어 구한 값이다. */
export const CUT_ROWS = [0.1, 1, 5, 10, 20, 30, 40, 50, 60, 70, 80].map((top) => ({ top, man: cut(top) }));

export const TIER_ROWS = [
  { key: "S", range: `상위 ${TIERS[0].top}%`, pay: `${formatMan(CUTS.S)} 이상` },
  { key: "A", range: `상위 ${TIERS[0].top}~${TIERS[1].top}%`, pay: `${formatMan(CUTS.A)} 이상` },
  { key: "B", range: `상위 ${TIERS[1].top}~${TIERS[2].top}%`, pay: `${formatMan(CUTS.B)} 이상` },
  { key: "C", range: "그 아래 50%", pay: `${formatMan(CUTS.B)} 미만` },
];

export const TIER_SOURCES = {
  nts: { label: "국세청 근로소득 백분위 자료", url: "https://www.data.go.kr/data/15082063/fileData.do", note: `${WAGE_YEAR}년 귀속, 공공데이터포털` },
  dart: { label: "전자공시시스템(DART)", url: "https://dart.fss.or.kr/", note: `대기업 ${COMPANY_PAY.length}곳의 2025년 사업보고서 직원 현황` },
};

export const SALARY_TIER_META = {
  title: "연봉 티어 계산기 2026 | 내 연봉 상위 몇 % 바로 계산",
  description: `세전 연봉을 입력하면 직장인 2,107만 명 중 상위 몇 %인지 바로 계산. 상위 10%는 ${formatMan(CUTS.S)}, 중간은 ${formatMan(CUTS.B)}. 연봉 순위표와 월 실수령 포함.`,
  updatedAt: "2026년 12월 28일",
};

const pct = (man: number) => percentText(topOf(man)) as string;

export const SALARY_TIER_INTRO = [
  `내 연봉이 어느 정도인지 알고 싶을 때 평균 연봉과 비교하면 실제보다 낮게 느껴지기 쉽습니다. 연봉이 아주 높은 일부가 평균을 끌어올리기 때문입니다. ${WAGE_YEAR}년 직장인의 평균 연봉은 ${formatMan(AVERAGE)}이지만, 줄을 세웠을 때 한가운데 있는 사람의 연봉은 ${formatMan(MEDIAN)}입니다. 평균만큼 받으면 이미 ${pct(AVERAGE)}에 듭니다.`,
  `이 계산기는 국세청이 연말정산을 한 직장인 2,107만 8,535명을 연봉 순서로 줄 세워 공개한 자료를 씁니다. 국세청은 상위 1%를 0.1%씩, 나머지를 1%씩 나눠 구간마다 평균 연봉을 알려줍니다. 구간이 바뀌는 정확한 금액은 공개하지 않아 이웃한 구간의 평균을 이어 계산합니다. 상위 0.1% 안쪽은 더 자세히 나누지 못합니다.`,
  `결과가 생각보다 높게 나올 수 있습니다. 자료에는 그해 중간에 입사하거나 퇴사한 사람, 짧은 시간만 일한 사람도 들어 있습니다. 이런 사람은 1년 동안 받은 금액이 적어 아래쪽 순위를 채웁니다. 1년 내내 전일제로 일한 사람끼리만 비교하면 순위는 이보다 낮아집니다.`,
  `S·A·B·C 티어는 순위를 알아보기 쉽게 비교계산소가 나눈 구분입니다. 정부나 회사가 정한 등급이 아닙니다. 대기업 평균 연봉도 근속이 긴 직원까지 더한 금액이라 신입이나 저연차와 바로 비교하기 어렵습니다. 이직할 때는 같은 직무와 연차의 제안 금액을 함께 확인하세요.`,
];

export const SALARY_TIER_FAQ = [
  { q: "연봉 상위 10%는 얼마부터인가요?", a: `${WAGE_YEAR}년 기준 약 ${formatMan(CUTS.S)}부터입니다. 상위 1%는 약 ${formatMan(cut(1))}, 상위 20%는 약 ${formatMan(cut(20))}, 상위 30%는 약 ${formatMan(CUTS.A)}부터입니다. 국세청 구간 평균을 이어 구한 금액입니다.` },
  { q: "연봉 1억 원이면 상위 몇 %인가요?", a: `${pct(10_000)}입니다. 직장인 100명 가운데 7~8번째에 해당합니다. 연봉 5,000만 원은 ${pct(5000)}, 7,000만 원은 ${pct(7000)}입니다.` },
  { q: "직장인 중위 연봉은 얼마인가요?", a: `${WAGE_YEAR}년 기준 약 ${formatMan(MEDIAN)}입니다. 평균 ${formatMan(AVERAGE)}보다 ${formatMan(AVERAGE - MEDIAN)} 낮습니다. 뉴스에 나온 3,417만 원은 상위 49~50% 구간의 평균이라 조금 다릅니다.` },
  { q: "성과급도 넣어야 하나요?", a: "네. 1년 동안 받은 기본급, 수당, 상여금, 성과급을 모두 더한 세전 금액을 넣으세요. 근로소득 원천징수영수증의 총급여가 가장 정확합니다. 월 20만 원까지의 식대처럼 세금을 내지 않는 돈과 퇴직금은 빼세요." },
  { q: "왜 2024년 자료를 쓰나요?", a: "국세청이 공개한 가장 최근 자료입니다. 2025년 소득 자료는 2027년 2월 26일에 올라올 예정입니다. 그 뒤 임금이 올랐다면 지금 연봉의 순위는 결과보다 조금 낮을 수 있습니다." },
  { q: "예전에 있던 기업별 티어는 왜 바뀌었나요?", a: `이전 목록은 온라인 커뮤니티 글을 바탕으로 한 추정 금액이었습니다. 지금은 사업보고서에서 확인한 대기업 ${COMPANY_PAY.length}곳의 2025년 평균 연봉만 보여줍니다. 확인하지 못한 회사는 뺐습니다.` },
];

export const SALARY_TIER_BOOKS = [
  { tag: "이직", title: "이직 바이블", desc: "퇴직 사유와 경력기술서 준비를 다룬 책", url: "https://link.coupang.com/a/efCyLT" },
  { tag: "영업", title: "연봉 3억 주부가 알려주는 영업의 비밀", desc: "영업 직무 경험을 담은 책", url: "https://link.coupang.com/a/efCCbQ" },
  { tag: "재테크", title: "코스피 1만 넥스트 레벨", desc: "주식 투자를 다룬 책", url: "https://link.coupang.com/a/efCEW3" },
];
