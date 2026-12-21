import { KLE_SOURCES, KLE_TOP_DOMESTIC } from "./kleagueSalaryComparison2026.ts";

export type CurrencyCode = "USD" | "EUR" | "GBP" | "JPY" | "KRW";
export type PlayerPosition = "GK" | "DF" | "MF" | "FW";
export type SalarySourceBadge = "공식 발표" | "보도 기준" | "추정" | "확인 필요";

export interface ExchangeRatePreset {
  code: CurrencyCode;
  label: string;
  krwRate: number;
}

export interface SquadSalaryPlayer {
  id: string;
  nameKo: string;
  nameEn: string;
  position: PlayerPosition;
  club: string;
  league: string;
  salaryAmount: number;
  salaryCurrency: CurrencyCode;
  sourceBadge: SalarySourceBadge;
  sourceLabel: string;
  sourceUrl?: string;
  note: string;
  isFeatured?: boolean;
}

export interface PageFaqItem {
  question: string;
  answer: string;
}

export const KWSS_META = {
  slug: "korea-worldcup-squad-salary-2026",
  title: "2026 대한민국 월드컵 대표팀 연봉 순위",
  seoTitle: "2026 대한민국 월드컵 대표팀 연봉 순위 | 손흥민·김민재·이강인 추정 연봉 비교",
  seoDescription:
    "2026 대한민국 월드컵 대표팀 주요 선수의 보도 기준 추정 연봉을 원화, 월급, 일급, 경기 90분 기준으로 환산해 비교합니다.",
  description:
    "손흥민, 김민재, 이강인 등 대한민국 월드컵 대표팀 주요 선수의 보도 기준 추정 연봉을 원화와 체감 단위로 비교합니다.",
  updatedAt: "2026-12-21",
  dataNote:
    "소속과 연봉은 2026년 6월 월드컵 당시 기준입니다. 조현우는 프로축구연맹이 발표한 2025년 실지급액이고, 나머지는 구단 공식 계약서가 아니라 공개 보도, 샐러리 DB, 언론 추정치를 바탕으로 한 세전 단순 환산입니다. 실제 실수령액, 보너스, 초상권, 광고 수입, 세금은 반영하지 않습니다.",
};

export const KWSS_MATCH_CONTEXT = {
  baseDate: "2026-06-28",
  matchLabel: "2026 월드컵 1승 2패, 조 3위로 조별리그 탈락",
  summary:
    "대한민국은 첫 경기에서 황인범의 동점골과 오현규의 결승골로 체코를 2-1로 이겼지만, 멕시코와 남아프리카공화국에 각각 0-1로 졌습니다. 조 3위 팀 간 순위에서도 밀려 6월 28일 32강 탈락이 확정됐습니다.",
  sourceLabel: "세계일보 보도 (2026-06-28)",
  sourceUrl: "https://segye.com/newsView/20260628503765",
};

export const KWSS_EXCHANGE_RATES: ExchangeRatePreset[] = [
  { code: "USD", label: "달러", krwRate: 1375 },
  { code: "EUR", label: "유로", krwRate: 1485 },
  { code: "GBP", label: "파운드", krwRate: 1740 },
  { code: "JPY", label: "엔", krwRate: 8.9 },
  { code: "KRW", label: "원", krwRate: 1 },
];

// 조현우 연봉은 K리그 리포트와 같은 값을 쓴다
const joHyeonWoo = KLE_TOP_DOMESTIC.find((player) => player.player === "조현우")!;

