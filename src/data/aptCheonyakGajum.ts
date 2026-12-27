export interface CyGInput {
  homelessYears: number;
  dependentsCount: number;
  subscriptionYears: number;
  subscriptionMonths: number;
  /** 배우자 청약통장으로 더하는 점수(0~3) */
  spousePoints: number;
  under30Single: boolean;
  isHouseholder: boolean;
}

export interface CyGResult {
  totalScore: number;
  homelessScore: number;
  dependentsScore: number;
  subscriptionScore: number;
  scoreLevel: "low" | "mid" | "high" | "top";
  regionLevel: CyGRegionLevel;
  strategyMessages: string[];
}

export interface CyGRegionLevel {
  seoul: string;
  metro: string;
  local: string;
}

export interface CyGRegionRefLine {
  id: string;
  label: string;
  minScore: number;
  maxScore: number;
  note: string;
}

export interface CyGFaqItem {
  question: string;
  answer: string;
}

export interface CyGRelatedLink {
  href: string;
  label: string;
}

export interface CyGNextContent {
  eyebrow: string;
  title: string;
  desc: string;
  href: string;
  cta: string;
  badges: string[];
  sub: {
    href: string;
    title: string;
    desc: string;
    badges: string[];
  }[];
}

export const CYG_PAGE_META = {
  title: "청약 가점 계산기 2026 | 84점 만점 내 점수 바로 계산",
  description:
    "무주택기간, 부양가족 수, 청약통장 가입기간을 입력하면 84점 만점 청약 가점을 바로 계산합니다. 배우자 통장 최대 3점 합산과 2027년 11월 부양가족 기준 변경 안내 포함.",
  eyebrow: "청약 가점 계산",
  heroTitle: "아파트 청약 가점 계산기",
  heroDescription:
    "무주택기간, 부양가족 수, 본인과 배우자의 청약통장 가입기간을 넣으면 84점 만점 기준 내 가점이 바로 나옵니다.",
};

export const CYG_DEFAULT_INPUT: CyGInput = {
  homelessYears: 5,
  dependentsCount: 2,
  subscriptionYears: 5,
  subscriptionMonths: 0,
  spousePoints: 0,
  under30Single: false,
  isHouseholder: true,
};

export const CYG_REGION_REF_LINES: CyGRegionRefLine[] = [
  {
    id: "seoul-popular",
    label: "서울 인기 단지",
    minScore: 60,
    maxScore: 84,
    note: "강남·마포·용산 등 핵심 입지, 경쟁이 매우 높음",
  },
  {
    id: "seoul-standard",
    label: "서울 일반 단지",
    minScore: 50,
    maxScore: 65,
    note: "서울 외곽·비인기 타입 포함, 분양 조건에 따라 상이",
  },
  {
    id: "metro",
    label: "수도권 (경기·인천)",
    minScore: 40,
    maxScore: 55,
    note: "택지지구·신도시 포함, 단지별 편차 큼",
  },
  {
    id: "local",
    label: "지방 광역시",
    minScore: 25,
    maxScore: 45,
    note: "대전·대구·부산 등, 일부 단지는 더 낮을 수 있음",
  },
];

