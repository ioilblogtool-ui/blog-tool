import { dsBonusRule, dsBonusUnits, dsProfitScenarios, estimateDsSpecialBonus } from "./samsungCompensation";

export type HeroKpi = {
  label: string;
  value: string;
  description: string;
};

export type ComparisonRow = {
  label: string;
  tai: string;
  opi: string;
};

export type DivisionGuideRow = {
  division: string;
  area: string;
  interpretation: string;
  calculatorPreset: string;
  featured?: boolean;
};

export type SalaryPercentageRow = {
  salary: number;
  opi10: number;
  opi30: number;
  opi50: number;
  interpretation: string;
};

export type GuideFaq = {
  question: string;
  answer: string;
};

export type RelatedLink = {
  href: string;
  label: string;
  description: string;
};

const numberFormatter = new Intl.NumberFormat("ko-KR");

export const SAMSUNG_DS_BONUS_GUIDE_META = {
  slug: "samsung-ds-bonus-calculation-guide",
  title: "삼성전자 DS 성과급 얼마? TAI·OPI 계산법 완전 정리 2026",
  description:
    "DS부문 연봉 5000만원이면 TAI·OPI 합산 실수령은 얼마일까. 사업부별 지급률·세후 금액 계산법, DX·MX 비교까지 한번에 정리했습니다.",
  h1: "삼성전자 DS 성과급 TAI·OPI 계산 기준",
  eyebrow: "삼성전자 성과급 기준",
  dateModified: "2026-12-21",
};

/** 연봉 8,200만 원 기준 특별경영성과급(세전 추정). OPI·TAI 제외 */
export const SPECIAL_BONUS_ROWS = dsBonusUnits.map((unit) => ({
  label: unit.label,
  amounts: dsProfitScenarios.map((scenario) =>
    `약 ${(estimateDsSpecialBonus(dsBonusRule.referenceSalary, unit.code, scenario.operatingProfit) / 100_000_000).toFixed(1)}억 원`,
  ),
}));

export const SPECIAL_BONUS_PROFIT_LABELS = dsProfitScenarios.map(
  (scenario) => `${scenario.label} (${scenario.sourceLabel})`,
);

export const HERO_KPIS: HeroKpi[] = [
  {
    label: "핵심 구분",
    value: "TAI / OPI",
    description: "반기 성과급과 연간 성과급을 분리해서 해석",
  },
  {
    label: "사업부 변수",
    value: "DS·DX·MX",
    description: "같은 회사라도 지급률과 체감액 차이",
  },
  {
    label: "다음 행동",
    value: "계산기로 확인",
    description: "내 연봉과 사업부 기준으로 재계산",
  },
];

export const TAI_OPI_ROWS: ComparisonRow[] = [
  { label: "성격", tai: "반기 단위 목표달성장려금", opi: "연간 초과이익성과급" },
  { label: "지급 주기", tai: "통상 상·하반기", opi: "통상 연 1회" },
  { label: "기준", tai: "사업부·조직 목표 달성도", opi: "사업부 연간 실적과 이익" },
  { label: "체감 포인트", tai: "짧은 주기로 변동", opi: "한 해 총보상에 큰 영향" },
  { label: "계산기 반영", tai: "직접 입력 또는 프리셋", opi: "사업부별 OPI 비율 선택" },
];

export const DIVISION_ROWS: DivisionGuideRow[] = [
  {
    division: "DS",
    area: "반도체·메모리·파운드리",
    interpretation: "반도체 업황과 영업이익 변동성이 커 성과급 체감 차이가 크게 나타날 수 있습니다.",
    calculatorPreset: "DS 프리셋",
    featured: true,
  },
  {
    division: "DX",
    area: "TV·가전·생활가전",
    interpretation: "제품군별 수익성과 조직별 목표 달성도를 함께 확인해야 합니다.",
    calculatorPreset: "DX 프리셋",
  },
  {
    division: "MX",
    area: "모바일·스마트폰",
    interpretation: "판매량, 마진, 플래그십 제품 성과가 성과급 기대치에 영향을 줍니다.",
    calculatorPreset: "MX 프리셋",
  },
  {
    division: "지원/공통",
    area: "지원 조직",
    interpretation: "공통 기준 또는 별도 기준이 적용될 수 있어 직접 입력으로 보는 편이 안전합니다.",
    calculatorPreset: "직접 입력",
  },
];

