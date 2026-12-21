// K리그1 구단별 연봉 비교
// slug: kleague-salary-comparison-2026
// 연봉 금액 단위는 천원이다. 연맹이 2025-12-30에 발표한 "2025 K리그 연봉 공개" 표의 값을 그대로 옮겼다.
// 2026년 연봉이 발표되면 KLE_TEAM_INPUTS·KLE_LEAGUE·선수 목록을 새 표로 바꾼다.
import { KBO_KPI, KBO_TOP_PLAYERS, formatEokMan } from "./kboSalaryComparison2026.ts";

export const KLE_SOURCES = {
  salary2025: {
    label: "한국프로축구연맹 (2025-12-30) — 2025 K리그 구단별 연봉 현황",
    url: "https://www.kleague.com/news_view.do?seq=93936&category=notice&orderBy=seq&viewOption=list&page=1",
  },
  table2025: {
    label: "스타뉴스 (2025-12-30) — 연맹이 제공한 2025 K리그 연봉 공개표",
    url: "https://www.starnewskorea.com/sports/2025/12/30/2025123008595916920",
  },
  salary2024: {
    label: "한국프로축구연맹 (2024-12-30) — 2024 K리그 구단별 연봉 현황",
    url: "https://www.kleague.com/news_view.do?seq=91565&category=league&orderBy=seq&viewOption=album&page=1",
  },
  salary2023: {
    label: "한국아이닷컴 (2024-01-04) — 2023시즌 K리그 연봉 공개",
    url: "https://www.hankooki.com/news/articleView.html?idxno=128314",
  },
  bucheon2025: {
    label: "경인일보 (2026-01-11) — 부천FC 2025년 연봉 총액",
    url: "https://www.kyeongin.com/article/1757538",
  },
  standing2026: {
    label: "포포투 (2026-12-06) — 2026 K리그1 최종 순위",
    url: "https://www.fourfourtwo.co.kr/news/articleView.html?idxno=101866",
  },
  playoff2026: {
    label: "마이데일리 (2026-12-12) — 광주FC 승강 플레이오프 결과",
    url: "https://www.mydaily.co.kr/page/view/2026121217022415610",
  },
} as const;

/** 20,648,584천원 → "206억 4,858만" (만 원 미만 버림) */
export const formatThousandWon = (thousandWon: number) => formatEokMan(Math.floor(thousandWon / 10));
/** 20,648,584천원 → "206.5억" */
export const formatThousandWonEok = (thousandWon: number) => `${(thousandWon / 100_000).toLocaleString("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}억`;

// ─── 2025년 구단별 연봉 ───────────────────────────────────────
type KleTeamInput = {
  team: string;
  shortName: string;
  color: string;
  leagueRank2025: number;
  players: number;      // 등록 기간 비례로 환산한 선수 수
  total: number;
  avg: number;
  domesticTotal: number;
  domesticAvg: number;
  foreignTotal: number;
  foreignAvg: number;
  prevTotal: number;    // 2024년 발표 연봉
  note: string;
};

