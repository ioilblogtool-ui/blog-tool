import { monthlyPayment, totalInterest } from "../../public/scripts/loan-refinancing-core.js";

export type LoanType = "mortgage" | "jeonse" | "credit" | "other";
export type RepaymentType = "annuity" | "equalPrincipal" | "bullet";
export type RateType = "fixed" | "variable" | "mixed";

export interface LoanTypePreset {
  id: LoanType;
  label: string;
  defaultBalance: number;
  defaultCurrentRate: number;
  defaultNewRate: number;
  defaultRemainingMonths: number;
  defaultRepaymentType: RepaymentType;
  defaultPenaltyRate: number;
  defaultPenaltyTotalMonths: number;
  defaultPenaltyRemainingMonths: number;
  defaultCosts: number; // 인지세 고객 부담분
  note: string;
}

export interface LoanRefinancingInput {
  loanType: LoanType;
  currentBalance: number;
  currentAnnualRate: number;
  remainingMonths: number;
  currentRepaymentType: RepaymentType;
  currentRateType: RateType;
  newAnnualRate: number;
  newTermMonths: number;
  newRepaymentType: RepaymentType;
  newRateType: RateType;
  prepaymentPenaltyRate: number;
  penaltyRemainingMonths: number;
  penaltyTotalMonths: number;
  penaltyExemptAmount: number;
  newLoanCosts: number;
  rateScenarioDelta: number;
}

