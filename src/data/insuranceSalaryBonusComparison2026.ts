// 보험사 연봉·성과급 비교 2026
// 평균 연봉은 각 회사 사업보고서를 정리한 기사 금액이다. 성과급이 이미 들어 있으므로 성과급을 다시 더하지 않는다.
// 단위: 만 원 (세전)
import { estimateBonusNet, estimateSalaryNet } from "../../public/scripts/payroll-estimate-2026-core.js";

export const formatMan = (man: number) => {
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  if (!eok) return `${man.toLocaleString("ko-KR")}만 원`;
  return rest ? `${eok}억 ${rest.toLocaleString("ko-KR")}만 원` : `${eok}억 원`;
};

/** 연봉을 전부 월급으로 받을 때의 월 실수령(만 원). 1인 가구, 2026년 요율 */
export const monthlyNetMan = (annualMan: number) => Math.round(estimateSalaryNet(annualMan * 10_000).monthlyNet / 10_000);

/** 연봉에 비율만큼 성과급을 받을 때 세금·4대보험을 뺀 금액(만 원). 2027년 요율 */
export const bonusNetMan = (annualMan: number, rate: number) =>
  Math.round(estimateBonusNet({ annualSalary: annualMan * 10_000, bonus: (annualMan * 10_000 * rate) / 100, year: "2027" }).net / 10_000);

export const ISB_SOURCES = {
  pay2025: { label: "뉴시스 2026.4.1", url: "https://www.newsis.com/view/NISX20260401_0003572690", note: "2025년 회사별 평균 연봉 (금융감독원 전자공시 사업보고서)" },
  payTrend: { label: "CEO스코어데일리 2026.4", url: "https://m.ceoscoredaily.com/page/view/2026040312361570323", note: "보험사 16곳 평균과 SGI서울보증·롯데손해보험 연봉" },
  pay2024: { label: "EBN", url: "https://www.ebn.co.kr/news/articleView.html?idxno=1658161", note: "2024년 회사별 평균 연봉, 남녀 평균" },
  half2026: { label: "CEO스코어데일리 2026.9", url: "https://www.ceoscoredaily.com/page/view/2026090114230959737", note: "2025년과 2026년 상반기 급여" },
  bonus2026: { label: "머니투데이 2026.2.13", url: "https://www.mt.co.kr/finance/2026/02/13/2026021316131692634", note: "2026년 초 회사별 성과급" },
  bonus2025: { label: "데일리한국 2025.2.19", url: "https://daily.hankooki.com/news/articleView.html?idxno=1181184", note: "2025년 초 현대해상 성과급" },
  bonusKb: { label: "청년일보 2026.4.14", url: "https://www.youthdaily.co.kr/news/article.html?no=217369", note: "KB손해보험 2025년분 성과급 노사 합의" },
  bonusKbBefore: { label: "중앙이코노미뉴스 2025.7.21", url: "https://www.joongangenews.com/news/articleView.html?idxno=436253", note: "KB손해보험 2024년분 성과급 노사 합의안" },
  tenure: { label: "CEO스코어데일리 2025.4", url: "https://www.ceoscoredaily.com/page/view/2025041813173051691", note: "2024년 평균 근속연수" },
};

export type InsurerKind = "생명보험" | "손해보험" | "재보험" | "보증보험";