const KLE_TEAM_INPUTS: KleTeamInput[] = [
  { team: "울산 HD", shortName: "울산", color: "#004a9f", leagueRank2025: 9, players: 32.1, total: 20_648_584, avg: 643_592, domesticTotal: 13_323_320, domesticAvg: 505_949, foreignTotal: 7_325_264, foreignAvg: 1_273_959, prevTotal: 20_912_370, note: "총액과 1인 평균 모두 1위였지만 리그 순위는 9위였습니다. 김영권 14억 8,000만 원, 조현우 14억 6,000만 원으로 국내 선수 2·3위가 모두 울산입니다." },
  { team: "전북 현대 모터스", shortName: "전북", color: "#1a5c3a", leagueRank2025: 1, players: 49.8, total: 20_141_419, avg: 404_176, domesticTotal: 13_690_795, domesticAvg: 304_804, foreignTotal: 6_450_624, foreignAvg: 1_311_991, prevTotal: 20_451_579, note: "총액 2위로 2025년 우승을 차지했습니다. 국내 선수 최고 연봉인 이승우(15억 9,000만 원)가 있고, 외국인 선수 평균은 11개 구단 중 가장 높습니다." },
  { team: "대전하나시티즌", shortName: "대전", color: "#00765f", leagueRank2025: 2, players: 39.1, total: 19_931_388, avg: 509_972, domesticTotal: 13_931_731, domesticAvg: 422_174, foreignTotal: 5_999_657, foreignAvg: 986_245, prevTotal: 13_863_545, note: "2024년보다 60억 6,784만 원 늘어 증가액이 가장 컸고, 리그 준우승을 했습니다. 국내 선수에게 쓴 금액은 1위입니다." },
  { team: "FC서울", shortName: "서울", color: "#c1272d", leagueRank2025: 6, players: 37.3, total: 15_301_352, avg: 410_775, domesticTotal: 9_173_357, domesticAvg: 287_416, foreignTotal: 6_127_995, foreignAvg: 1_148_999, prevTotal: 14_841_803, note: "린가드가 19억 5,000만 원으로 외국인 선수 2위입니다. 1인 평균은 울산·대전에 이어 3위입니다." },
  { team: "제주 SK", shortName: "제주", color: "#b84a00", leagueRank2025: 11, players: 35.5, total: 11_333_927, avg: 319_266, domesticTotal: 8_495_137, domesticAvg: 276_265, foreignTotal: 2_838_790, foreignAvg: 597_640, prevTotal: 12_509_214, note: "총액은 5위였지만 리그 순위는 11위였습니다. 총액의 4분의 3이 국내 선수 연봉입니다." },
  { team: "포항 스틸러스", shortName: "포항", color: "#a3161c", leagueRank2025: 4, players: 38.6, total: 9_591_986, avg: 248_604, domesticTotal: 6_453_003, domesticAvg: 192_149, foreignTotal: 3_138_983, foreignAvg: 627_797, prevTotal: 9_536_253, note: "울산의 절반이 안 되는 총액으로 리그 4위에 올랐습니다. 2024년과 총액이 거의 같습니다." },
  { team: "강원FC", shortName: "강원", color: "#b34700", leagueRank2025: 5, players: 44.1, total: 9_258_020, avg: 210_012, domesticTotal: 6_648_870, domesticAvg: 165_532, foreignTotal: 2_609_151, foreignAvg: 666_166, prevTotal: 8_388_131, note: "총액 7위로 리그 5위를 기록했습니다. 2024년보다 10.4% 늘었습니다." },
  { team: "대구FC", shortName: "대구", color: "#0077a8", leagueRank2025: 12, players: 46, total: 8_963_919, avg: 194_868, domesticTotal: 4_892_122, domesticAvg: 120_793, foreignTotal: 4_071_796, foreignAvg: 740_327, prevTotal: 7_924_846, note: "리그 전체 연봉 1위 세징야(21억 원)가 있습니다. 총액의 45%가 외국인 선수 연봉이며, 12위로 K리그2로 내려갔습니다." },
  { team: "광주FC", shortName: "광주", color: "#a15c00", leagueRank2025: 7, players: 34.7, total: 7_375_646, avg: 212_759, domesticTotal: 5_246_802, domesticAvg: 167_898, foreignTotal: 2_128_844, foreignAvg: 623_076, prevTotal: 9_661_989, note: "2024년보다 23.7% 줄어 감소율이 가장 컸지만 리그 7위로 마쳤습니다." },
  { team: "수원FC", shortName: "수원FC", color: "#005bac", leagueRank2025: 10, players: 48.2, total: 7_173_292, avg: 148_926, domesticTotal: 5_095_268, domesticAvg: 116_021, foreignTotal: 2_078_024, foreignAvg: 488_947, prevTotal: 8_835_375, note: "1인 평균이 11개 구단 중 가장 낮습니다. 10위로 시즌을 마친 뒤 K리그2로 내려갔습니다." },
  { team: "FC안양", shortName: "안양", color: "#5b2c83", leagueRank2025: 8, players: 33.6, total: 7_093_534, avg: 211_222, domesticTotal: 4_510_456, domesticAvg: 159_662, foreignTotal: 2_583_078, foreignAvg: 484_327, prevTotal: 4_717_839, note: "K리그1 첫해에 총액을 50.4% 늘렸지만 11개 구단 중 가장 적었습니다. 그래도 총액 1위 울산보다 높은 8위로 마쳤습니다." },
];