export const CYG_FAQ: CyGFaqItem[] = [
  {
    question: "청약 가점은 몇 점 만점인가요?",
    answer:
      "민영주택 일반공급 가점제 기준 총점은 84점이며, 무주택기간 32점·부양가족수 35점·청약통장 가입기간 17점으로 구성됩니다.",
  },
  {
    question: "부양가족은 누구까지 인정되나요?",
    answer:
      "배우자, 부모·조부모, 미혼 자녀입니다. 부모·조부모는 신청자가 세대주이고 최근 3년 이상 계속 같은 등본에 있으며, 부모 두 분 모두 집이 없어야 합니다. 만 30세 이상 미혼 자녀는 최근 1년 이상 계속 같은 등본에 있어야 하고, 2027년 11월 25일 이후 나오는 모집공고부터는 3년으로 늘어납니다.",
  },
  {
    question: "내 점수로 당첨 가능한 지역을 알 수 있나요?",
    answer:
      "참고 수준으로만 확인할 수 있습니다. 실제 당첨선은 단지, 공급유형, 지역 수요, 경쟁률에 따라 크게 달라집니다. 이 계산기의 지역 참고선은 편집팀 추정값이며, 단지별 실제 사례는 서울 청약 커트라인 리포트에서 볼 수 있습니다.",
  },
  {
    question: "세대주가 아니면 청약 가점이 낮아지나요?",
    answer:
      "세대주라고 점수를 더 주지는 않습니다. 다만 부모·조부모는 신청자가 모집공고일에 세대주일 때만 부양가족으로 인정되므로, 세대원이면 한 명당 5점이 빠질 수 있습니다. 세대주 요건이 붙는 공급유형도 있으니 모집공고문의 신청 자격을 함께 확인하세요.",
  },
  {
    question: "무주택기간 점수는 어떻게 올라가나요?",
    answer:
      "만 30세가 된 날부터 세고, 그 전에 혼인했다면 혼인신고일부터 셉니다. 1년 미만은 2점이고 1년이 지날 때마다 2점씩 올라 15년 이상이면 32점입니다. 만 30세 미만 미혼은 0점입니다. 본인이나 배우자가 집을 가진 적이 있으면 처분해 무주택자가 된 날부터 다시 셉니다.",
  },
  {
    question: "청약통장 가입기간 점수도 시간이 지나면 오르나요?",
    answer:
      "네. 6개월 미만은 1점, 6개월 이상 1년 미만은 2점, 1년 이상 2년 미만은 3점이고 그 뒤 1년마다 1점씩 올라 15년 이상이면 17점입니다. 통장 종류나 금액, 명의를 바꿨어도 처음 가입한 날부터 셉니다.",
  },
  {
    question: "배우자 청약통장도 점수에 들어가나요?",
    answer:
      "네. 배우자 가입기간의 절반을 점수표에 넣어 최대 3점까지 더할 수 있습니다. 배우자가 1년 미만 가입했으면 1점, 1년 이상 2년 미만이면 2점, 2년 이상이면 3점입니다. 본인 점수와 더해 17점을 넘을 수는 없습니다.",
  },
];

export const CYG_SOURCES = [
  { href: "https://www.law.go.kr/법령/주택공급에관한규칙", label: "주택공급에 관한 규칙 별표 1 가점제 점수 (국가법령정보센터)" },
  { href: "https://www.applyhome.co.kr/", label: "본인 인증 후 가점 확인과 청약 신청 (한국부동산원 청약홈)" },
];

export const CYG_RELATED_LINKS: CyGRelatedLink[] = [
  { href: "/tools/jeonwolse-conversion/", label: "전월세 전환율 계산기" },
  { href: "/tools/home-purchase-fund/", label: "내집마련 자금 계산기" },
  { href: "/reports/seoul-apartment-jeonse-report/", label: "서울 아파트 전월세 비율 리포트" },
];

export const CYG_NEXT_CONTENT: CyGNextContent = {
  eyebrow: "이어보기",
  title: "전월세 전환율 계산기",
  desc: "청약 전에 지금 살고 있는 전세·월세 조건이 합리적인지도 같이 확인해보세요.",
  href: "/tools/jeonwolse-conversion/",
  cta: "전월세 전환율 계산하기",
  badges: ["부동산", "전세·월세"],
  sub: [
    {
      href: "/tools/home-purchase-fund/",
      title: "내집마련 자금 계산기",
      desc: "LTV 기반 대출 가능액과 총 필요 현금을 계산합니다.",
      badges: ["부동산", "대출"],
    },
    {
      href: "/reports/seoul-apartment-jeonse-report/",
      title: "서울 아파트 전월세 비율 리포트",
      desc: "서울 구별 전세·월세 비율과 최근 추이를 확인합니다.",
      badges: ["리포트", "부동산"],
    },
  ],
};