export interface LoanRefinancingPreset {
  id: string;
  label: string;
  description: string;
  input: Partial<LoanRefinancingInput>;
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

export const LRC_META = {
  title: "대출 갈아타기 계산기 2026 | 이자 절감액·수수료 바로 계산",
  description:
    "대출 잔액과 현재·신규 금리 입력하면 월 납입금과 총이자 절감액, 중도상환수수료를 몇 달 만에 회수하는지 바로 계산. 2026년 은행 수수료율과 금리 차이별 예시표 포함.",
  updatedAt: "2026년 12월 기준",
} as const;

export const LRC_LOAN_TYPE_PRESETS: LoanTypePreset[] = [
  {
    id: "mortgage",
    label: "주택담보대출",
    defaultBalance: 300_000_000,
    defaultCurrentRate: 0.048,
    defaultNewRate: 0.041,
    defaultRemainingMonths: 240,
    defaultRepaymentType: "annuity",
    defaultPenaltyRate: 0.012,
    defaultPenaltyTotalMonths: 36,
    defaultPenaltyRemainingMonths: 12,
    defaultCosts: 75_000,
    note: "주담대는 중도상환수수료, 근저당 설정 관련 비용, DSR/LTV를 함께 확인해야 합니다.",
  },
  {
    id: "jeonse",
    label: "전세자금대출",
    defaultBalance: 150_000_000,
    defaultCurrentRate: 0.045,
    defaultNewRate: 0.038,
    defaultRemainingMonths: 24,
    defaultRepaymentType: "bullet",
    defaultPenaltyRate: 0.0058,
    defaultPenaltyTotalMonths: 24,
    defaultPenaltyRemainingMonths: 12,
    defaultCosts: 75_000,
    note: "전세대출은 보증기관, 보증료, 전세계약 만기와 대출 만기를 함께 확인해야 합니다.",
  },
  {
    id: "credit",
    label: "신용대출",
    defaultBalance: 30_000_000,
    defaultCurrentRate: 0.075,
    defaultNewRate: 0.059,
    defaultRemainingMonths: 60,
    defaultRepaymentType: "annuity",
    defaultPenaltyRate: 0.001,
    defaultPenaltyTotalMonths: 12,
    defaultPenaltyRemainingMonths: 6,
    defaultCosts: 0,
    note: "신용대출은 한도, 신용점수 영향, 마이너스통장 여부를 함께 확인하세요.",
  },
  {
    id: "other",
    label: "직접 입력",
    defaultBalance: 100_000_000,
    defaultCurrentRate: 0.05,
    defaultNewRate: 0.042,
    defaultRemainingMonths: 120,
    defaultRepaymentType: "annuity",
    defaultPenaltyRate: 0.01,
    defaultPenaltyTotalMonths: 36,
    defaultPenaltyRemainingMonths: 12,
    defaultCosts: 35_000,
    note: "대출 약정서 기준으로 금리, 수수료율, 남은 기간을 직접 입력하세요.",
  },
];

export const LRC_DEFAULT_INPUT: LoanRefinancingInput = {
  loanType: "mortgage",
  currentBalance: 300_000_000,
  currentAnnualRate: 0.048,
  remainingMonths: 240,
  currentRepaymentType: "annuity",
  currentRateType: "variable",
  newAnnualRate: 0.041,
  newTermMonths: 240,
  newRepaymentType: "annuity",
  newRateType: "fixed",
  prepaymentPenaltyRate: 0.012,
  penaltyRemainingMonths: 12,
  penaltyTotalMonths: 36,
  penaltyExemptAmount: 0,
  newLoanCosts: 75_000,
  rateScenarioDelta: 0.005,
};

export const LRC_PRESETS: LoanRefinancingPreset[] = [
  {
    id: "mortgage-rate-cut",
    label: "주담대 0.7%p 인하",
    description: "잔액 3억 원, 20년 남은 주담대를 더 낮은 금리로 비교합니다.",
    input: {
      loanType: "mortgage",
      currentBalance: 300_000_000,
      currentAnnualRate: 0.048,
      newAnnualRate: 0.041,
      remainingMonths: 240,
      newTermMonths: 240,
      currentRepaymentType: "annuity",
      newRepaymentType: "annuity",
      prepaymentPenaltyRate: 0.012,
      penaltyRemainingMonths: 12,
      penaltyTotalMonths: 36,
      newLoanCosts: 75_000,
    },
  },
  {
    id: "jeonse-bullet",
    label: "전세대출 갈아타기",
    description: "만기일시 전세대출의 월 이자 절감액을 비교합니다.",
    input: {
      loanType: "jeonse",
      currentBalance: 150_000_000,
      currentAnnualRate: 0.045,
      newAnnualRate: 0.038,
      remainingMonths: 24,
      newTermMonths: 24,
      currentRepaymentType: "bullet",
      newRepaymentType: "bullet",
      prepaymentPenaltyRate: 0.0058,
      penaltyRemainingMonths: 8,
      penaltyTotalMonths: 24,
      newLoanCosts: 75_000,
    },
  },
  {
    id: "credit-refinance",
    label: "신용대출 대환",
    description: "고금리 신용대출을 낮은 금리로 바꾸는 경우입니다.",
    input: {
      loanType: "credit",
      currentBalance: 30_000_000,
      currentAnnualRate: 0.075,
      newAnnualRate: 0.059,
      remainingMonths: 60,
      newTermMonths: 60,
      currentRepaymentType: "annuity",
      newRepaymentType: "annuity",
      prepaymentPenaltyRate: 0.001,
      penaltyRemainingMonths: 6,
      penaltyTotalMonths: 12,
      newLoanCosts: 0,
    },
  },
  {
    id: "term-extension",
    label: "기간 연장 대환",
    description: "월 납입금은 줄지만 총이자가 늘 수 있는 시나리오입니다.",
    input: {
      loanType: "mortgage",
      currentBalance: 200_000_000,
      currentAnnualRate: 0.045,
      newAnnualRate: 0.04,
      remainingMonths: 120,
      newTermMonths: 240,
      currentRepaymentType: "annuity",
      newRepaymentType: "annuity",
      prepaymentPenaltyRate: 0.012,
      penaltyRemainingMonths: 12,
      penaltyTotalMonths: 36,
      newLoanCosts: 75_000,
    },
  },
];

export const LRC_INFO_LINES = [
  "이 계산기는 입력한 대출 조건을 바탕으로 한 예상 손익 계산입니다. 실제 대환 가능 여부, 금리, 한도, 수수료, 부대비용은 금융회사 심사와 약정 조건에 따라 달라질 수 있습니다.",
  "신규 대출 기간을 기존 잔여 기간보다 길게 설정하면 월 납입금은 줄어도 총이자가 증가할 수 있습니다. 월 부담과 총비용을 함께 확인하세요.",
  "변동금리는 향후 금리 변동에 따라 월 납입금이 달라질 수 있습니다. 금리 상승 시나리오에서도 손익분기점이 유지되는지 확인하세요.",
];

// 대출받은 시기별 중도상환수수료율. 국민·우리은행 공개 자료 (2026년 12월 확인)
export const LRC_FEE_RATES: { period: string; kb: string; woori: string; credit: string }[] = [
  { period: "2025년 1월 12일까지", kb: "변동 1.2% / 그 외 1.4%", woori: "변동 1.2% / 고정 1.4%", credit: "국민 0.6~0.7%" },
  { period: "2025년 1월 13일~12월", kb: "0.58%", woori: "0.73~0.74%", credit: "국민 0.02%, 우리 0.02~0.04%" },
  { period: "2026년 1월부터", kb: "변동 0.55% / 그 외 0.75%", woori: "변동 0.95% / 고정 0.71%", credit: "국민 0.11~0.18%, 우리 0.03%" },
];
export const LRC_FEE_SOURCES: { label: string; url: string }[] = [
  { label: "KB Think 중도상환수수료 안내", url: "https://kbthink.com/loan-guide/prepayment.html" },
  { label: "우리은행 중도상환수수료 요율", url: "https://spot.wooribank.com/pot/Dream?withyou=CQPNC0018" },
  { label: "비즈워치 5대 은행 2026년 요율", url: "https://news.bizwatch.co.kr/article/finance/2026/01/21/0042" },
  { label: "정책브리핑 대출수요 관리 방안(2025-10-17)", url: "https://www.korea.kr/multi/visualNewsView.do?newsId=148951581" },
];

const EXAMPLE_MONTHS = 240;
const EXAMPLE_RATE = 0.048;
const EXAMPLE_COST_RATE = 0.012 * (12 / 36);
export const LRC_EXAMPLE_GAPS = [0.003, 0.005, 0.007, 0.01];
// 잔액별로 금리를 낮췄을 때 수수료와 인지세를 뺀 순절감액
export const LRC_EXAMPLES = [100_000_000, 200_000_000, 300_000_000, 500_000_000].map((balance) => {
  const cost = balance * EXAMPLE_COST_RATE + (balance > 100_000_000 ? 75_000 : 35_000);
  return {
    balance,
    cost,
    nets: LRC_EXAMPLE_GAPS.map((gap) =>
      totalInterest(balance, EXAMPLE_RATE, EXAMPLE_MONTHS, "annuity") - totalInterest(balance, EXAMPLE_RATE - gap, EXAMPLE_MONTHS, "annuity") - cost),
  };
});
const manWon = (value: number) => `${Math.round(value / 10_000).toLocaleString("ko-KR")}만원`;
const example3 = LRC_EXAMPLES.find(({ balance }) => balance === 300_000_000)!;

const shortened = totalInterest(300_000_000, 0.048, 240, "annuity") - totalInterest(300_000_000, 0.041, 180, "annuity");
const shortenedMonthly = monthlyPayment(300_000_000, 0.041, 180, "annuity") - monthlyPayment(300_000_000, 0.048, 240, "annuity");

export const LRC_FAQ: FaqItem[] = [
  {
    question: "금리가 얼마나 낮아져야 갈아타는 게 유리한가요?",
    answer:
      "정해진 기준은 없고 잔액과 남은 기간에 따라 달라집니다. 잔액 3억원, 남은 기간 20년이면 금리가 4.8%에서 0.3%p만 낮아져도 수수료와 인지세를 빼고 총이자가 약 " + manWon(example3.nets[0]) + ", 0.7%p 낮아지면 약 " + manWon(example3.nets[2]) + " 줄어듭니다. 다만 곧 집을 팔거나 대출을 갚을 계획이면 수수료 회수 기간을 먼저 보세요.",
  },
  {
    question: "월 납입금이 줄면 무조건 이득인가요?",
    answer:
      "아닙니다. 신규 대출 기간을 길게 늘리면 월 납입금은 줄어도 총이자는 오히려 늘어날 수 있습니다. 월 납입금과 총이자를 함께 비교해야 합니다.",
  },
  {
    question: "대출 기간을 줄여서 갈아타면 어떻게 되나요?",
    answer:
      "매달 내는 돈은 늘 수 있지만 원금을 빨리 갚아 총이자는 크게 줄어듭니다. 잔액 3억원, 금리 4.8%, 20년 남은 대출을 4.1%로 바꾸면서 15년으로 줄이면 총이자가 약 " + manWon(shortened) + " 줄고, 매달 내는 돈은 약 " + manWon(shortenedMonthly) + " 늘어납니다.",
  },
  {
    question: "중도상환수수료가 있으면 갈아타지 않는 게 낫나요?",
    answer:
      "꼭 그렇지는 않습니다. 줄어드는 총이자가 수수료와 부대비용보다 많고, 수수료를 회수한 뒤에도 대출을 계속 유지할 계획이라면 갈아타는 편이 유리합니다.",
  },
  {
    question: "고정금리에서 변동금리로 갈아타도 괜찮을까요?",
    answer:
      "변동금리는 초기 금리가 낮을 수 있지만 향후 금리 상승 위험이 있습니다. 기준 시나리오뿐 아니라 금리 상승 시나리오에서도 순절감액이 남는지 확인해야 합니다.",
  },
  {
    question: "대출 갈아타기 계산 결과가 실제 은행 승인 결과와 같나요?",
    answer:
      "아니요. 이 계산기는 비용과 이자 절감액을 추정하는 도구입니다. 실제 승인 여부, 금리, 한도는 DSR, LTV, 신용점수, 소득, 담보가치, 은행 심사 기준에 따라 달라질 수 있습니다.",
  },
  {
    question: "전세대출도 이 계산기로 비교할 수 있나요?",
    answer:
      "가능합니다. 전세대출은 만기일시 상환 구조가 많으므로 상환 방식을 만기일시로 선택하면 월 이자 절감액 중심으로 비교할 수 있습니다. 보증료와 보증기관 조건도 함께 확인하세요.",
  },
  {
    question: "중도상환수수료율은 얼마로 넣어야 하나요?",
    answer:
      "대출받은 시기의 요율을 넣어야 합니다. 2025년 1월 13일에 제도가 바뀌면서 그 뒤에 받은 대출은 요율이 크게 낮아졌지만, 그 전에 받은 대출은 예전 요율이 그대로 적용됩니다. 국민은행 부동산담보대출은 2025년 1월 12일까지 1.2~1.4%, 2025년 중 0.58%, 2026년부터 0.55~0.75%입니다. 전세대출 같은 보증서 대출은 2025년 1월 12일까지 0.6~0.7%, 2026년부터 0.54~0.96%입니다. 정확한 값은 약정서나 은행 앱에서 확인하세요.",
  },
  {
    question: "대출받은 지 3년이 지나면 수수료가 없나요?",
    answer:
      "은행 가계대출은 보통 대출일부터 최대 3년까지만 중도상환수수료를 받습니다. 3년이 가까우면 갈아타는 날을 조금 늦추는 것만으로 수수료를 줄이거나 없앨 수 있으니, 남은 기간을 바꿔 넣어 비교해 보세요.",
  },
  {
    question: "갈아탈 때 DSR 심사를 다시 받나요?",
    answer:
      "2025년 10월 정부 안내에 따르면 같은 은행에서 금액을 늘리지 않고 갈아타는 경우에는 DSR을 새로 심사하지 않습니다. 다른 은행으로 옮기거나 금액을 늘리면 새 대출 심사를 받게 되므로, 신청 전에 옮길 은행에서 한도와 적용 규제를 확인하세요.",
  },
];

export const LRC_RELATED_LINKS: RelatedLink[] = [
  {
    href: "/tools/mortgage-prepayment-penalty/",
    label: "중도상환수수료 계산기",
    description: "수수료 자체를 더 자세히 계산하고 면제 시점을 확인합니다.",
  },
  {
    href: "/reports/seoul-mortgage-refinancing-2026/",
    label: "서울 주요 구별 대환대출 손익 비교 2026",
    description: "지역별 주담대 대환 손익 시뮬레이션을 함께 봅니다.",
  },
  {
    href: "/tools/real-estate-acquisition-tax/",
    label: "부동산 취득세 계산기",
    description: "주택 매수와 대출 계획을 함께 점검합니다.",
  },
  {
    href: "/tools/year-end-tax-refund-calculator/",
    label: "연말정산 환급액 계산기",
    description: "현금흐름과 세금 환급액을 함께 확인합니다.",
  },
];
