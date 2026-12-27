// 건설사 연봉·성과급 비교 2026
// 평균 연봉은 각 회사 사업보고서를 정리한 기사 금액이다. 성과급이 이미 들어 있으므로 성과급을 다시 더하지 않는다.
// 단위: 만 원 (세전)
import { estimateBonusNet } from "../../public/scripts/payroll-estimate-2026-core.js";
import { formatMan, monthlyNetMan } from "./insuranceSalaryBonusComparison2026.ts";

export { formatMan, monthlyNetMan };

export const CSB_SOURCES = {
  pay: { label: "데이터뉴스 2026.4", url: "https://www.datanews.co.kr/news/article.html?no=144097", note: "9개 회사의 2024년·2025년 평균 연봉 (금융감독원 전자공시 사업보고서)" },
  payAvg: { label: "아주경제 2026.4.29", url: "https://www.ajunews.com/view/20260429145929118", note: "9개 회사 평균 9,922만 원과 연봉이 오르내린 이유" },
  samsungCnt: { label: "자본시장뉴스 2026.3", url: "https://www.jabon.co.kr/news/articleView.html?idxno=2109", note: "삼성물산 2025년 평균 급여" },
  samsungCntBefore: { label: "아시아경제 2025.3", url: "https://core.asiae.co.kr/article/2025031916370989058", note: "삼성물산 2024년 평균 급여, GS건설 성과급" },
  samsungEna: { label: "머니샐러리", url: "https://www.moneysalary.com/salary-db/listed/industry/construction", note: "삼성E&A 2025년 급여 총액을 직원 수로 나눈 금액" },
  bonusHyundai: { label: "이데일리 2026.4.30", url: "https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=05530086645421368", note: "현대건설 2026년 연봉 인상률과 직군별 성과급" },
  bonusTiming: { label: "이데일리 2025.1.25", url: "https://marketin.edaily.co.kr/News/ReadE?newsId=01361206642041656", note: "삼성물산 성과급과 회사별 지급 시기" },
  bonusEna: { label: "아주경제 2026.11.10", url: "https://www.ajunews.com/view/20261110155840823", note: "삼성E&A 성과급을 주식으로 받는 제도" },
  bonusNone: { label: "시사저널e 2024.4", url: "https://www.sisajournal-e.com/news/articleView.html?idxno=403072", note: "GS건설·HDC현대산업개발 2024년 성과급 미지급" },
  staff: { label: "데이터뉴스 2026.9.4", url: "https://www.datanews.co.kr/news/article.html?no=146296", note: "2026년 상반기 직원 수와 현대건설 상반기 급여" },
  half2025: { label: "데일리안 2025.9", url: "https://m.dailian.co.kr/news/view/1553384/", note: "2025년 상반기 급여" },
  tenure: { label: "CEO스코어데일리 2025.4", url: "https://www.ceoscoredaily.com/page/view/2025041716183040954", note: "2024년 평균 근속연수" },
  gender: { label: "뉴데일리 2025.4.3", url: "https://biz.newdaily.co.kr/site/data/html/2025/04/03/2025040300164.html", note: "2024년 남녀 평균 연봉 차이" },
  rank: { label: "대한전문건설신문 2026.7", url: "https://www.koscaj.com/news/articleView.html?idxno=325558", note: "2026년 시공능력평가 순위" },
};

