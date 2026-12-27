import { DIAPER_PRICE_DATE, DIAPER_PRODUCTS, STAGE2_EXAMPLE_UNIT, diaperUnit } from "./diaperPrices2026.ts";

export const PAGE_META = {
  title: "기저귀값 계산기 2026 | 브랜드별 한 달·돌까지 비용 비교",
  subtitle: "기저귀를 고르면 한 달 기저귀값과 돌까지 드는 총비용을 바로 계산. 2026년 12월 판매가로 하기스·팸퍼스·보솜이·마미포코 10종을 비교하고, 내가 산 가격으로 바꿔 볼 수 있습니다.",
  updatedAt: `${DIAPER_PRICE_DATE} 다나와 4단계(대형) 묶음 가격`,
};

export type Brand = {
  id: string;
  name: string;
  tag: string;
  defaultPricePerUnit: number;
  color: string;
};

export const BRANDS: Brand[] = DIAPER_PRODUCTS.map(({ id, name, tag, color }) => ({
  id,
  name,
  tag,
  color,
  defaultPricePerUnit: diaperUnit(id),
}));

/** 처음에 골라 두는 제품. 초기화 버튼도 이 값을 쓴다 */
export const DEFAULT_BRAND_IDS = ["bosomiAction", "hagisMagic", "pampers"];

export type MonthlyUsageRange = {
  label: string;
  monthStart: number;
  monthEnd: number;
  dailyCount: number;
  size: string;
};

export const MONTHLY_USAGE_RANGES: MonthlyUsageRange[] = [
  { label: "0~1개월", monthStart: 0, monthEnd: 1, dailyCount: 11, size: "NB/S" },
  { label: "2~3개월", monthStart: 2, monthEnd: 3, dailyCount: 9, size: "S" },
  { label: "4~6개월", monthStart: 4, monthEnd: 6, dailyCount: 7, size: "M" },
  { label: "7~9개월", monthStart: 7, monthEnd: 9, dailyCount: 6, size: "M/L" },
  { label: "10~12개월", monthStart: 10, monthEnd: 12, dailyCount: 5.5, size: "L" },
];

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const manWon = (value: number) => `${Math.round(value / 10_000)}만원`;

/** 태어나서 돌까지(0~11개월) 쓰는 장수. 한 달은 30일 */
export const YEAR_COUNT = Array.from({ length: 12 }, (_, age) =>
  MONTHLY_USAGE_RANGES.find((row) => age >= row.monthStart && age <= row.monthEnd)!.dailyCount * 30,
).reduce((sum, count) => sum + count, 0);
const FIRST_MONTH_COUNT = MONTHLY_USAGE_RANGES[0].dailyCount * 30;

const brandOf = (id: string) => BRANDS.find((brand) => brand.id === id)!;
const unit = (id: string) => won(brandOf(id).defaultPricePerUnit);
const yearCost = (id: string) => manWon(brandOf(id).defaultPricePerUnit * YEAR_COUNT);
const firstMonthCost = (id: string) => `약 ${((brandOf(id).defaultPricePerUnit * FIRST_MONTH_COUNT) / 10_000).toFixed(1)}만원`;
const byPrice = [...BRANDS].sort((a, b) => a.defaultPricePerUnit - b.defaultPricePerUnit);
const cheapest = byPrice[0];
const priciest = byPrice[byPrice.length - 1];
const yearGap = manWon((priciest.defaultPricePerUnit - cheapest.defaultPricePerUnit) * YEAR_COUNT);

const COUPANG_LINKS: [string, string][] = [
  ["bosomiDry", `https://www.coupang.com/np/search?q=${encodeURIComponent("보솜이 메가드라이 팬티형")}`],
  ["bosomiAction", "https://www.coupang.com/vp/products/8675584745"],
  ["hagisMagic", "https://www.coupang.com/vp/products/9364912515"],
  ["pampers", `https://www.coupang.com/np/search?q=${encodeURIComponent("팸퍼스 베이비드라이 4단계")}`],
];
export const AFFILIATE_PRODUCTS = COUPANG_LINKS.map(([id, url]) => ({
  tag: brandOf(id).tag,
  title: brandOf(id).name,
  desc: `장당 ${unit(id)}, 돌까지 약 ${yearCost(id)}`,
  url,
}));

