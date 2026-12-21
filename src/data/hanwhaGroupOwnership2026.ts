import type {
  GroupCompany,
  OwnershipFact,
  ListedAffiliateRow,
  GroupOwnershipMeta,
  GroupOwnershipFaqItem,
} from "./groupOwnershipTypes";

const SPLIT_SOURCE = {
  sourceLabel: "이코노미스트, 한화그룹 경영 승계와 계열 분리 (2026-08-07)",
  sourceUrl: "https://economist.co.kr/article/view/ecn202608070032",
};
const TENDER_SOURCE = {
  sourceLabel: "비즈니스포스트, 한화M&S 2차 공개매수 결과 (2026-12-02)",
  sourceUrl: "https://www.businesspost.co.kr/BP?command=article_view&num=453531",
};

export const HANWHA_META: GroupOwnershipMeta = {
  groupId: "hanwha",
  groupName: "한화",
  isLegalHoldingCompany: false,
  holdingCompanyNote:
    "법적 지주회사 아님 — ㈜한화는 그룹 지배구조의 핵심 회사이지만 공정거래법상 지주회사로 신고·관리되는 법적 지주회사는 아닙니다. 따라서 일반지주회사에 적용되는 금융·보험회사 주식 보유 제한 구조와는 다르게 봐야 합니다.",
  affiliateCount: 116,
  affiliateCountBaseDate: "2026-05-01",
  affiliateCountConfidence: "MEDIUM",
  listedAffiliateCount: 12,
  fairTradeRank: 5,
  updatedAt: "2026-12-21",
  dataSourceNotice:
    "㈜한화는 2026년 8월 1일 인적분할로 ㈜한화와 한화머시너리앤서비스홀딩스(한화M&S)로 나뉘었습니다. 두 회사의 주주 지분은 분할 이후 보도 기준이고, ㈜한화가 보유한 자회사 지분율은 2026년 초 자료라 이후 변동이 있을 수 있습니다.",
};

// 지분 연결도(OwnershipTree)용 노드 — 2026-08-01 인적분할 이후 구조
export const HANWHA_TREE_NODES: GroupCompany[] = [
  {
    id: "owner",
    name: "김동관·김동원·김동선",
    listed: false,
    sector: "NON_FINANCIAL",
    role: "OWNER_FAMILY",
    primaryParentId: null,
    primaryRatePercent: null,
  },
  {
    id: "hanwha-energy",
    name: "한화에너지",
    listed: false,
    sector: "NON_FINANCIAL",
    role: "CORE_COMPANY",
    primaryParentId: "owner",
    primaryRatePercent: 80,
  },
  {
    id: "hanwha-corp",
    name: "㈜한화",
    stockCode: "000880",
    listed: true,
    market: "KOSPI",
    sector: "NON_FINANCIAL",
    role: "CORE_COMPANY",
    primaryParentId: "hanwha-energy",
    primaryRatePercent: 23.55,
    secondaryStakes: [{ holderName: "김승연", ratePercent: 12.04 }],
  },
  {
    id: "hanwha-aerospace",
    name: "한화에어로스페이스",
    stockCode: "012450",
    listed: true,
    market: "KOSPI",
    sector: "NON_FINANCIAL",
    role: "AFFILIATE",
    primaryParentId: "hanwha-corp",
    primaryRatePercent: 32.18,
  },
  {
    id: "hanwha-systems",
    name: "한화시스템",
    stockCode: "272210",
    listed: true,
    market: "KOSPI",
    sector: "NON_FINANCIAL",
    role: "AFFILIATE",
    primaryParentId: "hanwha-aerospace",
    primaryRatePercent: 59.54,
  },
  {
    id: "hanwha-ocean",
    name: "한화오션",
    stockCode: "042660",
    listed: true,
    market: "KOSPI",
    sector: "NON_FINANCIAL",
    role: "AFFILIATE",
    primaryParentId: "hanwha-aerospace",
    primaryRatePercent: 25.61,
    secondaryStakes: [{ holderName: "한화시스템", ratePercent: 7.03 }],
  },
  {
    id: "hanwha-solutions",
    name: "한화솔루션",
    stockCode: "009830",
    listed: true,
    market: "KOSPI",
    sector: "NON_FINANCIAL",
    role: "AFFILIATE",
    primaryParentId: "hanwha-corp",
    primaryRatePercent: 36.7,
  },
  {
    id: "hanwha-life",
    name: "한화생명보험",
    stockCode: "088350",
    listed: true,
    market: "KOSPI",
    sector: "FINANCIAL",
    role: "AFFILIATE",
    primaryParentId: "hanwha-corp",
    primaryRatePercent: 43.2,
  },
  {
    id: "owner-dongseon",
    name: "김동선",
    listed: false,
    sector: "NON_FINANCIAL",
    role: "OWNER_FAMILY",
    primaryParentId: null,
    primaryRatePercent: null,
  },
  {
    id: "hanwha-ms",
    name: "한화M&S",
    stockCode: "0220W0",
    listed: true,
    market: "KOSPI",
    sector: "NON_FINANCIAL",
    role: "CORE_COMPANY",
    primaryParentId: "owner-dongseon",
    primaryRatePercent: 35.43,
    secondaryStakes: [{ holderName: "한화에너지", ratePercent: 23.95 }],
  },
  {
    id: "hanwha-vision",
    name: "한화비전",
    stockCode: "489790",
    listed: true,
    market: "KOSPI",
    sector: "NON_FINANCIAL",
    role: "AFFILIATE",
    primaryParentId: "hanwha-ms",
    primaryRatePercent: 34.0,
  },
];