export const KLE_TEAMS = [...KLE_TEAM_INPUTS]
  .sort((a, b) => b.total - a.total)
  .map((team, i) => ({
    ...team,
    rank: i + 1,
    yoyChangePct: Number(((team.total / team.prevTotal - 1) * 100).toFixed(1)),
  }));

// ─── 2025년 리그 전체 (연맹 발표 합계) ────────────────────────
export const KLE_LEAGUE = {
  total: 136_813_066,
  avg: 311_765,
  domesticTotal: 91_460_861,
  domesticAvg: 237_818,
  foreignTotal: 45_352_206,
  foreignAvg: 835_985,
  prevTotalSameClubs: 131_642_944,  // 같은 11개 구단의 2024년 연봉 합계
};

const first = KLE_TEAMS[0];
const last = KLE_TEAMS[KLE_TEAMS.length - 1];
export const KLE_KPI = {
  topTeam: first,
  bottomTeam: last,
  gap: first.total - last.total,
  gapRatio: (first.total / last.total).toFixed(1),
  foreignRatio: (KLE_LEAGUE.foreignAvg / KLE_LEAGUE.domesticAvg).toFixed(1),
};

// ─── 2025년 선수 연봉 상위 5명 (K리그1·2 통합) ────────────────
type KlePlayer = { rank: number; player: string; team: string; league: 1 | 2; salaryMan: number; prevMan?: number };
export const KLE_TOP_FOREIGN: KlePlayer[] = [
  { rank: 1, player: "세징야", team: "대구", league: 1, salaryMan: 210_000, prevMan: 173_000 },
  { rank: 2, player: "린가드", team: "서울", league: 1, salaryMan: 195_000, prevMan: 182_000 },
  { rank: 3, player: "제르소", team: "인천", league: 2, salaryMan: 154_000, prevMan: 144_000 },
  { rank: 3, player: "무고사", team: "인천", league: 2, salaryMan: 154_000, prevMan: 154_000 },
  { rank: 5, player: "콤파뇨", team: "전북", league: 1, salaryMan: 134_000 },
];
export const KLE_TOP_DOMESTIC: KlePlayer[] = [
  { rank: 1, player: "이승우", team: "전북", league: 1, salaryMan: 159_000, prevMan: 135_000 },
  { rank: 2, player: "김영권", team: "울산", league: 1, salaryMan: 148_000, prevMan: 145_000 },
  { rank: 3, player: "조현우", team: "울산", league: 1, salaryMan: 146_000, prevMan: 149_000 },
  { rank: 4, player: "박진섭", team: "전북", league: 1, salaryMan: 123_000, prevMan: 117_000 },
  { rank: 5, player: "주민규", team: "대전", league: 1, salaryMan: 112_000 },
];

