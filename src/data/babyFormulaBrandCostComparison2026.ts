import { MONTHLY_USAGE_RANGES } from "./formulaCost.ts";

export const BFC_META = {
  slug: "baby-formula-brand-cost-comparison-2026",
  seoTitle: "분유 가격 비교표 2026 | 100g 단가·등급표 한눈에 비교",
  description:
    "앱솔루트 명작·임페리얼·아이엠마더·압타밀 등 분유 10종의 100g 단가와 돌까지 드는 총비용을 한눈에 비교. 2026년 12월 판매가 기준, 가격대별 분류표와 월령별 한 달 비용 포함.",
  updatedAt: "2026-12-27",
};

export interface FormulaProduct {
  id: string;
  name: string;
  kind: string;
  canGrams: number;
  /** 다나와 대표 상품 카드의 1단계 3캔 묶음 가격. 2026-12-27 확인 */
  packPrice: number;
  keyword: string;
}

const PACK = 3;

export const FORMULA_PRODUCTS: FormulaProduct[] = [
  { id: "imperial", name: "임페리얼드림 XO 골드", kind: "국내", canGrams: 800, packPrice: 62_820, keyword: "임페리얼드림XO 1단계 800g" },
  { id: "absolute", name: "앱솔루트 명작 2FL", kind: "국내", canGrams: 800, packPrice: 65_880, keyword: "앱솔루트 명작 2FL 1단계 800g" },
  { id: "absolute-organic", name: "앱솔루트 유기농 궁", kind: "국내 유기농", canGrams: 800, packPrice: 89_280, keyword: "앱솔루트 유기농 궁 1단계 800g" },
  { id: "iammother", name: "아이엠마더", kind: "국내", canGrams: 800, packPrice: 98_990, keyword: "아이엠마더 1단계 800g" },
  { id: "withmom", name: "위드맘 제왕", kind: "국내", canGrams: 750, packPrice: 95_400, keyword: "위드맘 1단계 750g" },
  { id: "truemom", name: "트루맘 뉴클래스 슈퍼프리미엄", kind: "국내", canGrams: 800, packPrice: 114_790, keyword: "트루맘 뉴클래스 1단계 800g" },
  { id: "goat", name: "일동후디스 산양분유 시그니처", kind: "산양", canGrams: 800, packPrice: 135_000, keyword: "일동후디스 산양분유 1단계 800g" },
  { id: "hipp", name: "힙 콤비오틱 유기농", kind: "수입 유기농", canGrams: 800, packPrice: 135_960, keyword: "힙 콤비오틱 1단계 800g" },
  { id: "aptamil", name: "압타밀 프로푸트라 듀오 어드밴스", kind: "수입", canGrams: 800, packPrice: 155_700, keyword: "압타밀 프로푸트라 어드밴스 1단계 800g" },
  { id: "illuma", name: "일루마", kind: "수입", canGrams: 810, packPrice: 196_290, keyword: "일루마 1단계" },
];

/** 사용량(g)만큼 살 때 드는 돈. 단가를 먼저 반올림하지 않는다 */
export const costOf = (product: FormulaProduct, grams: number) =>
  Math.round((grams * product.packPrice) / (product.canGrams * PACK));
export const per100g = (product: FormulaProduct) => costOf(product, 100);
export const danawaUrl = (product: FormulaProduct) =>
  `https://search.danawa.com/mobile/dsearch.php?keyword=${encodeURIComponent(product.keyword)}`;

// 하루 사용량은 분유값 계산기와 같은 표를 쓴다. 이 리포트는 0~11개월(12개월)만 본다.
const DAYS = 30;
export const MONTHLY_GRAMS = Array.from({ length: 12 }, (_, age) => ({
  age,
  grams: MONTHLY_USAGE_RANGES.find((row) => age >= row.monthStart && age <= row.monthEnd)!.dailyGrams * DAYS,
}));
export const YEAR_GRAMS = MONTHLY_GRAMS.reduce((sum, row) => sum + row.grams, 0);

export const AGE_ROWS = MONTHLY_USAGE_RANGES.filter((row) => row.monthStart <= 11).map((row) => {
  const grams = row.dailyGrams * DAYS;
  return {
    label: `${row.monthStart}~${Math.min(row.monthEnd, 11)}개월`,
    dailyGrams: row.dailyGrams,
    grams,
    cans: (grams / 800).toFixed(1),
  };
});

export const PRICE_TIERS = [
  { label: "3,000원 미만", min: 0, max: 3_000 },
  { label: "3,000원 이상 5,000원 미만", min: 3_000, max: 5_000 },
  { label: "5,000원 이상", min: 5_000, max: Infinity },
].map((tier) => ({
  label: tier.label,
  products: FORMULA_PRODUCTS.filter((p) => per100g(p) >= tier.min && per100g(p) < tier.max),
}));

