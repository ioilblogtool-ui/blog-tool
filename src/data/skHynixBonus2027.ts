import {
  averageCompensation,
  futurePiRatioByYear,
  psRangeLabel,
  psMultipliersByYear,
  rankPresets,
} from "./skHynixCompensation";

type ScenarioId = "conservative" | "base" | "aggressive";

interface ScenarioRow {
  id: ScenarioId;
  label: string;
  subtitle: string;
  operatingProfitLabel: string;
  psMultiplier: number;
  piRatio: number;
  summary: string;
  interpretation: string;
}

interface RankBonusRow {
  rankId: string;
  rankLabel: string;
  annualSalary: number;
  conservativeBonus: number;
  baseBonus: number;
  aggressiveBonus: number;
  baseMonthlyImpact: number;
  note: string;
}

const multipliers2027 = psMultipliersByYear["2027"];
const piRatio2027 = futurePiRatioByYear["2027"] ?? 1.5;

const calculateBonus = (annualSalary: number, multiplier: number) => {
  const baseSalary = annualSalary / 20;
  return Math.round(baseSalary * multiplier + baseSalary * piRatio2027);
};

const psPercent = (multiplier: number) => `${Math.round(multiplier * 100).toLocaleString("ko-KR")}%`;

export const SK_HYNIX_PS_RANGE_2027 = psRangeLabel("2027");

const formatNumber = new Intl.NumberFormat("ko-KR");

export const SK_HYNIX_BONUS_2027_META = {
  slug: "sk-hynix-bonus-2027",
  title: "하이닉스 2027 성과급 전망",
  description:
    "SK하이닉스 PS·PI 구조를 기준으로 2027 성과급 전망을 영업이익별 시나리오와 직급별 예상 금액으로 정리했습니다.",
  dateModified: "2026-12-21",
};

export const SK_HYNIX_BONUS_2027_KPIS = [
  {
    label: "2027 PS 전망",
    value: `기준급 ${SK_HYNIX_PS_RANGE_2027}`,
    description: "보수·기준·낙관 시나리오 범위",
  },
  {
    label: "PI 가정",
    value: "기준급 150%",
    description: "반기 성과급을 합산한 단순 전망",
  },
  {
    label: "평균 보수 앵커",
    value: `약 ${formatNumber.format(Math.round(averageCompensation / 10000))}만원`,
    description: "기존 하이닉스 계산기 기준 참고값",
  },
];

export const SK_HYNIX_BONUS_STRUCTURE = [
  {
    label: "PS",
    value: "연간 실적 성과급",
    description: "연간 영업이익과 성과 배분 구조에 따라 크게 달라지는 핵심 변수입니다.",
  },
  {
    label: "PI",
    value: "반기 성과급",
    description: "본 리포트에서는 2027년 합산 기준급 150%를 참고 가정으로 사용했습니다.",
  },
  {
    label: "기준급",
    value: "연봉÷20 가정",
    description: "개인별 실제 기준급은 다를 수 있어 계산기에서 직접 조정하는 것이 좋습니다.",
  },
];

export const SK_HYNIX_BONUS_2027_SCENARIOS: ScenarioRow[] = [
  {
    id: "conservative",
    label: "보수적",
    subtitle: "4분기 제자리",
    operatingProfitLabel: "2026년 영업이익 264.8조 원 가정 (4분기가 3분기와 같을 때)",
    psMultiplier: multipliers2027.conservative,
    piRatio: piRatio2027,
    summary: `PS 기준급 ${psPercent(multipliers2027.conservative)} + PI 150%`,
    interpretation: "1~3분기 실적 181.5조 원에 4분기를 3분기만큼만 더한 가정입니다.",
  },
  {
    id: "base",
    label: "기준",
    subtitle: "증권사 전망",
    operatingProfitLabel: "2026년 영업이익 283.5조 원 가정 (LS증권 전망)",
    psMultiplier: multipliers2027.base,
    piRatio: piRatio2027,
    summary: `PS 기준급 ${psPercent(multipliers2027.base)} + PI 150%`,
    interpretation: "2026년 11월 증권사 전망을 그대로 쓴 중심 시나리오입니다.",
  },
  {
    id: "aggressive",
    label: "낙관",
    subtitle: "증가세 유지",
    operatingProfitLabel: "2026년 영업이익 296.5조 원 가정 (4분기도 38% 늘 때)",
    psMultiplier: multipliers2027.aggressive,
    piRatio: piRatio2027,
    summary: `PS 기준급 ${psPercent(multipliers2027.aggressive)} + PI 150%`,
    interpretation: "실적과 배분 기대가 동시에 높아지는 경우의 상단 참고값입니다.",
  },
];

