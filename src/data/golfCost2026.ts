import { calculateMonthlyCost, compareMembership } from "../../public/scripts/golf-cost-core.js";

export interface GolfField {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  hint?: string;
}

/** 1인당 캐디피·카트비는 팀당 평균을 4명으로 나눠 반올림한 값 */
export const GOLF_DEFAULTS = {
  roundingCount: 2,
  greenFee: 170_000,
  caddyFee: 37_000,
  cartFee: 25_000,
  hasCaddy: true,
  hasCart: true,
  mealCost: 30_000,
  transportPerRound: 20_000,
  practiceType: "monthly",
  practiceMonthly: 150_000,
  practiceSessionCount: 8,
  practiceSessionPrice: 10_000,
  clubPrice: 1_500_000,
  clubYears: 5,
  consumables: 30_000,
  shoesAnnual: 200_000,
  apparelAnnual: 300_000,
  screenCount: 2,
  screenPrice: 20_000,
  insurance: 0,
};

export const MEMBERSHIP_DEFAULTS = {
  roundingPerMonth: 4,
  activeMonths: 10,
  weekendPercent: 40,
  caddyFee: 37_000,
  cartFee: 25_000,
  membershipPrice: 30_000_000,
  resalePrice: 25_000_000,
  holdingYears: 5,
  annualFee: 1_000_000,
  interestPercent: 3,
  memberGreenFee: 80_000,
  weekdayGreenFee: 170_000,
  weekendGreenFee: 210_000,
};

export const ROUNDING_FIELDS: GolfField[] = [
  { key: "roundingCount", label: "월 라운딩 횟수", unit: "회/월", min: 0, max: 12, step: 1 },
  { key: "greenFee", label: "1회 그린피", unit: "원", min: 50_000, max: 500_000, step: 10_000 },
  { key: "caddyFee", label: "캐디피 (1인)", unit: "원", min: 0, max: 60_000, step: 1_000 },
  { key: "cartFee", label: "카트비 (1인)", unit: "원", min: 0, max: 60_000, step: 1_000 },
  { key: "mealCost", label: "식사·음료 (1회)", unit: "원", min: 0, max: 100_000, step: 5_000 },
  { key: "transportPerRound", label: "교통비 (1회)", unit: "원", min: 0, max: 100_000, step: 5_000 },
];
export const PRACTICE_MONTHLY_FIELDS: GolfField[] = [
  { key: "practiceMonthly", label: "연습장 월정액", unit: "원/월", min: 50_000, max: 500_000, step: 10_000 },
];
export const PRACTICE_SESSION_FIELDS: GolfField[] = [
  { key: "practiceSessionCount", label: "연습장 이용 횟수", unit: "회/월", min: 1, max: 30, step: 1 },
  { key: "practiceSessionPrice", label: "연습장 1회 가격", unit: "원", min: 5_000, max: 30_000, step: 1_000 },
];
export const EQUIPMENT_FIELDS: GolfField[] = [
  { key: "clubPrice", label: "클럽 세트 구매가", unit: "원", min: 0, max: 5_000_000, step: 100_000 },
  { key: "clubYears", label: "클럽 사용 기간", unit: "년", min: 1, max: 10, step: 1 },
  { key: "consumables", label: "소모품 (공·티·장갑)", unit: "원/월", min: 0, max: 100_000, step: 5_000 },
  { key: "shoesAnnual", label: "골프화 (연간)", unit: "원/년", min: 0, max: 500_000, step: 50_000 },
];
export const OTHER_FIELDS: GolfField[] = [
  { key: "apparelAnnual", label: "골프웨어 (연간)", unit: "원/년", min: 0, max: 1_000_000, step: 50_000 },
  { key: "screenCount", label: "스크린골프 횟수", unit: "회/월", min: 0, max: 20, step: 1 },
  { key: "screenPrice", label: "스크린골프 1회 가격", unit: "원", min: 5_000, max: 50_000, step: 1_000 },
  { key: "insurance", label: "골프 보험료", unit: "원/월", min: 0, max: 50_000, step: 1_000, hint: "가입하지 않았으면 0원" },
];

