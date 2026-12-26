import { simulateProjection, targetAssetAt } from "../../public/scripts/fire-core.js";
import { DCA_ASSETS, DCA_END_YEAR } from "./dcaInvestment.ts";

export type FireMode = "SINGLE" | "COUPLE";
export type WithdrawalRate = 0.04 | 0.035 | 0.03;
export type FireType = "LEAN" | "REGULAR" | "FAT" | "COAST" | "BARISTA";

export interface FireInput {
  currentAge: number;
  targetRetireAge: number;
  currentNetWorth: number;
  monthlyExpense: number;
  monthlyInvestment: number;
  annualReturnRate: number;
  inflationRate: number;
  withdrawalRate: WithdrawalRate;
  monthlyPassiveIncome?: number;
  monthlyPension?: number;
  /** 연금을 받기 시작하는 나이 */
  pensionStartAge: number;
  fireMode: FireMode;
}

export interface ExpensePreset {
  code:
    | "AVG_SINGLE"
    | "AVG_HOUSEHOLD"
    | "LEAN_FIRE"
    | "SINGLE_BASIC"
    | "COUPLE_BASIC"
    | "FAMILY_BASIC"
    | "COMFORT";
  label: string;
  monthlyExpense: number;
  description: string;
  sourceType: "OFFICIAL" | "SERVICE";
}

export interface CagrBenchmark {
  assetCode: string;
  label: string;
  /** 배당 포함 연평균 수익률. 자료가 없는 기간은 null */
  cagr5y: number | null;
  cagr10y: number | null;
  cagr20y: number | null;
  category: "INDEX" | "STOCK";
  description: string;
}

export interface LegendInvestor {
  id: string;
  label: string;
  careerCagr: number;
  careerPeriod: string;
  fund: string;
  description: string;
}

export const FIRE_DEFAULT_INPUT: FireInput = {
  currentAge: 35,
  targetRetireAge: 50,
  currentNetWorth: 180000000,
  monthlyExpense: 3000000,
  monthlyInvestment: 1500000,
  annualReturnRate: 0.07,
  inflationRate: 0.025,
  withdrawalRate: 0.04,
  monthlyPassiveIncome: 0,
  monthlyPension: 0,
  pensionStartAge: 65,
  fireMode: "SINGLE",
};

export const FIRE_EXPENSE_PRESETS: ExpensePreset[] = [
  {
    code: "AVG_SINGLE",
    label: "1인 평균",
    monthlyExpense: 1760000,
    description: "2025년 1인 가구 월평균 소비 175만 7천원",
    sourceType: "OFFICIAL",
  },
  {
    code: "AVG_HOUSEHOLD",
    label: "가구 평균",
    monthlyExpense: 2940000,
    description: "2025년 전체 가구 월평균 소비 293만 9천원",
    sourceType: "OFFICIAL",
  },
  {
    code: "LEAN_FIRE",
    label: "절약형",
    monthlyExpense: 1800000,
    description: "주거와 소비를 단단히 줄인 절제형 시나리오입니다.",
    sourceType: "SERVICE",
  },
  {
    code: "SINGLE_BASIC",
    label: "1인 기본형",
    monthlyExpense: 2200000,
    description: "1인 가구가 무리 없이 유지하는 기본형 예시입니다.",
    sourceType: "SERVICE",
  },
  {
    code: "COUPLE_BASIC",
    label: "2인 기본형",
    monthlyExpense: 3000000,
    description: "부부 기준으로 가장 무난한 시작점에 가깝습니다.",
    sourceType: "SERVICE",
  },
  {
    code: "FAMILY_BASIC",
    label: "3~4인 기본형",
    monthlyExpense: 4000000,
    description: "자녀가 있거나 가계 지출이 더 큰 가족형 기준입니다.",
    sourceType: "SERVICE",
  },
  {
    code: "COMFORT",
    label: "여유형",
    monthlyExpense: 5000000,
    description: "여행, 취미, 외식 비중이 더 있는 여유형 소비입니다.",
    sourceType: "SERVICE",
  },
];

