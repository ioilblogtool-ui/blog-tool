export type HouseholdMode = "SINGLE" | "COUPLE";
export type RankCode = "STAFF" | "ASSISTANT_MANAGER" | "MANAGER" | "DEPUTY_GM" | "GM";
export type DivisionCode = "DS" | "MX" | "CSS" | "DEVICE" | "SUPPORT";
export type TargetYear = "2026" | "2027" | "2028";
export type ScenarioCode = "CONSERVATIVE" | "BASE" | "AGGRESSIVE";
export type OpiMode = "ACTUAL" | "SCENARIO" | "UNION_DEMAND";

export interface RankPreset {
  code: RankCode;
  label: string;
  defaultSalary: number;
}

export interface DivisionConfig {
  code: DivisionCode;
  label: string;
  actual2026Rate: number;
  actualLabel: string;
  scenarioRates: Record<ScenarioCode, number>;
}

export interface ScenarioPreset {
  code: ScenarioCode;
  label: string;
  opiAdjustmentLabel: string;
  taiFirstHalf: number;
  taiSecondHalf: number;
}

export const rankPresets: RankPreset[] = [
  { code: "STAFF", label: "사원", defaultSalary: 70000000 },
  { code: "ASSISTANT_MANAGER", label: "대리", defaultSalary: 90000000 },
  { code: "MANAGER", label: "과장", defaultSalary: 110000000 },
  { code: "DEPUTY_GM", label: "차장", defaultSalary: 135000000 },
  { code: "GM", label: "부장", defaultSalary: 160000000 }
];

export const yearOptions: Array<{ code: TargetYear; label: string }> = [
  { code: "2026", label: "2026" },
  { code: "2027", label: "2027" },
  { code: "2028", label: "2028" }
];

export const opiModes: Array<{ code: OpiMode; label: string; description: string }> = [
  { code: "ACTUAL", label: "기존 OPI 기준", description: "2025 실적 기준 사업부 공개 지급률을 반영합니다." },
  { code: "SCENARIO", label: "시나리오 기준", description: "2027·2028 또는 가정값 비교용 시뮬레이션입니다." },
  { code: "UNION_DEMAND", label: "2026 합의", description: "2026년 5월 27일 타결된 합의로 2027년 초에 받을 OPI와 특별경영성과급을 추정합니다." }
];

export const divisions: DivisionConfig[] = [
  {
    code: "DS",
    label: "DS 반도체",
    actual2026Rate: 0.47,
    actualLabel: "2026 실제 참고 47%",
    scenarioRates: { CONSERVATIVE: 0.3, BASE: 0.4, AGGRESSIVE: 0.5 }
  },
  {
    code: "MX",
    label: "MX",
    actual2026Rate: 0.5,
    actualLabel: "2026 실제 참고 50%",
    scenarioRates: { CONSERVATIVE: 0.38, BASE: 0.45, AGGRESSIVE: 0.5 }
  },
  {
    code: "CSS",
    label: "CSS",
    actual2026Rate: 0.11,
    actualLabel: "2026 실제 참고 11%",
    scenarioRates: { CONSERVATIVE: 0.08, BASE: 0.12, AGGRESSIVE: 0.18 }
  },
  {
    code: "DEVICE",
    label: "VD/DA/네트워크/의료기기",
    actual2026Rate: 0.12,
    actualLabel: "2026 실제 참고 12%",
    scenarioRates: { CONSERVATIVE: 0.1, BASE: 0.14, AGGRESSIVE: 0.18 }
  },
  {
    code: "SUPPORT",
    label: "공통/지원조직",
    actual2026Rate: 0.36,
    actualLabel: "2026 실제 참고 34~39% 구간",
    scenarioRates: { CONSERVATIVE: 0.28, BASE: 0.36, AGGRESSIVE: 0.42 }
  }
];

export const scenarioPresets: ScenarioPreset[] = [
  { code: "CONSERVATIVE", label: "보수적", opiAdjustmentLabel: "낮은 업황 가정", taiFirstHalf: 0.25, taiSecondHalf: 0.25 },
  { code: "BASE", label: "기준", opiAdjustmentLabel: "평균적 업황 가정", taiFirstHalf: 0.5, taiSecondHalf: 0.5 },
  { code: "AGGRESSIVE", label: "공격적", opiAdjustmentLabel: "강한 업황 가정", taiFirstHalf: 1, taiSecondHalf: 1 }
];

