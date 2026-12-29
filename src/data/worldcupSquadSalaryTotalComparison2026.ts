import { KWSS_PLAYERS, type SquadSalaryPlayer } from "./koreaWorldcupSquadSalary2026.ts";
import { LEE_TEXT, SON_TEXT } from "./footballStarSalary2026.ts";

// 2026-12-27 한국·아르헨티나·프랑스·브라질 대표팀 연봉 페이지를 이 리포트로 합쳤다.
// 선수는 2026 월드컵 최종 명단 26명 안에서만 싣고, 소속은 대회 당시 기준이다. (scripts/check-korea-worldcup-squad.mjs 가 검사)

export const WCSST_META = {
  slug: "worldcup-squad-salary-total-comparison-2026",
  title: "축구 선수 연봉 2026: 손흥민·이강인과 월드컵 대표팀",
  seoTitle: "축구 선수 연봉 2026 | 손흥민·이강인 주급, 월드컵 대표팀 순위",
  seoDescription:
    "손흥민·이강인·김민재의 연봉과 주급, 세금 뺀 금액을 원화로 바로 확인하세요. 월드컵 대표팀 선수 연봉 순위, 감독 연봉 순위, 박지성·차범근 등 옛 선수 연봉도 비교합니다.",
  updatedAt: "2026-12-30",
};

const SOURCES = {
  mls: { label: "MLS 선수협 2026년 5월 발표 (ESPN)", url: "https://global.espn.com/football/story/_/id/48747094/messi-mls-salary-jumps-283m-inter-miami-dominates-spending" },
  lance: { label: "브라질 매체 Lance! (2025년 3월)", url: "https://www.lance.com.br/lancebiz/salario-dos-jogadores-da-selecao-argentina-veja-ranking.html" },
  realMadrid: { label: "The National (2025년 8월), 주급×52", url: "https://www.thenationalnews.com/sport/football/2025/08/19/real-madrid-salaries-2025-26" },
  barcelona: { label: "The National (2025년 8월), 주급×52", url: "https://www.thenationalnews.com/sport/football/2025/08/15/barcelona-salaries-2025-26-rashford-yamal" },
  arsenal: { label: "The National (2025년 8월), 주급×52", url: "https://www.thenationalnews.com/sport/football/2025/08/13/arsenal-salaries-2025-26-gyokeres" },
  psg: { label: "90min 프랑스판 (2026년 4월), 월급×12", url: "https://www.90min.com/fr/les-meilleurs-salaires-du-psg-reveles-avec-hakimi-et-kvaratskhelia-tres-bien-classes-01-04-2026" },
  bayern: { label: "90min 독일판 (2025년 9월)", url: "https://www.90min.de/gehaltsranking-so-viel-verdienen-die-spieler-des-fc-bayern-2025-26" },
  milan: { label: "TuttoMercatoWeb (2025년 10월)", url: "https://www.tuttomercatoweb.com/serie-a/stipendi-milan-a-leao-si-sono-uniti-nkunku-e-rabiot-che-al-lordo-costano-di-piu-2155205" },
  brazil: { label: "풋볼채널, Capology 추정 (2026년 6월)", url: "https://www.footballchannel.jp/2026/06/28/post932916/" },
} as const;

type Row = [id: string, nameKo: string, position: SquadSalaryPlayer["position"], club: string, league: string, millions: number, currency: SquadSalaryPlayer["salaryCurrency"], source: keyof typeof SOURCES, note?: string];

const toPlayers = (rows: Row[]): SquadSalaryPlayer[] =>
  rows.map(([id, nameKo, position, club, league, millions, salaryCurrency, source, note = ""]) => ({
    id,
    nameKo,
    nameEn: "",
    position,
    club,
    league,
    salaryAmount: Math.round(millions * 1_000_000),
    salaryCurrency,
    sourceBadge: source === "mls" ? "보도 기준" : "추정",
    sourceLabel: SOURCES[source].label,
    sourceUrl: SOURCES[source].url,
    note,
  }));