const cagr = (id: string, years: number) => {
  const asset = DCA_ASSETS.find((a) => a.id === id);
  if (!asset) throw new Error(`자산 없음: ${id}`);
  const from = DCA_END_YEAR - years + 1;
  if (asset.availableFrom > from) return null;
  let value = 1;
  for (let y = from; y <= DCA_END_YEAR; y += 1) value *= 1 + asset.yearlyReturns[y] + (asset.dividendYields?.[y] ?? 0);
  return Math.pow(value, 1 / years) - 1;
};
const benchmark = (assetCode: string, label: string, category: CagrBenchmark["category"], description: string): CagrBenchmark => ({
  assetCode,
  label,
  category,
  description,
  cagr5y: cagr(assetCode, 5),
  cagr10y: cagr(assetCode, 10),
  cagr20y: cagr(assetCode, 20),
});

export const FIRE_BENCHMARK_YEAR = DCA_END_YEAR;
export const FIRE_CAGR_BENCHMARKS: CagrBenchmark[] = [
  benchmark("SP500", "S&P500", "INDEX", "미국 대형주 500개"),
  benchmark("NASDAQ100", "나스닥100", "INDEX", "기술주 비중이 커서 하락도 큼"),
  benchmark("KOSPI", "코스피", "INDEX", "2025년 급등이 평균을 끌어올림"),
  benchmark("BND", "미국 채권 (BND)", "INDEX", "2008년부터 자료 있음"),
  benchmark("GLD", "금 (GLD)", "INDEX", "배당과 이자가 없음"),
  benchmark("SEC", "삼성전자", "STOCK", "개별 종목이라 변동이 큼"),
];

export const FIRE_LEGEND_INVESTORS: LegendInvestor[] = [
  { id: "BUFFETT", label: "워런 버핏", careerCagr: 0.197, careerPeriod: "1965~2025년", fund: "Berkshire Hathaway", description: "버크셔 주가 기준" },
  { id: "LYNCH", label: "피터 린치", careerCagr: 0.292, careerPeriod: "1977~1990년", fund: "Fidelity Magellan", description: "마젤란 펀드 운용 13년" },
  { id: "SIMONS", label: "짐 사이먼스", careerCagr: 0.391, careerPeriod: "1988~2018년", fund: "Renaissance Medallion", description: "수수료를 뺀 뒤 추정, 외부 투자 불가" },
];

const roundRate = (rate: number | null) => Math.round((rate ?? 0) * 1000) / 1000;
export const FIRE_RATE_PRESETS = [
  { label: "보수적", rate: 0.05, note: "주식과 채권을 섞은 가정", isLegend: false },
  { label: "기본", rate: 0.07, note: "이 계산기의 기본값", isLegend: false },
  { label: "S&P500 20년", rate: roundRate(cagr("SP500", 20)), note: "최근 20년 배당 포함 연평균", isLegend: false },
  { label: "버핏", rate: 0.197, note: "1965~2025년 버크셔 주가", isLegend: true },
  { label: "린치", rate: 0.292, note: "1977~1990년 마젤란 펀드", isLegend: true },
];