export interface TaiRate {
  unit: string;
  firstHalf: number;
  secondHalf: number;
  /** 계산기에서 자동으로 적용할 소속. 없으면 표에만 보여준다 */
  division?: DivisionCode;
  dsUnit?: string;
}

/**
 * 2026년 TAI 실제 지급률 (월 기본급 대비).
 * 상반기: 2026-07-06 공지·07-08 지급, 하반기: 2026-12-22 공지·12-24 지급. 사내 공지를 전한 언론 보도 기준.
 */
export const taiRates2026: TaiRate[] = [
  { unit: "메모리", firstHalf: 1, secondHalf: 1, division: "DS", dsUnit: "MEMORY" },
  { unit: "DS 공통조직", firstHalf: 1, secondHalf: 1, division: "DS", dsUnit: "COMMON" },
  { unit: "CSS", firstHalf: 1, secondHalf: 1, division: "CSS" },
  { unit: "시스템LSI·파운드리", firstHalf: 0.75, secondHalf: 0.75, division: "DS", dsUnit: "LSI_FOUNDRY" },
  { unit: "의료기기", firstHalf: 0.75, secondHalf: 0.625 },
  { unit: "네트워크", firstHalf: 0.5, secondHalf: 0.625 },
  { unit: "한국총괄", firstHalf: 0.75, secondHalf: 0.375 },
  { unit: "MX", firstHalf: 0.5, secondHalf: 0.25, division: "MX" },
  { unit: "VD", firstHalf: 0.5, secondHalf: 0.25 },
  { unit: "경영지원·삼성리서치", firstHalf: 0.5, secondHalf: 0.25, division: "SUPPORT" },
  { unit: "DA(생활가전)", firstHalf: 0.25, secondHalf: 0.125 }
];

export const formatTaiRate = (rate: number) => `${Number((rate * 100).toFixed(1))}%`;

/** DS 부문 특별경영성과급 규칙 (2026-05-27 타결). 인원은 보도 추정치. */
export const dsBonusRule = {
  poolRate: 0.105,
  profitThreshold: 200_000_000_000_000,
  commonShare: 0.4,
  unitShare: 0.6,
  employees: 78_000,
  memoryEmployees: 28_000,
  commonOrgEmployees: 30_000,
  /** 조합 추정치(연봉 8,000만 원대 초반 기준)에 맞춘 1인 평균 환산 연봉 */
  referenceSalary: 82_000_000,
  opiRate: 0.5,
  otherDivisionStock: 6_000_000
};

export const dsBonusUnits = [
  { code: "MEMORY", label: "메모리", unitWeight: 1 },
  { code: "COMMON", label: "DS 공통조직", unitWeight: 0.7 },
  { code: "LSI_FOUNDRY", label: "시스템LSI·파운드리", unitWeight: 0 }
];

export const dsProfitScenarios = [
  {
    code: "FY2026_Q4_FORECAST",
    label: "2026년 약 376조 원",
    operatingProfit: 376_200_000_000_000,
    sourceLabel: "추정",
    note: "1~3분기 실적 249.4조 원 + 4분기 전망 126.8조 원(하나증권, 2026-12-17)"
  },
  {
    code: "FY2026_UNION_370T",
    label: "2026년 약 370조 원",
    operatingProfit: 370_000_000_000_000,
    sourceLabel: "추정",
    note: "삼성전자 노조가 1인당 지급액을 추정할 때 쓴 가정"
  },
  {
    code: "FY2026_Q3_ACTUAL",
    label: "3분기까지 249.4조 원",
    operatingProfit: 249_400_000_000_000,
    sourceLabel: "실적",
    note: "1분기 53.7조, 2분기 89.2조, 3분기 106.5조 원만 더한 값"
  }
];

