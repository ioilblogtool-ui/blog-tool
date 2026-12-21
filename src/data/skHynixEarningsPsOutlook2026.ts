import { psMultipliersByYear, rankPresets } from "./skHynixCompensation";

export { rankPresets };

// ── 타입 ──────────────────────────────────────────

export type QuarterResult = {
  revenue: number;
  operatingProfit: number;
  operatingMargin: number;
};

export type ScenarioCode = "conservative" | "base" | "bull";

export type PsScenarioRow = {
  id: ScenarioCode;
  label: string;
  annualOperatingProfit: number;
  description: string;
  directionNote: string;
};

export type PayoutStructureVariable = {
  variable: string;
  current: string;
  impact: string;
};

export type CheckpointItem = { order: number; text: string };
export type FaqItem = { question: string; answer: string };
export type UpdateLogItem = { date: string; note: string; status: "완료" | "예정" };

// ── 메타 ──────────────────────────────────────────

export const SHEP_META = {
  slug: "sk-hynix-earnings-ps-outlook-2026",
  title: "SK하이닉스 2026년 2분기 실적과 2027년 PS 전망",
  seoTitle: "SK하이닉스 2분기 실적·PS 전망 2026 | 2027 성과급 얼마나 될까",
  seoDescription:
    "SK하이닉스 2026년 2분기 매출 79.3조 원, 영업이익 60.5조 원과 3분기 누적 181.5조 원을 바탕으로 2027년 초 지급될 PS 성과급을 시나리오별로 추정합니다.",
  description:
    "3분기까지의 영업이익 181.5조 원과 9월에 가결된 임금 합의를 반영해, 2027년 초 지급될 PS를 시나리오별로 추정합니다.",
  updatedAt: "2026-12-21",
  dataNote:
    "이 페이지의 PS(성과급) 전망은 단순 비례 추정 모델 기준이며 공식 확정 발표가 아닙니다. 2026년 실적에 대한 PS 지급률은 연간 실적이 확정된 뒤 2027년 초에 정해집니다. 받는 방식은 2026년 9월 16일 가결된 합의에 따라 현금 50%·주식 50%입니다.",
};

// ── 실적 데이터 (출처: SK hynix Newsroom 공식 발표) ──

export const SHEP_Q1: QuarterResult = {
  revenue: 52.576,
  operatingProfit: 37.6103,
  operatingMargin: 72,
};

export const SHEP_Q2: QuarterResult = {
  revenue: 79.3187,
  operatingProfit: 60.5426,
  operatingMargin: 76,
};

export const SHEP_Q2_GROWTH = {
  qoqRevenue: 51,
  qoqOperatingProfit: 61,
  qoqMarginPointDiff: 4,
  yoyRevenue: 257,
  yoyOperatingProfit: 557,
  yoyMarginPointDiff: 35,
};

export const SHEP_NET_PROFIT_NOTE = {
  value: 93.9226,
  label: "2분기 순이익 93조 9,226억원(순이익률 118%)",
  caption:
    "비영업손익 포함 추정 수치로, 영업이익과 별개 지표입니다. 성과급 산정과 직접 연결되는 지표는 영업이익입니다.",
};

export const SHEP_H1 = {
  operatingProfit: SHEP_Q1.operatingProfit + SHEP_Q2.operatingProfit,
};

export const SHEP_FY2025_OPERATING_PROFIT = 47.2063;

export const SHEP_H1_VS_FY2025_MULTIPLE =
  SHEP_H1.operatingProfit / SHEP_FY2025_OPERATING_PROFIT;

export const SHEP_CONSENSUS = {
  asOf: "2026-05-20",
  annualOperatingProfit: 77.1,
  source: "FnGuide",
};

export const SHEP_CONSENSUS_GAP = {
  q2ToConsensusRatio: SHEP_Q2.operatingProfit / SHEP_CONSENSUS.annualOperatingProfit,
  h1ExcessAmount: SHEP_H1.operatingProfit - SHEP_CONSENSUS.annualOperatingProfit,
  h1ExcessRatio: SHEP_H1.operatingProfit / SHEP_CONSENSUS.annualOperatingProfit - 1,
};

// ── PS 산정 구조 (기준점: 2025년 실적 → 2026년 초 실제 지급) ──

