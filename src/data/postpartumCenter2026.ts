import { PNC_CENTER_COST, PNC_HELPER_COSTS, pncWon } from "./postnatalCareComparison2026.ts";

// 금액 단위는 만원, 2주 기준. 출처는 맨 아래 PC_SOURCES, 확인일 2026-12-30

/** 한국소비자원 2026년 9~10월 조사 (일반실 기본요금). 비교 리포트와 같은 값을 쓴다 */
export const PC_SURVEY = {
  private: PNC_CENTER_COST.private / 10000,
  metro: PNC_CENTER_COST.metro / 10000,
  nonMetro: PNC_CENTER_COST.nonMetro / 10000,
  public: PNC_CENTER_COST.public / 10000,
  lowest: 168,
  highest: 2900,
  extraBaby: 175,
  extendDay: 29,
  massage: 16,
};

/** 보건복지부 전국 산후조리원 현황, 반년별 전국 평균 (공공 포함) */
export const PC_TREND = [
  { period: "2024년 하반기", general: 355, suite: 520 },
  { period: "2025년 상반기", general: 366, suite: 533 },
  { period: "2025년 하반기", general: 372, suite: 543 },
];
const LATEST = PC_TREND[PC_TREND.length - 1];
export const PC_NATIONAL_GENERAL = LATEST.general;

export const PC_SEOUL = { general: 505, suite: 810, gangnamSuite: 1732, highest: 5040 };

/** 보건복지부 2025년 하반기 일반실 평균. rise 는 1년 전보다 오른 금액이고, 보도되지 않은 곳은 null */
export const PC_REGION_GENERAL: { region: string; avg: number; rise: number | null }[] = [
  { region: "서울", avg: 505, rise: 27.1 },
  { region: "광주", avg: 406.7, rise: 31.1 },
  { region: "세종", avg: 396.3, rise: null },
  { region: "제주", avg: 373.8, rise: 28.8 },
  { region: "대전", avg: 371.6, rise: 42.8 },
  { region: "경기", avg: 366.4, rise: 22.5 },
  { region: "인천", avg: 359.8, rise: 29.1 },
];

/** 2026년 6월 시도별 평균 (보건복지부 국회 제출 자료). null 은 보도에 값이 없는 곳 */
export const PC_PUBLIC_REGION: { region: string; private: number | null; public: number | null; publicCount: number }[] = [
  { region: "서울", private: 543, public: 229, publicCount: 2 },
  { region: "경기", private: 389, public: 168, publicCount: 2 },
  { region: "제주", private: 415, public: 154, publicCount: 1 },
  { region: "울산", private: 341, public: 189, publicCount: 1 },
  { region: "충북", private: 322, public: 95, publicCount: 1 },
  { region: "강원", private: null, public: 180, publicCount: 8 },
  { region: "전남", private: null, public: 160, publicCount: 7 },
  { region: "경북", private: null, public: 176, publicCount: 3 },
  { region: "충남", private: null, public: 182, publicCount: 2 },
  { region: "전북", private: null, public: 180, publicCount: 1 },
  { region: "경남", private: null, public: 160, publicCount: 1 },
];
export const PC_CENTER_COUNT = { all: 480, public: 29 };

const VOUCHER = { first: 200, second: 300 };
const TAX = { limit: 200, rate: 0.15 };
const helperFirst = PNC_HELPER_COSTS[0];

export const pcManwon = (n: number) => {
  const [man, cheon] = n.toFixed(1).split(".");
  return cheon === "0" ? `${Number(man).toLocaleString("ko-KR")}만원` : `${Number(man).toLocaleString("ko-KR")}만 ${cheon}천원`;
};

export const PC_META = {
  slug: "postpartum-center-cost-2026",
  title: `산후조리원 비용 2026 | 2주 평균 ${pcManwon(PC_SURVEY.private)}, 지역별 비교`,
  description:
    `민간 산후조리원 일반실 2주는 평균 ${pcManwon(PC_SURVEY.private)}, 공공은 ${pcManwon(PC_SURVEY.public)}입니다. 서울·경기·인천 등 지역별 요금과 특실 가격, 추가 요금, 지원금과 세액공제까지 확인하세요.`,
  updatedAt: "2026-12-30",
};