export const SALARY_PERCENTAGE_ROWS: SalaryPercentageRow[] = [
  {
    salary: 60000000,
    opi10: 6000000,
    opi30: 18000000,
    opi50: 30000000,
    interpretation: "초·중년차 체감 구간",
  },
  {
    salary: 80000000,
    opi10: 8000000,
    opi30: 24000000,
    opi50: 40000000,
    interpretation: "DS·MX 주요 검색 수요 구간",
  },
  {
    salary: 100000000,
    opi10: 10000000,
    opi30: 30000000,
    opi50: 50000000,
    interpretation: "총보상 비교가 필요한 구간",
  },
  {
    salary: 120000000,
    opi10: 12000000,
    opi30: 36000000,
    opi50: 60000000,
    interpretation: "세후 계산 필수 구간",
  },
];

export const AGREEMENT_FAQ: GuideFaq[] = [
  {
    question: "삼성전자 TAI는 무엇인가요?",
    answer:
      "TAI는 목표달성장려금의 줄임말로, 사업부·조직이 반기(상반기·하반기) 매출·영업이익 목표를 달성했는지에 따라 상반기와 하반기에 각각 지급되는 성과급입니다. 연 1회 지급되는 OPI(초과이익분배금)와는 지급 주기와 산정 기준이 다릅니다.",
  },
  {
    question: "삼성전자 2026년 성과급 합의는 확정됐나요?",
    answer:
      "네. 2026년 5월 27일 조합원 투표에서 찬성 73.7%로 가결됐습니다. 2026년 실적에 대한 특별경영성과급은 2027년 3월 말에서 4월 초에 지급될 예정이며, 사업부별 지급률은 2월에 안내될 예정입니다.",
  },
  {
    question: "DS 특별성과급은 OPI와 같은 건가요?",
    answer:
      "아닙니다. OPI는 연봉의 50%가 상한이고, DS 특별경영성과급은 DS 영업이익의 10.5%를 재원으로 따로 줍니다. 특별경영성과급에는 금액 상한이 없고, 현금이 아니라 자사주로 받습니다.",
  },
  {
    question: "복지 변화는 연봉에 포함해서 봐도 되나요?",
    answer:
      "현금성 지급, 자사주, 포인트, 복지혜택은 체감 가치가 다릅니다. 총보상에는 참고로 넣되 현금 성과급과 구분해야 합니다.",
  },
  {
    question: "DX 직원도 특별경영성과급을 받나요?",
    answer:
      "아닙니다. 특별경영성과급은 DS 부문만 받습니다. DX와 CSS는 자사주 600만 원을 한 번 받습니다.",
  },
  {
    question: "삼성 성과급 계산기에서는 2026년 합의를 어떻게 반영하나요?",
    answer:
      "'2026 합의' 기준을 고르면 DS 소속과 영업이익 가정에 따라 특별경영성과급을 추정하고 OPI를 더합니다. 개인별 금액은 추정값입니다.",
  },
];