export const HANWHA_KPI_CARDS = [
  { label: "분할 상태", value: "2026-08-01 완료", note: "㈜한화와 한화M&S로 분리, 8월 25일 두 회사 주식 거래 시작" },
  { label: "분할비율", value: "75.63533 : 24.36467", note: "존속 ㈜한화 : 신설 한화M&S" },
  { label: "㈜한화 최대주주", value: "한화에너지 23.55%", note: "한화에너지는 김동관이 50%를 가진 비상장사" },
  { label: "한화M&S 최대주주", value: "김동선 35.43%", note: "10~11월 두 차례 공개매수로 5.81%에서 상승" },
];

export const HANWHA_SPLIT_SCHEDULE = [
  { date: "2026-01-14", event: "이사회 의결", meaning: "㈜한화 인적분할 추진 공식화" },
  { date: "2026-07-15", event: "임시주주총회 승인", meaning: "의결권 행사 주식 기준 99.95% 찬성" },
  { date: "2026-08-01", event: "분할 완료", meaning: "존속 ㈜한화와 신설 한화M&S로 분리" },
  { date: "2026-08-25", event: "변경상장·재상장", meaning: "거래 첫날 장중 ㈜한화는 약 25% 오르고 한화M&S는 상한가 기록" },
  { date: "2026-10-12~11-02", event: "김동선 1차 공개매수", meaning: "김동관·김동원도 보유분을 넘겨 한화M&S 지분이 5.81%에서 32.99%로 상승" },
  { date: "2026-11-09~11-30", event: "김동선 2차 공개매수", meaning: "한화M&S 지분 35.43% 확보. 목표 338만 주 중 약 205만 주 매수" },
];

export const HANWHA_SHARE_ALLOCATION_EXAMPLES = [
  { ownedShares: 10, survivingShares: 7.56, newCompanyShares: 2.44 },
  { ownedShares: 100, survivingShares: 75.64, newCompanyShares: 24.36 },
  { ownedShares: 1000, survivingShares: 756.35, newCompanyShares: 243.65 },
];

export const HANWHA_TWO_COMPANY_COMPARISON = [
  { label: "주요 사업", corp: "방산, 조선·해양, 에너지, 금융, 건설", ms: "기계·로봇·반도체 장비, 유통, 호텔·레저, 식음료" },
  { label: "주요 계열사", corp: "한화에어로스페이스, 한화오션, 한화솔루션, 한화생명보험", ms: "한화비전, 한화모멘텀, 한화로보틱스, 한화갤러리아, 한화호텔앤드리조트, 아워홈" },
  { label: "한화에너지", corp: "23.55%", ms: "23.95%" },
  { label: "김승연", corp: "12.04%", ms: "12.24%" },
  { label: "김동관", corp: "11.27% (양도제한조건부주식 포함)", ms: "2.55%" },
  { label: "김동원", corp: "5.71%", ms: "1.81%" },
  { label: "김동선", corp: "5.79%", ms: "35.43%" },
  { label: "기준", corp: "2026년 8월 보도", ms: "2026년 12월 2일 보도, 보통주" },
];