export const SHEP_PS_BASELINE = {
  fiscalYear: 2025,
  operatingProfit: SHEP_FY2025_OPERATING_PROFIT,
  paidYear: 2026,
  psRate: 2964,
  fundRatioOfOperatingProfit: 10,
  immediateRatio: 0.8,
  deferredRatioYear1: 0.1,
  deferredRatioYear2: 0.1,
};

export const SHEP_PS_SCENARIOS: PsScenarioRow[] = [
  {
    id: "conservative",
    label: "보수적",
    annualOperatingProfit: 264.8,
    description: "4분기 영업이익이 3분기(83.3조 원)와 같음",
    directionNote: "2026년 초 지급률의 5배를 넘을 가능성",
  },
  {
    id: "base",
    label: "기준",
    annualOperatingProfit: 283.5,
    description: "LS증권 전망(2026-11-16)",
    directionNote: "2026년 초 지급률의 6배 안팎 가능성",
  },
  {
    id: "bull",
    label: "공격적",
    annualOperatingProfit: 296.5,
    description: "4분기에도 3분기만큼(38%) 증가",
    directionNote: "2026년 초 지급률의 6배를 넘을 가능성",
  },
];

export type PsScenarioResult = PsScenarioRow & {
  estimatedPsRate: number;
};

const PS_KEY = { conservative: "conservative", base: "base", bull: "aggressive" } as const;

/** SK하이닉스 성과급 계산기의 2027년 지급분 배수와 같은 값 */
export const SHEP_PS_SCENARIO_RESULTS: PsScenarioResult[] = SHEP_PS_SCENARIOS.map((scenario) => ({
  ...scenario,
  estimatedPsRate: Math.round(psMultipliersByYear["2027"][PS_KEY[scenario.id]] * 100),
}));

// ── 지급방식 (2026-09-16 가결) ──────

export const SHEP_PAYOUT_AGREEMENT = {
  status: "2026년 9월 16일 가결",
  sourceUrl: "https://www.segye.com/newsView/20260916516076",
};

export const SHEP_PAYOUT_VARIABLES: PayoutStructureVariable[] = [
  { variable: "PS 재원 기준", current: "영업이익의 10%", impact: "실적 상승 시 재원 확대" },
  { variable: "지급 시점", current: "익년 초", impact: "2026년 실적분은 2027년 초" },
  { variable: "이연 지급", current: "기존에는 20%를 2년(10%씩) 분할. 새 합의 뒤에도 그대로인지는 확인하지 못함", impact: "첫해 수령액 감소" },
  {
    variable: "지급 수단",
    current: "현금 50%·주식 50%. 주식은 10%p 단위로 100%까지 선택",
    impact: "현금으로 받는 금액이 줄고 주가 영향을 받음",
  },
  { variable: "노사 합의", current: "9월 16일 찬성 57.08%로 가결", impact: "지급률은 연간 실적 확정 후 결정" },
];

export const SHEP_CHECKPOINTS: CheckpointItem[] = [
  { order: 1, text: "4분기 D램·낸드 가격 상승세 지속 여부 (고객 재고 조정 리스크)" },
  { order: 2, text: "HBM4 양산 확대 속도 및 수율" },
  { order: 3, text: "장기공급계약 체결 고객사(현재 약 10개사) 추가 여부" },
  { order: 4, text: "(완료) 3분기 영업이익 83.3조원 — 1~3분기 누적 181.5조원" },
  { order: 5, text: "(완료) PS 지급방식 합의 — 현금 50%·주식 50%" },
  { order: 6, text: "연간 실적 확정 후 PS 지급 기준일 공지" },
];

