export type EmploymentInsurancePeriodId =
  | "under-1y"
  | "1y-3y"
  | "3y-5y"
  | "5y-10y"
  | "over-10y";

export type LeaveReasonId =
  | "recommended-resignation"
  | "contract-expired"
  | "layoff"
  | "business-closure"
  | "voluntary"
  | "voluntary-with-just-cause"
  | "fired-for-cause"
  | "unknown";

export type EligibilityStatus = "ok" | "check" | "risk";

export interface UnemploymentBenefitPreset {
  id: string;
  label: string;
  summary: string;
  input: {
    age: number;
    insurancePeriodId: EmploymentInsurancePeriodId;
    leaveReasonId: LeaveReasonId;
    hasInsuredDays180: boolean;
    threeMonthWageTotal: number;
    threeMonthTotalDays: number;
    monthlyLivingCost: number;
    retirementPay: number;
    emergencyFund: number;
  };
}

export interface LeaveReasonOption {
  id: LeaveReasonId;
  label: string;
  status: EligibilityStatus;
  note: string;
}

export interface RelatedUnemploymentLink {
  href: string;
  label: string;
  description: string;
}

export interface UnemploymentBenefitFaq {
  question: string;
  answer: string;
}

export const UNEMPLOYMENT_BENEFIT_2026 = {
  dailyCap: 68100,
  dailyFloor: 66048,
  wageReplacementRate: 0.6,
  minimumWage: 10320,
  standardWorkHours: 8,
  applicationMonthsLimit: 12,
};

export const EMPLOYMENT_INSURANCE_PERIODS = [
  { id: "under-1y", label: "1년 미만", index: 0 },
  { id: "1y-3y", label: "1년 이상~3년 미만", index: 1 },
  { id: "3y-5y", label: "3년 이상~5년 미만", index: 2 },
  { id: "5y-10y", label: "5년 이상~10년 미만", index: 3 },
  { id: "over-10y", label: "10년 이상", index: 4 },
] as const;

export const BENEFIT_DAYS_TABLE = {
  under50: [120, 150, 180, 210, 240],
  over50OrDisabled: [120, 180, 210, 240, 270],
};

export const LEAVE_REASONS: LeaveReasonOption[] = [
  {
    id: "recommended-resignation",
    label: "권고사직",
    status: "ok",
    note: "비자발적 이직으로 인정될 가능성이 높은 유형입니다.",
  },
  {
    id: "contract-expired",
    label: "계약만료",
    status: "check",
    note: "계약 갱신 여부와 실제 이직 사유 확인이 필요합니다.",
  },
  {
    id: "layoff",
    label: "정리해고",
    status: "ok",
    note: "회사 사정에 따른 비자발적 이직으로 볼 수 있습니다.",
  },
  {
    id: "business-closure",
    label: "폐업·사업장 종료",
    status: "ok",
    note: "사업장 사정에 따른 이직으로 볼 수 있습니다.",
  },
  {
    id: "voluntary",
    label: "자발적 퇴사",
    status: "risk",
    note: "원칙적으로 수급이 어렵고 정당한 이직 사유 확인이 필요합니다.",
  },
  {
    id: "voluntary-with-just-cause",
    label: "자발적 퇴사이나 정당한 사유 있음",
    status: "check",
    note: "임금체불, 괴롭힘, 통근 곤란 등 사실관계 확인이 필요합니다.",
  },
  {
    id: "fired-for-cause",
    label: "중대한 귀책 해고",
    status: "risk",
    note: "수급자격 제한 사유에 해당할 수 있습니다.",
  },
  {
    id: "unknown",
    label: "아직 모름",
    status: "check",
    note: "이직확인서와 고용센터 상담으로 확인이 필요합니다.",
  },
];