export const KWSS_PLAYERS: SquadSalaryPlayer[] = [
  {
    id: "son-heung-min",
    nameKo: "손흥민",
    nameEn: "Son Heung-min",
    position: "FW",
    club: "LAFC",
    league: "MLS",
    salaryAmount: 11200000,
    salaryCurrency: "USD",
    sourceBadge: "보도 기준",
    sourceLabel: "2026 MLS 보수 보도 기준",
    sourceUrl: "https://www.theguardian.com/football/2026/may/12/mls-2026-salary-release-takeaways",
    note: "MLS 공개 보수 보도를 원화로 단순 환산했습니다.",
    isFeatured: true,
  },
  {
    id: "kim-min-jae",
    nameKo: "김민재",
    nameEn: "Kim Min-jae",
    position: "DF",
    club: "바이에른 뮌헨",
    league: "분데스리가",
    salaryAmount: 15000000,
    salaryCurrency: "EUR",
    sourceBadge: "보도 기준",
    sourceLabel: "독일 축구 매체 보도 기준",
    sourceUrl: "https://www.bavarianfootballworks.com/transfer-rumors/212242/bayern-munich-brown-manchester-city-united-real-madrid-fc-barcelona-arsenal-psg-chelsea-liverpool-world-cup",
    note: "보도된 샐러리 패키지 금액을 세전 기준으로 단순 환산했습니다.",
    isFeatured: true,
  },
  {
    id: "lee-kang-in",
    nameKo: "이강인",
    nameEn: "Lee Kang-in",
    position: "MF",
    club: "파리 생제르맹",
    league: "리그1",
    salaryAmount: 4000000,
    salaryCurrency: "EUR",
    sourceBadge: "추정",
    sourceLabel: "비공식 샐러리 DB·언론 추정치",
    note: "대회 당시 소속인 PSG 기준 추정값입니다. 2026년 7월 아틀레티코 마드리드로 이적했습니다.",
    isFeatured: true,
  },
  {
    id: "hwang-hee-chan",
    nameKo: "황희찬",
    nameEn: "Hwang Hee-chan",
    position: "FW",
    club: "울버햄프턴",
    league: "프리미어리그",
    salaryAmount: 3120000,
    salaryCurrency: "GBP",
    sourceBadge: "추정",
    sourceLabel: "비공식 샐러리 DB·영국 보도 추정치",
    note: "주급 기반 추정치를 연봉으로 환산한 값입니다.",
    isFeatured: true,
  },
  {
    id: "hwang-in-beom",
    nameKo: "황인범",
    nameEn: "Hwang In-beom",
    position: "MF",
    club: "페예노르트",
    league: "에레디비시",
    salaryAmount: 2000000,
    salaryCurrency: "EUR",
    sourceBadge: "확인 필요",
    sourceLabel: "언론·샐러리 DB 교차 확인 필요",
    note: "체코전 핵심 선수지만 연봉 공개 신뢰도가 낮아 확인 필요로 분리합니다.",
    isFeatured: true,
  },
  {
    id: "lee-jae-sung",
    nameKo: "이재성",
    nameEn: "Lee Jae-sung",
    position: "MF",
    club: "마인츠",
    league: "분데스리가",
    salaryAmount: 1800000,
    salaryCurrency: "EUR",
    sourceBadge: "확인 필요",
    sourceLabel: "언론·샐러리 DB 교차 확인 필요",
    note: "비공식 추정치라 실제 계약 구조와 다를 수 있습니다.",
  },
  {
    id: "oh-hyeon-gyu",
    nameKo: "오현규",
    nameEn: "Oh Hyeon-gyu",
    position: "FW",
    club: "베식타시",
    league: "튀르키예 쉬페르리그",
    salaryAmount: 1500000,
    salaryCurrency: "EUR",
    sourceBadge: "보도 기준",
    sourceLabel: "튀르키예 언론 보도",
    sourceUrl: "https://www.ensonhaber.com/besiktas-yeni-transfer-maaslari-2026-hyeon-gyu-oh-olaitan-murillo-agbadou-ne-kadar-aliyor-h1514059",
    note: "2026년 2월 헹크에서 이적했습니다. 현지 보도 금액이며 구단은 연봉을 발표하지 않았습니다.",
    isFeatured: true,
  },
  {
    id: "cho-gue-sung",
    nameKo: "조규성",
    nameEn: "Cho Gue-sung",
    position: "FW",
    club: "미트윌란",
    league: "덴마크 수페르리가",
    salaryAmount: 800000,
    salaryCurrency: "EUR",
    sourceBadge: "확인 필요",
    sourceLabel: "언론·샐러리 DB 교차 확인 필요",
    note: "해외파 추정 연봉으로만 비교합니다.",
  },
  {
    id: "kim-seung-gyu",
    nameKo: "김승규",
    nameEn: "Kim Seung-gyu",
    position: "GK",
    club: "FC도쿄",
    league: "J1리그",
    salaryAmount: 100000000,
    salaryCurrency: "JPY",
    sourceBadge: "확인 필요",
    sourceLabel: "일본 연봉 정보 사이트",
    sourceUrl: "https://www.soccer-money.net/players/players.php?player_id=19267",
    note: "비공식 연봉 정보 사이트의 2026년 금액이라 확인 필요로 표시합니다.",
  },
  {
    id: "jo-hyeon-woo",
    nameKo: "조현우",
    nameEn: "Jo Hyeon-woo",
    position: "GK",
    club: "울산 HD",
    league: "K리그1",
    salaryAmount: joHyeonWoo.salaryMan * 10_000,
    salaryCurrency: "KRW",
    sourceBadge: "공식 발표",
    sourceLabel: "프로축구연맹 2025년 연봉 발표",
    sourceUrl: KLE_SOURCES.salary2025.url,
    note: "기본급에 출전·승리 수당과 옵션을 더한 2025년 실지급액입니다.",
  },
  {
    id: "baek-seung-ho",
    nameKo: "백승호",
    nameEn: "Paik Seung-ho",
    position: "MF",
    club: "버밍엄 시티",
    league: "잉글랜드 챔피언십",
    salaryAmount: 700000,
    salaryCurrency: "GBP",
    sourceBadge: "확인 필요",
    sourceLabel: "언론·샐러리 DB 교차 확인 필요",
    note: "잉글랜드 하부리그 보수 추정치는 출처별 차이가 커 확인 필요로 표시합니다.",
  },
];

