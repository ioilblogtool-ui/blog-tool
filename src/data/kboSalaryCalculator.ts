// KBO 선수 연봉 계산기 데이터
// slug: kbo-salary-calculator
import { countAtOrAbove, formatTopPercent, leagueTopPercent } from "../../public/scripts/kbo-league-rank-core.js";

export const KSC_META = {
  slug: "kbo-salary-calculator",
  title: "KBO 선수 연봉 계산기",
  seoTitle: "KBO 선수 연봉 계산기 — 세후 실수령·리그 분포·구단 비교",
  description:
    "KBO 선수 연봉을 입력하면 세후 월 실수령, 4대보험·소득세 내역, 리그 내 상위 몇%, 구단별 평균 대비를 한 번에 확인합니다.",
  updatedAt: "2026-12",
  caution:
    "이 계산기는 일반 근로소득 기준 추정치입니다. 실제 선수 계약은 사업소득·원천징수 구조가 다를 수 있습니다. 계약 전 세무 전문가 확인을 권장합니다.",
};

// 2026년 리그 평균 연봉 (원). KBO 2026-03-18 발표, 신인·외국인·아시아쿼터 제외 529명
// 출처: https://www.koreabaseball.com/MediaNews/Notice/View.aspx?bdSe=11861
export const KSC_LEAGUE_AVG = 175_360_000;

export const KSC_DEFAULTS = {
  salary: KSC_LEAGUE_AVG,
};

// 리그 연봉 구간 분포 (추정, 공시 선수 약 600명 기준)
export const KSC_DISTRIBUTION = [
  { label: "최저~5,000만", min: 0, max: 50_000_000, count: 148, pct: 24.7 },
  { label: "5,000만~1억", min: 50_000_000, max: 100_000_000, count: 192, pct: 32.0 },
  { label: "1억~3억", min: 100_000_000, max: 300_000_000, count: 162, pct: 27.0 },
  { label: "3억~5억", min: 300_000_000, max: 500_000_000, count: 48, pct: 8.0 },
  { label: "5억~10억", min: 500_000_000, max: 1_000_000_000, count: 30, pct: 5.0 },
  { label: "10억 초과", min: 1_000_000_000, max: Infinity, count: 20, pct: 3.3 },
];

// 2026년 최저 연봉(2027년부터 3,300만 원, https://osen.co.kr/article/G1112736163)과 최고 연봉(양의지). 분포표의 양 끝으로도 쓴다
export const KSC_SALARY_RANGE = { lowest: 30_000_000, highest: 4_200_000_000 };

const topPercent = (salary: number) =>
  formatTopPercent(leagueTopPercent(salary, KSC_DISTRIBUTION, KSC_SALARY_RANGE.lowest, KSC_SALARY_RANGE.highest));

// 본문·FAQ 예시: 연봉 1억 원의 위치
export const KSC_RANK_100M = {
  top: topPercent(100_000_000),
  count: Math.round(countAtOrAbove(100_000_000, KSC_DISTRIBUTION, KSC_SALARY_RANGE.lowest, KSC_SALARY_RANGE.highest)),
  total: KSC_DISTRIBUTION.reduce((sum, d) => sum + d.count, 0),
};

// 빠른 선택 버튼 (유명 선수 연봉 기준)
export const KSC_QUICK_SALARIES = [
  { label: "최저연봉", value: KSC_SALARY_RANGE.lowest, note: "2026 KBO 최저 3,000만" },
  { label: "리그 평균", value: KSC_LEAGUE_AVG, note: "2026년 1억 7,536만" },
  { label: "1억", value: 100_000_000, note: `추정 ${topPercent(100_000_000)}` },
  { label: "3억", value: 300_000_000, note: `추정 ${topPercent(300_000_000)}` },
  { label: "원태인 수준", value: 1_000_000_000, note: "10억" },
  { label: "류현진 수준", value: 2_100_000_000, note: "21억" },
  { label: "양의지 수준", value: KSC_SALARY_RANGE.highest, note: "42억 (2026년 최고)" },
];

// 구단별 평균 연봉 (원). KBO 2026-03-18 발표, 신인·외국인·아시아쿼터 제외 529명 기준
// 출처: https://sports.khan.co.kr/article/202603181513003/
export const KSC_TEAM_AVG = [
  { team: "SSG", avgWon: 207_830_000 },
  { team: "두산", avgWon: 207_760_000 },
  { team: "LG", avgWon: 200_940_000 },
  { team: "KT", avgWon: 198_780_000 },
  { team: "삼성", avgWon: 188_630_000 },
  { team: "롯데", avgWon: 176_540_000 },
  { team: "한화", avgWon: 176_130_000 },
  { team: "KIA", avgWon: 156_230_000 },
  { team: "NC", avgWon: 131_680_000 },
  { team: "키움", avgWon: 100_220_000 },
];