export const UNEMPLOYMENT_BENEFIT_PRESETS: UnemploymentBenefitPreset[] = [
  {
    id: "salary-250-1y",
    label: "월급 250만 원·1년 근무",
    summary: "첫 이직 공백기 예상",
    input: {
      threeMonthWageTotal: 7500000,
      threeMonthTotalDays: 92,
      age: 32,
      insurancePeriodId: "1y-3y",
      leaveReasonId: "contract-expired",
      hasInsuredDays180: true,
      monthlyLivingCost: 2000000,
      retirementPay: 0,
      emergencyFund: 3000000,
    },
  },
  {
    id: "salary-350-3y",
    label: "월급 350만 원·3년 근무",
    summary: "일반 직장인 권고사직",
    input: {
      threeMonthWageTotal: 10500000,
      threeMonthTotalDays: 92,
      age: 38,
      insurancePeriodId: "3y-5y",
      leaveReasonId: "recommended-resignation",
      hasInsuredDays180: true,
      monthlyLivingCost: 2300000,
      retirementPay: 0,
      emergencyFund: 5000000,
    },
  },
  {
    id: "over-50-10y",
    label: "50세 이상·10년 근무",
    summary: "장기근속 퇴직자",
    input: {
      threeMonthWageTotal: 12000000,
      threeMonthTotalDays: 92,
      age: 52,
      insurancePeriodId: "over-10y",
      leaveReasonId: "layoff",
      hasInsuredDays180: true,
      monthlyLivingCost: 2800000,
      retirementPay: 0,
      emergencyFund: 8000000,
    },
  },
];

export const UNEMPLOYMENT_RELATED_LINKS: RelatedUnemploymentLink[] = [
  {
    href: "/tools/retirement/",
    label: "퇴직금 계산기",
    description: "퇴직금까지 합쳐 퇴사 후 생활비를 계산하세요.",
  },
  {
    href: "/tools/salary/",
    label: "연봉 실수령액 계산기",
    description: "퇴사 전 월급과 연봉 기준을 다시 확인하세요.",
  },
  {
    href: "/tools/negotiation/",
    label: "이직 계산기",
    description: "재취업 시 희망 연봉과 이직 손익을 계산하세요.",
  },
  {
    href: "/tools/year-end-tax-refund-calculator/",
    label: "연말정산 환급액 계산기",
    description: "중도퇴사 후 세금 환급 가능성을 함께 확인하세요.",
  },
  {
    href: "/tools/welfare-benefit-eligibility/",
    label: "복지급여 수급 자격 계산기",
    description: "소득이 줄었다면 복지급여 가능성도 점검하세요.",
  },
];

