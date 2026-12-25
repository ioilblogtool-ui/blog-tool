export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
  description: string;
}

export const SGSC_META = {
  slug: "security-guard-salary-calculator-2026",
  title: "아파트 경비 월급 계산기 2027",
  seoTitle: "아파트 경비 월급 계산기 2027 | 격일제 실수령액 바로 계산",
  seoDescription:
    "격일제 휴게시간과 나이를 넣으면 아파트 경비 월급과 실수령액을 바로 계산합니다. 감시적 근로자로 승인받아도 받는 야간수당과 2027년 최저임금, 4대보험을 반영했습니다.",
  updatedAt: "2026-12-25",
  dataNote:
    "2027년 최저임금(시급 10,700원) 기준 추정입니다. 2026년 12월까지 일한 시간은 시급 10,320원이 기준입니다. 감시적 근로자로 승인된 사업장은 연장 가산과 주휴수당이 없지만 야간수당은 줘야 합니다. 휴게시간은 근로계약서에 적힌 값으로 바꿔 계산하세요.",
};

export const SGSC_WORK_PATTERNS = {
  ALTERNATE_DAY: { label: "격일제 (24시간 근무, 24시간 휴무)" },
  THREE_SHIFT: { label: "3교대 (휴게 빼고 8시간, 주 5일)" },
  DAILY: { label: "주간 근무 (휴게 빼고 8시간, 주 5일)" },
};

/** 격일제 휴게시간별 월급 표에 쓰는 [휴게시간, 그중 야간 휴게] */
export const SGSC_BREAK_EXAMPLES = [[6, 2], [8, 4], [10, 5], [12, 6]];

export const SGSC_SOURCES = [
  { label: "고용노동부: 승인받은 감시·단속적 근로자의 야간수당 답변", href: "https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202511280953458150425" },
  { label: "고용노동부 설명(2020-01-02): 야간 가산수당과 연차 적용", href: "https://www.korea.kr/briefing/actuallyView.do?newsId=148867985" },
  { label: "고용노동부 발표(2021-02-17): 승인 사업장의 휴게시간 상한", href: "https://www.korea.kr/news/policyNewsView.do?newsId=148884098" },
  { label: "근로기준법 제50조·제55조·제56조·제63조", href: "https://www.law.go.kr/법령/근로기준법" },
];

export const SGSC_FAQ: FaqItem[] = [
  {
    question: "경비원은 왜 격일제로 일하나요?",
    answer: "24시간 상주가 필요한 특성상 격일제(24시간 근무-24시간 휴무)가 일반적입니다. 3교대나 매일 근무 사업장도 있습니다.",
  },
  {
    question: "감시적 근로자 승인이 뭔가요?",
    answer: "경비처럼 감시가 주된 일인 근로자에게 근로시간·휴게·휴일 규정을 적용하지 않도록 고용노동부가 사업장에 해 주는 승인입니다. 승인을 받으면 연장·휴일 가산수당과 주휴수당이 없습니다. 밤 10시부터 아침 6시까지의 야간 가산수당과 연차휴가는 그대로 적용됩니다. 승인 여부는 근로계약서에서 확인하세요.",
  },
  {
    question: "감시적 근로자로 승인받은 경비원도 야간수당을 받나요?",
    answer: "네. 고용노동부는 승인을 받은 경우에도 밤 10시부터 아침 6시까지 일한 시간에는 50%를 가산해 줘야 한다고 답합니다. 다만 그 시간 중 휴게시간은 근로시간이 아니어서 빠집니다. 야간 8시간 중 4시간을 쉬면 나머지 4시간에 대해 받습니다. 상시 근로자가 4명 이하인 사업장은 야간·연장·휴일 가산 규정이 적용되지 않습니다.",
  },
  {
    question: "휴게시간인데 경비실에서 대기하거나 순찰하면 어떻게 되나요?",
    answer: "휴게시간은 자유롭게 쓸 수 있어야 합니다. 사용자의 지휘·감독 아래 있는 대기시간은 근로시간으로 봅니다(근로기준법 제50조제3항). 휴게시간에 일한 기록이 있으면 임금을 요구할 수 있으니 순찰일지나 호출 기록을 남겨 두세요. 다툼이 있으면 고용노동부 상담전화 1350에 문의하세요.",
  },
  {
    question: "경비원도 4대보험 가입하나요?",
    answer: "네. 다만 나이에 따라 빠지는 보험료가 다릅니다. 만 60세가 되면 국민연금 의무가입이 끝나 보험료를 떼지 않습니다. 만 65세 이후 새로 취업하면 실업급여 대상이 아니라 고용보험료를 떼지 않습니다. 건강보험과 장기요양보험은 나이와 관계없이 냅니다.",
  },
  {
    question: "경비원 자격증이 따로 있나요?",
    answer: "법적 자격증은 아니지만 일반경비원 신임교육(24시간)을 이수해야 하는 사업장이 많습니다.",
  },
  {
    question: "아파트 경비와 상가 경비는 월급이 다른가요?",
    answer: "근무 강도·민원 빈도·계약 형태가 달라 사업장마다 차이가 있습니다. 이 계산기는 공통 최저임금 기준으로 예시를 제공합니다.",
  },
];

export const SGSC_SEO_CRITERIA = [
  "2027년 최저임금(시급 10,700원) 기준 추정이며 한 달은 4.345주, 격일제는 주 3.5회(월 약 15.2회) 근무로 봅니다",
  "휴게시간은 근로시간이 아니므로 월급에서 뺍니다. 기본값 8시간(야간 4시간)은 예시입니다",
  "야간수당은 밤 10시부터 아침 6시까지 일한 시간에 시급의 50%를 더합니다. 감시적 근로자 승인과 관계없습니다",
  "승인받지 않은 사업장은 하루 8시간을 넘는 근로의 50% 가산과 주휴수당을 더합니다",
  "공제는 2027년 보험료율(고용보험은 현행 0.9%)과 본인 1인 기준 소득세 추정입니다. 연차수당과 퇴직금은 넣지 않았습니다",
];

export const SGSC_RELATED_LINKS: RelatedLink[] = [
  { href: "/tools/senior-job-salary-calculator-2026/", label: "60대 일자리 월급 계산기", description: "경비 외 다른 일자리와 비교해봅니다." },
  { href: "/reports/senior-job-comparison-2026/", label: "경비 vs 미화 vs 요양보호사 비교 리포트", description: "직업별 월급·준비기간·체력부담을 한 화면에서 비교합니다." },
  { href: "/tools/four-insurance-calculator/", label: "4대보험 계산기", description: "국민연금·건강보험·고용보험 공제액을 정확히 계산합니다." },
  { href: "/tools/overtime-pay-calculator/", label: "야간·연장수당 계산기", description: "야간·연장근로수당을 상세하게 계산합니다." },
];