/** 직원 평균 연봉. 100만 원 단위로 발표된 값. rank 는 2026년 시공능력평가 순위 */
export const PAY_ROWS = [
  { name: "현대건설", rank: 2, y2025: 11_200, y2024: 10_900 },
  { name: "GS건설", rank: 3, y2025: 10_500, y2024: 9_300 },
  { name: "현대엔지니어링", rank: 4, y2025: 10_300, y2024: 10_200 },
  { name: "대우건설", rank: 5, y2025: 9_900, y2024: 10_100 },
  { name: "DL이앤씨", rank: 6, y2025: 9_800, y2024: 9_300 },
  { name: "포스코이앤씨", rank: 8, y2025: 9_700, y2024: 10_300 },
  { name: "롯데건설", rank: 7, y2025: 9_600, y2024: 9_600 },
  { name: "SK에코플랜트", rank: 9, y2025: 9_300, y2024: 9_300 },
  { name: "IPARK 현대산업개발", rank: 10, y2025: 9_000, y2024: 8_700 },
];
export const payChange = (row: { y2025: number; y2024: number }) => row.y2025 - row.y2024;
export const payOf = (name: string) => PAY_ROWS.find((row) => row.name === name)!;
export const PAY_AVG = Math.round(PAY_ROWS.reduce((sum, row) => sum + row.y2025, 0) / PAY_ROWS.length);

/** 집계 기준이 달라 순위에 넣지 않은 두 회사 */
export const SAMSUNG_CNT = { name: "삼성물산", y2025: 12_300, y2024: 13_400 };
export const SAMSUNG_ENA = { name: "삼성E&A", y2025: 13_400 };

/** 현대건설 2026년 직군별 성과급(기본급 대비 %)과 모두에게 준 격려금 */
export const HYUNDAI_BONUS = [
  { job: "건축", rate: 10.1 },
  { job: "지원", rate: 7.8 },
  { job: "토목", rate: 7.4 },
  { job: "플랜트", rate: 5.7 },
];
export const HYUNDAI_BONUS_AVG = 7.8;
export const HYUNDAI_CASH = 150;
export const HYUNDAI_RAISE = 4.5;
export const CSB_DEFAULT_SALARY = 7_000;

export const bonusMan = (annualMan: number, rate: number, cash: number) => Math.round((annualMan * rate) / 100 + cash);
/** 성과급에서 세금·4대보험을 뺀 금액(만 원). 2027년 요율 */
export const bonusNetMan = (annualMan: number, rate: number, cash: number) =>
  Math.round(estimateBonusNet({ annualSalary: annualMan * 10_000, bonus: (annualMan * rate * 100) + cash * 10_000, year: "2027" }).net / 10_000);

/** 내 연봉 계산표. OPI 는 실제 지급률이 아니라 제도상 가장 높은 비율 */
export const CALC_ROWS = [
  ...HYUNDAI_BONUS.map((row) => ({ name: `현대건설 ${row.job}`, rate: row.rate, cash: HYUNDAI_CASH, note: `${row.rate}% + ${HYUNDAI_CASH}만 원` })),
  { name: "삼성물산·삼성E&A", rate: 50, cash: 0, note: "최대로 받을 때 50%" },
];

export const BONUS_ROWS = [
  { name: "현대건설", when: "4월", text: `2026년 기본급의 평균 ${HYUNDAI_BONUS_AVG}%와 격려금 ${HYUNDAI_CASH}만 원` },
  { name: "삼성물산", when: "1월", text: "연봉의 최대 50%. 실제 비율은 확인 못 함" },
  { name: "삼성E&A", when: "연초", text: "연봉의 최대 50%. 실제 비율은 확인 못 함" },
  { name: "GS건설", when: "2월", text: "2024년에는 없었음. 2025년에는 늘어난 것으로 풀이" },
  { name: "대우건설", when: "5~6월", text: "2025년에 줄어든 것으로 풀이" },
  { name: "DL이앤씨", when: "3월", text: "비율 확인 못 함" },
  { name: "IPARK 현대산업개발", when: "-", text: "2023년, 2024년에는 없었음" },
];