// ─── 2026년 최종 순위와 2025년 연봉 ───────────────────────────
type KleStanding = { rank: number; team: string; points: number; note: string; k2Salary?: number };
const STANDING_INPUTS: KleStanding[] = [
  { rank: 1, team: "서울", points: 74, note: "우승" },
  { rank: 2, team: "대전", points: 59, note: "준우승" },
  { rank: 3, team: "울산", points: 57, note: "" },
  { rank: 4, team: "강원", points: 55, note: "" },
  { rank: 5, team: "전북", points: 55, note: "2025년 우승" },
  { rank: 6, team: "인천", points: 52, note: "2025년 K리그2", k2Salary: 10_760_123 },
  { rank: 7, team: "제주", points: 54, note: "" },
  { rank: 8, team: "안양", points: 53, note: "" },
  { rank: 9, team: "포항", points: 45, note: "" },
  { rank: 10, team: "김천", points: 44, note: "K리그2 강등" },
  { rank: 11, team: "부천", points: 33, note: "2025년 K리그2", k2Salary: 3_751_823 },
  { rank: 12, team: "광주", points: 29, note: "승강 PO로 잔류" },
];
export const KLE_STANDINGS_2026 = STANDING_INPUTS.map((row) => ({
  ...row,
  salary2025: row.k2Salary ?? KLE_TEAMS.find((t) => t.shortName === row.team)?.total ?? null,
}));

// ─── 연도별 K리그1 연봉 ───────────────────────────────────────
export const KLE_YEARLY_TREND = [
  { year: 2023, total: 138_567_123, avg: 295_452, note: "12개 구단" },
  { year: 2024, total: 139_585_880, avg: 304_995, note: "11개 구단" },
  { year: 2025, total: KLE_LEAGUE.total, avg: KLE_LEAGUE.avg, note: "11개 구단" },
];

// ─── KBO vs K리그 비교 ────────────────────────────────────────
export const KLE_VS_KBO = {
  kleague: {
    total: formatThousandWonEok(KLE_LEAGUE.total),
    top: `${KLE_TOP_FOREIGN[0].player} ${formatEokMan(KLE_TOP_FOREIGN[0].salaryMan)}`,
    avg: formatThousandWon(KLE_LEAGUE.domesticAvg),
  },
  kbo: {
    total: `${(KBO_KPI.leaguePayrollMan / 10_000).toFixed(1)}억`,
    top: `${KBO_TOP_PLAYERS[0].player} ${formatEokMan(KBO_TOP_PLAYERS[0].salaryMan)}`,
    avg: formatEokMan(KBO_KPI.leagueAvgMan),
  },
  note: "K리그1은 수당까지 합한 2025년 실지급액이고 총액에 외국인 선수를 포함합니다. KBO는 신인·외국인·아시아쿼터 선수를 뺀 529명의 2026년 연봉이며 계약금과 옵션이 빠져 있습니다. 연도와 집계 범위가 달라 어느 리그가 더 많이 준다고 단정할 수 없습니다.",
};

// ─── 메타 ──────────────────────────────────────────────────────
export const KLE_META = {
  slug: "kleague-salary-comparison-2026",
  title: "K리그1 연봉순위·구단순위 — 2025년 공식 연봉과 2026년 최종 순위",
  seoTitle: "K리그 연봉순위 2026 | 공식 구단 연봉·최종 구단순위",
  seoDescription:
    "K리그1 구단별 연봉을 연맹 공식 발표로 비교합니다. 최신 자료인 2025년 총액 1위 울산 206.5억, 최고 연봉 세징야 21억, 2026년 최종 구단순위와 KBO 비교 포함.",
  description:
    "한국프로축구연맹이 발표한 2025년 K리그1 구단별 연봉 총액과 평균, 선수 연봉 상위 5명, 2026년 최종 구단순위를 함께 비교합니다.",
  updatedAt: "2026-12-21",
  dataNote:
    "연봉은 한국프로축구연맹이 2025년 12월 30일에 발표한 2025년 자료입니다. 기본급에 출전·승리·공격포인트 수당과 옵션을 더한 실지급액이며, 군팀인 김천상무는 빠집니다. 시즌 중 입단하거나 퇴단한 선수는 소속 기간만큼만 계산합니다. 2026년 연봉은 2026년 12월 21일 기준으로 발표를 확인하지 못했습니다.",
};

