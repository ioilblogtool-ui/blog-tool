export type HouseholdMode = "SINGLE" | "COUPLE";
export type RankCode = "STAFF" | "ASSISTANT_MANAGER" | "MANAGER" | "DEPUTY_GM" | "GM";
export type TargetYear = "2026" | "2027" | "2028";
export type ScenarioCode = "CONSERVATIVE" | "BASE" | "AGGRESSIVE";
export type PackageMode = "ACTUAL" | "SCENARIO";

export interface RankPreset {
  code: RankCode;
  label: string;
  defaultSalary: number;
  defaultMonthlyBase: number;
}

export interface ScenarioPreset {
  code: ScenarioCode;
  label: string;
  bonusMultiplier: number;
  fixedCash: number;
  stockShares: number;
}

export interface OperatingProfitConsensus {
  year: TargetYear;
  label: string;
  operatingProfit: number;
  source: string;
  note: string;
}

export const rankPresets: RankPreset[] = [
  { code: "STAFF", label: "사원", defaultSalary: 65000000, defaultMonthlyBase: 4200000 },
  { code: "ASSISTANT_MANAGER", label: "대리", defaultSalary: 82000000, defaultMonthlyBase: 5100000 },
  { code: "MANAGER", label: "과장", defaultSalary: 98000000, defaultMonthlyBase: 6200000 },
  { code: "DEPUTY_GM", label: "차장", defaultSalary: 118000000, defaultMonthlyBase: 7400000 },
  { code: "GM", label: "부장", defaultSalary: 142000000, defaultMonthlyBase: 8600000 }
];

export const yearOptions: Array<{ code: TargetYear; label: string }> = [
  { code: "2026", label: "2026" },
  { code: "2027", label: "2027" },
  { code: "2028", label: "2028" }
];

export const packageModes: Array<{ code: PackageMode; label: string; description: string }> = [
  { code: "ACTUAL", label: "2026 합의 기준", description: "2026년 9월 1일 가결된 임금협상 합의 내용을 반영합니다." },
  { code: "SCENARIO", label: "시나리오 기준", description: "2027·2028 또는 가정값 비교용 시뮬레이션입니다." }
];

export const scenarioPresets: ScenarioPreset[] = [
  { code: "CONSERVATIVE", label: "보수적", bonusMultiplier: 3.0, fixedCash: 10000000, stockShares: 10 },
  { code: "BASE", label: "기준", bonusMultiplier: 4.0, fixedCash: 12700000, stockShares: 15 },
  { code: "AGGRESSIVE", label: "공격적", bonusMultiplier: 4.5, fixedCash: 15800000, stockShares: 30 }
];

export const factAnchors = [
  { label: "2026 합의 상태", value: "가결", note: "2026년 9월 1일 발표, 찬성 61.55%" },
  { label: "성과금", value: "기본급 400%", note: "2025년 합의는 450%" },
  { label: "정액 현금", value: "1,270만 원", note: "2025년 합의는 1,580만 원" },
  { label: "주식", value: "15주", note: "2025년 합의는 30주" },
  { label: "복지 포인트", value: "50만 원", note: "2025년에는 상품권 20만 원" },
  { label: "기본급 인상", value: "월 10만 원", note: "호봉승급분 포함" }
];

export const unionDemandHighlights = [
  {
    label: "성과급 요구",
    value: "2025년 순이익의 30%",
    note: "합의 결과는 기본급 400% + 1,270만 원 + 주식 15주"
  },
  {
    label: "기본급 요구",
    value: "월 14만 9,600원 인상",
    note: "합의 결과는 호봉승급분 포함 월 10만 원"
  },
  {
    label: "임금 구조 요구",
    value: "완전 월급제·상여금 800%",
    note: "교섭 초기 요구. 최종 합의 내용은 노사 발표로 확인하세요"
  }
];

export const demandVerificationSteps = [
  "현대차 노조 또는 금속노조 현대차지부 공지에서 임시 대의원대회 요구안 원문을 먼저 확인합니다.",
  "회사 제시안, 노조 수정안, 잠정합의안, 투표로 가결된 합의를 구분해서 봅니다.",
  "언론 기사 수치는 요구안인지 합의안인지 표기를 확인하고, 계산기에는 요구안·추정·확정값 배지를 분리합니다.",
  "성과급 산식은 순이익 기준인지 영업이익 기준인지 반드시 구분합니다."
];

export const operatingProfitConsensus: OperatingProfitConsensus[] = [
  {
    year: "2026",
    label: "2026E",
    operatingProfit: 9900000000000,
    source: "KB증권 2026년 10월 전망",
    note: "추정. KB증권이 3분기 실적 발표 전에 낸 전망"
  },
  {
    year: "2027",
    label: "2027E",
    operatingProfit: 8900000000000,
    source: "KB증권 2026년 10월 전망",
    note: "추정. 2026년보다 줄어든다고 본 전망"
  }
];

export const operatingProfitSensitivityRates = [
  { label: "보수 참고", rate: 0.1, note: "영업이익 10% 가정" },
  { label: "중간 참고", rate: 0.15, note: "영업이익 15% 가정" },
  { label: "요구안 비교선", rate: 0.3, note: "노조 요구안은 순이익 30%라 직접 비교 시 주의" }
];

export const defaultEmployeeCount = 72000;

export const comparisonCards = [
  { code: "SAMSUNG", label: "현대자동차 vs 삼성전자", annualTotal: 158000000, note: "평균 보수 기사 기준 비교선" },
  { code: "SKHYNIX", label: "현대자동차 vs SK하이닉스", annualTotal: 185000000, note: "평균 보수 기사 기준 비교선" },
  { code: "DOCTOR", label: "현대차 차장 vs 개원의 의사", annualTotal: 300000000, note: "세전 총보상 가정" },
  { code: "COUPLE", label: "현대차 사내 부부 vs 고소득 외벌이 직군", annualTotal: 320000000, note: "참고용 비교선" }
];

export const defaultBenefits = 8000000;
export const defaultStockPrice = 270000;
export const actualBonusMultiplier = 4;
export const actualFixedCash = 12700000;
export const actualStockShares = 15;
/** 2026년 합의의 복지 포인트 */
export const actualGiftValue = 500000;