/** DS 특별경영성과급 1인 세전 추정. public/scripts/samsung-bonus.js 의 calculateSpecialBonus 와 같은 식 */
export function estimateDsSpecialBonus(
  annualSalary: number,
  unitCode: string,
  operatingProfit: number = dsProfitScenarios[0].operatingProfit,
): number {
  const rule = dsBonusRule;
  if (operatingProfit < rule.profitThreshold) return 0;
  const unitWeight = dsBonusUnits.find((unit) => unit.code === unitCode)?.unitWeight ?? 0;
  const commonWeight = dsBonusUnits.find((unit) => unit.code === "COMMON")?.unitWeight ?? 0;
  const pool = operatingProfit * rule.poolRate;
  const sharers = rule.memoryEmployees + rule.commonOrgEmployees * commonWeight;
  const perHead = (pool * rule.commonShare) / rule.employees + ((pool * rule.unitShare) / sharers) * unitWeight;
  return perHead * (annualSalary / rule.referenceSalary);
}

export const factAnchors = [
  { label: "합의 상태", value: "타결", note: "2026년 5월 27일 투표 가결, 찬성 73.7%" },
  { label: "DS 특별성과급 재원", value: "10.5%", note: "DS 부문 사업성과 기준, 금액 상한 없음" },
  { label: "지급 조건", value: "DS 200조 원", note: "2026~2028년 연간 영업이익 기준" },
  { label: "DS 1~3분기 영업이익", value: "249.4조 원", note: "2026년 실적. 지급 조건을 이미 넘음" },
  { label: "배분 구조", value: "40:60", note: "DS 전체 40%, 사업부별 60%" },
  { label: "지급 방식", value: "자사주", note: "세후 전액. 1/3은 바로, 나머지는 1년·2년 뒤 매도" },
  { label: "지급 시기", value: "2027년 3월 말~4월 초", note: "주주총회 뒤 예정. 지급률은 2월 안내 예정" },
  { label: "DX·CSS", value: "600만 원", note: "자사주 1회 지급" },
  { label: "2026 상반기 TAI", value: "메모리 100%", note: "시스템LSI·파운드리 75%, MX 50%" },
  { label: "2026 하반기 TAI", value: "메모리 100%", note: "시스템LSI·파운드리 75%, MX 25%. 12월 24일 지급" }
];

export const comparisonCards = [
  { code: "SKHYNIX", label: "삼성전자 vs SK하이닉스", annualTotal: 185000000, note: "평균 보수 기사 기준 비교선" },
  { code: "HYUNDAI", label: "삼성전자 vs 현대차", annualTotal: 140000000, note: "안정형 성과급 가정" },
  { code: "DOCTOR", label: "삼성전자 차장 vs 개원의 의사", annualTotal: 300000000, note: "세전 총보상 가정" },
  { code: "COUPLE", label: "삼성전자 사내 부부 vs 외벌이 고소득 직군", annualTotal: 320000000, note: "참고용 비교선" }
];

export const averageCompensation = 158000000;
export const defaultBenefits = 10000000;

// ── 다음 계산기 열기 ──────────────────────────────────────────────────────────
export const SAMSUNG_NEXT_CALCULATOR = {
  href: "/tools/bonus-simulator/",
  title: "다음 계산기 열기",
  headline: "대기업 성과급 시뮬레이터로 이어보기",
  desc: "삼성전자 외 SK하이닉스, 현대자동차, 카카오 등 국내 주요 대기업 성과급 구조를 한 번에 비교할 수 있습니다. 사업부별 OPI 차이와 총보상 규모를 나란히 놓고 확인해보세요.",
  cta: "대기업 성과급 시뮬레이터 열기",
};

// ── 관련 계산기 링크 ──────────────────────────────────────────────────────────
export const SAMSUNG_RELATED_CALCULATORS = [
  { href: "/tools/semiconductor-bonus-comparison/", label: "반도체 성과급 비교 계산기", desc: "삼성전자·SK하이닉스·DB하이텍을 같은 기준으로 비교" },
  { href: "/tools/bonus-after-tax-calculator/", label: "성과급 세후 실수령액 계산기", desc: "세전 성과급이 통장에 얼마 남는지 추정" },
  { href: "/tools/sk-hynix-bonus/", label: "SK하이닉스 성과급 계산기", desc: "DS 반도체 양강의 성과급 구조를 비교" },
  { href: "/tools/hyundai-bonus/", label: "현대자동차 성과급 계산기", desc: "제조 대기업 보상 체계와 나란히 비교" },
  { href: "/tools/salary/", label: "연봉 실수령액 계산기", desc: "인상률·실수령 변화를 빠르게 계산" },
];