const ARGENTINA = toPlayers([
  ["lionel-messi", "리오넬 메시", "FW", "인터 마이애미", "MLS", 28.333333, "USD", "mls", "기본급 2,500만 달러에 보장 보너스를 더한 금액입니다."],
  ["lautaro-martinez", "라우타로 마르티네스", "FW", "인터 밀란", "세리에A", 16.8, "EUR", "lance"],
  ["enzo-fernandez", "엔소 페르난데스", "MF", "첼시", "프리미어리그", 11.5, "EUR", "lance"],
  ["cristian-romero", "크리스티안 로메로", "DF", "토트넘", "프리미어리그", 10.2, "EUR", "lance"],
  ["emiliano-martinez", "에밀리아노 마르티네스", "GK", "아스톤 빌라", "프리미어리그", 9.3, "EUR", "lance"],
  ["alexis-mac-allister", "알렉시스 막알리스테르", "MF", "리버풀", "프리미어리그", 9.3, "EUR", "lance"],
  ["rodrigo-de-paul", "로드리고 데 파울", "MF", "인터 마이애미", "MLS", 9.6, "USD", "mls"],
  ["julian-alvarez", "훌리안 알바레스", "FW", "아틀레티코 마드리드", "라리가", 7.1, "EUR", "lance"],
]);

const FRANCE = toPlayers([
  ["kylian-mbappe", "킬리안 음바페", "FW", "레알 마드리드", "라리가", 0.6 * 52, "EUR", "realMadrid"],
  ["ousmane-dembele", "우스만 뎀벨레", "FW", "파리 생제르맹", "리그1", 1.5 * 12, "EUR", "psg"],
  ["dayot-upamecano", "다요 우파메카노", "DF", "바이에른 뮌헨", "분데스리가", 16, "EUR", "bayern"],
  ["jules-kounde", "쥘 쿤데", "DF", "바르셀로나", "라리가", 0.26 * 52, "EUR", "barcelona"],
  ["lucas-hernandez", "뤼카 에르난데스", "DF", "파리 생제르맹", "리그1", 1.1 * 12, "EUR", "psg"],
  ["michael-olise", "마이클 올리세", "FW", "바이에른 뮌헨", "분데스리가", 13, "EUR", "bayern"],
  ["aurelien-tchouameni", "오렐리앙 추아메니", "MF", "레알 마드리드", "라리가", 0.24 * 52, "EUR", "realMadrid"],
  ["william-saliba", "윌리암 살리바", "DF", "아스널", "프리미어리그", 0.19 * 52, "GBP", "arsenal", "2025년 9월 재계약 전 금액입니다. 재계약 뒤에는 더 높을 수 있습니다."],
  ["warren-zaire-emery", "워렌 자이르에메리", "MF", "파리 생제르맹", "리그1", 0.95 * 12, "EUR", "psg"],
  ["adrien-rabiot", "아드리앵 라비오", "MF", "AC 밀란", "세리에A", 9.3, "EUR", "milan"],
  ["bradley-barcola", "브래들리 바르콜라", "FW", "파리 생제르맹", "리그1", 0.55 * 12, "EUR", "psg"],
  ["desire-doue", "데지레 두에", "FW", "파리 생제르맹", "리그1", 0.5 * 12, "EUR", "psg"],
  ["mike-maignan", "마이크 마냥", "GK", "AC 밀란", "세리에A", 3.6, "EUR", "milan"],
]);

const BRAZIL = toPlayers([
  ["vinicius-junior", "비니시우스 주니오르", "FW", "레알 마드리드", "라리가", 25, "EUR", "brazil"],
  ["casemiro", "카제미루", "MF", "맨체스터 유나이티드", "프리미어리그", 21, "EUR", "brazil"],
  ["raphinha", "하피냐", "FW", "바르셀로나", "라리가", 16.67, "EUR", "brazil"],
  ["fabinho", "파비뉴", "MF", "알이티하드", "사우디 프로리그", 14, "EUR", "brazil"],
  ["marquinhos", "마르키뉴스", "DF", "파리 생제르맹", "리그1", 13.45, "EUR", "brazil"],
  ["gabriel-martinelli", "가브리엘 마르티넬리", "FW", "아스널", "프리미어리그", 10.8, "EUR", "brazil"],
  ["matheus-cunha", "마테우스 쿠냐", "FW", "맨체스터 유나이티드", "프리미어리그", 10.8, "EUR", "brazil"],
  ["bruno-guimaraes", "브루누 기마랑이스", "MF", "뉴캐슬", "프리미어리그", 9.61, "EUR", "brazil"],
  ["bremer", "브레메르", "DF", "유벤투스", "세리에A", 9.26, "EUR", "brazil"],
  ["alisson", "알리송 베케르", "GK", "리버풀", "프리미어리그", 9.01, "EUR", "brazil"],
]);