const example = { ...FIRE_DEFAULT_INPUT, monthlyPassiveIncome: 0, monthlyPension: 0 };
/** 오늘 돈 기준 목표 자산 */
export const fireTarget = (monthlyExpense: number, withdrawalRate: WithdrawalRate) => targetAssetAt({ ...example, monthlyExpense, withdrawalRate }, 50);
/** 모은 돈과 월 투자금으로 목표에 닿기까지 걸리는 햇수 */
export const yearsToFire = (currentNetWorth: number, monthlyInvestment: number) => {
  const age = simulateProjection({ ...example, currentAge: 20, targetRetireAge: 50, currentNetWorth, monthlyInvestment }).expectedRetireAge;
  return age === null ? null : age - 20;
};
export const FIRE_EXAMPLE_EXPENSES = [2_000_000, 3_000_000, 4_000_000, 5_000_000];
export const FIRE_EXAMPLE_RATES: WithdrawalRate[] = [0.04, 0.035, 0.03];
export const FIRE_EXAMPLE_INVESTMENTS = [1_000_000, 1_500_000, 2_000_000, 3_000_000];
export const FIRE_EXAMPLE_ASSETS = [0, 100_000_000, 300_000_000];
export const eokText = (won: number) => {
  const man = Math.round(won / 10_000);
  const rest = man % 10_000;
  return [man >= 10_000 && `${Math.floor(man / 10_000)}억`, rest && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ") + "원";
};

export const FIRE_FAQ = [
  {
    question: "조기 은퇴 가능 나이는 어떻게 계산하나요?",
    answer: "모은 돈에 달마다 투자금과 수익을 더해 가면서, 물가만큼 커지는 목표 자산을 처음 넘는 나이를 찾습니다. 월 투자금은 세후 소득에서 지출을 뺀 돈 가운데 실제로 투자하는 금액을 넣으면 됩니다.",
  },
  {
    question: "파이어족이 되려면 얼마가 있어야 하나요?",
    answer: `한 해 생활비를 인출률로 나눈 금액입니다. 월 300만원을 쓰고 해마다 4%씩 꺼내 쓴다면 오늘 돈으로 ${eokText(fireTarget(3_000_000, 0.04))}, 더 안전하게 3%로 잡으면 ${eokText(fireTarget(3_000_000, 0.03))}이 필요합니다.`,
  },
  {
    question: "목표 자산이 왜 9억원보다 크게 나오나요?",
    answer: "은퇴할 때까지 오를 물가를 반영하기 때문입니다. 물가가 해마다 2.5% 오르면 지금 9억원어치 생활을 하는 데 15년 뒤에는 약 13억원이 필요합니다. 결과 카드에는 오늘 돈으로 바꾼 금액도 함께 적었습니다.",
  },
  {
    question: "4% 규칙을 그대로 믿어도 되나요?",
    answer: "4%는 미국 주식과 채권의 과거 기록으로 30년 은퇴를 따져 본 값입니다. 40대나 50대 초반에 은퇴하면 자산이 40년 넘게 버텨야 하므로 3~3.5%로도 계산해 보는 편이 안전합니다.",
  },
  {
    question: "국민연금은 언제부터 계산에 들어가나요?",
    answer: "연금 받는 나이로 입력한 때부터 들어갑니다. 1969년 이후에 태어났다면 국민연금은 65세부터 나오므로, 50세에 은퇴하면 15년 동안은 연금 없이 버틸 돈이 더 필요합니다. 이 계산기는 그 기간에 비는 연금만큼을 목표 자산에 더합니다.",
  },
  {
    question: "기대수익률은 몇 %로 넣어야 하나요?",
    answer: `5%와 7%를 함께 비교해 보세요. S&P500의 최근 20년 연평균은 배당을 포함해 ${(roundRate(cagr("SP500", 20)) * 100).toFixed(1)}%였지만 세금과 수수료를 빼기 전이고, 앞으로도 같다는 보장이 없습니다. 은퇴 뒤에는 채권과 현금을 섞게 되어 수익률이 더 낮아지기 쉽습니다.`,
  },
  {
    question: "집값도 순자산에 넣어야 하나요?",
    answer: "살고 있는 집은 빼는 편이 맞습니다. 팔지 않으면 생활비로 꺼내 쓸 수 없기 때문입니다. 대신 월세나 대출 이자가 들지 않는 만큼 월 생활비를 낮춰 넣으세요.",
  },
  {
    question: "은퇴하면 건강보험료는 어떻게 되나요?",
    answer: "직장을 그만두면 대개 지역가입자가 되어 소득과 재산에 따라 건강보험료를 냅니다. 이 계산기는 따로 계산하지 않으므로 예상 보험료를 월 생활비에 더해서 넣어야 합니다.",
  },
];

export const FIRE_EXTERNAL_LINKS = [
  {
    title: "국민연금 예상연금 조회 안내",
    desc: "은퇴 후 월 연금 항목을 넣기 전에 공식 기준을 확인할 때 참고합니다.",
    source: "국민연금공단",
    href: "https://www.nps.or.kr/",
  },
  {
    title: "가계동향조사·통계로 보는 1인가구",
    desc: "평균 생활비 버튼에 쓴 2025년 소비지출 통계입니다.",
    source: "국가데이터처",
    href: "https://mods.go.kr/",
  },
  {
    title: "금융소비자 정보포털",
    desc: "장기 투자와 현금흐름 계획을 세울 때 기본 금융정보를 함께 확인합니다.",
    source: "금융감독원",
    href: "https://fine.fss.or.kr/",
  },
  {
    title: "투자자 교육 자료",
    desc: "장기 수익률과 분산 투자 기본 개념을 같이 확인할 수 있습니다.",
    source: "금융투자협회",
    href: "https://www.kofia.or.kr/",
  },
];

export const FIRE_AFFILIATE_PRODUCTS = [
  {
    tag: "FIRE 실전",
    title: "나는 파이어족이다",
    desc: "월급 없이도 현금이 따박따박 들어오는 파이어족 5인의 투자법 실전 사례집",
    cta: "쿠팡에서 보기 →",
    href: "https://link.coupang.com/a/ehdoM8",
  },
  {
    tag: "FIRE 시나리오",
    title: "대한민국 파이어족 시나리오",
    desc: "파이어족을 이룬 숨은 강자들에게서 찾은 부의 공식. 국내 실전 사례 중심",
    cta: "쿠팡에서 보기 →",
    href: "https://link.coupang.com/a/ehdqwf",
  },
  {
    tag: "연금 전략",
    title: "박곰희 연금 부자 수업",
    desc: "국민연금·퇴직연금·개인연금을 조합해 은퇴 현금흐름을 설계하는 방법",
    cta: "쿠팡에서 보기 →",
    href: "https://link.coupang.com/a/ehdrWG",
  },
  {
    tag: "조기 은퇴",
    title: "마흔 살 경제적 자유 프로젝트",
    desc: "3년 만에 월 2천만 원의 파이프라인을 만든 비밀. 현금흐름 구축 전략 집중",
    cta: "쿠팡에서 보기 →",
    href: "https://link.coupang.com/a/ehdtIC",
  },
];

export const FIRE_NEXT_CONTENT = {
  href: "/tools/dca-investment-calculator/",
  eyebrow: "같이 보면 좋은 계산기",
  title: "적립식 투자 수익 비교 계산기",
  desc: "FIRE 목표까지 몇 년이 걸리는지 봤다면, 실제 투자자산 시나리오 차이도 바로 이어서 확인할 수 있습니다.",
  badges: ["장기 투자", "수익률 비교"],
  cta: "적립식 투자 수익 비교 보기",
  sub: [
    {
      href: "/tools/salary-tier/",
      title: "연봉 티어 계산기",
      desc: "현재 소득 수준이 어느 구간인지 먼저 확인할 수 있습니다.",
      badges: ["연봉", "시장 비교"],
    },
    {
      href: "/tools/household-income/",
      title: "가구 소득 계산기",
      desc: "부부 합산 현금흐름을 계산해 FIRE 입력값을 다듬을 때 좋습니다.",
      badges: ["가구", "현금흐름"],
    },
    {
      href: "/tools/home-purchase-fund/",
      title: "내집마련 자금 계산기",
      desc: "주거비 계획과 FIRE 준비를 같이 볼 때 연결하기 좋습니다.",
      badges: ["주거비", "목돈 계획"],
    },
  ],
};