export const PC_HERO_STATS = [
  { label: "민간 일반실 평균", value: pcManwon(PC_SURVEY.private), note: "2026년 9~10월, 한국소비자원" },
  { label: "공공 산후조리원 평균", value: pcManwon(PC_SURVEY.public), note: `전국 ${PC_CENTER_COUNT.public}곳 (2026년 6월)` },
  { label: "서울 일반실 평균", value: pcManwon(PC_SEOUL.general), note: "2025년 하반기, 보건복지부" },
  { label: "서울 특실 평균", value: pcManwon(PC_SEOUL.suite), note: "2025년 하반기, 보건복지부" },
];

export const PC_SEOUL_STATS = [
  { label: "서울 일반실 평균", value: pcManwon(PC_SEOUL.general), note: `전국 평균 ${pcManwon(LATEST.general)}보다 ${pcManwon(PC_SEOUL.general - LATEST.general)} 비쌉니다.` },
  { label: "서울 특실 평균", value: pcManwon(PC_SEOUL.suite), note: `94곳 평균입니다. 전국 특실 평균은 ${pcManwon(LATEST.suite)}입니다.` },
  { label: "강남 특실 평균", value: pcManwon(PC_SEOUL.gangnamSuite), note: "17곳 평균입니다. 반년 새 132만원 올랐습니다." },
  { label: "가장 비싼 특실", value: pcManwon(PC_SEOUL.highest), note: "강남구에 있는 특실의 2주 요금입니다." },
];

export const PC_EXTRA_COSTS = [
  { label: "신생아 1명 추가", value: pcManwon(PC_SURVEY.extraBaby), note: "쌍둥이라면 민간 평균 2주 요금에 이만큼 더 듭니다." },
  { label: "하루 더 머물기", value: pcManwon(PC_SURVEY.extendDay), note: "입실을 연장할 때 하루 평균 요금입니다." },
  { label: "전신 마사지 1회", value: pcManwon(PC_SURVEY.massage), note: "기본요금에 몇 회가 들어 있는지 먼저 확인하세요." },
];

export const PC_SUPPORT_FUNDS = [
  {
    name: "첫만남이용권",
    headline: `첫째 ${pcManwon(VOUCHER.first)}, 둘째부터 ${pcManwon(VOUCHER.second)}`,
    note: `조리원비로 모두 쓰면 민간 평균 기준으로 첫째는 ${pcManwon(PC_SURVEY.private - VOUCHER.first)}, 둘째부터는 ${pcManwon(PC_SURVEY.private - VOUCHER.second)}이 남습니다. 출생신고 뒤에 나오므로 결제 시점과 사용 가능 여부를 조리원에 먼저 물어보세요.`,
  },
  {
    name: "의료비 세액공제",
    headline: `출산 1회당 ${pcManwon(TAX.limit)}까지, 최대 ${pcManwon(TAX.limit * TAX.rate)}`,
    note: "한 해 의료비가 총급여의 3%를 넘는 금액부터 15%를 돌려받습니다. 직접 낸 돈만 해당하고, 연말정산 간소화에 없으면 조리원에서 영수증을 받아야 합니다.",
  },
  {
    name: "서울형 산후조리경비",
    headline: "조리원 기본요금에는 쓸 수 없음",
    note: "산후도우미 본인부담금, 의약품, 산후 운동 같은 곳에 씁니다. 출산 후 180일 안에 신청합니다.",
  },
];

export const PC_SAVING_TIPS = [
  `공공 산후조리원이 있는 지역이면 예약 방법과 거주 조건부터 확인하세요. 민간 평균보다 ${pcManwon(PC_SURVEY.private - PC_SURVEY.public)} 저렴합니다.`,
  "기본요금에 들어 있는 서비스를 글로 받아 두세요. 조사한 곳 가운데 161곳은 홈페이지에 금액만 적었습니다.",
  "마사지 횟수, 입실 연장, 보호자 식사처럼 따로 내는 돈까지 더해서 비교하세요.",
  "계약금 환불 조건과 예정일이 바뀔 때의 기준을 계약서에서 확인하세요.",
  `조리원 1주에 산후도우미를 더하는 방법도 비교해 보세요. 산후도우미 ${helperFirst.detail}은 첫째이고 기준중위소득 150% 이하이면 ${pncWon(helperFirst.payment)}입니다(2027년 가격).`,
];