export const HANWHA_ENERGY_CONNECTIONS = [
  { owner: "김동관", energyStake: "50%", corpVia: "약 11.78%", msVia: "약 11.98%" },
  { owner: "김동원", energyStake: "20%", corpVia: "약 4.71%", msVia: "약 4.79%" },
  { owner: "김동선", energyStake: "10%", corpVia: "약 2.36%", msVia: "약 2.40%" },
];

export const HANWHA_BROTHER_BUSINESS_AXES = [
  {
    person: "김동관",
    axis: "방산·우주·조선·에너지",
    companies: "한화에어로스페이스, 한화오션, 한화솔루션",
    interpretation: "㈜한화에 남은 주력 사업을 맡습니다.",
  },
  {
    person: "김동원",
    axis: "금융",
    companies: "한화생명보험, 금융 계열",
    interpretation: "금융 계열은 분할 이후에도 ㈜한화 쪽에 남아 있습니다.",
  },
  {
    person: "김동선",
    axis: "유통·호텔·레저·로봇·장비",
    companies: "한화M&S, 한화갤러리아, 한화호텔앤드리조트, 한화비전",
    interpretation: "공개매수로 한화M&S 최대주주가 됐습니다. 다만 한화에너지와 김승연 회장 지분이 남아 있어 계열분리가 끝난 것은 아닙니다.",
  },
];

export const HANWHA_SPLIT_IMPACT_ROWS = [
  { stock: "㈜한화", upside: "방산·조선·에너지·금융으로 사업이 단순해짐", risk: "자회사 가치가 한화에어로스페이스 한 곳에 크게 쏠려 있음" },
  { stock: "한화M&S", upside: "로봇·반도체 장비·유통·레저를 별도 상장사로 평가", risk: "최대주주 측 지분이 높아 시장에서 거래되는 주식이 적음" },
  { stock: "한화에어로스페이스", upside: "방산·조선·우주 축 집중도 상승", risk: "분할이 직접 실적 개선을 보장하지는 않음" },
  { stock: "한화오션", upside: "방산·조선 시너지 기대", risk: "대규모 투자, 수주·원가, 재무 부담에 민감" },
  { stock: "한화생명보험", upside: "금융 축 역할이 명확해질 가능성", risk: "금리·보험손익·금융 규제 변수" },
  { stock: "한화갤러리아", upside: "한화M&S 안에서 유통 사업 가치 부각", risk: "소비 경기와 유통 수익성 변동" },
];

export const HANWHA_HOLDING_COMPANY_COMPARISON = [
  { label: "공정거래법상 신고", legalHolding: "지주회사로 신고·관리", hanwha: "법적 지주회사 아님" },
  { label: "주요 기능", legalHolding: "자회사 지분 보유·관리 중심", hanwha: "자체 사업과 계열 지분 보유를 함께 수행" },
  { label: "금융회사 주식 보유", legalHolding: "일반지주회사에는 제한 구조 적용", hanwha: "동일한 지주회사 규제 구조로 단정하기 어려움" },
  { label: "투자자 해석", legalHolding: "지주회사 할인·NAV 관점", hanwha: "사업회사 가치와 지분가치를 함께 봐야 함" },
];

