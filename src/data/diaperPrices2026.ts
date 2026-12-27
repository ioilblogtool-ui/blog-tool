// 기저귀 4단계(대형) 판매가. 기저귀값 계산기, 첫해 비용·2016 비교 리포트, 아이 키우기 게임이 함께 쓴다.
// 가격을 바꾸면 DIAPER_PRICE_DATE 와 scripts/check-diaper-cost.mjs 의 기대값도 함께 고친다.
export const DIAPER_PRICE_DATE = "2026년 12월 27일";

export interface DiaperProduct {
  /** 계산기 공유 링크에 쓰이므로 바꾸지 않는다 */
  id: string;
  name: string;
  tag: string;
  /** 다나와 상품 카드의 대표 묶음 가격과 장수. 2026-12-27 확인 */
  packPrice: number;
  count: number;
  color: string;
}

export const DIAPER_PRODUCTS: DiaperProduct[] = [
  { id: "bosomiDry", name: "보솜이 메가드라이 팬티형", tag: "밤기저귀", packPrice: 30_600, count: 120, color: "#8BC34A" },
  { id: "bosomiAction", name: "보솜이 액션핏 팬티형", tag: "낮기저귀", packPrice: 33_070, count: 120, color: "#4CAF50" },
  { id: "mamypokoSuper", name: "마미포코 슈퍼컴포트 팬티형", tag: "팬티형", packPrice: 40_900, count: 132, color: "#FF9800" },
  { id: "bosomiCotton", name: "보솜이 리얼코튼 오가니크 팬티형", tag: "유기농 순면", packPrice: 39_660, count: 120, color: "#2E7D32" },
  { id: "mamypokoRunner", name: "마미포코 베이비러너 팬티형", tag: "팬티형", packPrice: 42_210, count: 120, color: "#E65100" },
  { id: "hagisMagic", name: "하기스 매직컴포트 밴드형", tag: "밴드형", packPrice: 42_600, count: 116, color: "#2196F3" },
  { id: "pampers", name: "팸퍼스 베이비드라이 팬티형", tag: "팬티형", packPrice: 70_110, count: 168, color: "#9C27B0" },
  { id: "pampersTouch", name: "팸퍼스 터치 오브 네이처 팬티형", tag: "팬티형", packPrice: 64_610, count: 144, color: "#6A1B9A" },
  { id: "hagisNature", name: "하기스 네이처메이드 밴드형", tag: "밴드형", packPrice: 57_800, count: 120, color: "#0097A7" },
  { id: "hagisPants", name: "하기스 매직컴포트 팬티형", tag: "팬티형", packPrice: 46_850, count: 92, color: "#1565C0" },
];

/** 단계별 가격 차이 예: 네이처메이드 밴드형 2단계 174매 56,500원 */
export const STAGE2_EXAMPLE_UNIT = Math.round(56_500 / 174);

export const diaperProduct = (id: string) => {
  const product = DIAPER_PRODUCTS.find((item) => item.id === id);
  if (!product) throw new Error(`기저귀 가격 없음: ${id}`);
  return product;
};
/** 쓰는 장수만큼 살 때 드는 돈. 장당 가격을 먼저 반올림하지 않는다 */
export const diaperCostOf = (id: string, count: number) =>
  Math.round((count * diaperProduct(id).packPrice) / diaperProduct(id).count);
export const diaperUnit = (id: string) => diaperCostOf(id, 1);
