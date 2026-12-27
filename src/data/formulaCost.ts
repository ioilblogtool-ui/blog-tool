import { FORMULA_PRICE_DATE, FORMULA_PRODUCTS, per100g } from "./formulaPrices2026.ts";

export const PAGE_META = {
  title: "분유값 계산기 2026 | 브랜드별 한 달 분유 비용 비교",
  subtitle: "분유를 고르면 한 달 분유값과 돌까지 드는 총비용을 바로 계산. 2026년 12월 판매가로 명작·임페리얼·압타밀 등 10종을 비교하고, 내가 산 가격으로 바꿔 볼 수 있습니다.",
  updatedAt: `${FORMULA_PRICE_DATE} 다나와 1단계 3캔 묶음 가격`,
};

export type FormulaBrand = {
  id: string;
  name: string;
  tag: string;
  defaultPricePer100g: number;
  color: string;
  /** 제휴 링크가 없는 제품은 쿠팡 검색으로 보낸다 */
  affiliateUrl?: string;
};

// [계산기 id(공유 링크에 쓰이므로 바꾸지 않는다), 가격 자료 id, 그래프 색, 쿠팡 링크]
const BRAND_ROWS: [string, string, string, string?][] = [
  ["imperialDreamXO", "imperial", "#1565C0", "https://link.coupang.com/a/eaDiwz"],
  ["absoluteMungjak", "absolute", "#0F6E56", "https://link.coupang.com/a/eaDhQj"],
  ["absoluteOrganic", "absolute-organic", "#2E7D32", "https://link.coupang.com/a/eaDnHQ"],
  ["iamMother", "iammother", "#E65100", "https://link.coupang.com/a/eaDkeJ"],
  ["pasturWithmom", "withmom", "#6A1B9A", "https://link.coupang.com/a/eaDlPg"],
  ["truMomPremium", "truemom", "#FF9800", "https://link.coupang.com/a/eaDuh5"],
  ["goatSignature", "goat", "#795548"],
  ["hipp", "hipp", "#388E3C", "https://link.coupang.com/a/eaDp5J"],
  ["aptamil", "aptamil", "#0097A7", "https://link.coupang.com/a/eaDo4a"],
  ["illuma", "illuma", "#9C27B0", "https://link.coupang.com/a/eaDrli"],
];

export const BRANDS: FormulaBrand[] = BRAND_ROWS.map(([id, productId, color, affiliateUrl]) => {
  const product = FORMULA_PRODUCTS.find((p) => p.id === productId)!;
  return { id, name: product.name, tag: product.kind, defaultPricePer100g: per100g(product), color, affiliateUrl };
});

export type MonthlyUsageRange = {
  label: string;
  monthStart: number;
  monthEnd: number;
  dailyGrams: number;
  note: string;
};

export const MONTHLY_USAGE_RANGES: MonthlyUsageRange[] = [
  { label: "0~1개월", monthStart: 0, monthEnd: 1, dailyGrams: 80, note: "신생아 소량 수유" },
  { label: "2~3개월", monthStart: 2, monthEnd: 3, dailyGrams: 120, note: "수유량이 빠르게 늘어나는 구간" },
  { label: "4~6개월", monthStart: 4, monthEnd: 6, dailyGrams: 140, note: "분유 소비가 가장 큰 구간" },
  { label: "7~9개월", monthStart: 7, monthEnd: 9, dailyGrams: 100, note: "이유식 병행 시작" },
  { label: "10~12개월", monthStart: 10, monthEnd: 12, dailyGrams: 70, note: "이유식 비중 확대" },
];

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const manWon = (value: number) => `${Math.round(value / 10_000)}만원`;
const priceOf = (id: string) => BRANDS.find((brand) => brand.id === id)!.defaultPricePer100g;