export const UNEMPLOYMENT_FAQ: UnemploymentBenefitFaq[] = [
  {
    question: "2026년 12월에 퇴사하고 2027년에 신청하면 어느 금액인가요?",
    answer:
      "신청한 날이 아니라 퇴사일(이직일)이 기준이라 2026년 금액이 적용됩니다. 12월 말처럼 해가 바뀌는 시점에 그만뒀다면 이직확인서에 적힌 이직일을 고용센터에서 확인하세요.",
  },
  {
    question: "실업급여는 월급의 몇 퍼센트를 받나요?",
    answer:
      "기본적으로 이직 전 평균임금의 60%를 기준으로 계산합니다. 다만 1일 상한액과 하한액이 있어 실제 구직급여일액은 그 범위 안에서 결정됩니다.",
  },
  {
    question: "2027년 실업급여 상한액과 하한액은 얼마인가요?",
    answer:
      "2027년에 퇴사하면 하한액은 하루 68,480원(1일 8시간 근로 기준), 30일이면 약 205만 원입니다. 2027년 최저임금 10,700원의 80%에 근로시간을 곱한 값이라 하루 6시간 근무자는 51,360원, 4시간 근무자는 34,240원입니다. 상한액은 근무시간과 관계없이 하루 70,568원으로 계산합니다. 2026년 12월 29일 국무회의에서 의결된 시행령 개정안의 계산식에 최저임금을 넣고 원 미만을 버린 추정값이며, 2027년 1월 1일 시행 예정입니다. 2026년에 퇴사했다면 상한 68,100원, 하한 66,048원입니다.",
  },
  {
    question: "월급 300만 원이면 실업급여를 얼마 받나요?",
    answer:
      "월급 300만 원이면 1일 평균임금이 약 97,800원이고 그 60%는 약 58,700원으로 하한액보다 낮아, 하한액을 받습니다. 2027년 퇴사자는 하루 68,480원(월 약 205만 원), 2026년 퇴사자는 66,048원(월 약 198만 원)입니다. 2027년 퇴사자는 월급이 약 350만 원을 넘으면 하한액보다 많이 받고, 약 361만 원부터는 상한액인 하루 70,568원을 받습니다.",
  },
  {
    question: "실업급여 총액은 최대 얼마인가요?",
    answer:
      "2027년에 퇴사하면 하루 상한액 70,568원에 최장 소정급여일수 270일(50세 이상·장애인, 가입기간 10년 이상)을 곱한 약 1,905만 원입니다. 50세 미만은 최장 240일로 약 1,694만 원입니다. 월급이 약 361만 원 이상일 때의 금액이고, 하한액을 받으면 각각 약 1,849만 원과 1,644만 원입니다.",
  },
  {
    question: "실업급여 수급기간은 어떻게 정해지나요?",
    answer:
      "퇴사 당시 나이, 장애인 여부, 고용보험 가입기간에 따라 120일에서 270일까지 달라집니다.",
  },
  {
    question: "자진퇴사도 실업급여를 받을 수 있나요?",
    answer:
      "원칙적으로 자발적 퇴사는 수급이 어렵습니다. 다만 임금체불, 직장 내 괴롭힘, 통근 곤란 등 정당한 이직 사유가 있는 경우에는 고용센터 확인이 필요합니다.",
  },
  {
    question: "계약만료는 실업급여 대상인가요?",
    answer:
      "계약만료는 상황에 따라 실업급여 대상이 될 수 있습니다. 계약 갱신 여부, 회사와 근로자의 의사, 이직확인서 내용에 따라 달라질 수 있어 고용센터 확인이 필요합니다.",
  },
  {
    question: "실업급여 신청은 언제까지 해야 하나요?",
    answer:
      "구직급여는 이직일 다음 날부터 12개월 안에 수급해야 합니다. 소정급여일수가 남아 있어도 수급기간이 지나면 남은 일수를 받을 수 없으므로 빠르게 신청하는 것이 좋습니다.",
  },
  {
    question: "아르바이트를 하면 실업급여가 줄어드나요?",
    answer:
      "실업인정 기간 중 근로 제공이나 소득이 있으면 신고해야 합니다. 실제 지급 여부와 금액은 근로일수, 소득, 실업인정 결과에 따라 달라질 수 있습니다.",
  },
  {
    question: "계산 결과와 실제 지급액이 다른 이유는 무엇인가요?",
    answer:
      "평균임금 산정 방식, 피보험단위기간, 퇴사 사유, 실업인정일수, 구직활동 인정 여부에 따라 실제 지급액이 달라질 수 있습니다.",
  },
];