/** 직원 수는 2026년 상반기, 근속연수와 남녀 차이(만 원)는 2024년 */
export const STAFF_ROWS: { name: string; staff: number; years: number; gap: number | null }[] = [
  { name: "대우건설", staff: 5_110, years: 16.1, gap: 3_700 },
  { name: "GS건설", staff: 4_871, years: 15.5, gap: 3_600 },
  { name: "삼성물산 건설", staff: 6_298, years: 14.7, gap: null },
  { name: "현대건설", staff: 6_954, years: 13.6, gap: 3_900 },
  { name: "포스코이앤씨", staff: 5_887, years: 13.5, gap: 3_800 },
  { name: "DL이앤씨", staff: 4_344, years: 13.1, gap: 3_700 },
  { name: "롯데건설", staff: 3_518, years: 11.3, gap: 2_500 },
  { name: "IPARK 현대산업개발", staff: 1_833, years: 11.0, gap: 2_900 },
  { name: "현대엔지니어링", staff: 6_257, years: 10.3, gap: 3_200 },
  { name: "SK에코플랜트", staff: 4_055, years: 9.6, gap: null },
];
/** 10곳 직원 수 합계 */
export const STAFF_TOTAL = { h2025: 50_386, h2026: 49_127 };
/** 현대건설 상반기(1~6월) 평균 급여 */
export const HYUNDAI_HALF = { h2025: 5_500, h2026: 6_500 };

const hyundai = payOf("현대건설");
const gs = payOf("GS건설");
const posco = payOf("포스코이앤씨");
const daewoo = payOf("대우건설");
const over100m = PAY_ROWS.filter((row) => row.y2025 >= 10_000);

export const CSB_META = {
  slug: "construction-salary-bonus-comparison-2026",
  title: "건설사 연봉 순위·성과급 비교 2026 | 현대건설·삼성E&A",
  description: `현대건설 ${formatMan(hyundai.y2025)}, GS건설 ${formatMan(gs.y2025)} 등 대형 건설사 평균 연봉 순위와 성과급을 비교. 내 연봉을 넣으면 현대건설 직군별 성과급 세후 금액도 계산.`,
  updatedAt: "2026년 12월 27일",
};

export const CSB_INTRO = [
  `2025년 직원 평균 연봉은 현대건설이 ${formatMan(hyundai.y2025)}으로 가장 높고, GS건설 ${formatMan(gs.y2025)}, 현대엔지니어링 ${formatMan(payOf("현대엔지니어링").y2025)} 순입니다. 삼성물산과 삼성E&A는 이보다 높지만 집계 방식이 달라 순위에서 뺐습니다. 모두 세전 금액이고 성과급이 들어 있으며, 신입부터 부장까지 모든 직원의 평균입니다.`,
  `같은 해에도 회사마다 방향이 달랐습니다. GS건설은 1년 사이 ${formatMan(payChange(gs))} 올랐지만 포스코이앤씨는 ${formatMan(-payChange(posco))}, 대우건설은 ${formatMan(-payChange(daewoo))} 줄었습니다. 기본 연봉이 바뀌어서라기보다 실적에 따라 성과급이 늘거나 줄어든 영향이 큰 것으로 풀이됩니다. 그래서 한 해 금액만 보고 회사를 고르면 다음 해 수입이 예상과 다를 수 있습니다.`,
  `시공능력평가 순위는 공사 실적과 재무 상태, 기술력으로 매기는 점수라 연봉 순위와 다릅니다. 2026년 7위인 롯데건설과 8위인 포스코이앤씨의 평균 연봉은 ${formatMan(posco.y2025 - payOf("롯데건설").y2025)} 차이로 거의 같습니다. 큰 공사를 많이 하는 회사라고 해서 반드시 직원 연봉이 더 높은 것은 아닙니다.`,
  `건설사 연봉은 어디에서 일하는지에 따라서도 달라집니다. 현장에서 일하면 현장수당이 붙고, 해외 현장은 수당이 더 큽니다. 평균 연봉에는 이런 수당과 기간제 직원의 급여가 함께 들어 있습니다. 입사나 이직 조건을 볼 때는 기본 연봉, 현장수당, 성과급을 나눠서 물어보는 것이 정확합니다.`,
];