/** 태어나서 돌까지(0~11개월) 쓰는 분유. 한 달은 30일 */
export const YEAR_GRAMS = Array.from({ length: 12 }, (_, age) =>
  MONTHLY_USAGE_RANGES.find((row) => age >= row.monthStart && age <= row.monthEnd)!.dailyGrams * 30,
).reduce((sum, grams) => sum + grams, 0);
const PEAK_GRAMS = Math.max(...MONTHLY_USAGE_RANGES.map((row) => row.dailyGrams)) * 30;
const yearCost = (id: string) => manWon((priceOf(id) * YEAR_GRAMS) / 100);
const peakCost = (id: string) => `약 ${((priceOf(id) * PEAK_GRAMS) / 1_000_000).toFixed(1)}만원`;

export const AFFILIATE_PRODUCTS = ["imperialDreamXO", "absoluteMungjak", "hipp", "aptamil"].map((id) => {
  const brand = BRANDS.find((item) => item.id === id)!;
  return { tag: brand.tag, title: brand.name, desc: `100g당 ${won(brand.defaultPricePer100g)}, 돌까지 약 ${yearCost(id)}`, url: brand.affiliateUrl! };
});

export const EXTERNAL_REFERENCE_LINKS = [
  {
    title: "식품의약품안전처 수입식품 정보마루",
    desc: "수입 분유와 식품 관련 기본 정보를 확인할 때 참고",
    url: "https://impfood.mfds.go.kr/",
  },
  {
    title: "질병관리청 국가건강정보포털 영아 영양",
    desc: "영아 수유, 이유식, 성장 단계별 기본 가이드를 확인할 때 참고",
    url: "https://health.kdca.go.kr/healthinfo/",
  },
  {
    title: "대한소아청소년과학회",
    desc: "영유아 수유와 성장 관련 전문 학회 자료를 찾을 때 참고",
    url: "https://www.pediatrics.or.kr/",
  },
];

export const PAGE_INTRO = [
  `분유만 먹이면 태어나서 돌까지 약 ${YEAR_GRAMS.toLocaleString("ko-KR")}g, 800g 캔으로 ${Math.round(YEAR_GRAMS / 800)}캔 정도를 쓴다고 봅니다. ${FORMULA_PRICE_DATE} 다나와 가격으로 계산하면 임페리얼드림 XO 골드는 약 ${yearCost("imperialDreamXO")}, 앱솔루트 명작 2FL은 약 ${yearCost("absoluteMungjak")}, 압타밀은 약 ${yearCost("aptamil")}, 일루마는 약 ${yearCost("illuma")}입니다. 같은 양을 먹여도 제품에 따라 세 배까지 차이가 납니다.`,
  `한 달 분유값은 아기 월령에 따라 달라집니다. 하루 사용량을 0~1개월 80g, 2~3개월 120g, 4~6개월 140g, 7~9개월 100g, 10~12개월 70g으로 잡았기 때문에 4~6개월에 가장 많이 듭니다. 이때 한 달 비용은 앱솔루트 명작 2FL이 ${peakCost("absoluteMungjak")}, 압타밀이 ${peakCost("aptamil")}입니다. 이유식을 시작하면 다시 줄어듭니다.`,
  "제품을 비교할 때는 캔 가격보다 100g당 가격을 보는 편이 정확합니다. 캔 하나에 750g, 800g, 810g처럼 담긴 양이 다르고 묶음 수에 따라서도 단가가 달라지기 때문입니다. 산 가격을 전체 그램 수로 나눈 뒤 100을 곱하면 됩니다. 이 숫자를 제품 옆 칸에 넣으면 내가 산 가격으로 다시 계산합니다.",
  "모유와 섞어 먹인다면 분유를 먹이는 비율만큼만 보면 됩니다. 절반을 분유로 먹이면 결과의 절반, 하루 세 번 가운데 한 번이면 3분의 1 정도입니다. 유축기와 저장팩처럼 모유를 먹일 때 드는 돈까지 함께 비교하려면 모유수유 vs 분유 비용 계산기를 이용하세요. 이 계산기는 분유 가격만 다룹니다.",
  "처음에 들어 있는 가격은 1단계 제품 3캔 묶음의 다나와 대표 가격입니다. 배송비와 카드 할인은 넣지 않았고, 1단계 가격을 돌까지 그대로 쓴다고 단순하게 계산합니다. 실제로는 2단계와 3단계로 넘어가면서 가격이 달라지고, 행사 때 사거나 여러 캔을 묶어 사면 더 쌀 수 있습니다. 사기 직전에 판매처 가격을 한 번 더 확인하세요.",
];