export const PAGE_INTRO = [
  `신생아부터 돌까지 기저귀를 약 ${YEAR_COUNT.toLocaleString("ko-KR")}장 쓴다고 봅니다. ${DIAPER_PRICE_DATE} 다나와 가격으로 계산하면 ${cheapest.name}은 돌까지 약 ${yearCost(cheapest.id)}, 하기스 매직컴포트 밴드형은 약 ${yearCost("hagisMagic")}, ${priciest.name}은 약 ${yearCost(priciest.id)}입니다. 같은 장수를 써도 제품에 따라 ${yearGap} 정도 차이가 납니다.`,
  `한 달 기저귀값은 신생아 때 가장 많이 듭니다. 하루 사용량을 0~1개월 11장, 2~3개월 9장, 4~6개월 7장, 7~9개월 6장, 10개월부터 5.5장으로 잡았기 때문입니다. 첫 달에는 보솜이 액션핏이 ${firstMonthCost("bosomiAction")}, 하기스 매직컴포트 밴드형이 ${firstMonthCost("hagisMagic")} 들고, 돌 무렵에는 그 절반으로 줄어듭니다.`,
  "제품을 비교할 때는 묶음 가격보다 한 장 가격을 보는 편이 정확합니다. 한 묶음에 92장부터 168장까지 담긴 수가 모두 다르기 때문입니다. 낸 돈을 전체 장수로 나누면 한 장 가격이 나옵니다. 이 숫자를 제품 옆 칸에 넣으면 내가 산 가격으로 다시 계산하고, 결과를 링크로 복사해 나눌 수도 있습니다.",
  `처음에 들어 있는 가격은 모두 4단계(대형) 제품입니다. 단계가 낮은 작은 기저귀는 한 장 가격이 더 쌀 때가 많습니다. 예를 들어 하기스 네이처메이드 밴드형은 4단계가 장당 ${unit("hagisNature")}, 2단계가 ${STAGE2_EXAMPLE_UNIT}원이었습니다. 그래서 돌까지 실제로 드는 돈은 이 계산보다 적을 수 있습니다.`,
  "배송비와 카드 할인은 넣지 않았습니다. 낮에는 얇은 제품, 밤에는 흡수량이 많은 제품을 따로 쓰거나 행사 때 여러 묶음을 사면 한 달 비용이 달라집니다. 다만 단계를 바꿀 때가 가까우면 많이 사 둔 기저귀가 남을 수 있으니, 몸무게를 보고 남은 장수를 먼저 확인한 뒤 사는 편이 좋습니다.",
];

export const EXTERNAL_REFERENCE_LINKS = [
  {
    title: "질병관리청 국가건강정보포털 영유아 건강",
    desc: "기저귀 발진, 피부 관리, 영유아 성장 단계별 기본 정보를 확인할 때 참고",
    url: "https://health.kdca.go.kr/healthinfo/",
  },
  {
    title: "대한소아청소년과학회",
    desc: "영유아 피부와 성장 관련 전문 학회 자료를 찾을 때 참고",
    url: "https://www.pediatrics.or.kr/",
  },
  {
    title: "소비자24",
    desc: "생활용품 관련 리콜과 소비자 정보를 확인할 때 참고",
    url: "https://www.consumer.go.kr/",
  },
];

export const PAGE_FAQ = [
  {
    question: "기저귀는 언제까지 쓰나요?",
    answer: "보통 두 돌에서 세 돌 사이에 기저귀를 떼지만 아이마다 다릅니다. 처음에는 돌까지로 맞춰 두었고, 최대 24개월까지 늘려서 계산할 수 있습니다.",
  },
  {
    question: "신생아는 기저귀를 하루에 몇 장 쓰나요?",
    answer: "이 계산기는 0~1개월을 하루 11장으로 잡았습니다. 자라면서 장수가 줄어 돌 무렵에는 하루 5~6장으로 봅니다. 아기마다 다르니 우리 아기가 쓰는 장수와 비교해 보세요.",
  },
  {
    question: "사이즈는 언제 바꾸면 되나요?",
    answer: "허벅지나 배 부분이 자주 새거나, 착용했을 때 압박이 느껴지면 다음 사이즈를 고려하는 경우가 많습니다. 실제 사이즈 교체는 체형 차이가 커서 참고용으로만 봐야 합니다.",
  },
  {
    question: "어떤 기저귀가 가장 싼가요?",
    answer: `이 페이지에 있는 ${BRANDS.length}개 제품 가운데 한 장 가격은 ${cheapest.name}이 ${won(cheapest.defaultPricePerUnit)}으로 가장 싸고, ${priciest.name}이 ${won(priciest.defaultPricePerUnit)}으로 가장 비쌉니다. ${DIAPER_PRICE_DATE} 다나와에서 본 4단계 묶음의 대표 가격이며 시장 전체의 최저가는 아닙니다.`,
  },
  {
    question: "돌까지 기저귀값은 모두 얼마인가요?",
    answer: `이 페이지에 있는 제품으로 계산하면 약 ${yearCost(cheapest.id)}에서 ${yearCost(priciest.id)}입니다. 12개월 동안 ${YEAR_COUNT.toLocaleString("ko-KR")}장을 쓴다고 본 추정 금액입니다.`,
  },
  {
    question: "계산 결과와 실제 비용이 왜 다를 수 있나요?",
    answer: "아기마다 쓰는 장수가 다르고, 단계마다 한 장 가격도 다르기 때문입니다. 이 계산기는 4단계 가격을 전체 기간에 똑같이 적용합니다. 제품 옆 칸의 가격을 내가 산 가격으로 바꾸면 더 가깝게 계산할 수 있습니다.",
  },
];

export const NEXT_CALCULATOR = {
  href: "/tools/formula-cost/",
  title: "다음 계산기 열기",
  headline: "분유값 계산기로 이어보기",
  desc: "기저귀와 함께 가장 자주 비교되는 육아 고정지출은 분유입니다. 같은 기간 기준으로 브랜드별 분유 총비용도 바로 이어서 확인해보세요.",
  cta: "분유값 계산기 열기",
};

export const relatedLinks = [
  { href: "/play/raise-child-to-20/", label: "아이 스무 살까지 키우기 (육아비 시뮬레이션)" },
  { href: "/tools/formula-cost/", label: "아기 분유값 계산기" },
  { href: "/reports/baby-cost-guide-first-year/", label: "신생아~돌까지 육아 비용 총정리" },
  { href: "/tools/birth-support-total/", label: "출산~2세 총지원금 계산기" },
  { href: "/tools/single-parental-leave-total/", label: "엄마만 육아휴직 총수령액 계산기" },
  { href: "/tools/parental-leave-pay/", label: "육아휴직 급여 계산기" },
];