export const HANWHA_OWNERSHIP_FACTS: OwnershipFact[] = [
  { label: "한화에너지 → ㈜한화", ratePercent: 23.55, baseDate: "2026년 8월 보도", ...SPLIT_SOURCE, confidence: "MEDIUM" },
  { label: "김승연 → ㈜한화 (개인)", ratePercent: 12.04, baseDate: "2026년 8월 보도", ...SPLIT_SOURCE, confidence: "MEDIUM" },
  { label: "김동관 → ㈜한화 (양도제한조건부주식 포함)", ratePercent: 11.27, baseDate: "2026년 8월 보도", ...SPLIT_SOURCE, confidence: "MEDIUM" },
  { label: "김동선 → ㈜한화 (개인)", ratePercent: 5.79, baseDate: "2026년 8월 보도", ...SPLIT_SOURCE, confidence: "MEDIUM" },
  { label: "김동원 → ㈜한화 (개인)", ratePercent: 5.71, baseDate: "2026년 8월 보도", ...SPLIT_SOURCE, confidence: "MEDIUM" },
  { label: "김동관 → 한화에너지", ratePercent: 50, baseDate: "2026년 8월 보도", ...SPLIT_SOURCE, confidence: "MEDIUM" },
  { label: "김동선 → 한화M&S (개인, 보통주)", ratePercent: 35.43, baseDate: "2026-12-02", ...TENDER_SOURCE, confidence: "MEDIUM" },
  { label: "한화에너지 → 한화M&S (보통주)", ratePercent: 23.95, baseDate: "2026-12-02", ...TENDER_SOURCE, confidence: "MEDIUM" },
  { label: "김승연 → 한화M&S (개인, 보통주)", ratePercent: 12.24, baseDate: "2026-12-02", ...TENDER_SOURCE, confidence: "MEDIUM" },
  { label: "김동선 외 특수관계인 → 한화M&S (합산, 보통주)", ratePercent: 77.96, baseDate: "2026-12-02", ...TENDER_SOURCE, confidence: "MEDIUM" },
  {
    label: "㈜한화 → 한화에어로스페이스",
    ratePercent: 32.18,
    baseDate: "2026년 초",
    sourceLabel: "㈜한화 IR 지배지분구조도",
    sourceUrl: "https://www.hanwhacorp.co.kr/hanwha/investment/share_structure.jsp",
    confidence: "MEDIUM",
  },
  {
    label: "㈜한화 → 한화솔루션",
    ratePercent: 36.7,
    baseDate: "2026년 초",
    sourceLabel: "㈜한화 IR 지배지분구조도",
    sourceUrl: "https://www.hanwhacorp.co.kr/hanwha/investment/share_structure.jsp",
    confidence: "MEDIUM",
  },
  {
    label: "㈜한화 → 한화생명보험",
    ratePercent: 43.2,
    baseDate: "2026년 초",
    sourceLabel: "㈜한화 IR 지배지분구조도",
    sourceUrl: "https://www.hanwhacorp.co.kr/hanwha/investment/share_structure.jsp",
    confidence: "MEDIUM",
  },
  {
    label: "㈜한화 → 한화비전 (분할 때 한화M&S로 이전)",
    ratePercent: 34.0,
    baseDate: "2026년 초, 분할 전",
    sourceLabel: "㈜한화 IR 지배지분구조도",
    sourceUrl: "https://www.hanwhacorp.co.kr/hanwha/investment/share_structure.jsp",
    confidence: "LOW",
  },
  {
    label: "한화에어로스페이스 → 한화시스템",
    ratePercent: 59.54,
    baseDate: "2026년",
    sourceLabel: "디지털투데이, 한화시스템 지분 관련 보도",
    sourceUrl: "https://www.digitaltoday.co.kr/news/articleView.html?idxno=649795",
    confidence: "MEDIUM",
  },
  {
    label: "한화에어로스페이스 → 한화오션 (단독)",
    ratePercent: 25.61,
    baseDate: "2026-04-08",
    sourceLabel: "네이트뉴스, 한화오션 최대주주 보도",
    sourceUrl: "https://news.nate.com/view/20260408n35383",
    confidence: "MEDIUM",
  },
  {
    label: "한화에어로스페이스+특수관계인 → 한화오션 (합산)",
    ratePercent: 60.42,
    baseDate: "2026-04-08",
    sourceLabel: "네이트뉴스, 한화오션 최대주주 보도",
    sourceUrl: "https://news.nate.com/view/20260408n35383",
    confidence: "MEDIUM",
  },
  {
    label: "한화시스템 → 한화오션",
    ratePercent: 7.03,
    baseDate: "2026년 3월",
    sourceLabel: "네이트뉴스, 한화오션 최대주주 보도",
    sourceUrl: "https://news.nate.com/view/20260408n35383",
    confidence: "MEDIUM",
  },
];

export const HANWHA_LISTED_AFFILIATES: ListedAffiliateRow[] = [
  { name: "㈜한화", stockCode: "000880", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화머시너리앤서비스홀딩스", stockCode: "0220W0", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화에어로스페이스", stockCode: "012450", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화오션", stockCode: "042660", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화시스템", stockCode: "272210", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화솔루션", stockCode: "009830", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화엔진", stockCode: "082740", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화비전", stockCode: "489790", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화갤러리아", stockCode: "452260", market: "KOSPI", sector: "NON_FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화생명보험", stockCode: "088350", market: "KOSPI", sector: "FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화손해보험", stockCode: "000370", market: "KOSPI", sector: "FINANCIAL", stockCodeConfidence: "HIGH" },
  { name: "한화투자증권", stockCode: "003530", market: "KOSPI", sector: "FINANCIAL", stockCodeConfidence: "HIGH" },
];