export interface WorldcupSquad {
  id: "korea" | "argentina" | "france" | "brazil";
  nameKo: string;
  result: string;
  summary: string;
  players: SquadSalaryPlayer[];
}

export const WCSST_SQUADS: WorldcupSquad[] = [
  {
    id: "korea",
    nameKo: "한국",
    result: "1승 2패, 조 3위로 조별리그 탈락",
    summary:
      "연봉 1위는 손흥민이 아니라 김민재입니다. 조현우는 프로축구연맹이 발표한 2025년 실지급액이고, 이강인은 대회 당시 소속이던 PSG 기준입니다. 최종 명단 26명 가운데 연봉 근거를 찾은 11명만 실었습니다.",
    players: KWSS_PLAYERS,
  },
  {
    id: "argentina",
    nameKo: "아르헨티나",
    result: "준우승 (결승에서 스페인에 연장 0-1 패)",
    summary:
      "메시와 데 파울은 인터 마이애미에서 함께 뜁니다. MLS는 선수협이 연봉을 직접 공개해 다른 선수보다 근거가 확실합니다. 유럽파 금액은 2025년 3월 보도라 이후 재계약은 빠져 있습니다.",
    players: ARGENTINA,
  },
  {
    id: "france",
    nameKo: "프랑스",
    result: "4위 (준결승에서 스페인에 패)",
    summary:
      "음바페의 연봉이 두 번째인 뎀벨레보다 훨씬 높습니다. 프랑스는 선수 13명을 한 번에 다룬 자료가 없어 구단별 보도를 모았습니다. 알힐랄의 테오 에르난데스는 확인할 수 있는 원문을 찾지 못해 뺐습니다.",
    players: FRANCE,
  },
  {
    id: "brazil",
    nameKo: "브라질",
    result: "16강 탈락 (노르웨이에 1-2 패)",
    summary:
      "연봉 정보 사이트 Capology의 2025-26시즌 추정치로 정리한 상위 10명입니다. 네이마르는 유럽 5대 리그와 사우디 리그만 다룬 이 순위에 들어 있지 않습니다.",
    players: BRAZIL,
  },
];

// Bookies.com 2026-03-25: Capology 기본급으로 예상 선발 11명을 더한 연간 합계(백만 파운드)
export const WCSST_COUNTRY_SOURCE = {
  label: "Bookies.com 집계 (2026년 3월)",
  url: "https://bookies.com/news/2026-world-cup-wage-bill-how-much-do-players-make",
};

export const WCSST_COUNTRIES = [
  { nameKo: "포르투갈", millionGbp: 263.0, note: "호날두 한 명이 약 3분의 2" },
  { nameKo: "프랑스", millionGbp: 133.9, note: "" },
  { nameKo: "브라질", millionGbp: 113.3, note: "" },
  { nameKo: "독일", millionGbp: 112.8, note: "" },
  { nameKo: "잉글랜드", millionGbp: 111.7, note: "케인이 약 5분의 1" },
  { nameKo: "스페인", millionGbp: 108.1, note: "대회 우승" },
  { nameKo: "네덜란드", millionGbp: 102.3, note: "" },
  { nameKo: "아르헨티나", millionGbp: 75.0, note: "메시의 2026년 인상분이 빠져 실제보다 낮음" },
  { nameKo: "벨기에", millionGbp: 65.5, note: "" },
  { nameKo: "미국", millionGbp: 32.7, note: "" },
];

