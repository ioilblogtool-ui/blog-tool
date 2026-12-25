// 내집마련 자금 계산기 — 데이터 파일
// 모든 수치는 추정값·참고용입니다. 실제 대출 조건은 반드시 금융기관에서 확인하세요.

import { REGIONS } from "../../public/scripts/home-loan-core.js";

export const PAGE_META = {
  title: "내집마련 자금 계산기 — 규제지역·토허제별 LTV·취득세 총비용",
  subtitle: "매매가와 지역 유형을 입력하면 LTV 기반 최대 대출 가능액, 취득세·중개보수 포함 총 필요 현금, 월 상환액을 바로 계산합니다.",
  methodology: "대출 규제·취득세율·중개보수 요율은 2026년 12월 기준입니다. 실제 대출 가능액은 DSR·소득 심사 결과에 따라 다를 수 있습니다.",
  caution: "이 계산기는 참고용 추정값을 제공합니다. 실제 대출·세금·비용은 금융기관 및 세무 전문가를 통해 반드시 확인하세요.",
  updatedAt: "2026년 12월 기준",
};

export type RegionType = keyof typeof REGIONS;
export type OwnershipType = "first" | "none" | "one" | "two_plus";

// 프리셋 4종
export const PRESETS = [
  {
    id: "seoul_premium",
    label: "🔴 서울 고가",
    price: 3000000000,
    regionType: "regulated" as RegionType,
    ownershipType: "none" as OwnershipType,
    cash: 1000000000,
    rate: 4.0,
    term: 30,
  },
  {
    id: "seoul_general",
    label: "🟠 서울 규제",
    price: 1500000000,
    regionType: "regulated" as RegionType,
    ownershipType: "none" as OwnershipType,
    cash: 500000000,
    rate: 4.0,
    term: 30,
  },
  {
    id: "seoul_mid",
    label: "🟡 서울 중저가",
    price: 1000000000,
    regionType: "regulated" as RegionType,
    ownershipType: "none" as OwnershipType,
    cash: 300000000,
    rate: 4.0,
    term: 30,
  },
  {
    id: "unregulated",
    label: "🟢 지방 비규제",
    price: 500000000,
    regionType: "local" as RegionType,
    ownershipType: "none" as OwnershipType,
    cash: 150000000,
    rate: 4.0,
    term: 30,
  },
];

// 제휴 상품 (쿠팡파트너스 — 이사 준비 용품)
export const AFFILIATE_PRODUCTS = [
  {
    tag: "필수템",
    title: "파페피 대용량 접이식 이사봉투 방수",
    desc: "이사 준비 첫 구매 수요 · 묶음 실속",
    url: "https://link.coupang.com/a/ebbCjw",
  },
  {
    tag: "필수템",
    title: "에어캡 롤 (뽁뽁이 50m)",
    desc: "깨지기 쉬운 물건 포장 필수",
    url: "https://link.coupang.com/a/ebbE7Q",
  },
  {
    tag: "입주 추천",
    title: "입주 사전점검 준비물 세트 키트",
    desc: "체크리스트 하자보수 방수 스티커",
    url: "https://link.coupang.com/a/ebbH1D",
  },
  {
    tag: "교체 추천",
    title: "스마트 도어락",
    desc: "입주 시 교체 니즈 높음",
    url: "https://link.coupang.com/a/ebbGur",
  },
];

export const PAGE_FAQ = [
  {
    question: "서울에서 10억 원 아파트를 사려면 현금이 얼마나 필요한가요?",
    answer: "무주택자라면 규제지역 LTV 40%로 4억 원까지 빌릴 수 있어 집값 6억 원에 취득세 3,300만 원과 중개보수 500만 원, 등기비를 더한 약 6억 3,900만 원이 필요합니다. 생애최초라면 LTV가 70%지만 총액 한도 6억 원에 걸려 약 4억 3,700만 원이 필요합니다.",
  },
  {
    question: "토허제(토지거래허가구역)란 무엇인가요?",
    answer: "규제지역 중 토지 거래 시 구청 허가가 필요한 구역입니다. 매수 전 허가가 필요하고 실거주 의무가 붙을 수 있어 갭투자 목적 매수는 제한될 수 있습니다.",
  },
  {
    question: "토허제 구역에서 대출이 더 어렵나요?",
    answer: "LTV만이 아니라 허가·실거주 요건까지 함께 확인해야 합니다. 실제 잔금대출 심사에서 실거주 계획 확인이 중요할 수 있으며, 실무에서는 대출 조건이 더 까다로울 수 있습니다.",
  },
  {
    question: "스트레스 DSR이 뭔가요?",
    answer: "대출 심사 때 실제 금리에 가산 금리를 더해 상환액을 계산하는 제도입니다. 2026년 12월 현재 수도권과 규제지역 주택담보대출은 3%p, 지방은 0.75%p(2027년 6월 30일까지)를 더합니다. 소득이 낮으면 LTV로 계산한 금액보다 실제 대출이 더 적을 수 있습니다.",
  },
  {
    question: "생애최초 주택 구입자는 LTV가 다른가요?",
    answer: "네. 생애최초 구입자는 규제지역에서도 LTV 70%가 적용되고 지방 비규제지역은 80%까지 가능합니다. 다만 수도권·규제지역은 집값 15억 원 이하 6억 원, 25억 원 이하 4억 원, 25억 원 초과 2억 원의 총액 한도가 함께 적용됩니다.",
  },
  {
    question: "취득세 중과란 무엇인가요?",
    answer: "집을 추가로 살 때 일반세율보다 높은 세율이 적용되는 것입니다. 규제지역에서 두 번째 집은 8%, 세 번째부터는 12%이고, 비규제지역은 세 번째 집부터 8%입니다. 지방교육세 0.4%가 더 붙습니다. 이사하느라 잠시 2주택이 되는 경우처럼 예외도 있습니다.",
  },
  {
    question: "부대비용은 얼마나 예상해야 하나요?",
    answer: "취득세, 중개보수, 등기비를 합치면 수천만 원 단위까지 커질 수 있습니다. 특히 고가 주택은 자기자본과 세금 비중이 매우 커집니다. 10억 기준으로 취득세+중개보수+등기비만 2,000만원 이상이 될 수 있습니다.",
  },
  {
    question: "중개보수 협의가 가능한가요?",
    answer: "법정 상한 요율 이하에서 협의 가능합니다. 이 계산기는 상한 요율 기준 추정값을 보여주며, 실제 계약 시 공인중개사와 협의를 통해 낮출 수 있습니다.",
  },
];

export const relatedLinks = [
  { href: "/tools/salary/",    label: "연봉 실수령액 계산기" },
  { href: "/tools/retirement/", label: "퇴직금 계산기" },
  { href: "/tools/household-income/", label: "가구 소득 계산기" },
];