/** 직원 평균 연봉. 2024년 금액은 100만 원 단위로 발표된 값 */
export const PAY_ROWS: { name: string; kind: InsurerKind; y2025: number; y2024: number }[] = [
  { name: "코리안리", kind: "재보험", y2025: 17_700, y2024: 16_700 },
  { name: "삼성화재", kind: "손해보험", y2025: 15_869, y2024: 15_000 },
  { name: "삼성생명", kind: "생명보험", y2025: 15_500, y2024: 14_900 },
  { name: "메리츠화재", kind: "손해보험", y2025: 14_397, y2024: 13_900 },
  { name: "신한라이프", kind: "생명보험", y2025: 12_700, y2024: 11_600 },
  { name: "SGI서울보증", kind: "보증보험", y2025: 12_000, y2024: 10_700 },
  { name: "한화생명", kind: "생명보험", y2025: 11_700, y2024: 10_900 },
  { name: "KB손해보험", kind: "손해보험", y2025: 11_500, y2024: 10_600 },
  { name: "교보생명", kind: "생명보험", y2025: 11_400, y2024: 11_000 },
  { name: "한화손해보험", kind: "손해보험", y2025: 11_000, y2024: 10_600 },
  { name: "동양생명", kind: "생명보험", y2025: 10_700, y2024: 11_200 },
  { name: "DB손해보험", kind: "손해보험", y2025: 10_370, y2024: 9_000 },
  { name: "흥국생명", kind: "생명보험", y2025: 10_300, y2024: 9_300 },
  { name: "현대해상", kind: "손해보험", y2025: 10_200, y2024: 11_000 },
  { name: "롯데손해보험", kind: "손해보험", y2025: 7_600, y2024: 8_000 },
];
/** 2024년 값이 100만 원 단위라 같은 단위로 맞춰 뺀 차이 */
export const payChange = (row: { y2025: number; y2024: number }) => Math.round(row.y2025 / 100) * 100 - row.y2024;
export const payOf = (name: string) => PAY_ROWS.find((row) => row.name === name)!.y2025;
export const PAY_AVG = { y2023: 9_900, y2024: 11_144, y2025: 11_731, count: 16 };
const kindAverage = (kind: InsurerKind) => {
  const rows = PAY_ROWS.filter((row) => row.kind === kind);
  return Math.round(rows.reduce((sum, row) => sum + row.y2025, 0) / rows.length / 10) * 10;
};
export const LIFE_AVG = kindAverage("생명보험");
export const NONLIFE_AVG = kindAverage("손해보험");

/** 성과급. rate 는 연봉 대비 %, basis 는 계산에 쓴 지급 시점 */
export const BONUS_ROWS = [
  { name: "메리츠화재", y2025: "연봉의 60%", y2026: "지급률 확인 못 함", rate: 60, basis: "2025년 지급" },
  { name: "삼성화재", y2025: "연봉의 50%", y2026: "연봉의 50%", rate: 50, basis: "2026년 지급" },
  { name: "삼성생명", y2025: "연봉의 38%", y2026: "연봉의 41%", rate: 41, basis: "2026년 지급" },
  { name: "DB손해보험", y2025: "연봉의 40%", y2026: "40% 예상 보도", rate: 40, basis: "2026년 예상" },
  { name: "KB손해보험", y2025: "상여 기준 750%", y2026: "상여 기준 약 500%", rate: 20, basis: "평소 수준" },
  { name: "현대해상", y2025: "연봉의 17%", y2026: "없음", rate: 0, basis: "2026년 지급" },
];
export const ISB_DEFAULT_SALARY = 7_000;

/** 상반기(1~6월)에 받은 1인 평균 급여 */
export const HALF_ROWS = [
  { name: "메리츠화재", h2025: 9_223, h2026: 9_188 },
  { name: "미래에셋생명", h2025: 7_200, h2026: 7_900 },
  { name: "신한라이프", h2025: 7_600, h2026: 7_800 },
  { name: "KB손해보험", h2025: 4_900, h2026: 7_100 },
  { name: "동양생명", h2025: 4_700, h2026: 6_500 },
  { name: "KB라이프", h2025: 6_200, h2026: 6_300 },
  { name: "DB손해보험", h2025: 6_440, h2026: 6_205 },
  { name: "한화생명", h2025: 5_100, h2026: 6_100 },
  { name: "삼성생명", h2025: 5_700, h2026: 5_900 },
  { name: "현대해상", h2025: 4_800, h2026: 5_700 },
  { name: "삼성화재", h2025: 5_500, h2026: 5_356 },
  { name: "교보생명", h2025: 6_800, h2026: 5_300 },
];
const half = (name: string) => HALF_ROWS.find((row) => row.name === name)!;