// ── 외부 참고 링크 ────────────────────────────────────────────────────────────
export const SAMSUNG_EXTERNAL_REFERENCE_LINKS = [
  {
    title: "삼성전자 DART 사업보고서",
    desc: "직원 평균 급여, OPI·TAI 지급 근거, 연간 재무 현황을 공식 수치로 확인할 수 있는 금융감독원 전자공시 페이지",
    url: "https://dart.fss.or.kr/dsab002/main.do?autoSearch=true&textCrpNm=%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90",
  },
  {
    title: "삼성전자 공식 IR 페이지",
    desc: "사업부별 분기 실적과 재무 데이터를 직접 확인할 수 있는 삼성전자 투자자 관계 사이트",
    url: "https://www.samsung.com/sec/ir/",
  },
  {
    title: "에프앤가이드 컨센서스",
    desc: "증권사 실적 전망 평균과 컨센서스 변화를 확인할 때 참고하는 금융정보 서비스",
    url: "https://www.fnguide.com/",
  },
  {
    title: "삼성전자 임금협약 투표 가결 보도",
    desc: "2026년 5월 27일 투표 결과와 특별경영성과급 조건을 정리한 MTN 보도",
    url: "https://news.mtn.co.kr/news-detail/2026052710465440739",
  },
  {
    title: "DS 특별성과급 지급 기준 보도",
    desc: "지급 시기, 산정 방식, 조합의 1인당 추정액을 정리한 2026년 10월 8일 시대 보도",
    url: "https://www.sidae.com/article/2026100808522227529",
  },
  {
    title: "2026년 하반기 TAI 지급률 보도",
    desc: "12월 22일 공지된 사업부별 지급률을 상반기와 함께 정리한 이투데이 보도",
    url: "https://www.etoday.co.kr/news/view/2664124",
  },
  {
    title: "국세청 근로소득 원천징수 안내",
    desc: "성과급 과세 방식과 근로소득 세율 구조를 공식 기준으로 확인할 때 참고",
    url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2227&cntntsId=7708",
  },
  {
    title: "고용노동부 임금정보 시스템",
    desc: "직종·업종·규모별 평균 임금 현황을 비교하고 싶을 때 참고하는 공공 임금 통계 서비스",
    url: "https://www.wage.go.kr/",
  },
];

// ── 추천 상품 (쿠팡파트너스 제휴) ────────────────────────────────────────────
export const SAMSUNG_AFFILIATE_PRODUCTS = [
  {
    tag: "재테크",
    title: "세이노의 가르침",
    desc: "성과급을 자산으로 키우는 전략을 다루는 국내 대표 재테크 베스트셀러",
    url: "https://link.coupang.com/a/efD3Lx",
  },
  {
    tag: "가계부",
    title: "자산 관리 가계부 플래너",
    desc: "성과급 수령 후 지출 계획과 자산 분배를 직접 기록하는 연간 플래너",
    url: "https://www.coupang.com/np/search?q=%EA%B0%80%EA%B3%84%EB%B6%80+%EC%9E%90%EC%82%B0%EA%B4%80%EB%A6%AC",
  },
  {
    tag: "투자 입문",
    title: "존 리의 금융문맹 탈출",
    desc: "연봉·성과급을 어떻게 운용할지 고민하는 직장인에게 추천하는 투자 입문서",
    url: "https://link.coupang.com/a/efD6PQ",
  },
  {
    tag: "커리어",
    title: "퇴사 준비생의 도쿄 / 커리어 가이드",
    desc: "대기업 커리어 전략과 이직·협상을 정리한 직장인 필독 커리어 도서",
    url: "https://link.coupang.com/a/efD7x0",
  },
];