export const UNEMPLOYMENT_SEO_CONTENT = {
  introTitle: "2027년 실업급여, 퇴사일에 따라 금액이 다릅니다",
  intro: [
    "실업급여는 고용보험에 가입한 근로자가 비자발적으로 실직한 뒤 재취업 활동을 하는 기간에 생활 안정을 돕기 위해 지급되는 급여입니다. 권고사직이나 계약만료, 정리해고를 앞두고 퇴사 후 생활비를 미리 가늠해보거나, 이미 퇴사한 뒤 신청 자격이 되는지 확인하려는 경우에 가장 먼저 찾는 제도입니다. 정식 명칭은 구직급여이며, 금액은 이직 전 평균임금의 60%를 기준으로 계산하되 1일 상한액과 하한액이 적용됩니다.",
    "퇴사일이 2027년 1월 1일 이후면 하한액 68,480원과 상한액 70,568원(추정), 2026년이면 하한액 66,048원과 상한액 68,100원으로 계산합니다. 상한과 하한의 차이가 작아 실제 받는 금액이 평균임금의 60%와 다른 경우가 많습니다. 수급기간(소정급여일수)은 퇴사 당시 나이와 고용보험 가입기간에 따라 120일에서 270일까지 달라집니다.",
    "이 계산기는 평균임금, 고용보험 가입기간, 나이, 퇴사 사유를 입력해 예상 구직급여액과 수급기간을 빠르게 확인하도록 만든 모의계산 도구입니다. 결과에서 상한·하한 중 어느 쪽이 적용됐는지를 함께 보면, 평균임금을 더 정확히 산정했을 때 결과가 얼마나 달라질 수 있는지 가늠하는 데 도움이 됩니다.",
    "2027년에는 최저임금이 10,700원으로 오르면서 하한액(68,480원)이 2026년 상한액(68,100원)보다 380원 높아집니다. 그래서 상한액도 최저임금을 따라 오르도록 바뀝니다. 퇴사 당시 최저임금에 8시간과 1.374를 곱한 금액의 60%이고, 2027년은 하루 70,568원입니다. 하루 8시간 일했다면 하한과 상한의 차이가 약 2,088원뿐이라 총액을 가르는 것은 월급보다 소정급여일수(나이·가입기간)입니다. 50세 미만이 하한액을 받으면 가입기간 1~3년은 150일로 약 1,027만 원, 10년 이상은 240일로 약 1,644만 원입니다.",
    "다만 실제 수급 여부는 단순히 임금과 가입기간만으로 결정되지 않습니다. 비자발적 이직 여부, 피보험단위기간 180일 이상 충족, 근로 의사와 적극적인 재취업 활동까지 고용센터 심사와 실업인정 절차를 거쳐야 최종 확정됩니다. 이 계산기의 결과는 예상치이며, 정확한 수급 자격과 금액은 고용센터 상담 또는 고용보험 홈페이지에서 다시 확인해야 합니다.",
    "50세 미만은 가입기간에 따라 소정급여일수가 120일, 150일, 180일, 210일, 240일 순으로 늘어나고, 50세 이상이거나 장애인은 120일, 180일, 210일, 240일, 270일로 같은 가입기간이라도 수급기간이 더 깁니다. 신청 기한은 퇴사일 다음 날부터 12개월 이내로 제한되어 있어 이 기간을 넘기면 남은 소정급여일수가 있어도 지급받을 수 없습니다.",
  ],
  inputPoints: [
    "최근 3개월 임금 총액과 총 일수를 입력하면 1일 평균임금을 자동 계산합니다.",
    "고용보험 가입기간과 나이, 장애인 여부를 바탕으로 소정급여일수를 추정합니다.",
    "퇴사 사유는 수급 가능성을 안내하기 위한 참고값이며 최종 판단은 고용센터 확인이 필요합니다.",
  ],
  criteria: [
    "실업급여는 평균임금 60%를 기준으로 하되 상한·하한액이 적용됩니다.",
    "2027년은 1일 상한 70,568원(추정)·하한 68,480원(8시간 기준), 2026년은 상한 68,100원·하한 66,048원입니다.",
    "2027년 상한액은 퇴사 당시 최저임금 × 8시간 × 1,374/1,000 × 60%로 계산해 원 미만을 버렸습니다. 계산식은 고용노동부 공고 제2026-446호의 개정안에서, 국무회의 의결은 2026년 12월 29일 보도자료에서 확인했습니다.",
    "소정급여일수는 50세 미만과 50세 이상 및 장애인, 고용보험 가입기간에 따라 달라집니다.",
    "피보험단위기간 180일 이상, 비자발적 이직, 재취업 활동은 주요 확인 조건입니다.",
  ],
};