/** 2024년 남녀 평균 연봉과 평균 근속연수 */
export const GENDER_ROWS: { name: string; male: number; female: number; years: number | null }[] = [
  { name: "코리안리", male: 18_400, female: 13_400, years: 10.3 },
  { name: "삼성화재", male: 17_700, female: 11_600, years: 15.5 },
  { name: "삼성생명", male: 17_400, female: 11_900, years: 17.2 },
  { name: "메리츠화재", male: 16_900, female: 9_900, years: 10.9 },
  { name: "현대해상", male: 14_200, female: 8_000, years: 15.3 },
  { name: "신한라이프", male: 13_300, female: 10_300, years: 15.3 },
  { name: "KB손해보험", male: 13_000, female: 8_400, years: null },
  { name: "교보생명", male: 12_600, female: 8_700, years: 16.8 },
  { name: "DB손해보험", male: 12_500, female: 6_400, years: 12.8 },
  { name: "한화생명", male: 12_300, female: 9_400, years: 16.4 },
];

export const ISB_META = {
  slug: "insurance-salary-bonus-comparison-2026",
  title: "보험사 연봉 순위 2026 | 삼성화재·메리츠 성과급 비교",
  description: `삼성화재 ${formatMan(payOf("삼성화재"))}, 삼성생명 ${formatMan(payOf("삼성생명"))} 등 보험사 ${PAY_ROWS.length}곳의 평균 연봉과 성과급을 비교. 내 연봉을 넣으면 회사별 성과급 세후 금액도 바로 계산.`,
  updatedAt: "2026년 12월 27일",
};

const top = PAY_ROWS[0];
const hyundai = PAY_ROWS.find((row) => row.name === "현대해상")!;
const db = PAY_ROWS.find((row) => row.name === "DB손해보험")!;

export const ISB_INTRO = [
  `보험사 직원의 2025년 평균 연봉은 ${top.name}가 ${formatMan(top.y2025)}으로 가장 높고, 삼성화재 ${formatMan(payOf("삼성화재"))}, 삼성생명 ${formatMan(payOf("삼성생명"))}, 메리츠화재 ${formatMan(payOf("메리츠화재"))} 순입니다. 모두 세전 금액이고 성과급이 들어 있습니다. 신입부터 부장까지 모든 직원의 평균이라 처음 입사해 받는 연봉과는 차이가 큽니다.`,
  `성과급은 회사마다 크게 다릅니다. 2026년 초 삼성화재는 연봉의 50%, 삼성생명은 41% 수준을 지급했지만 현대해상은 20년 만에 처음으로 주지 않았습니다. 같은 보험사라도 그해 실적에 따라 1년 수입이 수천만 원씩 달라질 수 있습니다. 이직 조건을 볼 때는 성과급을 뺀 기본 연봉을 먼저 물어보는 것이 좋습니다.`,
  `상반기 급여를 두 배로 늘려 연봉으로 보면 안 됩니다. 성과급을 상반기에 몰아서 주는 회사는 상반기 금액이 높게 나오고, 나머지 달에는 낮아집니다. 삼성화재는 2026년 상반기 급여가 ${formatMan(half("삼성화재").h2026)}이지만 2025년 한 해 평균은 ${formatMan(payOf("삼성화재"))}이었습니다. 회사끼리 비교할 때는 1년 전체 금액을 쓰는 편이 정확합니다.`,
  `평균 연봉에는 직원 구성도 영향을 줍니다. 오래 다닌 직원이 많으면 평균이 올라가고, 고객센터처럼 급여가 다른 직군을 정직원으로 두면 내려갑니다. DB손해보험의 평균이 다른 대형 손해보험사보다 낮은 데에도 이런 차이가 섞여 있습니다. 같은 직무의 연봉이 그만큼 낮다는 뜻은 아니므로 지원할 직무의 조건을 따로 확인하세요.`,
];

