import { BASE_RATE, BASE_RATE_CHANGES, BASE_RATE_DATE, BASE_RATE_DATE_LABEL, BASE_RATE_LABEL } from "./baseRate.ts";

export type JWCMode = "jeonseToWolse" | "wolseToJeonse" | "compare";

export interface JWCRules {
  annualCapRate: number;
  baseRate: number;
  plusSpreadRate: number;
  legalCapRate: number;
  baseRateDateLabel: string;
}

export interface JWCDefaultInput {
  mode: JWCMode;
  jeonseDeposit: number;
  wolseDeposit: number;
  monthlyRent: number;
  customRate: number;
  useLegalCap: boolean;
  loanRate: number;
  loanRatio: number;
  opportunityRate: number;
  comparisonYears: number;
  movingCost: number;
  brokerFee: number;
  baseRate: number;
}

export interface JWCScenarioPreset {
  id: string;
  label: string;
  summary: string;
  values: Partial<JWCDefaultInput>;
}

export interface JWCFaqItem {
  question: string;
  answer: string;
}

export interface JWCRelatedLink {
  href: string;
  label: string;
}

// 법정 상한: 연 10%와 (기준금리 + 연 2%) 중 낮은 값. 기준금리는 baseRate.ts 에서 오므로 아래 숫자와 문장은 함께 바뀐다.
const LEGAL_CAP = Math.min(10, BASE_RATE + 2);
/** 예: 5.25% */
export const JWC_CAP_LABEL = `${LEGAL_CAP.toFixed(2)}%`;
/** 상한으로 바꿀 때 최대 월세(원 미만 버림). 예: 437500 → 43만 7,500원 */
export const jwcMaxRentLabel = (converted: number) => {
  const rent = Math.floor((converted * LEGAL_CAP) / 1200 + 1e-6);
  const man = Math.floor(rent / 10_000);
  const rest = rent % 10_000;
  return `${man.toLocaleString("ko-KR")}만${rest ? ` ${rest.toLocaleString("ko-KR")}` : ""}원`;
};
/** 전세 4억 원을 보증금 1억 원으로 낮출 때 월세별 전환율이 상한 안인지 */
export const jwcRentExample = (rentManwon: number) => {
  const rate = (rentManwon * 1200) / 30_000;
  return `월세가 ${rentManwon}만원이면 전환율은 ${rate.toFixed(2)}%로 상한${rate > LEGAL_CAP ? "을 넘습니다" : " 안입니다"}`;
};

export const JWC_PAGE_META = {
  title: `전월세 전환율 계산기 2026 | 법정 상한 ${JWC_CAP_LABEL} 넘는지 바로 계산`,
  description:
    `재계약하며 보증금을 월세로 돌릴 때 얼마까지 가능한지 바로 계산하세요. 기준금리 ${BASE_RATE_LABEL}를 반영한 법정 상한 ${JWC_CAP_LABEL}와 실제 전환율 비교, 보증금별 월세 환산표를 제공합니다.`,
  eyebrow: "부동산 비교 계산",
  heroTitle: "전월세 전환율 계산기",
  heroDescription:
    `보증금 일부를 월세로 돌리자는 제안이 법정 상한 연 ${JWC_CAP_LABEL}를 넘는지, 월세가 최대 얼마인지 확인하세요. 비교 기간 총비용도 함께 계산합니다.`,
};

export const JWC_RULES: JWCRules = {
  annualCapRate: 0.1,
  baseRate: Number((BASE_RATE / 100).toFixed(4)),
  plusSpreadRate: 0.02,
  legalCapRate: Number((LEGAL_CAP / 100).toFixed(4)),
  baseRateDateLabel: `${BASE_RATE_DATE} 기준 ${BASE_RATE_LABEL}`,
};

/** 한국은행 기준금리 변경 기록(최근 4회) */
export const JWC_BASE_RATE_HISTORY = BASE_RATE_CHANGES.slice(-4).map(([date, rate]) => ({ date, baseRate: Number((rate / 100).toFixed(4)) }));