export const formatEokMan = (won: number) => {
  const man = Math.round(won / 10_000);
  return `${Math.floor(man / 10_000)}억 ${(man % 10_000).toLocaleString("ko-KR")}만`;
};

// 대표 선수 2026년 연봉. KBO 발표(양의지~오지환, 구창모)와 보도(원태인·노시환·강백호)에서 확인된 값만 쓴다
// 출처: https://www.koreabaseball.com/MediaNews/Notice/View.aspx?bdSe=11861, https://sports.khan.co.kr/article/202603181513003/
export const KSC_BENCHMARKS = [
  { name: "양의지", team: "두산", position: "포수", salary: KSC_SALARY_RANGE.highest },
  { name: "고영표", team: "KT", position: "선발투수", salary: 2_600_000_000 },
  { name: "최정", team: "SSG", position: "3루수", salary: 2_200_000_000 },
  { name: "류현진", team: "한화", position: "선발투수", salary: 2_100_000_000 },
  { name: "박세웅", team: "롯데", position: "선발투수", salary: 2_100_000_000 },
  { name: "오지환", team: "LG", position: "유격수", salary: 1_400_000_000 },
  { name: "원태인", team: "삼성", position: "선발투수", salary: 1_000_000_000 },
  { name: "노시환", team: "한화", position: "내야수", salary: 1_000_000_000 },
  { name: "강백호", team: "한화", position: "외야수", salary: 900_000_000 },
  { name: "구창모", team: "NC", position: "선발투수", salary: 900_000_000 },
];

// FAQ
export const KSC_FAQ = [
  {
    question: "KBO 선수 연봉은 어떻게 과세되나요?",
    answer:
      "KBO 선수는 대부분 프리랜서(사업소득자)로 계약하며, 이 경우 원천징수세율 3.3%가 적용됩니다. 일부 구단과 직접 근로계약을 체결한 경우에는 일반 근로소득세(4대보험 포함)를 납부합니다. 이 계산기는 근로소득 기준 추정이므로 실제와 다를 수 있습니다.",
  },
  {
    question: "KBO 최저 연봉은 얼마인가요?",
    answer:
      "2026년 KBO 최저 연봉은 3,000만 원이며, 2027년부터 3,300만 원으로 오릅니다. 신인 선수나 최저 연봉 계약 선수가 해당됩니다. 2군 선수는 별도 기준이 적용될 수 있습니다.",
  },
  {
    question: "KBO 리그 평균 연봉은 얼마인가요?",
    answer:
      "KBO가 발표한 2026년 평균 연봉은 1억 7,536만 원입니다. 신인·외국인·아시아쿼터 선수를 뺀 529명 기준이며 역대 가장 높습니다. 다만 상위 소수 선수가 평균을 크게 끌어올리므로, 중앙값은 약 8,000만~9,000만 원 수준으로 추정됩니다.",
  },
  {
    question: "KBO 연봉 1억은 리그 내 어느 수준인가요?",
    answer:
      `연봉 1억 원은 KBO 리그 내 ${KSC_RANK_100M.top} 수준으로 추정됩니다. 선수 약 ${KSC_RANK_100M.total}명의 추정 분포에서 약 ${KSC_RANK_100M.count}명이 1억 원 이상을 받는 것으로 봤습니다.`,
  },
  {
    question: "FA 계약은 연봉 계산에 어떤 영향을 주나요?",
    answer:
      "FA(자유계약선수) 계약은 보통 총액 기준으로 발표됩니다. 총액을 계약 연수로 나눈 연평균이 실질 연봉이며, 계약금(보너스)은 별도로 지급됩니다. 예를 들어 6년 총액 60억 원 계약이면 연평균 10억 원입니다.",
  },
  {
    question: "외국인 선수 연봉은 KBO 공시에 포함되나요?",
    answer:
      "외국인 선수는 KBO 연봉 공시 대상에서 제외됩니다. 외국인 선수 계약은 달러 기준으로 체결되며, 상위권 외국인 선수는 연 100만~200만 달러(약 13억~26억 원) 수준으로 알려져 있습니다.",
  },
];

export const KSC_RELATED_LINKS = [
  { label: "KBO 10구단 연봉 비교 2026", href: "/reports/kbo-salary-comparison-2026/" },
  { label: "KBO 역대 FA 계약 순위", href: "/reports/kbo-fa-top10/" },
  { label: "K리그1 구단별 연봉 비교 2026", href: "/reports/kleague-salary-comparison-2026/" },
  { label: "연봉 실수령액 계산기", href: "/tools/salary/" },
  { label: "세후 보너스 계산기", href: "/tools/bonus-after-tax-calculator/" },
];
