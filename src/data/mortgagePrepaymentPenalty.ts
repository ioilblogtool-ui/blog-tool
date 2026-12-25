export type LoanType = "mortgage" | "jeonse" | "credit" | "custom";

export type RepaymentType = "annuity" | "equalPrincipal" | "bullet";

export interface LoanTypePreset {
  id: LoanType;
  label: string;
  defaultPenaltyRate: number;
  defaultLoanTermMonths: number;
  defaultElapsedMonths: number;
  defaultRepayment: RepaymentType;
  defaultRatePercent: number;
  note: string;
}

export interface ScenarioPreset {
  id: string;
  label: string;
  summary: string;
  values: {
    loanType: LoanType;
    remainingPrincipal: number;
    penaltyRate: number;
    loanTermMonths: number;
    elapsedMonths: number;
    repayment: RepaymentType;
    annualRatePercent: number;
    prepaymentAmount: "full" | number;
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
  description: string;
}

export const MPC_META = {
  title: "중도상환수수료 계산기 2026 | 지금 갚으면 얼마인지 바로 계산",
  description:
    "갚을 금액과 수수료율, 대출받은 지 지난 기간 입력하면 중도상환수수료와 줄어드는 이자를 바로 계산. 대출 시기별 은행 수수료율표와 기다릴 때 내는 이자 비교 포함.",
} as const;

export const MPC_LOAN_TYPE_PRESETS: LoanTypePreset[] = [
  {
    id: "mortgage",
    label: "주택담보대출",
    defaultPenaltyRate: 0.0065,
    defaultLoanTermMonths: 360,
    defaultElapsedMonths: 12,
    defaultRepayment: "annuity",
    defaultRatePercent: 4.2,
    note: "2025년에 받은 대출 기준입니다. 2025년 1월 12일까지 받았다면 변동 1.2%, 고정 1.4%가 많으니 수수료율을 바꿔 넣으세요.",
  },
  {
    id: "jeonse",
    label: "전세대출",
    defaultPenaltyRate: 0.005,
    defaultLoanTermMonths: 24,
    defaultElapsedMonths: 18,
    defaultRepayment: "bullet",
    defaultRatePercent: 3.8,
    note: "만기 전 일정 기간에는 수수료가 면제되는 상품이 있습니다. 보증기관과 은행 약정 조건을 먼저 확인하세요.",
  },
  {
    id: "credit",
    label: "신용대출",
    defaultPenaltyRate: 0.001,
    defaultLoanTermMonths: 12,
    defaultElapsedMonths: 4,
    defaultRepayment: "bullet",
    defaultRatePercent: 5.5,
    note: "신용대출은 상품별 편차가 큽니다. 일부 상품은 수수료가 없거나 1년 경과 후 면제될 수 있습니다.",
  },
  {
    id: "custom",
    label: "직접 입력",
    defaultPenaltyRate: 0.0065,
    defaultLoanTermMonths: 120,
    defaultElapsedMonths: 12,
    defaultRepayment: "annuity",
    defaultRatePercent: 4.0,
    note: "대출 약정서의 중도상환 수수료율, 약정 기간, 현재 금리를 직접 입력하세요.",
  },
];

export const MPC_DEFAULT_INPUT = {
  loanType: "mortgage" as LoanType,
  remainingPrincipal: 300_000_000,
  penaltyRate: 0.0065,
  loanTermMonths: 360,
  elapsedMonths: 12,
  repayment: "annuity" as RepaymentType,
  annualRatePercent: 4.2,
  prepaymentMode: "full" as "full" | "partial",
  partialAmount: 100_000_000,
};

export const MPC_SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: "mortgage-early",
    label: "작년에 받은 주담대",
    summary: "3억 · 받은 지 1년 · 0.65%",
    values: {
      loanType: "mortgage",
      remainingPrincipal: 300_000_000,
      penaltyRate: 0.0065,
      loanTermMonths: 360,
      elapsedMonths: 12,
      repayment: "annuity",
      annualRatePercent: 4.2,
      prepaymentAmount: "full",
    },
  },
  {
    id: "mortgage-old",
    label: "2024년에 받은 주담대",
    summary: "3억 · 받은 지 26개월 · 1.4%",
    values: {
      loanType: "mortgage",
      remainingPrincipal: 300_000_000,
      penaltyRate: 0.014,
      loanTermMonths: 360,
      elapsedMonths: 26,
      repayment: "annuity",
      annualRatePercent: 4.2,
      prepaymentAmount: "full",
    },
  },
  {
    id: "jeonse-expiry",
    label: "전세대출 만기 6개월 전",
    summary: "2억 전세대출 · 잔여 6개월",
    values: {
      loanType: "jeonse",
      remainingPrincipal: 200_000_000,
      penaltyRate: 0.005,
      loanTermMonths: 24,
      elapsedMonths: 18,
      repayment: "bullet",
      annualRatePercent: 3.8,
      prepaymentAmount: "full",
    },
  },
  {
    id: "credit-partial",
    label: "신용대출 부분 상환",
    summary: "5천만 신용대출 · 1천만 부분상환",
    values: {
      loanType: "credit",
      remainingPrincipal: 50_000_000,
      penaltyRate: 0.001,
      loanTermMonths: 12,
      elapsedMonths: 4,
      repayment: "bullet",
      annualRatePercent: 5.5,
      prepaymentAmount: 10_000_000,
    },
  },
];