// ─── FAQ ─────────────────────────────────────────────────────
export const KLE_FAQ = [
  {
    question: "K리그1에서 연봉 총액이 가장 많은 구단은 어디인가요?",
    answer:
      `가장 최근 공식 자료인 2025년 기준으로 울산 HD가 ${formatThousandWon(first.total)} 원을 써서 1위입니다. 전북 ${formatThousandWon(KLE_TEAMS[1].total)} 원, 대전 ${formatThousandWon(KLE_TEAMS[2].total)} 원이 뒤를 이었고 FC안양이 ${formatThousandWon(last.total)} 원으로 가장 적었습니다.`,
  },
  {
    question: "K리그에서 연봉이 가장 높은 선수는 누구인가요?",
    answer:
      "2025년 기준 대구FC 세징야가 21억 원으로 전체 1위입니다. 국내 선수 1위는 전북 이승우로 15억 9,000만 원이고, 울산 김영권 14억 8,000만 원과 조현우 14억 6,000만 원이 뒤를 이었습니다.",
  },
  {
    question: "K리그 외국인 선수와 국내 선수의 연봉 차이는 얼마나 되나요?",
    answer:
      `2025년 K리그1 외국인 선수의 1인 평균은 ${formatThousandWon(KLE_LEAGUE.foreignAvg)} 원, 국내 선수는 ${formatThousandWon(KLE_LEAGUE.domesticAvg)} 원으로 약 ${KLE_KPI.foreignRatio}배 차이가 납니다. 구단별로는 전북의 외국인 선수 평균이 13억 1,199만 원으로 가장 높았습니다.`,
  },
  {
    question: "연봉을 많이 쓴 구단이 순위도 높았나요?",
    answer:
      "꼭 그렇지는 않았습니다. 2025년 총액 2위 전북은 우승, 3위 대전은 준우승을 했지만 총액 1위 울산은 9위, 5위 제주는 11위였습니다. 반대로 총액 6위 포항은 4위, 7위 강원은 5위로 시즌을 마쳤습니다.",
  },
  {
    question: "2026년 K리그1 최종 순위는 어떻게 되나요?",
    answer:
      "FC서울이 승점 74점으로 우승했고 대전이 59점으로 2위, 울산이 57점으로 3위입니다. 강원, 전북, 인천이 4~6위입니다. 10위 김천상무는 K리그2로 내려가고, 12위 광주는 서울 이랜드와의 승강 플레이오프에서 이겨 K리그1에 남았습니다.",
  },
  {
    question: "2026년 K리그 연봉은 언제 공개되나요?",
    answer:
      "2026년 자료의 발표 날짜는 확인하지 못했습니다. 2024년과 2025년 연봉은 모두 그해 12월 30일에 연맹이 발표했습니다. 이 페이지의 연봉은 지금 확인할 수 있는 가장 최근 자료인 2025년 기준입니다.",
  },
  {
    question: "K리그와 KBO 중 어느 리그의 연봉이 더 높나요?",
    answer:
      `최고 연봉은 KBO 양의지 42억 원이 K리그 세징야 21억 원의 두 배입니다. 평균은 K리그1 국내 선수가 ${formatThousandWon(KLE_LEAGUE.domesticAvg)} 원, KBO가 1억 7,536만 원입니다. 다만 K리그는 수당을 포함한 2025년 금액, KBO는 옵션을 뺀 2026년 금액이라 참고로만 비교하세요.`,
  },
];

// ─── 관련 링크 ────────────────────────────────────────────────
export const KLE_RELATED_LINKS = [
  {
    href: "/reports/kbo-salary-comparison-2026/",
    label: "KBO 10구단 연봉 비교 2026",
    desc: "상위 40명 합계 LG 137.3억 1위 — KBO 10개 구단 비교",
  },
  {
    href: "/tools/salary/",
    label: "연봉 실수령액 계산기",
    desc: "연봉에서 세금과 4대보험을 뺀 월 실수령액 계산",
  },
  {
    href: "/tools/bonus-after-tax-calculator/",
    label: "세후 보너스 계산기",
    desc: "성과급·사이닝보너스 세후 실수령액",
  },
];