export const PAGE_FAQ = [
  {
    question: "분유만 먹이면 한 달에 얼마나 드나요?",
    answer: `가장 많이 먹는 4~6개월을 기준으로 앱솔루트 명작 2FL은 한 달 ${peakCost("absoluteMungjak")}, 아이엠마더는 ${peakCost("iamMother")}, 압타밀은 ${peakCost("aptamil")}입니다. 하루 140g을 30일 먹이는 조건이며 아기마다 먹는 양이 다릅니다.`,
  },
  {
    question: "돌까지 분유값은 모두 얼마인가요?",
    answer: `이 페이지에 있는 ${BRANDS.length}개 제품으로 계산하면 약 ${yearCost("imperialDreamXO")}에서 ${yearCost("illuma")}입니다. 12개월 동안 ${YEAR_GRAMS.toLocaleString("ko-KR")}g을 먹인다고 본 추정 금액입니다.`,
  },
  {
    question: "분유는 언제까지 먹이나요?",
    answer: "보통 돌 무렵까지 분유를 먹이고 그 뒤에 생우유로 바꾸는 경우가 많습니다. 처음에는 돌까지로 맞춰 두었고, 최대 18개월까지 늘려 볼 수 있습니다. 바꾸는 시기는 소아청소년과에서 상담하세요.",
  },
  {
    question: "신생아는 분유를 하루에 얼마나 먹나요?",
    answer: "이 계산기는 0~1개월을 분유 가루로 하루 80g으로 잡았습니다. 신생아는 적은 양을 자주 먹고 자라면서 양이 늘어납니다. 월령별 평균을 단순하게 정한 값이라 우리 아기가 먹는 양과 다를 수 있습니다.",
  },
  {
    question: "가격은 언제, 어디 기준인가요?",
    answer: `${FORMULA_PRICE_DATE} 다나와에서 본 1단계 3캔 묶음의 대표 가격입니다. 시장 전체의 최저가는 아니며 배송비와 카드 할인은 넣지 않았습니다. 제품 옆 칸의 100g당 가격은 직접 바꿀 수 있습니다.`,
  },
  {
    question: "비싼 분유가 더 좋은가요?",
    answer: "가격만으로는 알 수 없습니다. 이 계산기는 비용만 비교하고 영양이나 아기에게 맞는지는 보여 주지 않습니다. 소화 문제나 알레르기가 걱정되면 소아청소년과에서 상담하세요.",
  },
];

export const NEXT_CALCULATOR = {
  href: "/tools/diaper-cost/",
  title: "다음 계산기 열기",
  headline: "기저귀 계산기로 이어보기",
  desc: "분유 다음으로 고정지출 체감이 큰 영역은 기저귀입니다. 같은 기간 기준으로 브랜드별 기저귀 총비용도 바로 이어서 비교해보세요.",
  cta: "기저귀값 계산기 열기",
};

export const relatedLinks = [
  { href: "/reports/baby-formula-brand-cost-comparison-2026/", label: "분유 가격 비교표 2026" },
  { href: "/tools/breastfeeding-vs-formula-cost/", label: "모유수유 vs 분유 비용 계산기" },
  { href: "/play/raise-child-to-20/", label: "아이 스무 살까지 키우기 (육아비 시뮬레이션)" },
  { href: "/tools/diaper-cost/", label: "아기 기저귀값 계산기" },
  { href: "/tools/birth-support-total/", label: "출산~2세 총지원금 계산기" },
  { href: "/tools/single-parental-leave-total/", label: "엄마만 육아휴직 총수령액 계산기" },
  { href: "/tools/parental-leave-pay/", label: "육아휴직 급여 계산기" },
];