export const KWSS_FAQ: PageFaqItem[] = [
  {
    question: "대한민국 월드컵 대표팀 연봉은 공식 자료인가요?",
    answer:
      "대부분 아닙니다. 조현우만 프로축구연맹이 공식 발표한 2025년 금액이고, 나머지는 공개 보도, 샐러리 DB, 언론 추정치를 바탕으로 한 세전 단순 환산입니다. 그래서 모든 금액에 공식 발표, 보도 기준, 추정, 확인 필요 배지를 붙였습니다.",
  },
  {
    question: "손흥민 연봉은 왜 달러로 계산하나요?",
    answer:
      "소속 리그인 MLS의 보수 보도가 달러 기준으로 제공되기 때문입니다. 페이지에서 달러 환율을 바꾸면 손흥민의 원화 환산 연봉, 월급, 일급, 90분 기준 금액도 함께 바뀝니다.",
  },
  {
    question: "김민재 연봉은 세전인가요?",
    answer:
      "네. 이 페이지는 보도된 샐러리 패키지를 세전 총액처럼 단순 환산합니다. 독일 세금, 보너스, 초상권, 에이전트 수수료, 계약 옵션은 반영하지 않습니다.",
  },
  {
    question: "경기 90분 기준 금액은 실제 출전 수당인가요?",
    answer:
      "아닙니다. 연봉을 365일과 24시간, 60분으로 나눈 뒤 90분을 곱한 체감용 계산입니다. 실제 경기 수당, 승리 수당, 포상금과는 다른 값입니다.",
  },
  {
    question: "환율을 바꾸면 순위도 바뀌나요?",
    answer:
      "네. 선수별 기준 통화가 다르기 때문에 달러, 유로, 파운드 환율을 바꾸면 원화 환산 순위가 일부 바뀔 수 있습니다. 엔화는 1엔 8.9원으로 고정해 계산합니다.",
  },
  {
    question: "K리그 선수도 같은 기준으로 비교해도 되나요?",
    answer:
      "참고로만 비교하세요. K리그 금액은 연맹이 발표한 2025년 실지급액으로 출전·승리 수당과 옵션까지 들어 있습니다. 해외파 금액은 대부분 보도나 추정치라 수당이 빠져 있을 수 있습니다.",
  },
  {
    question: "왜 전체 최종 명단 26명을 모두 넣지 않았나요?",
    answer:
      "연봉 근거를 찾지 못한 선수는 숫자를 채우지 않았습니다. K리그 소속인 송범근, 김진규, 이동경, 이기혁, 김문환 등은 연맹이 공개한 상위 5명에 들지 않아 개인 연봉이 확인되지 않습니다.",
  },
  {
    question: "김영권은 왜 순위에 없나요?",
    answer:
      "2026년 월드컵 최종 명단 26명에 들지 않았기 때문입니다. 김영권의 2025년 연봉은 14억 8,000만 원으로 K리그 국내 선수 2위이며, K리그 연봉 리포트에서 볼 수 있습니다.",
  },
];

export const KWSS_RELATED_LINKS = [
  { href: "/reports/brazil-worldcup-squad-salary-2026/", label: "브라질 대표팀 연봉 순위 2026" },
  { href: "/reports/argentina-worldcup-squad-salary-2026/", label: "아르헨티나 대표팀 연봉 순위 2026" },
  { href: "/reports/france-worldcup-squad-salary-2026/", label: "프랑스 대표팀 연봉 순위 2026" },
  { href: "/reports/son-heung-min-lafc-salary-net-worth-2026/", label: "손흥민 연봉 2026｜LAFC 주급·세후 실수령액·재산 추정" },
  { href: "/reports/lee-kang-in-psg-salary-2026/", label: "이강인 연봉 2026｜PSG 주급·세후 실수령액" },
  { href: "/reports/korea-football-legends-salary-comparison-2026/", label: "손흥민·김민재·이강인 연봉 vs 역대 레전드 연봉 비교" },
  { href: "/reports/kbo-salary-comparison-2026/", label: "KBO 10구단 연봉 비교 2026" },
  { href: "/reports/kleague-salary-comparison-2026/", label: "K리그1 구단 연봉 비교 2026" },
  { href: "/reports/large-company-salary-growth-by-years-2026/", label: "대기업 연차별 연봉 성장 비교" },
  { href: "/tools/bonus-after-tax-calculator/", label: "성과급 세후 계산기" },
];