export const JWC_DEFAULT_INPUT: JWCDefaultInput = {
  mode: "compare",
  jeonseDeposit: 300_000_000,
  wolseDeposit: 50_000_000,
  monthlyRent: 900_000,
  customRate: JWC_RULES.legalCapRate,
  useLegalCap: true,
  loanRate: 0.04,
  loanRatio: 0.7,
  opportunityRate: 0.025,
  comparisonYears: 2,
  movingCost: 1_500_000,
  brokerFee: 1_200_000,
  baseRate: JWC_RULES.baseRate,
};

export const JWC_SCENARIO_PRESETS: JWCScenarioPreset[] = [
  {
    id: "renewal-3eok-90",
    label: "전세 3억 vs 보증금 5천/월세 90",
    summary: "재계약 협상에서 가장 많이 묻는 전형적인 전세 일부 월세 전환 예시입니다.",
    values: {
      mode: "compare",
      jeonseDeposit: 300_000_000,
      wolseDeposit: 50_000_000,
      monthlyRent: 900_000,
      comparisonYears: 2,
    },
  },
  {
    id: "renewal-4eok-130",
    label: "전세 4억 vs 보증금 1억/월세 130",
    summary: "목돈은 유지하되 월세 부담이 커지는 상황을 점검할 때 보기 좋습니다.",
    values: {
      mode: "compare",
      jeonseDeposit: 400_000_000,
      wolseDeposit: 100_000_000,
      monthlyRent: 1_300_000,
      comparisonYears: 2,
    },
  },
  {
    id: "starter-low-cash",
    label: "사회초년생 현금흐름 우선",
    summary: "보증금 여력은 낮고 월 현금흐름이 중요한 상황을 가정한 예시입니다.",
    values: {
      mode: "compare",
      jeonseDeposit: 200_000_000,
      wolseDeposit: 30_000_000,
      monthlyRent: 750_000,
      loanRate: 0.045,
      opportunityRate: 0.02,
      comparisonYears: 2,
    },
  },
];

export const JWC_FAQ: JWCFaqItem[] = [
  {
    question: "전월세 전환율은 몇 %가 기준인가요?",
    answer:
      `연 10%와 한국은행 기준금리 + 연 2% 중 낮은 값이 법정 상한입니다(주택임대차보호법 제7조의2, 시행령 제9조). 기준금리가 ${BASE_RATE_DATE_LABEL}부터 ${BASE_RATE_LABEL}이므로 지금 상한은 연 ${JWC_CAP_LABEL}입니다. 보증금 1억 원을 월세로 돌리면 월 ${jwcMaxRentLabel(100_000_000)}이 최대입니다.`,
  },
  {
    question: "법정 상한은 어떤 계약에 적용되나요?",
    answer:
      "계약 기간 중이나 계약을 갱신하면서 보증금의 전부 또는 일부를 월세로 바꿀 때 적용됩니다. 새로 맺는 계약의 월세를 정하는 기준은 아닙니다. 새 집을 구하는 중이라면 이 계산기의 상한은 주변 시세와 비교하는 참고값으로만 보세요.",
  },
  {
    question: "상한보다 월세를 더 냈다면 돌려받을 수 있나요?",
    answer:
      "상한이 적용되는 전환이었다면, 상한을 넘겨 낸 월세만큼 돌려달라고 청구할 수 있습니다(주택임대차보호법 제10조의2). 먼저 계약서와 이체 내역으로 전환한 보증금과 월세를 확인하세요. 집주인과 다툼이 있으면 주택임대차분쟁조정위원회에 상담을 신청할 수 있습니다.",
  },
  {
    question: "전세와 월세 중 어느 쪽이 더 유리한지는 어떻게 판단하나요?",
    answer:
      "이 계산기는 비교 기간 동안의 월세 총액과 월세 보증금의 기회비용, 전세 보증금 중 대출분의 이자와 자기자금분의 기회비용, 이사비용과 중개수수료까지 합쳐 전세 총비용과 월세 총비용을 나란히 보여줍니다. 전세대출 금리가 예금·투자 수익률보다 높다면 대출 비율이 클수록 전세의 장점이 줄어듭니다. 총비용과 별개로 월 현금흐름 부담도 함께 읽는 것이 좋습니다.",
  },
  {
    question: "기준금리를 직접 바꿔도 되나요?",
    answer:
      "가능합니다. 화면의 기준금리 입력을 수정하면 법정 상한 계산도 함께 바뀝니다. 한국은행이 기준금리를 바꾸면 상한도 같은 폭으로 움직이므로, 계약 전에 한국은행 홈페이지에서 최신 기준금리를 확인해 넣으세요.",
  },
  {
    question: "이 계산기 결과를 계약 근거로 바로 써도 되나요?",
    answer:
      "아닙니다. 이 페이지는 참고용 계산기이며 실제 계약은 지역, 주택 유형, 갱신 여부, 개별 특약에 따라 달라질 수 있습니다. 중요한 의사결정 전에는 공식 법령과 상담 창구를 함께 확인해야 합니다.",
  },
];