export const MPC_INFO_LINES = [
  "이 계산기는 약정서 확인 전 빠르게 보는 참고용 추정값입니다. 실제 수수료는 금융기관 앱·영업점에서 최종 확인해야 합니다.",
  "수수료율은 대출받은 시기로 정해집니다. 2025년 1월 13일 이후 받은 대출은 요율이 크게 낮고, 그 전에 받은 대출은 예전 요율이 그대로 적용됩니다.",
  "수수료는 보통 대출일부터 최대 3년까지만 붙습니다. 이 계산기도 대출 기간이 3년보다 길면 3년을 기준으로 계산합니다.",
];

export const MPC_FAQ: FaqItem[] = [
  {
    question: "중도상환 수수료 공식은 어떻게 되나요?",
    answer:
      "일반적으로 중도상환 원금에 수수료율을 곱하고, 다시 남은 부과 기간의 비율을 곱합니다. 부과 기간은 대출 기간과 3년 중 짧은 쪽입니다. 30년 주담대라도 360개월이 아니라 36개월로 나눕니다. 3억원, 1.4%, 대출받은 지 1년이면 3억원 × 1.4% × 24 ÷ 36 = 280만원입니다. 은행은 일수로 계산하므로 몇천 원 차이가 날 수 있습니다.",
  },
  {
    question: "2026년에 주담대 중도상환 수수료가 폐지됐나요?",
    answer:
      "폐지되지 않았습니다. 2025년 1월 13일부터 은행이 실제 비용만 받도록 바뀌어 요율이 낮아졌고, 2026년 신규 주담대는 국민은행 0.55~0.75%, 우리은행 0.71~0.95%입니다. 그 전에 받은 대출은 1.2~1.4% 같은 예전 요율이 그대로 적용됩니다.",
  },
  {
    question: "잔여 이자 절감액은 어떻게 계산하나요?",
    answer:
      "갚는 금액에 붙을 이자를 대출이 끝날 때까지 매달 계산해 더합니다. 원리금균등과 원금균등은 원금이 줄어드는 만큼 이자도 줄어들게, 만기일시는 매달 같은 이자로 계산합니다. 금리가 지금과 같다고 본 추정치입니다.",
  },
  {
    question: "중도상환이 항상 유리한가요?",
    answer:
      "수수료가 없어질 때까지 기다리는 동안 낼 이자와 지금 낼 수수료를 비교하면 됩니다. 금리 4.2%면 한 달 이자가 갚을 금액의 0.35%라서, 대부분은 기다리는 동안 내는 이자가 더 큽니다. 다만 비상금이 줄어들고, 대출 금리보다 높은 이자를 주는 예금이 있다면 결과가 달라집니다.",
  },
  {
    question: "부분 상환 금액이 잔여 원금보다 크면 어떻게 되나요?",
    answer:
      "계산기에서는 최대 잔여 원금까지만 상환하는 것으로 자동 보정합니다. 실제 금융기관에서는 상환 가능 금액, 일부 상환 단위, 수수료 면제 한도가 따로 있을 수 있습니다.",
  },
  {
    question: "전세대출은 만기 전에 갚으면 수수료가 면제되나요?",
    answer:
      "일부 전세대출은 만기 직전 일정 기간에 수수료를 면제하지만 모든 상품에 해당하지 않습니다. 보증기관, 은행, 대출 실행일, 연장 이력에 따라 조건이 달라질 수 있습니다.",
  },
];

export const MPC_RELATED_LINKS: RelatedLink[] = [
  {
    href: "/tools/loan-refinancing-calculator/",
    label: "대출 갈아타기 계산기",
    description: "수수료를 내고 더 낮은 금리로 옮기는 게 이득인지 계산합니다.",
  },
  {
    href: "/tools/home-purchase-fund/",
    label: "내집마련 자금 계산기",
    description: "집을 살 때 필요한 현금과 대출 가능액을 함께 봅니다.",
  },
  {
    href: "/tools/jeonwolse-conversion/",
    label: "전월세 전환율 계산기",
    description: "전세와 월세 조건을 총비용 기준으로 비교합니다.",
  },
  {
    href: "/reports/seoul-housing-2016-vs-2026/",
    label: "서울 집값 10년 비교 리포트",
    description: "서울 주거비 체감 변화를 장기 흐름으로 확인합니다.",
  },
  {
    href: "/tools/dca-investment-calculator/",
    label: "적립식 투자 수익 계산기",
    description: "여유자금을 상환 대신 투자할 때의 장기 결과를 비교합니다.",
  },
];