export const SEO_INTRO = [
  "2026년 5월 27일 타결된 임금협약으로 DS 부문에는 특별경영성과급이 새로 생겼습니다. DS 영업이익이 2026~2028년에는 연 200조 원을 넘으면 영업이익의 10.5%를 재원으로 쓰고, 40%는 DS 전원이, 60%는 사업부별로 나눕니다. 2026년은 3분기까지 249.4조 원으로 조건을 이미 넘었습니다.",
  "삼성전자 성과급 지급 시즌마다 TAI, OPI, 특별성과급이라는 용어가 헷갈려 정확한 의미를 모르고 넘어가는 경우가 많습니다. 삼성전자 성과급은 단일 금액으로 보기보다 TAI, OPI, 특별성과급, 복지성 항목을 나눠 봐야 실제 구성을 이해할 수 있습니다.",
  "특히 DS, DX, MX는 같은 삼성전자 안에서도 사업부 실적과 지급 기준이 달라 연봉이 같아도 총보상 체감액이 달라질 수 있습니다. 어느 사업부에 속해 있는지가 성과급 규모에 직접적인 영향을 미치는 가장 큰 변수입니다.",
  "TAI(목표달성장려금)는 반기 단위로 상반기·하반기 각각 지급되고, OPI(초과이익분배금)는 연 1회 지급되는 구조로 지급 시기와 산정 기준이 서로 다릅니다. 이 둘을 합쳐 연간 총성과급 규모를 가늠하는 것이 정확한 비교 방법입니다.",
  "이 페이지는 검색에서 바로 들어온 사용자가 계산 기준을 이해하고, 삼성 성과급 계산기에서 본인 조건으로 이어가도록 구성했습니다. 정확한 지급률과 지급 시기는 회사의 공식 발표를 통해 확인하는 것이 안전합니다.",
  "OPI 지급률에 따른 체감 차이도 큽니다. 연봉 8천만 원 기준으로 OPI 10%면 800만 원, 30%면 2,400만 원, 50%면 4,000만 원으로 같은 연봉이라도 지급률 구간에 따라 3,200만 원 이상 차이가 날 수 있습니다. 연봉 1억 2천만 원 구간에서는 세후 계산이 필수인데, 고액 성과급일수록 원천징수 세율 구간이 달라져 단순 지급률 비교만으로는 실수령액을 가늠하기 어렵기 때문입니다. TAI와 OPI를 합산한 연간 총성과급 기준으로 계산해야 실제 총보상 규모에 가까운 값을 얻을 수 있습니다. 자사주나 복지 포인트 같은 비현금성 항목은 현금 성과급과 성격이 다르므로 총보상을 이야기할 때는 항목을 나눠서 봐야 합니다.",
];

export const SEO_CRITERIA = [
  "공식 확정 지급액이 아닌 수치는 추정·시뮬레이션·보도 기준으로 표시합니다.",
  "TAI, OPI, 특별성과급, 복지성 항목은 서로 다른 성격의 보상입니다.",
  "연봉 대비 % 표는 이해를 돕기 위한 단순 예시이며 실제 기준급 산식과 다를 수 있습니다.",
  "세후 실수령액은 연봉, 공제, 4대보험, 연말정산 조건에 따라 달라집니다.",
];

export const RELATED_LINKS: RelatedLink[] = [
  {
    href: "/tools/samsung-bonus/",
    label: "삼성전자 성과급 계산기",
    description: "사업부와 연봉 기준으로 예상 성과급 계산",
  },
  {
    href: "/tools/bonus-after-tax-calculator/?company=samsung",
    label: "성과급 세후 실수령액 계산기",
    description: "세전 성과급의 실제 체감액 확인",
  },
  {
    href: "/tools/bonus-simulator/",
    label: "대기업 성과급 시뮬레이터",
    description: "여러 회사 성과급 구조 비교",
  },
  {
    href: "/reports/corporate-bonus-comparison-2026/",
    label: "2026 대기업 성과급 비교",
    description: "삼성전자·SK하이닉스·현대차 비교",
  },
  {
    href: "/tools/sk-hynix-bonus/",
    label: "SK하이닉스 성과급 계산기",
    description: "반도체 성과급 구조 비교",
  },
];

export const formatWon = (value: number) => `${numberFormatter.format(Math.round(value / 10000))}만원`;