export const JWC_RELATED_LINKS: JWCRelatedLink[] = [
  { href: "/tools/home-purchase-fund/", label: "내집마련 자금 계산기" },
  { href: "/reports/seoul-housing-2016-vs-2026/", label: "서울 주거비 2016 vs 2026 리포트" },
  { href: "/reports/seoul-apartment-jeonse-report/", label: "서울 아파트 전세 리포트" },
  { href: "/tools/national-pension-calculator/", label: "국민연금 예상수령액 계산기" },
];

export const JWC_NEXT_CONTENT = {
  eyebrow: "다음 계산 흐름",
  title: "주거 판단 다음에 같이 보면 좋은 계산기",
  desc: "전월세 비교만으로 의사결정이 끝나지 않는 경우가 많아서, 대출·주거비 흐름까지 이어서 볼 수 있게 묶었습니다.",
  href: "/tools/home-purchase-fund/",
  cta: "내집마련 자금 계산기 보기",
  badges: ["주거 판단", "총비용 비교", "현금흐름"],
  sub: [
    {
      href: "/reports/seoul-apartment-jeonse-report/",
      title: "서울 아파트 전세 리포트",
      desc: "전세 시장 흐름을 같이 보면 현재 제안이 어느 정도 수준인지 감을 잡기 좋습니다.",
      badges: ["부동산 리포트"],
    },
    {
      href: "/reports/seoul-housing-2016-vs-2026/",
      title: "서울 주거비 10년 비교",
      desc: "월세와 전세 부담이 장기적으로 어떻게 바뀌었는지 큰 흐름으로 확인할 수 있습니다.",
      badges: ["장기 비교"],
    },
    {
      href: "/tools/jeonse-vs-wolse-calculator/",
      title: "전세 vs 월세 손익 계산기",
      desc: "새로 집을 구하는 중이라면 관리비와 대출이자까지 넣어 어느 쪽이 덜 드는지 비교하세요.",
      badges: ["총비용 비교"],
    },
  ],
};

export const JWC_SOURCE_LINKS = [
  {
    href: "https://www.law.go.kr/법령/주택임대차보호법",
    source: "국가법령정보센터",
    title: "주택임대차보호법",
    desc: "전월세 전환 관련 법령 원문과 최신 개정 여부를 확인할 때 참고할 수 있습니다.",
  },
  {
    href: "https://www.bok.or.kr/portal/singl/baseRate/list.do?dataSeCd=01&menuNo=200643",
    source: "한국은행",
    title: "한국은행 기준금리 추이",
    desc: "법정 상한 계산에 사용하는 기준금리 최신 값을 확인하는 용도입니다.",
  },
  {
    href: "https://adrhome.reb.or.kr/adrhome/reb/transfer/transferCalculatorForm.do?Key=10404000000002022101900",
    source: "한국부동산원 · LH 임대차분쟁조정위원회",
    title: "전월세전환 계산",
    desc: "공식 계산 화면과 함께 비교해보면 입력 구조와 결과 차이를 점검하기 좋습니다.",
  },
];