export const PC_FAQ = [
  {
    q: "산후조리원 2주 비용은 평균 얼마인가요?",
    a: `한국소비자원이 2026년 9~10월에 조사한 일반실 2주 평균은 민간 ${pcManwon(PC_SURVEY.private)}, 공공 ${pcManwon(PC_SURVEY.public)}입니다. 민간에서도 가장 저렴한 곳은 ${pcManwon(PC_SURVEY.lowest)}, 가장 비싼 곳은 ${pcManwon(PC_SURVEY.highest)}이었습니다.`,
  },
  {
    q: `평균이 ${pcManwon(LATEST.general)}이라는 자료도 있는데 왜 다른가요?`,
    a: `조사한 때와 대상이 다릅니다. ${pcManwon(LATEST.general)}은 보건복지부의 2025년 하반기 값이고 요금이 낮은 공공 산후조리원도 들어 있습니다. ${pcManwon(PC_SURVEY.private)}은 그 뒤에 조사한 민간 산후조리원만의 평균입니다. 286만원대라는 자료는 2023년에 출산한 산모가 실제로 쓴 금액을 물은 조사입니다.`,
  },
  {
    q: "공공 산후조리원은 누구나 이용할 수 있나요?",
    a: `지역마다 다릅니다. 그 지역에 사는 산모를 먼저 받거나 요금을 깎아 주는 곳이 있으니 예약 전에 확인하세요. 2026년 6월 기준으로 전국 ${PC_CENTER_COUNT.all}곳 가운데 ${PC_CENTER_COUNT.public}곳뿐이고 부산·대구·인천·광주·대전·세종에는 없습니다.`,
  },
  {
    q: "첫만남이용권으로 산후조리원비를 낼 수 있나요?",
    a: "산후조리원에서 쓸 수 있다고 안내하는 자료가 많습니다. 다만 조리원 안의 마사지 같은 서비스는 결제가 안 될 수 있습니다. 출생신고를 하고 지급받은 뒤에 쓸 수 있으니, 잔금을 언제 어떻게 내는지 계약 전에 조리원에 물어보세요.",
  },
  {
    q: "산후조리원 비용도 연말정산에서 공제받나요?",
    a: `네. 출산 1회당 ${pcManwon(TAX.limit)}까지 의료비로 넣을 수 있습니다. 한 해 의료비를 모두 더해 총급여의 3%를 넘어야 하고, 넘는 금액의 15%를 돌려받습니다. 쌍둥이 한도와 첫만남이용권으로 낸 금액은 안내가 엇갈리니 국세상담센터(126)에 확인하세요.`,
  },
];

export const PC_SOURCES = [
  { title: "한국소비자원 조사 보도", description: "민간·공공·수도권 평균, 추가 요금 (경향신문, 2026-12-22)", href: "https://www.khan.co.kr/article/202612222036005/" },
  { title: "한국소비자원 조사 보도", description: "민간 최저·최고 요금, 입실 연장·마사지 요금 (한국경제TV, 2026-12-22)", href: "https://www.wowtv.co.kr/NewsCenter/News/Read?articleId=A202612220069" },
  { title: "보건복지부 지역별 일반실 요금 보도", description: "2025년 하반기 시도별 평균과 1년 사이 오른 금액 (파이낸셜뉴스, 2026-06-29)", href: "https://www.fnnews.com/news/202606290600475067" },
  { title: "민간·공공 지역별 요금 보도", description: "2026년 6월 기준 보건복지부 국회 제출 자료 (세계일보, 2026-10-19)", href: "https://www.segye.com/newsView/20261019514449" },
  { title: "보건복지부 반년별 평균 보도", description: "2025년 하반기 일반실·특실 평균 (JIBS, 2026-03-14)", href: "https://v.daum.net/v/20260314141002681" },
  { title: "보건복지부 산후조리 실태조사", description: "2023년에 출산한 산모의 산후조리원 지출", href: "https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1484525" },
  { title: "송파구보건소", description: "서울형 산후조리경비 안내", href: "https://www.songpa.go.kr/ehealth/contents.do?key=6007" },
];

/** 차트에 넘길 값 */
export const PC_CHART_DATA = {
  region: [...PC_REGION_GENERAL.map(({ region, avg }) => ({ label: region, value: avg })), { label: "전국", value: LATEST.general }].sort((a, b) => b.value - a.value),
  trend: PC_TREND,
};