export const BUYING_CHECKS = [
  {
    title: "묶음별 100g 단가",
    body: "같은 제품도 묶음 수에 따라 단가가 다릅니다. 아이엠마더는 6캔 묶음이 141,690원으로 100g당 약 2,952원, 힙은 1캔이 44,820원으로 3캔 묶음보다 쌌습니다.",
  },
  {
    title: "이름이 비슷한 제품",
    body: "위드맘은 제왕과 100일, 임페리얼드림 XO는 골드와 올 뉴 에디션이 따로 있고 가격도 다릅니다. 캔 사진과 정확한 이름을 맞춰 보세요.",
  },
  {
    title: "단계와 남은 개월",
    body: "4~6개월에 가장 많이 먹고 그 뒤로 줄어듭니다. 단계가 바뀌기 직전에 큰 묶음을 사면 남을 수 있습니다.",
  },
  {
    title: "직구 제품의 회수 정보",
    body: "해외에서 파는 제품은 국내 정식 수입품과 만든 나라와 성분이 다를 수 있습니다. 사기 전에 식품안전나라에서 회수 대상인지, 받은 뒤에는 유통기한을 확인하세요.",
  },
];

export const BFC_FAQ = [
  {
    question: "공식 분유 등급표가 있나요?",
    answer:
      "정부가 분유에 등급이나 순위를 매긴 표는 찾지 못했습니다. 인터넷에 도는 분유 등급표나 티어 리스트는 만든 사람마다 기준이 다릅니다. 이 페이지는 품질 순위 대신 100g 단가로 나눈 가격대만 보여 줍니다.",
  },
  {
    question: "비교한 분유 중 100g 단가가 가장 낮은 것은 무엇인가요?",
    answer:
      "2026년 12월 27일 다나와 대표 상품의 3캔 묶음 가격으로는 임페리얼드림 XO 골드가 100g당 2,618원, 앱솔루트 명작 2FL이 2,745원입니다. 판매처와 묶음 수에 따라 순서가 바뀔 수 있습니다.",
  },
  {
    question: "분유만 먹이면 한 달에 얼마나 드나요?",
    answer:
      "앱솔루트 명작 2FL 기준으로 0~1개월은 월 65,880원, 가장 많이 먹는 4~6개월은 월 115,290원으로 추정합니다. 하루 80~140g을 30일 먹이는 조건이며 아기마다 먹는 양이 다릅니다.",
  },
  {
    question: "돌까지 분유값은 모두 얼마인가요?",
    answer:
      "분유만 먹일 때 12개월 동안 37,800g, 800g 캔으로 약 47캔 분량을 쓴다고 보면 비교한 10종은 약 99만 원에서 305만 원입니다. 1단계 가격을 12개월 내내 적용한 추정값입니다.",
  },
  {
    question: "모유와 섞어 먹이면 얼마나 줄어드나요?",
    answer:
      "분유를 절반만 먹이면 분유값도 절반이 됩니다. 앱솔루트 명작 2FL이라면 12개월 약 104만 원에서 약 52만 원으로 줄어드는 셈입니다. 유축기와 소모품 비용은 따로 계산해야 합니다.",
  },
  {
    question: "비싼 분유가 더 좋은가요?",
    answer:
      "가격만으로 판단할 수 없습니다. 이 표는 값만 비교한 것이고 영양이나 아기에게 맞는지는 보여 주지 않습니다. 소화 문제나 알레르기가 걱정되면 소아청소년과에서 상담하세요.",
  },
  {
    question: "시밀락과 엔파밀은 왜 표에 없나요?",
    answer:
      "2026년 12월 27일 다나와 검색에서 제품 종류와 용량, 판매처마다 가격 차이가 커서 같은 기준으로 비교하기 어렵습니다. 배송비까지 더한 값을 용량으로 나눠 직접 비교하세요.",
  },
];

export const BFC_RELATED_LINKS = [
  { href: "/tools/formula-cost/", label: "월령별 분유 비용 계산기" },
  { href: "/tools/breastfeeding-vs-formula-cost/", label: "모유수유 vs 분유 비용 계산기" },
  { href: "/tools/diaper-cost/", label: "기저귀 비용 계산기" },
  { href: "/reports/baby-food-cost-comparison-2026/", label: "이유식 비용 비교" },
  { href: "/reports/baby-cost-guide-first-year/", label: "신생아부터 돌까지 육아비용 총정리" },
  { href: "/tools/parental-leave/", label: "육아휴직 급여 계산기" },
];
