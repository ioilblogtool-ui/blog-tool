import { DISTRICT_IDS, SAP_PERIOD, formatEok, sapBudgetBands, sapDistricts } from "./seoulApartmentPrice2026";

/** 단위: 원. 서울 구별 실거래가 리포트와 같은 자료를 쓴다. */
export const seoulApartmentDistricts = sapDistricts.map((item) => ({
  district: item.name,
  price59: (item.m59.median ?? 0) * 10000,
  price84: (item.m84.median ?? 0) * 10000,
  jeonse: item.jeonse.average * 10000,
}));
export type SeoulApartmentDistrict = (typeof seoulApartmentDistricts)[number];

const highest = sapDistricts[0];
const lowest = sapDistricts[sapDistricts.length - 1];

export type AffordabilityTier = "buyable" | "stretch" | "jeonse-only" | "hard";
export type LtvAssumption = 60 | 70 | 80;

export interface DistrictMapShape {
  id: string;
  d: string;
  x: number;
  y: number;
}

export interface BudgetBand {
  budget: string;
  options: string;
  strategy: string;
}

export interface AffordabilityResult {
  districtId: string;
  districtName: string;
  price59: number;
  price84: number;
  jeonsePrice: number;
  tier: AffordabilityTier;
  gapManwon: number;
  gapLabel: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SHAA_META = {
  slug: "seoul-housing-affordability-map-2026",
  title: "내 연봉으로 서울 어디 살 수 있나 | 구별 PIR 지도 2026",
  seoTitle: "서울 집값 PIR 지도 2026 | 내 연봉으로 살 수 있는 구 확인",
  seoDescription:
    "연소득과 보유 현금을 입력하면 서울 25개 구 매매·전세 가능 여부를 지도로 바로 확인합니다. 구별 59㎡·84㎡ 실거래가, 전셋값, 예산대별 지역까지 한 번에 비교하세요.",
  description:
    "연소득과 보유 현금을 입력하면 서울 25개 구 중 84㎡ 가능, 59㎡ 가능, 전세만 가능, 진입 어려움 구간을 지도로 바로 보여주는 인터랙티브 리포트입니다.",
  updatedAt: SAP_PERIOD.asOf,
  dataNote:
    `구별 가격은 ${SAP_PERIOD.label} 서울부동산정보광장에 신고된 아파트 실거래의 중간값이고, 전셋값은 같은 기간 평균입니다. 대출 가능액은 LTV만 반영한 단순 추정이며, 실제 DSR, 신용도, 규제지역별 차등은 반영하지 않습니다.`,
};

export const SHAA_MAP_SHAPES: DistrictMapShape[] = [
  { id: "dobong", d: "M355 34 L455 38 L448 112 L365 116 L330 78 Z", x: 395, y: 77 },
  { id: "nowon", d: "M468 44 L580 62 L562 150 L458 128 L455 70 Z", x: 515, y: 102 },
  { id: "gangbuk", d: "M278 94 L358 86 L365 157 L288 174 L238 132 Z", x: 306, y: 134 },
  { id: "seongbuk", d: "M365 132 L466 136 L455 212 L352 210 L324 166 Z", x: 397, y: 174 },
  { id: "jungnang", d: "M468 146 L570 158 L610 220 L508 246 L452 214 Z", x: 531, y: 202 },
  { id: "eunpyeong", d: "M106 136 L232 108 L286 174 L246 248 L118 248 L64 198 Z", x: 170, y: 190 },
  { id: "seodaemun", d: "M132 260 L250 258 L300 318 L218 366 L112 326 Z", x: 210, y: 312 },
  { id: "jongno", d: "M262 236 L354 220 L422 272 L370 326 L292 318 L242 270 Z", x: 334, y: 273 },
  { id: "dongdaemun", d: "M426 236 L508 252 L522 336 L434 344 L372 326 Z", x: 458, y: 296 },
  { id: "gwangjin", d: "M524 292 L634 272 L686 350 L626 420 L530 384 Z", x: 604, y: 350 },
  { id: "mapo", d: "M48 330 L190 354 L224 438 L96 472 L34 420 Z", x: 126, y: 408 },
  { id: "jung", d: "M308 328 L380 334 L410 398 L326 420 L266 378 Z", x: 340, y: 376 },
  { id: "seongdong", d: "M416 350 L520 352 L536 430 L442 454 L396 400 Z", x: 469, y: 405 },
  { id: "yongsan", d: "M258 396 L370 430 L398 504 L282 526 L218 462 Z", x: 310, y: 466 },
  { id: "gangseo", d: "M20 448 L130 482 L130 590 L34 592 L4 520 Z", x: 70, y: 528 },
  { id: "yangcheon", d: "M146 456 L238 456 L258 548 L164 588 L118 520 Z", x: 186, y: 520 },
  { id: "guro", d: "M176 602 L278 558 L336 626 L298 704 L180 694 Z", x: 254, y: 640 },
  { id: "geumcheon", d: "M306 640 L396 622 L430 704 L370 764 L292 718 Z", x: 358, y: 690 },
  { id: "yeongdeungpo", d: "M236 438 L330 432 L338 534 L258 556 L212 506 Z", x: 276, y: 494 },
  { id: "dongjak", d: "M350 470 L446 466 L484 550 L410 620 L338 558 Z", x: 410, y: 542 },
  { id: "gwanak", d: "M408 628 L516 566 L596 646 L546 734 L434 724 Z", x: 504, y: 660 },
  { id: "seocho", d: "M496 462 L618 430 L672 522 L606 632 L500 560 Z", x: 584, y: 532 },
  { id: "gangnam", d: "M632 430 L742 388 L798 492 L710 596 L616 526 Z", x: 710, y: 492 },
  { id: "songpa", d: "M742 350 L852 326 L900 438 L810 520 L748 456 Z", x: 816, y: 428 },
  { id: "gangdong", d: "M812 240 L910 246 L936 338 L858 396 L792 330 Z", x: 860, y: 314 },
];

export const SHAA_DISTRICT_ID_BY_NAME = DISTRICT_IDS;

export const SHAA_DEFAULTS = {
  annualIncomeManwon: 6000,
  cashManwon: 30000,
  ltv: 70 as LtvAssumption,
  jeonseLoanRatio: 0.8,
};

export const SHAA_BUDGET_BANDS: BudgetBand[] = sapBudgetBands.map((band) => ({
  budget: band.budget,
  options: `84㎡: ${band.m84.join("·") || "없음"}`,
  strategy: `59㎡: ${band.m59.join("·") || "없음"}`,
}));

export const SHAA_FAQ: FaqItem[] = [
  {
    question: "이 지도의 매매 가능 등급은 어떻게 계산되나요?",
    answer:
      "보유 현금을 LTV(담보대출비율) 가정으로 나눠 최대 매매 가능 예산을 구합니다. 예를 들어 보유 현금 3억원, LTV 70% 가정이면 최대 매매 가능 예산은 3억 ÷ (1-0.7) = 약 10억원입니다. 이 예산이 그 구의 84㎡ 실거래 중간값 이상이면 '84㎡ 가능', 84㎡에는 못 미치지만 59㎡ 중간값 이상이면 '59㎡ 가능'으로 분류합니다.",
  },
  {
    question: "전세 가능 여부는 어떻게 계산하나요?",
    answer:
      "보유 현금에 전세대출로 추가 확보 가능한 금액(보유 현금의 80% 가정)을 더해 최대 전세 가능 예산을 구합니다. 이 예산이 해당 구의 평균 전셋값 이상이면 '전세 가능'으로 분류합니다.",
  },
  {
    question: "이 계산은 실제 대출 한도와 같은가요?",
    answer:
      "아닙니다. 실제 대출 한도는 LTV뿐 아니라 DSR(소득 대비 부채상환비율), 신용점수, 규제지역 여부, 보유 주택 수에 따라 크게 달라집니다. 이 리포트는 LTV만 반영한 단순 추정이며, 정확한 한도는 '부동산 매매 자금 계산기'나 은행 상담을 통해 확인해야 합니다.",
  },
  {
    question: "구별 가격은 어떤 기준인가요?",
    answer:
      `${SAP_PERIOD.label} 서울부동산정보광장에 신고된 아파트 매매의 중간값입니다. 전용 59㎡대와 84㎡대를 따로 계산했고 해제된 계약은 뺐습니다. 같은 구 안에서도 단지별 편차가 크기 때문에 이 값을 특정 단지의 확정 시세로 해석하면 안 됩니다.`,
  },
  {
    question: "LTV 가정을 바꾸면 결과가 많이 달라지나요?",
    answer:
      "네, LTV 60%에서 80%로 올리면 같은 보유 현금으로 매매 가능 예산이 크게 늘어납니다. 다만 LTV가 높을수록 매달 갚아야 하는 원리금 부담도 커지므로, 등급이 '84㎡ 가능'으로 나왔다고 해서 무리한 대출까지 권장하는 것은 아닙니다.",
  },
  {
    question: "지도에 표시되는 행정구역은 정확한가요?",
    answer:
      "아닙니다. 이 지도는 빠른 탐색을 위한 단순화 SVG로, 실제 행정 경계와 면적 비율과는 다릅니다. 정확한 경계는 국토교통부나 서울시 공식 지도를 참고해야 합니다.",
  },
];

export const SHAA_SEO_INTRO: string[] = [
  "서울 집값이 무섭다는 말은 이제 흔한 표현이 됐지만, 실제로 내 연봉과 보유 현금으로 서울 어디를 살 수 있는지를 구체적으로 따져보는 사람은 많지 않습니다. 이 리포트는 연소득과 보유 현금을 입력하면 서울 25개 구를 84㎡ 가능, 59㎡ 가능, 전세만 가능, 진입 어려움 네 단계로 나눠 지도에 바로 표시해주는 인터랙티브 콘텐츠입니다. 평균값만 보여주는 기존 통계와 달리, 입력값을 바꿀 때마다 지도 색이 즉시 바뀌기 때문에 내 상황을 기준으로 구별 격차를 체감할 수 있습니다.",
  "계산 방식은 단순합니다. 매매는 보유 현금을 LTV(담보대출비율) 가정으로 나눠 최대 매매 가능 예산을 구하고, 이 예산을 구별 84㎡·59㎡ 실거래 중간값과 비교합니다. 전세는 보유 현금에 전세대출로 추가 확보 가능한 금액을 더해 최대 전세 예산을 구하고, 구별 평균 전셋값과 비교합니다. 두 계산 모두 실제 DSR이나 규제지역별 차등을 반영하지 않은 단순 추정이므로, 결과는 '대략적인 방향'으로 읽는 것이 맞습니다.",
  `서울 25개 구의 84㎡ 실거래 중간값은 ${highest.name}가 ${formatEok(highest.m84.median ?? 0)} 원으로 가장 높고, ${lowest.name}가 ${formatEok(lowest.m84.median ?? 0)} 원으로 가장 낮습니다. 다만 같은 구 안에서도 신축과 구축, 역세권과 외곽의 가격 차이가 매우 크기 때문에 이 값을 특정 단지의 확정 시세처럼 받아들이면 안 됩니다. 이 리포트는 구별 비교의 출발점으로 활용하고, 실제 매물 확인은 국토교통부 실거래가 공개시스템이나 부동산 플랫폼에서 진행하는 것을 권장합니다.`,
  "전세와 매매를 같은 화면에서 토글로 전환할 수 있다는 점도 이 리포트의 특징입니다. 최근 서울에서는 전세 매물 자체가 줄고 전세가가 오르면서, 매매는 부담스럽고 전세도 만만치 않은 이중 부담 구조가 형성됐습니다. 이 리포트에서 매매 탭과 전세 탭을 번갈아 눌러보면, 내 예산으로 매매가 가능한 구와 전세만 가능한 구, 둘 다 어려운 구가 어떻게 갈리는지 한눈에 비교할 수 있습니다.",
  "이 리포트는 대출 상담이나 투자 추천이 아닙니다. 비교계산소의 다른 부동산 리포트와 동일하게, 공개된 시세 데이터를 기준으로 단순화한 비교 정보를 제공하는 데 목적이 있습니다. 정확한 대출 한도나 세금, 자금 계획은 '부동산 매매 자금 계산기'와 금융기관 상담을 통해 별도로 확인하는 것이 안전합니다.",
];

export const SHAA_SEO_CRITERIA: string[] = [
  "구별 가격은 서울부동산정보광장 아파트 실거래의 중간값, 전셋값은 평균입니다.",
  "매매 가능 예산은 보유 현금을 LTV 가정으로 나눈 단순 추정값이며, DSR·신용도·규제지역 차등은 반영하지 않습니다.",
  "전세 가능 예산은 보유 현금에 전세대출 가정 비율을 더한 단순 추정값입니다.",
  "지도 경계는 빠른 탐색용 단순화 SVG로 실제 행정 경계와 다릅니다.",
];

export const SHAA_TIER_LABELS: Record<AffordabilityTier, string> = {
  buyable: "84㎡ 가능",
  stretch: "59㎡ 가능",
  "jeonse-only": "전세만 가능",
  hard: "진입 어려움",
};

export const SHAA_RELATED_LINKS = [
  { href: "/reports/seoul-apartment-price-2026/", label: "서울 25개 구 아파트 실거래가", description: "84㎡ 가격 순위와 단지별 실거래가" },
  { href: "/reports/seoul-housing-2016-vs-2026/", label: "서울 집값 2016 vs 2026", description: "아파트 매매가·전셋값·월세의 10년 변화" },
  { href: "/reports/seoul-jeonwolse-ratio-2026/", label: "서울 전월세 비중 2026", description: "25개 구 전세·월세 비율 비교" },
  { href: "/reports/seoul-apartment-jeonse-report/", label: "서울 아파트 전세 2026", description: "평균 전셋값과 월세 비중, 전세대출 이자 비교" },
  { href: "/tools/home-purchase-fund/", label: "부동산 매매 자금 계산기", description: "정확한 대출 한도·취득세까지 포함한 자금 계산" },
];

export function normalizeDistrictId(districtName: string): string {
  return SHAA_DISTRICT_ID_BY_NAME[districtName] ?? "";
}

export function formatWonToEok(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "0원";
  const eok = value / 100000000;
  return `${eok >= 10 ? eok.toFixed(1) : eok.toFixed(2)}억원`;
}

export function calcMaxBuyBudgetManwon(cashManwon: number, ltv: LtvAssumption) {
  const safeCash = Math.max(cashManwon || 0, 0);
  return Math.round(safeCash / (1 - ltv / 100));
}

export function calcMaxJeonseBudgetManwon(cashManwon: number, jeonseLoanRatio: number) {
  const safeCash = Math.max(cashManwon || 0, 0);
  return Math.round(safeCash + safeCash * jeonseLoanRatio);
}

export function classifyDistrict(
  district: SeoulApartmentDistrict,
  maxBuyBudgetManwon: number,
  maxJeonseBudgetManwon: number,
): AffordabilityResult {
  const price59Manwon = district.price59 / 10000;
  const price84Manwon = district.price84 / 10000;
  const jeonsePriceManwon = district.jeonse / 10000;

  // 넓은 84㎡를 살 수 있는지 먼저 확인한다. (새 소형 단지가 많은 구는 59㎡가 더 비쌀 수도 있다)
  let tier: AffordabilityTier;
  if (maxBuyBudgetManwon >= price84Manwon) {
    tier = "buyable";
  } else if (maxBuyBudgetManwon >= price59Manwon) {
    tier = "stretch";
  } else if (maxJeonseBudgetManwon >= jeonsePriceManwon) {
    tier = "jeonse-only";
  } else {
    tier = "hard";
  }

  const referenceManwon = tier === "buyable" ? price84Manwon : price59Manwon;
  const gapManwon = tier === "buyable"
    ? maxBuyBudgetManwon - referenceManwon
    : referenceManwon - maxBuyBudgetManwon;

  const gapLabel = tier === "buyable"
    ? `예산 여유 약 ${formatWonToEok(gapManwon * 10000)}`
    : `예산 부족 약 ${formatWonToEok(gapManwon * 10000)}`;

  return {
    districtId: normalizeDistrictId(district.district),
    districtName: district.district,
    price59: district.price59,
    price84: district.price84,
    jeonsePrice: jeonsePriceManwon * 10000,
    tier,
    gapManwon: gapManwon * 10000,
    gapLabel,
  };
}

export function classifyAllDistricts(
  cashManwon: number,
  ltv: LtvAssumption,
  jeonseLoanRatio: number = SHAA_DEFAULTS.jeonseLoanRatio,
): AffordabilityResult[] {
  const maxBuy = calcMaxBuyBudgetManwon(cashManwon, ltv);
  const maxJeonse = calcMaxJeonseBudgetManwon(cashManwon, jeonseLoanRatio);
  return seoulApartmentDistricts.map((district) => classifyDistrict(district, maxBuy, maxJeonse));
}

export function getTierSummary(results: AffordabilityResult[]) {
  return {
    buyable: results.filter((r) => r.tier === "buyable").length,
    stretch: results.filter((r) => r.tier === "stretch").length,
    jeonseOnly: results.filter((r) => r.tier === "jeonse-only").length,
    hard: results.filter((r) => r.tier === "hard").length,
  };
}