export const MEMBERSHIP_GROUPS: { title: string; fields: GolfField[] }[] = [
  {
    title: "이용 패턴",
    fields: [
      { key: "roundingPerMonth", label: "월 라운딩 횟수", unit: "회/월", min: 1, max: 12, step: 1 },
      { key: "activeMonths", label: "1년에 치는 개월 수", unit: "개월", min: 1, max: 12, step: 1 },
      { key: "weekendPercent", label: "주말 라운딩 비율", unit: "%", min: 0, max: 100, step: 10 },
      { key: "caddyFee", label: "캐디피 (1인)", unit: "원", min: 0, max: 60_000, step: 1_000 },
      { key: "cartFee", label: "카트비 (1인)", unit: "원", min: 0, max: 60_000, step: 1_000 },
    ],
  },
  {
    title: "회원권",
    fields: [
      { key: "membershipPrice", label: "회원권 매입가", unit: "원", min: 5_000_000, max: 500_000_000, step: 1_000_000 },
      { key: "resalePrice", label: "예상 매각가", unit: "원", min: 0, max: 500_000_000, step: 1_000_000 },
      { key: "holdingYears", label: "보유 기간", unit: "년", min: 1, max: 15, step: 1 },
      { key: "annualFee", label: "연회비", unit: "원/년", min: 0, max: 3_000_000, step: 100_000 },
      { key: "interestPercent", label: "묶인 돈의 이자율", unit: "%/년", min: 0, max: 8, step: 0.5, hint: "예금에 넣었다면 받았을 이자를 비용으로 봅니다. 빼려면 0" },
      { key: "memberGreenFee", label: "회원 그린피", unit: "원/회", min: 20_000, max: 200_000, step: 5_000 },
    ],
  },
  {
    title: "퍼블릭",
    fields: [
      { key: "weekdayGreenFee", label: "주중 그린피", unit: "원/회", min: 50_000, max: 400_000, step: 10_000 },
      { key: "weekendGreenFee", label: "주말 그린피", unit: "원/회", min: 50_000, max: 500_000, step: 10_000 },
    ],
  },
];

const monthlyAt = (roundingCount: number) => calculateMonthlyCost({ ...GOLF_DEFAULTS, roundingCount }).total;
export const man = (won: number) => `${Math.round(won / 10_000).toLocaleString("ko-KR")}만원`;

/** 설명 문구에 쓰는 숫자. 기본값을 바꾸면 문구도 함께 바뀐다. */
export const GOLF_EXAMPLES = {
  once: man(monthlyAt(1)),
  twice: man(monthlyAt(2)),
  four: man(monthlyAt(4)),
  perRound: man(calculateMonthlyCost(GOLF_DEFAULTS).perRound),
};
const breakEvenRounds = compareMembership(MEMBERSHIP_DEFAULTS).breakEvenRounds;

export interface HobbyCost {
  name: string;
  emoji: string;
  monthlyMin: number;
  monthlyMax: number;
  monthlyAvg: number;
  initialCost: number;
  entryBarrier: "낮음" | "보통" | "높음";
  peakSeason: string;
  highlight: string;
  isGolf?: boolean;
}

