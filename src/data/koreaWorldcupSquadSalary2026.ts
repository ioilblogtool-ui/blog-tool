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
}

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
    salaryAmount: 11152852,
    salaryCurrency: "USD",
    sourceBadge: "보도 기준",
    sourceLabel: "MLS 선수협 2026년 5월 발표 (SI)",
    sourceUrl: "https://www.si.com/soccer/top-mls-salaries-in-2026-lionel-messi-earns-giant-pay-raise",
    note: "계약금을 나눠 더한 보장 보수입니다. 기본급만은 1,037만 달러입니다.",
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
    note: "성과급을 모두 받을 때의 최대 금액으로 보도됐습니다.",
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