export const ISB_FAQ = [
  {
    q: "보험사 중 연봉이 가장 높은 곳은 어디인가요?",
    a: `2025년 직원 평균 연봉은 재보험사인 ${top.name}가 ${formatMan(top.y2025)}으로 가장 높습니다. 일반 고객에게 보험을 파는 회사 중에서는 삼성화재가 ${formatMan(payOf("삼성화재"))}으로 1위이고, 삼성생명과 메리츠화재가 뒤를 잇습니다.`,
  },
  {
    q: "평균 연봉에 성과급이 들어 있나요?",
    a: "네, 사업보고서의 직원 평균 연봉에는 그해에 지급한 성과급이 들어 있습니다. 여기에 성과급을 다시 더하면 실제보다 많이 계산됩니다. 채용 때 안내받는 기본 연봉에는 성과급이 빠져 있는 경우가 많으니 어느 쪽 금액인지 확인하세요.",
  },
  {
    q: "메리츠화재 성과급은 얼마나 되나요?",
    a: `2025년 초에 연봉의 60%를 지급해 보험사 중 가장 높은 수준이었습니다. 기본 연봉이 ${formatMan(ISB_DEFAULT_SALARY)}이라면 세전 ${formatMan((ISB_DEFAULT_SALARY * 60) / 100)}입니다. 2026년에 실제로 지급한 비율은 보도에서 확인하지 못했습니다.`,
  },
  {
    q: "현대해상은 왜 2026년에 성과급을 주지 않았나요?",
    a: `자동차보험에서 손실이 났고 실손보험 실적도 나빠졌기 때문이라고 보도됐습니다. 2006년 이후 처음 있는 일입니다. 2025년 평균 연봉도 ${formatMan(hyundai.y2025)}으로 1년 전보다 약 ${formatMan(Math.abs(payChange(hyundai)))} 줄었습니다.`,
  },
  {
    q: "생명보험사와 손해보험사 중 어디가 연봉이 더 높나요?",
    a: `표에 있는 회사들의 평균을 단순히 비교하면 생명보험사가 약 ${formatMan(LIFE_AVG)}, 손해보험사가 약 ${formatMan(NONLIFE_AVG)}입니다. 하지만 손해보험사 안에서도 삼성화재와 롯데손해보험이 두 배 넘게 차이 나므로 업종보다 회사를 보는 것이 정확합니다.`,
  },
  {
    q: "보험사 신입 초봉은 얼마인가요?",
    a: "대형 보험사들은 신입 초봉을 사업보고서에 따로 공개하지 않고, 채용 공고에도 회사 규정에 따른다고 적는 경우가 많습니다. 인터넷에 도는 금액은 성과급을 넣었는지가 제각각이라 이 페이지에는 싣지 않았습니다. 면접 단계에서 기본 연봉과 성과급을 나눠서 물어보세요.",
  },
];

export const ISB_NOTES = { dbRise: payChange(db), hyundaiDrop: Math.abs(payChange(hyundai)) };

export const affiliateProducts = [
  { tag: "이직 준비", title: "커리어 인터뷰 노트", desc: "이직 면접에서 말할 내용을 정리해 두기 좋습니다.", url: "https://link.coupang.com/a/eedbhF" },
  { tag: "업무 환경", title: "노트북 거치대", desc: "문서와 엑셀을 오래 볼 때 화면 높이를 맞춰 줍니다.", url: "https://link.coupang.com/a/eec9It" },
  { tag: "업무 환경", title: "무선 숫자 키패드", desc: "숫자를 많이 입력하는 업무에 편합니다.", url: "https://link.coupang.com/a/eedaw0" },
];