export const CSB_FAQ = [
  {
    q: "건설사 중 연봉이 가장 높은 곳은 어디인가요?",
    a: `같은 기준으로 비교한 ${PAY_ROWS.length}곳 중에서는 현대건설이 ${formatMan(hyundai.y2025)}으로 1위입니다. 삼성E&A는 약 ${formatMan(SAMSUNG_ENA.y2025)}, 삼성물산은 ${formatMan(SAMSUNG_CNT.y2025)}으로 더 높지만, 삼성물산 금액에는 상사·패션·리조트 직원이 함께 들어 있습니다.`,
  },
  {
    q: "평균 연봉에 성과급이 들어 있나요?",
    a: "네, 사업보고서의 평균 연봉에는 그해에 지급한 성과급이 들어 있습니다. 여기에 성과급을 다시 더하면 실제보다 많이 계산됩니다. 채용 때 안내받는 연봉에는 성과급과 현장수당이 빠져 있을 수 있으니 어느 쪽 금액인지 확인하세요.",
  },
  {
    q: "현대건설 2026년 성과급은 얼마인가요?",
    a: `기본급의 평균 ${HYUNDAI_BONUS_AVG}%이고 건축 직군이 ${HYUNDAI_BONUS[0].rate}%로 가장 높습니다. 여기에 격려금 ${HYUNDAI_CASH}만 원이 따로 나왔습니다. 1년 기본급이 ${formatMan(CSB_DEFAULT_SALARY)}인 건축 직원이라면 세전 약 ${formatMan(bonusMan(CSB_DEFAULT_SALARY, HYUNDAI_BONUS[0].rate, HYUNDAI_CASH))}입니다.`,
  },
  {
    q: "삼성물산과 삼성E&A 성과급은 얼마나 되나요?",
    a: "두 회사는 목표보다 이익을 많이 내면 연봉의 최대 50%까지 연초에 성과급을 줍니다. 50%는 가장 많이 받을 때의 비율이고, 2026년 초에 실제로 지급한 비율은 보도에서 확인하지 못했습니다. 삼성E&A는 성과급 일부를 회사 주식으로 받을 수 있게 하기로 했습니다.",
  },
  {
    q: "GS건설 연봉은 왜 많이 올랐나요?",
    a: `2024년에는 직원 성과급을 주지 않아 평균 연봉이 ${formatMan(gs.y2024)}까지 내려갔습니다. 2025년에는 실적이 좋아지면서 성과급이 늘어 ${formatMan(gs.y2025)}이 된 것으로 풀이됩니다. 기본 연봉이 그만큼 올랐다고 보기는 어렵습니다.`,
  },
  {
    q: "건설사 신입 초봉은 얼마인가요?",
    a: "대형 건설사들은 신입 초봉을 사업보고서에 따로 공개하지 않습니다. 인터넷에 도는 금액은 현장수당과 성과급을 넣었는지가 제각각이라 같은 회사도 1,000만 원 넘게 차이 납니다. 그래서 이 페이지에는 싣지 않았습니다. 면접 때 기본 연봉과 현장수당을 나눠서 물어보세요.",
  },
];

export const CSB_NOTES = { over100m: over100m.length };

export const affiliateProducts = [
  { tag: "이직 준비", title: "면접 복장 정리 스탠드", desc: "면접 때 입을 옷과 서류를 한곳에 정리해 둘 수 있습니다.", url: "https://link.coupang.com/a/eedeUt" },
  { tag: "업무 환경", title: "A4 문서 클립보드", desc: "현장에서 도면과 체크리스트를 들고 다닐 때 편합니다.", url: "https://link.coupang.com/a/eedc0F" },
  { tag: "현장 근무", title: "휴대용 보조배터리", desc: "이동이 많은 현장 근무와 외근에 챙기기 좋습니다.", url: "https://link.coupang.com/a/eeddOd" },
];
