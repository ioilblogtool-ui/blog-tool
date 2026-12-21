export type HouseholdMode = "SINGLE" | "COUPLE";
export type RankCode = "STAFF" | "ASSISTANT_MANAGER" | "MANAGER" | "DEPUTY_GM" | "GM";
export type TargetYear = "2026" | "2027" | "2028";
export type PayoutMode = "ACTUAL" | "SCENARIO";
export type ScenarioCode = "CONSERVATIVE" | "BASE" | "AGGRESSIVE";

export interface RankPreset {
  code: RankCode;
  label: string;
  defaultSalary: number;
}

export interface ScenarioOption {
  code: ScenarioCode;
  label: string;
  piRatio: number;
}

export interface YearScenario {
  conservative: number;
  base: number;
  aggressive: number;
}

export interface YearSummaryRow {
  payoutLabel: string;
  conservativePsRange: string;
  conservativeTotalRange: string;
}

export const rankPresets: RankPreset[] = [
  { code: "STAFF", label: "사원", defaultSalary: 80000000 },
  { code: "ASSISTANT_MANAGER", label: "대리", defaultSalary: 100000000 },
  { code: "MANAGER", label: "과장", defaultSalary: 120000000 },
  { code: "DEPUTY_GM", label: "차장", defaultSalary: 150000000 },
  { code: "GM", label: "부장", defaultSalary: 180000000 }
];

export const yearOptions: Array<{ code: TargetYear; label: string }> = [
  { code: "2026", label: "2026" },
  { code: "2027", label: "2027" },
  { code: "2028", label: "2028" }
];

export const payoutModes: Array<{ code: PayoutMode; label: string; description: string }> = [
  { code: "ACTUAL", label: "2026 실제값", description: "PS 2,964% 지급 사례를 기준으로 계산" },
  { code: "SCENARIO", label: "시나리오값", description: "미래 업황 가정 기반 가변 계산" }
];

export const scenarioOptions: ScenarioOption[] = [
  { code: "CONSERVATIVE", label: "보수적", piRatio: 0.5 },
  { code: "BASE", label: "기준", piRatio: 1.5 },
  { code: "AGGRESSIVE", label: "공격적", piRatio: 3 }
];

/** 2025년 영업이익(조 원)과 그 실적으로 2026년 초에 준 PS 배수 */
const FY2025_OPERATING_PROFIT = 47.2063;
const FY2025_PS_MULTIPLIER = 29.64;

/**
 * PS 재원이 영업이익의 10%이므로, 인원과 기준급이 그대로라면 배수도 영업이익에 비례한다.
 * 검산: 영업이익 200조 원이면 125.6배, 연봉 1억 원 기준 약 6.3억 원으로 2026년 4월 보도 추정치와 같다.
 */
const psFromProfit = (operatingProfit: number) =>
  Math.round((operatingProfit / FY2025_OPERATING_PROFIT) * FY2025_PS_MULTIPLIER * 10) / 10;

export const psMultipliersByYear: Record<TargetYear, YearScenario> = {
  "2026": { conservative: 24, base: 29.64, aggressive: 33 },
  // 2026년 영업이익: 4분기가 3분기와 같을 때 264.8조 / LS증권 283.5조(2026-11-16) / 4분기도 38% 늘 때 296.5조
  "2027": { conservative: psFromProfit(264.8), base: psFromProfit(283.5), aggressive: psFromProfit(296.5) },
  // 2027년 영업이익 전망: 노무라 379조(4월) / 메리츠증권 454조(10월) / LS증권 528.1조(11월)
  "2028": { conservative: psFromProfit(379), base: psFromProfit(454), aggressive: psFromProfit(528.1) }
};

export const futurePiRatioByYear: Partial<Record<TargetYear, number>> = {
  "2027": 1.5,
  "2028": 1.5
};

export const factAnchors = [
  {
    label: "2025 매출",
    value: "97.1467조 원",
    note: "FY2025 공개 실적"
  },
  {
    label: "2025 영업이익",
    value: "47.2063조 원",
    note: "FY2025 공개 실적"
  },
  {
    label: "2026 초 실제 PS",
    value: "기준급 2,964%",
    note: "기준급의 29.64배"
  },
  {
    label: "2026 1~3분기 영업이익",
    value: "181.5조 원",
    note: "실적. 1분기 37.6조, 2분기 60.5조, 3분기 83.3조"
  },
  {
    label: "2026 영업이익 전망",
    value: "약 283.5조 원",
    note: "추정. LS증권, 2026년 11월 16일"
  },
  {
    label: "2027 영업이익 전망",
    value: "379조~528조 원",
    note: "추정. 노무라·메리츠·LS증권, 회사별 차이가 큼"
  },
  {
    label: "2026 임금협상",
    value: "PS 현금 50%·주식 50%",
    note: "2026년 9월 16일 가결. 주식은 100%까지 선택 가능"
  },
  {
    label: "평균 직원 보수",
    value: "약 1.85억 원",
    note: "2025 사업보고서 보도 기준"
  }
];

export const comparisonBenchmarks = [
  {
    code: "AUTO",
    label: "자동차 고성과자",
    annualTotal: 140000000,
    note: "안정형 성과급 가정 기준"
  },
  {
    code: "EMPLOYED_DOCTOR",
    label: "봉직의",
    annualTotal: 200000000,
    note: "세전 총보상 가정 기준"
  },
  {
    code: "CLINIC_OWNER",
    label: "개원의",
    annualTotal: 300000000,
    note: "세전 총보상 가정 기준"
  },
  {
    code: "HIGH_SINGLE",
    label: "외벌이 고소득 직군",
    annualTotal: 370000000,
    note: "하이닉스 부부 평균 화제선 비교용"
  }
];

/** "16,630% ~ 18,620%" 형식. extra는 함께 더할 PI 배수 */
export const psRangeLabel = (year: TargetYear, extra = 0) => {
  const { conservative, aggressive } = psMultipliersByYear[year];
  const percent = (value: number) => `${Math.round((value + extra) * 100).toLocaleString("ko-KR")}%`;
  return `${percent(conservative)} ~ ${percent(aggressive)}`;
};

export const yearSummaryRows: YearSummaryRow[] = [
  {
    payoutLabel: "2027년 지급분",
    conservativePsRange: psRangeLabel("2027"),
    conservativeTotalRange: psRangeLabel("2027", 1.5)
  },
  {
    payoutLabel: "2028년 지급분",
    conservativePsRange: psRangeLabel("2028"),
    conservativeTotalRange: psRangeLabel("2028", 1.5)
  }
];

export const welfareDefault = 12000000;
export const actualPsMultiplier = 29.64;
export const immediatePsRatio = 0.8;
export const deferredPsRatio = 0.2;
export const averageCompensation = 185000000;