/** 골프는 위 계산기 기본값, 나머지는 참고용 추정치 */
export const HOBBIES: HobbyCost[] = [
  { name: "골프", emoji: "⛳", monthlyMin: monthlyAt(1), monthlyMax: monthlyAt(4), monthlyAvg: monthlyAt(2), initialCost: GOLF_DEFAULTS.clubPrice, entryBarrier: "높음", peakSeason: "3~11월", highlight: "라운딩 횟수가 비용을 좌우", isGolf: true },
  { name: "스키·보드", emoji: "⛷️", monthlyMin: 80_000, monthlyMax: 300_000, monthlyAvg: 150_000, initialCost: 800_000, entryBarrier: "보통", peakSeason: "12~3월", highlight: "겨울에 몰리고 숙박비가 추가" },
  { name: "테니스", emoji: "🎾", monthlyMin: 60_000, monthlyMax: 200_000, monthlyAvg: 120_000, initialCost: 400_000, entryBarrier: "보통", peakSeason: "연중", highlight: "레슨비가 주된 비용" },
  { name: "헬스·피트니스", emoji: "💪", monthlyMin: 30_000, monthlyMax: 150_000, monthlyAvg: 80_000, initialCost: 300_000, entryBarrier: "낮음", peakSeason: "연중", highlight: "PT를 받으면 크게 오름" },
  { name: "자전거 (로드)", emoji: "🚴", monthlyMin: 50_000, monthlyMax: 200_000, monthlyAvg: 100_000, initialCost: 1_500_000, entryBarrier: "보통", peakSeason: "3~11월", highlight: "처음 사는 자전거 값이 핵심" },
  { name: "낚시", emoji: "🎣", monthlyMin: 50_000, monthlyMax: 250_000, monthlyAvg: 120_000, initialCost: 600_000, entryBarrier: "보통", peakSeason: "3~11월", highlight: "장비를 바꿀 때마다 상승" },
  { name: "등산", emoji: "🏔️", monthlyMin: 10_000, monthlyMax: 80_000, monthlyAvg: 40_000, initialCost: 400_000, entryBarrier: "낮음", peakSeason: "봄·가을", highlight: "10가지 중 월 비용이 가장 낮음" },
  { name: "야구 (사회인)", emoji: "⚾", monthlyMin: 20_000, monthlyMax: 100_000, monthlyAvg: 60_000, initialCost: 300_000, entryBarrier: "낮음", peakSeason: "3~10월", highlight: "팀 회비로 나눠 내는 구조" },
  { name: "볼링", emoji: "🎳", monthlyMin: 20_000, monthlyMax: 80_000, monthlyAvg: 50_000, initialCost: 100_000, entryBarrier: "낮음", peakSeason: "연중", highlight: "계절을 타지 않고 초기 비용이 적음" },
  { name: "서핑", emoji: "🏄", monthlyMin: 80_000, monthlyMax: 350_000, monthlyAvg: 180_000, initialCost: 800_000, entryBarrier: "보통", peakSeason: "6~9월", highlight: "바다까지 교통·숙박비가 큼" },
];

export const GOLF_META = {
  title: "골프 비용 계산기 2026 | 월 유지비·회원권 손익 바로 계산",
  heading: "골프 비용 계산기 2026",
  description:
    "라운딩 횟수와 그린피를 입력하면 골프 월 유지비를 바로 계산. 회원권이 이득인 연간 라운딩 횟수와 테니스·헬스 등 취미 10종 비용 비교표 포함.",
};

export const GOLF_SOURCES = [
  { label: "대중형 평일 그린피 평균 16만 7,600원, 2026년 5월, 캐디피·카트비 제외 (한국레저산업연구소, GQ Korea 보도)", href: "https://www.gqkorea.co.kr/2026/12/15/%EC%B9%B4%ED%8A%B8%EB%B9%84-%ED%8F%AC%ED%95%A8%ED%95%B4%EC%84%9C-%EA%B7%B8%EB%A6%B0%ED%94%BC-10%EB%A7%8C-%EC%9B%90-%EC%97%94%EC%A0%80-%EA%B3%A8%ED%94%84-%EC%97%AC%ED%96%89-7" },
  { label: "대중형 캐디피 팀당 평균 14만 8,100원, 2026년 10월 (한국레저산업연구소, 세계일보 보도)", href: "https://www.segye.com/newsView/20261011500785" },
  { label: "대중형 토요일 그린피 21만 3,700원(골프장별 최고가 기준), 카트비 팀당 9만 7,800원, 2025년 10월 (한국레저산업연구소, 지이코노미 보도)", href: "https://www.geconomy.co.kr/news/article.html?no=309939" },
  { label: "주요 골프회원권 100개 평균 2억 9,082만원, 2026년 8월 10일 (동아회원권거래소, 한국경제 보도)", href: "https://www.hankyung.com/article/202608138691i" },
];