export const SHEP_FAQ: FaqItem[] = [
  {
    question: "2분기 실적은 언제, 얼마로 발표됐나요?",
    answer: "2026년 7월 29일, 매출 79조 3,187억원·영업이익 60조 5,426억원(영업이익률 76%)으로 발표됐습니다.",
  },
  {
    question: "상반기 실적은 작년 연간과 비교하면 어느 정도인가요?",
    answer: "2026년 상반기 영업이익(98.2조원)은 2025년 연간 영업이익(47.2조원)의 약 2.08배입니다.",
  },
  {
    question: "2026년 실적에 대한 PS는 언제 지급되나요?",
    answer: "통상 연간 실적 확정 후 2027년 초 지급률이 결정되고 지급됩니다.",
  },
  {
    question: "2분기 영업이익만으로 PS를 계산할 수 있나요?",
    answer: "불가능합니다. 연간 영업이익, PS 재원 산정 방식, 대상 인원, 노사 합의가 모두 필요합니다.",
  },
  {
    question: "PS 2,964%는 연봉의 29.64배인가요?",
    answer: "아닙니다. 기준급의 2,964%이며, 기준급이 연봉의 약 1/20이라면 연봉 대비로는 약 1.48배 수준입니다.",
  },
  {
    question: "PS는 모두 한 번에 현금으로 받나요?",
    answer:
      "아닙니다. 2026년 9월 가결된 합의에 따라 현금 50%와 주식 50%로 받습니다. 80%를 먼저 주고 20%를 2년에 나눠 주던 방식이 그대로인지는 확인하지 못했습니다.",
  },
  {
    question: "현금 대신 주식으로 받을 수도 있나요?",
    answer:
      "네. 기본이 현금 50%·주식 50%이고, 원하면 주식 비율을 10%포인트 단위로 100%까지 늘릴 수 있습니다.",
  },
  {
    question: "상반기 실적이 좋으면 최소 지급률이 보장되나요?",
    answer: "아닙니다. 분기·반기 실적만으로 최종 PS 지급률이 보장되지 않으며, 연간 실적이 확정돼야 합니다.",
  },
];

export const SHEP_SEO_INTRO = [
  "SK하이닉스는 2026년 7월 29일 2분기 실적을 발표했습니다. 매출 79조 3,187억원, 영업이익 60조 5,426억원(영업이익률 76%)으로 분기 사상 최대이며, 상반기 누적 영업이익(98조 1,529억원)은 2025년 연간 실적의 약 2.08배에 달합니다.",
  "다만 PS(초과이익분배금)는 영업이익만으로 결정되지 않습니다. 재원 산정 방식과 대상 인원, 기준급 총액도 함께 반영됩니다. 받는 방식은 2026년 9월 16일 가결된 합의에 따라 현금 50%·주식 50%로 바뀌었습니다. 1~3분기 누적 영업이익은 181.5조원이며, 이 페이지의 시나리오는 이 실적과 이후 전망을 바탕으로 합니다.",
];

export const SHEP_SEO_CRITERIA = [
  "2분기 실적: 매출 79.3조원, 영업이익 60.5조원(영업이익률 76%), 전년 동기 대비 +257%/+557%",
  "상반기 누적 영업이익 98.2조원은 2025년 연간 실적(47.2조원)의 약 2.08배",
  "PS는 연간 영업이익의 10%를 재원으로, 2026년 초에는 기준급의 2,964%를 지급",
  "2026년 실적 기준 PS는 2027년 초 지급되며, 이 페이지의 시나리오는 단순 비례 추정치로 공식 발표가 아님",
  "PS 지급 수단은 2026년 9월 16일 가결된 합의에 따라 현금 50%·주식 50%",
];

export const SHEP_RELATED_LINKS = [
  { href: "/tools/sk-hynix-bonus/", label: "SK하이닉스 성과급 계산기" },
  { href: "/tools/bonus-after-tax-calculator/", label: "성과급 세후 실수령액 계산기" },
  { href: "/reports/samsung-vs-skhynix-earnings-bonus-2026/", label: "삼성전자 vs SK하이닉스 성과급 2026" },
  { href: "/reports/sk-hynix-bonus-2027/", label: "SK하이닉스 2027 성과급 전망" },
  { href: "/reports/samsung-skhynix-800t-investment-comparison-2026/", label: "삼성전자·SK하이닉스 800조 투자 비교" },
];

export const SHEP_UPDATE_LOG: UpdateLogItem[] = [
  { date: "2026-07-29", note: "2분기 확정실적 반영, PS 지급방식 개편 이슈 추가", status: "완료" },
  { date: "2026-12-21", note: "3분기 실적, 9월 임금 합의, 연간 전망 반영", status: "완료" },
  { date: "2027-01", note: "연간 확정실적 반영 예정", status: "예정" },
  { date: "2027-02", note: "실제 PS 지급률 반영 예정", status: "예정" },
];