export const SK_HYNIX_BONUS_2027_RANK_ROWS: RankBonusRow[] = rankPresets.map((rank) => {
  const conservativeBonus = calculateBonus(rank.defaultSalary, multipliers2027.conservative);
  const baseBonus = calculateBonus(rank.defaultSalary, multipliers2027.base);
  const aggressiveBonus = calculateBonus(rank.defaultSalary, multipliers2027.aggressive);

  return {
    rankId: rank.code,
    rankLabel: rank.label,
    annualSalary: rank.defaultSalary,
    conservativeBonus,
    baseBonus,
    aggressiveBonus,
    baseMonthlyImpact: Math.round(baseBonus / 12),
    note: `기준급 약 ${formatNumber.format(Math.round(rank.defaultSalary / 20 / 10000))}만원 가정`,
  };
});

export const SK_HYNIX_BONUS_2027_REASON_CARDS = [
  {
    title: "AI 메모리 수요",
    description: "HBM과 고부가 메모리 수요가 유지되면 PS 기대치가 높게 형성될 수 있습니다.",
  },
  {
    title: "영업이익 민감도",
    description: "성과급은 매출보다 이익률과 영업이익의 방향성에 더 크게 반응합니다.",
  },
  {
    title: "지급 기준 확정 전 변동",
    description: "전망치는 노사 협의, 회사 확정안, 개인 기준급에 따라 실제 지급액과 달라집니다.",
  },
];

export const SK_HYNIX_BONUS_2027_TAX_NOTES = [
  "성과급은 근로소득으로 합산되어 원천징수와 연말정산 영향을 받습니다.",
  "고액 성과급은 세전 headline보다 세후 체감액이 크게 줄어들 수 있습니다.",
  "주거비, 대출 상환, 투자 계획은 세후 실수령액 기준으로 다시 계산하는 것이 안전합니다.",
];

export const SK_HYNIX_BONUS_2027_INVESTMENT_NOTES = [
  "성과급 전액을 한 번에 투자하기보다 6~12개월로 나눠 넣는 DCA 전략을 비교해볼 수 있습니다.",
  "비상금과 세금 정산 여지를 먼저 남긴 뒤 장기 투자 금액을 정하면 이탈 가능성이 줄어듭니다.",
  "반도체 업황과 회사 성과급은 같은 사이클에 묶일 수 있어 투자 자산은 분산해서 보는 편이 좋습니다.",
];

export const SK_HYNIX_BONUS_2027_FAQ = [
  {
    question: "하이닉스 2027 성과급 전망은 확정 금액인가요?",
    answer:
      "아닙니다. 이 페이지의 금액은 PS·PI 구조를 단순화한 전망 시나리오입니다. 실제 지급액은 회사 확정안, 개인 기준급, 직급, 재직 조건에 따라 달라질 수 있습니다.",
  },
  {
    question: `PS 기준급 ${psPercent(multipliers2027.base)}는 무슨 뜻인가요?`,
    answer:
      `기준급을 1로 봤을 때 PS가 ${multipliers2027.base}배라는 뜻입니다. 2026년 초 PS 29.64배에 영업이익 증가 배율(283.5조 ÷ 47.2조)을 곱해 추정했습니다. 이 리포트에서는 이해를 돕기 위해 기준급을 연봉의 20분의 1로 단순 가정했습니다.`,
  },
  {
    question: "PI까지 포함한 금액인가요?",
    answer:
      "직급별 예상 표는 PS와 PI를 함께 더한 금액입니다. PI는 2027년 합산 기준급 150%를 참고 가정으로 넣었습니다.",
  },
  {
    question: "세후 금액은 어떻게 확인하나요?",
    answer:
      "성과급은 근로소득으로 과세되므로 세후 체감액은 개인별 연봉과 공제 조건에 따라 다릅니다. 성과급 세후 계산기에서 연봉과 성과급을 넣어 다시 확인하는 것이 좋습니다.",
  },
  {
    question: "내 연봉 기준으로 다시 계산할 수 있나요?",
    answer:
      "가능합니다. SK하이닉스 성과급 계산기에서 연봉, 기준급, PS·PI 시나리오를 직접 조정하면 개인 조건에 더 가까운 금액을 볼 수 있습니다.",
  },
];

