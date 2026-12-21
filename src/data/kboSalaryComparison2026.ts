// KBO 구단별 연봉 비교 2026
// slug: kbo-salary-comparison-2026
// 금액 단위는 만원이다. 출처(KBO_SOURCES)에서 확인된 값만 쓰고, 합계·증감·격차는 여기서 계산한다.

export const KBO_SOURCES = {
  average2026: {
    label: "KBO 보도자료 (2026-03-18) — 2026년 평균 연봉, 고액 연봉 선수",
    url: "https://www.koreabaseball.com/MediaNews/Notice/View.aspx?bdSe=11861",
  },
  clubAverage2026: {
    label: "스포츠경향 (2026-03-18) — 구단별 평균, 상위 29명 평균, 리그 총액",
    url: "https://sports.khan.co.kr/article/202603181513003/",
  },
  top40In2026: {
    label: "이투데이 (2026-12-15) — KBO 발표 2026년 구단별 상위 40명 합계",
    url: "https://www.etoday.co.kr/news/view/2661218",
  },
  top40In2025: {
    label: "KBO 보도자료 (2025-12-18) — 2025년 구단별 상위 40명 합계",
    url: "https://www.koreabaseball.com/MediaNews/Notice/View.aspx?bdSe=11791",
  },
  average2025: {
    label: "OSEN (2025-03-05) — 2025년과 2024년 평균 연봉",
    url: "https://osen.co.kr/article/G1112517335",
  },
  average2024: {
    label: "인천일보 (2024-03) — 2022~2024년 평균 연봉",
    url: "https://www.incheonilbo.com/news/articleView.html?idxno=1238297",
  },
} as const;