export const WCSST_FAQ = [
  {
    question: "손흥민 연봉과 주급은 얼마인가요?",
    answer:
      `MLS 선수협이 발표한 2026년 보장 보수는 1,115만 2,852달러입니다. 1달러 1,335원으로 바꾸면 연봉 약 ${SON_TEXT.annual}원, 주급 약 ${SON_TEXT.weekly}원입니다.`,
  },
  {
    question: "이강인 연봉과 주급은 얼마인가요?",
    answer:
      `아틀레티코 마드리드는 금액을 발표하지 않았습니다. 이적 때 보도된 약 650만 달러로 계산하면 연봉 약 ${LEE_TEXT.annual}원, 주급 약 ${LEE_TEXT.weekly}원입니다. 파리 생제르맹 시절 추정 연봉은 400만 유로였습니다.`,
  },
  {
    question: "손흥민 재산은 얼마인가요?",
    answer:
      "본인이 공개한 적이 없어 정확한 금액은 알 수 없습니다. 해외 매체의 추정치도 5,000만 달러에서 7,400만 파운드까지 차이가 큽니다.",
  },
  {
    question: "월드컵 감독 연봉 1위는 누구인가요?",
    answer:
      "브라질의 카를로 안첼로티 감독입니다. 2026년 6월 샐러리리크스 추정치로 950만 유로이고, 2위 토마스 투헬 감독은 580만 유로입니다. 홍명보 감독은 이 자료에서 16위였지만 축구협회는 그 금액을 부인했습니다.",
  },
  {
    question: "2026 월드컵 대표팀 연봉 1위 국가는 어디인가요?",
    answer:
      "예상 선발 11명의 연봉을 더한 2026년 3월 집계에서는 포르투갈이 2억 6,300만 파운드로 1위입니다. 다만 약 3분의 2가 호날두 한 명의 몫입니다. 2위는 프랑스, 3위는 브라질입니다.",
  },
  {
    question: "한국 대표팀에서 연봉이 가장 높은 선수는 누구인가요?",
    answer:
      "보도 기준으로는 김민재입니다. 바이에른 뮌헨에서 성과급까지 최대 1,500만 유로를 받는 것으로 알려져, LAFC에서 약 1,115만 달러를 받는 손흥민보다 높습니다.",
  },
  {
    question: "한국은 왜 국가별 순위에 번호가 없나요?",
    answer:
      "국가별 자료를 만든 곳이 한국을 집계하지 않았기 때문입니다. 표의 한국 금액은 이 페이지에 실은 11명의 합계라 선발 11명을 더한 다른 나라와 기준이 다릅니다. 크기를 가늠하는 용도로만 보세요.",
  },
  {
    question: "메시와 음바페 중 누구 연봉이 더 높나요?",
    answer:
      "구단에서 받는 금액만 보면 음바페가 높습니다. 음바페는 주급 60만 유로로 보도됐고, 메시는 MLS 발표 기준 연 2,833만 달러입니다. 메시가 MLS와 별도로 맺은 계약이나 광고 수입은 들어 있지 않습니다.",
  },
  {
    question: "이 금액은 공식 자료인가요?",
    answer:
      "대부분 아닙니다. 조현우는 프로축구연맹, 손흥민·메시·데 파울은 MLS 선수협이 발표한 금액입니다. 나머지는 현지 보도와 연봉 정보 사이트의 추정치라 표마다 출처를 붙였습니다.",
  },
  {
    question: "경기 90분 기준 금액은 출전 수당인가요?",
    answer:
      "아닙니다. 연봉을 1년의 분 단위로 나눈 뒤 90을 곱한 체감용 계산입니다. 실제 경기 수당이나 월드컵 포상금과는 다릅니다.",
  },
  {
    question: "대표팀 26명을 모두 싣지 않은 이유는 무엇인가요?",
    answer:
      "연봉 근거를 찾지 못한 선수는 숫자를 채우지 않았습니다. 김영권이나 호드리구처럼 최종 명단에 들지 않은 선수도 넣지 않았습니다.",
  },
];

export const WCSST_RELATED_LINKS = [
  { href: "/reports/messi-ronaldo-career-comparison-2026/", label: "메시 vs 호날두 통산 기록·연봉 비교" },
  { href: "/tools/worldcup-prize-money-calculator/", label: "월드컵 상금 계산기" },
  { href: "/reports/kleague-salary-comparison-2026/", label: "K리그 연봉 순위 비교" },
];

// Astro 컴파일러가 나눗셈과 템플릿 문자열이 섞인 줄을 정규식으로 잘못 읽어 여기에 둔다
export const formatOriginal = (amount: number, currency: string) => {
  const units: Record<string, string> = { USD: "달러", EUR: "유로", GBP: "파운드", JPY: "엔", KRW: "원" };
  const man = Math.round(amount / 10_000);
  const parts = [Math.floor(man / 10_000) && `${Math.floor(man / 10_000)}억`, man % 10_000 && `${(man % 10_000).toLocaleString("ko-KR")}만`];
  return `${parts.filter(Boolean).join(" ")} ${units[currency]}`;
};