export const SK_HYNIX_BONUS_2027_RELATED = [
  { href: "/tools/sk-hynix-bonus/", label: "SK하이닉스 성과급 계산기" },
  { href: "/tools/bonus-after-tax-calculator/?company=sk-hynix", label: "성과급 세후 실수령 계산기" },
  { href: "/tools/dca-investment-calculator/", label: "적립식 투자 계산기" },
  { href: "/reports/corporate-bonus-comparison-2026/", label: "2026 대기업 성과급 비교" },
  { href: "/reports/semiconductor-etf-2026/", label: "반도체 ETF 비교 리포트" },
];

export const SK_HYNIX_BONUS_2027_SEO_INTRO = [
  "SK하이닉스 임직원이라면 PS, PI라는 두 가지 성과급 용어가 헷갈렸을 것입니다. 하이닉스 성과급은 PS와 PI 구조를 함께 봐야 실제 체감 규모를 이해할 수 있습니다. 두 항목은 산정 기준과 지급 시기가 서로 다르기 때문에 따로 떼어 보는 것이 정확합니다.",
  "특히 2027년 전망은 AI 메모리 수요, 영업이익 흐름, 회사 확정 기준에 따라 크게 달라질 수 있어 단일 금액보다 시나리오 범위로 보는 편이 현실적입니다. HBM 수요가 계속 늘어날지에 따라 2027년 성과급 규모도 함께 출렁일 수 있습니다.",
  "2026년 실제 지급 사례를 먼저 확인하면 2027년 전망을 가늠하는 기준점이 됩니다. 영업이익 재원 배분 방식이 바뀌지 않는다면 실적 흐름에 따라 2027년 PS도 비슷한 패턴으로 움직일 가능성이 있습니다.",
  "이 페이지는 검색에서 바로 들어온 사용자가 2026 지급 구조를 빠르게 이해하고, 2027년 PS 전망을 직급별 금액으로 확인한 뒤 계산기에서 본인 조건으로 이어가도록 구성했습니다. 정확한 지급률은 회사의 공식 발표를 통해 확인하시기 바랍니다.",
  `이 리포트는 PS 지급률을 보수적 기준급 ${psPercent(multipliers2027.conservative)}, 기준 시나리오 ${psPercent(multipliers2027.base)}, 낙관 시나리오 ${psPercent(multipliers2027.aggressive)}의 세 구간으로 나눠 제시합니다. PS 재원이 영업이익의 10%이므로 2026년 초 지급률에 영업이익 증가 배율을 곱한 값이며, 직원 수와 기준급이 늘면 실제 지급률은 더 낮아집니다. 여기에 반기 성과급 PI 150%를 더해 합산하는데, 기준급을 연봉의 20분의 1로 단순 가정하기 때문에 개인의 실제 기준급과는 차이가 있을 수 있어 계산기에서 본인 조건으로 직접 조정해보는 것이 중요합니다. 2026년 실제 지급 사례와 비교해보면 시나리오별 전망치가 과도하게 부풀려진 것은 아닌지 스스로 검증해볼 수 있습니다. 직급별 표에서는 PS와 PI를 합산한 세전 예상 성과급을 기준으로 정리했습니다.`,
];

export const SK_HYNIX_BONUS_2027_CRITERIA = [
  "본 리포트의 금액은 공식 확정 지급액이 아니라 추정 시나리오입니다.",
  "기준급은 설명 편의를 위해 연봉의 20분의 1로 단순 가정했습니다.",
  "직급별 표는 PS와 PI를 합산한 세전 예상 성과급입니다.",
  "세후 실수령액은 연봉, 공제, 4대보험, 연말정산 조건에 따라 달라집니다.",
];

export const formatWon = (value: number) => `${formatNumber.format(Math.round(value / 10000))}만원`;