/** 12,345만원 → "1억 2,345만" */
export const formatEokMan = (man: number) => {
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  return [eok && `${eok.toLocaleString("ko-KR")}억`, rest && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ");
};

/** 1,372,886만원 → "137.3억" */
export const formatEok = (man: number) => `${(man / 10_000).toFixed(1)}억`;

// ─── 구단별 데이터 ─────────────────────────────────────────────
type TeamInput = {
  team: string;
  shortName: string;
  color: string;
  top40Man: number;        // 2026년 상위 40명 합계 (연봉 + 연평균 계약금 + 옵션 실지급액)
  top40PrevMan: number;    // 2025년 상위 40명 합계
  avgMan: number;          // 2026년 소속 선수 평균 연봉 (신인·외국인·아시아쿼터 제외)
  top29AvgMan: number;     // 2026년 연봉 상위 29명 평균
  note: string;
};

const TEAM_INPUTS: TeamInput[] = [
  { team: "LG 트윈스", shortName: "LG", color: "#c30452", top40Man: 1_372_886, top40PrevMan: 1_315_486, avgMan: 20_094, top29AvgMan: 33_762, note: "선수 평균 연봉이 2025년 1억 4,465만 원에서 38.9% 올랐습니다. 야수 연봉 3위 오지환(14억 원)이 있습니다." },
  { team: "삼성 라이온즈", shortName: "삼성", color: "#074ca1", top40Man: 1_371_579, top40PrevMan: 1_320_700, avgMan: 18_863, top29AvgMan: 30_410, note: "2025년 합계 1위에서 2위로 내려왔고, LG와의 차이는 1,307만 원입니다. 원태인이 10억 원을 받습니다." },
  { team: "한화 이글스", shortName: "한화", color: "#ff6600", top40Man: 1_342_938, top40PrevMan: 1_265_346, avgMan: 17_613, top29AvgMan: 30_462, note: "합계는 3위지만 선수 평균은 7위입니다. 류현진 21억 원, 노시환 10억 원, 강백호 9억 원이 확인됩니다." },
  { team: "SSG 랜더스", shortName: "SSG", color: "#ce0e2d", top40Man: 1_236_846, top40PrevMan: 1_311_300, avgMan: 20_783, top29AvgMan: 39_121, note: "3월 발표 기준 연봉 총액(124억 7,000만 원)과 선수 평균이 모두 1위입니다. 최고 연봉은 최정 22억 원입니다." },
  { team: "두산 베어스", shortName: "두산", color: "#131230", top40Man: 1_184_409, top40PrevMan: 1_055_154, avgMan: 20_776, top29AvgMan: 33_266, note: "리그 최고 연봉 선수 양의지(42억 원)가 있습니다. 선수 평균은 2025년 1억 5,079만 원에서 37.8% 올랐습니다." },
  { team: "KT 위즈", shortName: "KT", color: "#231f20", top40Man: 1_163_666, top40PrevMan: 1_051_093, avgMan: 19_878, top29AvgMan: 31_928, note: "리그 연봉 2위이자 투수 1위인 고영표(26억 원)가 있습니다. 선수 평균은 4위입니다." },
  { team: "롯데 자이언츠", shortName: "롯데", color: "#002561", top40Man: 1_091_220, top40PrevMan: 1_221_100, avgMan: 17_654, top29AvgMan: 28_403, note: "박세웅이 21억 원으로 류현진과 함께 리그 공동 4위입니다." },
  { team: "KIA 타이거즈", shortName: "KIA", color: "#ea0029", top40Man: 1_065_632, top40PrevMan: 1_230_265, avgMan: 15_623, top29AvgMan: 25_534, note: "합계가 10개 구단 중 가장 많이 줄었습니다. 구단 내 연봉 1위는 양현종과 나성범이 공동으로 기록했습니다." },
  { team: "NC 다이노스", shortName: "NC", color: "#1d467a", top40Man: 790_685, top40PrevMan: 894_777, avgMan: 13_168, top29AvgMan: 20_155, note: "구창모가 1억 원에서 9억 원으로 올라 2026년 최고 인상률(800%)을 기록했습니다." },
  { team: "키움 히어로즈", shortName: "키움", color: "#820024", top40Man: 489_044, top40PrevMan: 439_756, avgMan: 10_022, top29AvgMan: 14_455, note: "합계와 선수 평균 모두 10위입니다. 합계는 2025년보다 늘었지만 1위 LG의 절반에 못 미칩니다." },
];

export const KBO_TEAMS = [...TEAM_INPUTS]
  .sort((a, b) => b.top40Man - a.top40Man)
  .map((team, i) => ({
    ...team,
    rank: i + 1,
    yoyChangePct: Number(((team.top40Man / team.top40PrevMan - 1) * 100).toFixed(1)),
    avgRank: TEAM_INPUTS.filter((t) => t.avgMan > team.avgMan).length + 1,
  }));

// ─── 리그 요약 ─────────────────────────────────────────────────
const first = KBO_TEAMS[0];
const last = KBO_TEAMS[KBO_TEAMS.length - 1];
export const KBO_KPI = {
  leaguePayrollMan: 9_276_650,   // 2026-03-18 발표 529명 연봉 총액
  playerCount: 529,
  leagueAvgMan: 17_536,
  leagueAvgPrevMan: 16_071,
  topTeam: first,
  bottomTeam: last,
  gapMan: first.top40Man - last.top40Man,
  gapRatio: (first.top40Man / last.top40Man).toFixed(1),
  top40TotalMan: KBO_TEAMS.reduce((sum, t) => sum + t.top40Man, 0),
  capMan: 1_439_723,             // 2026년 경쟁균형세 상한액
};

// ─── 고액 연봉 선수 ───────────────────────────────────────────
// 발표·보도에서 금액이 확인된 선수만 싣는다. 리그 순위가 확인된 것은 공동 4위까지다.
export const KBO_TOP_PLAYERS = [
  { rankLabel: "1", player: "양의지", team: "두산", salaryMan: 420_000, note: "2025년 16억 → 역대 최고 인상액" },
  { rankLabel: "2", player: "고영표", team: "KT", salaryMan: 260_000, note: "투수 1위" },
  { rankLabel: "3", player: "최정", team: "SSG", salaryMan: 220_000, note: "야수 2위" },
  { rankLabel: "4", player: "류현진", team: "한화", salaryMan: 210_000, note: "공동 4위 · 투수 공동 2위" },
  { rankLabel: "4", player: "박세웅", team: "롯데", salaryMan: 210_000, note: "공동 4위 · 투수 공동 2위" },
  { rankLabel: "–", player: "오지환", team: "LG", salaryMan: 140_000, note: "야수 3위" },
  { rankLabel: "–", player: "원태인", team: "삼성", salaryMan: 100_000, note: "8년차 최고 연봉 타이" },
  { rankLabel: "–", player: "노시환", team: "한화", salaryMan: 100_000, note: "8년차 최고 연봉 타이" },
  { rankLabel: "–", player: "강백호", team: "한화", salaryMan: 90_000, note: "9년차 최고 연봉" },
  { rankLabel: "–", player: "구창모", team: "NC", salaryMan: 90_000, note: "인상률 1위 (+800%)" },
];

// ─── 연도별 리그 평균 연봉 ────────────────────────────────────
export const KBO_YEARLY_TREND = [
  { year: 2022, avgMan: 15_259, note: "당시 역대 최고" },
  { year: 2023, avgMan: 14_648, note: "전년보다 하락" },
  { year: 2024, avgMan: 15_495, note: "513명 기준" },
  { year: 2025, avgMan: 16_071, note: "519명 기준" },
  { year: 2026, avgMan: 17_536, note: "529명 기준 · 역대 최고" },
];

// ─── 메타 ──────────────────────────────────────────────────────
export const KBO_META = {
  slug: "kbo-salary-comparison-2026",
  title: "KBO 10구단 연봉 비교 2026 — 구단별 총액·평균·최고 연봉 선수",
  seoTitle: "KBO 구단별 연봉 순위 2026 | 10개 구단 총액·평균 비교",
  seoDescription:
    "2026년 KBO 10개 구단 연봉을 공식 발표로 비교합니다. 상위 40명 합계 1위 LG 137.3억, 선수 평균 1억 7,536만 원, 최고 연봉 양의지 42억과 전년 대비 증감 포함.",
  description:
    "2026년 KBO 10개 구단의 상위 40명 연봉 합계와 선수 평균 연봉, 양의지 42억 원 등 고액 연봉 선수, 연도별 평균 추이를 공식 발표 기준으로 비교합니다.",
  updatedAt: "2026-12-21",
  dataNote:
    "이 리포트의 구단 순위는 KBO가 2026년 12월 15일 발표한 연봉 상위 40명 합계 기준입니다. 연봉에 연평균 계약금과 실제 지급한 옵션을 더한 금액이며, 외국인 선수와 신인 선수는 빠집니다. 선수 평균 연봉은 3월 18일 발표 기준으로, 신인·외국인·아시아쿼터를 뺀 529명의 연봉만 집계합니다. 두 자료는 집계 범위가 달라 서로 더하거나 나눌 수 없습니다.",
};

// ─── FAQ ──────────────────────────────────────────────────────
export const KBO_FAQ = [
  {
    question: "2026년 KBO에서 가장 연봉이 높은 선수는 누구인가요?",
    answer:
      "두산 양의지로 42억 원입니다. 2025년 16억 원에서 26억 원이 올라 역대 최고 인상액도 기록했습니다. 2위는 KT 고영표 26억 원, 3위는 SSG 최정 22억 원이며 한화 류현진과 롯데 박세웅이 21억 원으로 공동 4위입니다.",
  },
  {
    question: "KBO 구단 중 연봉 총액이 가장 많은 팀은 어디인가요?",
    answer:
      `연봉 상위 40명 합계로는 ${first.shortName}가 ${formatEokMan(first.top40Man)} 원으로 1위, 키움이 ${formatEokMan(last.top40Man)} 원으로 10위입니다. 계약금과 옵션을 뺀 3월 발표 연봉 총액으로는 SSG가 124억 7,000만 원으로 가장 많습니다.`,
  },
  {
    question: "SSG와 LG 중 어디가 진짜 1위인가요?",
    answer:
      "기준이 달라 둘 다 맞습니다. SSG는 3월 발표의 연봉 총액과 선수 평균에서 1위이고, LG는 12월 발표의 상위 40명 합계에서 1위입니다. 상위 40명 합계에는 연봉 외에 연평균 계약금과 실제로 지급한 옵션이 들어갑니다.",
  },
  {
    question: "2026년 KBO 선수 평균 연봉은 얼마인가요?",
    answer:
      "신인·외국인·아시아쿼터 선수를 뺀 529명의 평균은 1억 7,536만 원입니다. 2025년 1억 6,071만 원보다 9.1% 올라 역대 가장 높습니다. 구단별로는 SSG 2억 783만 원이 1위, 키움 1억 22만 원이 10위입니다.",
  },
  {
    question: "KBO에도 샐러리캡이 있나요?",
    answer:
      "있습니다. KBO는 구단별 상위 40명의 합계에 경쟁균형세 상한액을 두며, 2026년 상한액은 143억 9,723만 원입니다. 2026년에는 10개 구단 모두 상한액을 넘지 않았습니다. 2027년부터는 하한액 60억 6,538만 원도 적용됩니다.",
  },
  {
    question: "외국인 선수 연봉도 포함된 금액인가요?",
    answer:
      "포함되지 않습니다. 상위 40명 합계와 선수 평균 모두 외국인 선수와 신인 선수를 제외합니다. 외국인 선수 중 2026년 최고액은 KIA 제임스 네일의 180만 달러이며, 이 금액에는 계약금이 들어 있습니다.",
  },
];

// ─── 관련 링크 ────────────────────────────────────────────────
export const KBO_RELATED_LINKS = [
  {
    href: "/tools/kbo-salary-calculator/",
    label: "KBO 선수 연봉 계산기",
    desc: "연봉을 넣으면 세후 월 실수령과 리그 내 위치를 계산",
  },
  {
    href: "/reports/kbo-fa-2027/",
    label: "2027 KBO FA 계약 현황",
    desc: "승인 선수 22명의 계약 기간·계약금·연봉 비교",
  },
  {
    href: "/reports/kbo-fa-top10/",
    label: "KBO 역대 FA 계약 순위",
    desc: "구자욱 8년 최대 308억 원 등 대형 계약 비교",
  },
  {
    href: "/reports/kleague-salary-comparison-2026/",
    label: "K리그1 연봉순위·구단순위",
    desc: "2025년 공식 연봉과 2026년 최종 순위",
  },
  {
    href: "/reports/new-employee-salary-2026/",
    label: "2026 신입 초봉 순위",
    desc: "대기업·IT·공기업 신입 연봉 비교",
  },
  {
    href: "/reports/large-company-salary-growth-by-years-2026/",
    label: "대기업 연차별 연봉 상승",
    desc: "삼성·현대·LG 연차별 평균 연봉 추이",
  },
];