export const GOLF_FAQ = [
  {
    question: "골프 한 달 비용은 얼마나 드나요?",
    answer: `기본값으로 계산하면 월 1회 라운딩은 약 ${GOLF_EXAMPLES.once}, 월 2회는 약 ${GOLF_EXAMPLES.twice}, 월 4회는 약 ${GOLF_EXAMPLES.four}입니다. 연습장 월정액, 장비, 골프웨어, 스크린골프를 모두 포함한 금액이라 연습장을 쉬거나 장비를 이미 갖췄다면 더 적게 듭니다.`,
  },
  {
    question: "라운딩 한 번에 얼마를 잡아야 하나요?",
    answer: `그린피 17만원에 캐디피 3만 7천원, 카트비 2만 5천원, 식사와 교통비를 더해 1인당 약 ${GOLF_EXAMPLES.perRound}으로 잡았습니다. 캐디피와 카트비는 팀 요금을 4명이 나눈 값이라 3명이 치면 1인당 부담이 커집니다.`,
  },
  {
    question: "캐디피와 카트비는 꼭 내야 하나요?",
    answer: "캐디와 카트 이용이 기본인 골프장이 많습니다. 노캐디나 셀프 라운딩을 운영하는 곳을 고르면 캐디피를 아낄 수 있으니, 그런 골프장이라면 체크를 해제하고 계산하세요.",
  },
  {
    question: "골프 회원권은 1년에 몇 번 쳐야 본전인가요?",
    answer: `3,000만원 회원권을 5년 뒤 2,500만원에 파는 기본값으로는 1년에 ${breakEvenRounds}회 이상 쳐야 퍼블릭보다 싸집니다. 연회비, 묶인 돈의 이자, 매각 손실을 1회당 아끼는 그린피로 나눈 값이라 회원권 가격과 회원 그린피에 따라 크게 달라집니다.`,
  },
  {
    question: "회원권을 되팔 때 손해를 보면 어떻게 되나요?",
    answer: "시세 버튼에서 시세 유지와 30% 하락을 눌러 비교할 수 있습니다. 회원권 시세는 골프장마다 다르게 움직여 오를 수도 있고 내릴 수도 있으니, 사기 전에 거래소에서 해당 골프장 시세 흐름을 확인하세요.",
  },
  {
    question: "회원권을 살 때 추가로 드는 돈이 있나요?",
    answer: "취득세와 농어촌특별세, 명의개서료, 중개수수료가 따로 듭니다. 이 계산기에는 넣지 않았으므로 매입가에 더해서 입력하면 실제에 더 가깝습니다. 법인 회원권은 세금 처리가 달라 세무사 상담이 필요합니다.",
  },
  {
    question: "골프는 다른 취미보다 얼마나 비싼가요?",
    answer: `비교한 10가지 취미 중 월 비용이 가장 높습니다. 월 2회 라운딩 기준 약 ${GOLF_EXAMPLES.twice}으로 테니스 12만원, 헬스 8만원보다 훨씬 큽니다. 다른 취미 금액은 참고용 추정치라 지역과 횟수에 따라 달라집니다.`,
  },
  {
    question: "골프 비용을 줄이려면 무엇부터 봐야 하나요?",
    answer: "라운딩이 비용의 가장 큰 부분이므로 횟수와 시간대부터 보세요. 주말 대신 주중에 치거나 라운딩 한 번을 스크린골프로 바꾸는 효과가 큽니다. 클럽은 중고나 입문용 세트로 시작하면 첫 지출을 줄일 수 있습니다.",
  },
];