export const HANWHA_FAQ: GroupOwnershipFaqItem[] = [
  {
    question: "2026년 한화 인적분할로 무엇이 바뀌었나요?",
    answer:
      "2026년 8월 1일 ㈜한화가 두 회사로 나뉘었습니다. ㈜한화에는 방산·조선·에너지·금융이 남고, 새로 생긴 한화머시너리앤서비스홀딩스(한화M&S)가 기계·로봇·반도체 장비·유통·호텔·레저를 맡습니다. 분할비율은 0.7563533 대 0.2436467이고, 두 회사 주식은 8월 25일부터 거래되고 있습니다.",
  },
  {
    question: "기존 ㈜한화 주주는 신설법인 주식도 받았나요?",
    answer:
      "네. 인적분할이라 기준일에 ㈜한화 주식을 가진 주주는 분할비율에 따라 두 회사 주식을 나눠 받았습니다. 100주라면 ㈜한화 약 75.64주, 한화M&S 약 24.36주이고 1주 미만은 단주로 처리됩니다.",
  },
  {
    question: "김승연 회장과 아들 3형제 중 누가 더 많은 지분을 가지고 있나요?",
    answer:
      "㈜한화는 3형제 개인 지분을 더하면 약 22.8%로 김승연 회장 12.04%보다 많습니다. 여기에 3형제가 80%를 가진 한화에너지가 ㈜한화 23.55%를 따로 보유합니다. 한화M&S는 김동선이 35.43%로 최대주주입니다.",
  },
  {
    question: "한화그룹 계열분리는 끝난 건가요?",
    answer:
      "아직입니다. 김동선이 한화M&S 최대주주가 됐지만 한화에너지 23.95%와 김승연 회장 12.24% 지분이 남아 있고, 김동선도 ㈜한화 지분을 갖고 있습니다. 형제 간 지분 정리가 더 필요하다는 보도가 많으며 일정은 공시된 것이 없습니다.",
  },
  {
    question: "한화오션의 최대주주는 누구인가요?",
    answer:
      "한화에어로스페이스입니다. 단독 지분은 25.61%이지만, 한화시스템이 보유한 7.03%를 포함한 특수관계인 합산 지분은 60.42%입니다.",
  },
  {
    question: "한화에너지가 왜 중요하게 보이나요?",
    answer:
      "비상장사인 한화에너지가 ㈜한화와 한화M&S 지분을 모두 20% 넘게 보유하고, 그 한화에너지를 3형제가 80% 갖고 있기 때문입니다. 간접 연결값은 경제적 노출을 단순 계산한 값이며 의결권이 개인에게 곧바로 귀속된다는 뜻은 아닙니다.",
  },
];

export const HANWHA_INTRO = [
  "한화그룹은 2026년에 지배구조가 가장 크게 바뀐 그룹입니다. 8월 1일 ㈜한화가 인적분할돼 방산·조선·에너지·금융은 ㈜한화에 남고, 기계·로봇·반도체 장비·유통·호텔·레저는 한화머시너리앤서비스홀딩스(한화M&S)로 옮겨 갔습니다.",
  "분할 직후에는 두 회사 주주 구성이 같았지만, 김동선이 10~11월 두 차례 공개매수로 한화M&S 지분을 5.81%에서 35.43%로 늘려 최대주주가 됐습니다. ㈜한화는 비상장사 한화에너지가 23.55%로 최대주주이고, 한화에너지는 김동관이 50%를 가지고 있습니다.",
];

export const HANWHA_CRITERIA = [
  "분할 전후 지분율은 분모가 달라 그대로 비교할 수 없습니다. 분할 전 수치(한화에너지 22.16%, 김승연 11.33% 등)는 표에서 뺐습니다.",
  "한화M&S 지분율은 보통주 기준입니다. 우선주까지 포함하면 특수관계인 합산은 64.84%입니다.",
  "계열사 수 116개는 2026년 5월 1일 기준이라 8월에 생긴 한화M&S가 들어 있지 않습니다. 상장사 12개에는 포함했습니다.",
];
