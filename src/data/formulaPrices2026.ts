// 분유 1단계 판매가. 분유 가격 비교표, 분유값 계산기, 아이 키우기 게임이 함께 쓴다.
// 가격을 바꾸면 FORMULA_PRICE_DATE 와 scripts/check-baby-formula-price.mjs 의 기대값도 함께 고친다.
export const FORMULA_PRICE_DATE = "2026년 12월 27일";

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
