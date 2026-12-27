export type SucSchoolLevel = "middle" | "high";
export type SucUniformType = "formal" | "casual" | "mixed";
export type SucScenario = "minimum" | "standard" | "comfortable";
export type SucItemGroup = "winter" | "summer" | "pe" | "extra";
export type SucEvidenceBadge = "공식" | "입력값" | "추정" | "확인 필요";

export interface SucUniformItem {
  id: string;
  group: SucItemGroup;
  label: string;
  defaultUnitPrice: number;
  defaultQuantity: number;
  minQuantity: number;
  maxQuantity: number;
  badge: SucEvidenceBadge;
  note?: string;
}

export interface SucPreset {
  id: SucUniformType;
  label: string;
  description: string;
  averageBidPrice: number;
  /** 판정에 쓰는 기준 금액의 이름 */
  baseLabel: string;
  badge: SucEvidenceBadge;
  quantityOverrides?: Partial<Record<string, number>>;
}

export interface SucInputItem {
  id: string;
  unitPrice: number;
  quantity: number;
}

export interface SucInput {
  schoolLevel: SucSchoolLevel;
  uniformType: SucUniformType;
  scenario: SucScenario;
  supportEnabled: boolean;
  supportAmount: number;
  extraRiskRatio: number;
  items: SucInputItem[];
}

export const SUC_META = {
  slug: "school-uniform-cost-calculator-2026",
  title: "중학교 교복비 계산기 2027",
  seoTitle: "중학교 교복 가격 2027 | 평균·상한가와 본인부담액 바로 계산",
  seoDescription:
    "동복·하복·생활복·체육복 단가와 수량을 입력하면 교복비 총액과 지원금을 뺀 본인부담액 바로 계산. 2027학년도 교복 상한가 표와 2026년 조사 평균 낙찰가 포함.",
  updatedAt: "2026-12-27",
  dataNote:
    "품목별 기본 단가는 참고용 예시입니다. 학교마다 차이가 크니 안내문에 적힌 단가를 직접 넣어 계산하세요.",
};

export const SUC_OFFICIAL_AVERAGES = {
  surveyPeriod: "2026년 2~4월",
  publishedYear: 2026,
  surveyedSchools: 5_687,
  uniformSchools: 5_437,
  uniformSchoolRatio: 0.956,
  schoolPurchaseSchools: 5_236,
  schoolPurchaseRatio: 0.963,
  formalAverageBidPrice: 265_753,
  casualAverageBidPrice: 152_877,
  mixedSchoolRatio: 0.605,
  formalOnlyRatio: 0.26,
  casualOnlyRatio: 0.135,
  averageItemCount: 7,
  minItemCount: 1,
  maxItemCount: 16,
  formalWinterShirtMin: 10_000,
  formalWinterShirtMax: 178_000,
  formalWinterBottomMin: 20_000,
  formalWinterBottomMax: 99_000,
};

// 2027학년도 상한가. 서울 금액은 반포고 2027학년도 교복 입찰 공고(2026-07-29)에서 확인. 부가세 포함.
export const SUC_PRICE_CAPS = [
  { label: "동복+하복 1세트 상한가 (2027학년도)", amount: 344_530, note: "2년 연속 동결. 시도마다 조금 다를 수 있음" },
  { label: "서울 동복 4종 상한가 (재킷·셔츠·조끼·바지나 치마)", amount: 245_380, note: "부가세 포함" },
  { label: "서울 하복 2종 상한가 (셔츠·바지나 치마)", amount: 99_150, note: "부가세 포함" },
  { label: "정장형 평균 낙찰가", amount: 265_753, note: "2026년 2~4월 중·고교 조사" },
  { label: "생활형 평균 낙찰가", amount: 152_877, note: "2026년 2~4월 중·고교 조사" },
];

// 생활복 품목별 상한. 대구 보도(2026-06-28) 금액이라 참고로만 보여 준다.
export const SUC_CASUAL_CAPS = [
  { label: "후드점퍼", amount: 68_000 },
  { label: "집업티", amount: 54_000 },
  { label: "맨투맨", amount: 40_000 },
  { label: "긴바지", amount: 29_000 },
  { label: "반팔티", amount: 28_000 },
];

export const SUC_PRESETS: SucPreset[] = [
  {
    id: "formal",
    label: "정장형 교복",
    description: "동복 재킷·셔츠·하의 중심의 전통적인 교복 구성입니다.",
    averageBidPrice: 265_753,
    baseLabel: "정장형 평균 낙찰가 265,753원",
    badge: "공식",
    quantityOverrides: {
      "casual-top": 0,
      "casual-bottom": 0,
    },
  },
  {
    id: "casual",
    label: "생활형 교복",
    description: "생활복 상의와 편한 하의를 중심으로 맞추는 구성입니다.",
    averageBidPrice: 152_877,
    baseLabel: "생활형 평균 낙찰가 152,877원",
    badge: "공식",
    quantityOverrides: {
      "winter-jacket": 0,
      "winter-shirt": 0,
      "winter-bottom": 0,
      "knit-vest": 0,
      "summer-shirt": 0,
      "summer-bottom": 0,
      "casual-top": 2,
      "casual-bottom": 1,
    },
  },
  {
    id: "mixed",
    label: "정장+생활복 혼합",
    description: "동복 정장형에 생활복과 체육복을 함께 사는 일반적인 첫 구매 구성입니다.",
    averageBidPrice: 418_630,
    baseLabel: "정장형·생활형 평균을 더한 418,630원(추정)",
    badge: "추정",
  },
];

export const SUC_SCENARIOS: Record<SucScenario, { label: string; description: string; extraTopQuantity: number; extraRiskRatio: number }> = {
  minimum: {
    label: "최소 구매",
    description: "필수 세트 위주로 사고 추가 상의는 거의 사지 않는 기준입니다.",
    extraTopQuantity: 0,
    extraRiskRatio: 0,
  },
  standard: {
    label: "표준 구매",
    description: "세탁 주기를 고려해 상의 1벌과 예비비 5%를 더합니다.",
    extraTopQuantity: 1,
    extraRiskRatio: 0.05,
  },
  comfortable: {
    label: "여유 구매",
    description: "자주 입는 상의와 생활복을 넉넉히 사고 예비비 10%를 둡니다.",
    extraTopQuantity: 2,
    extraRiskRatio: 0.1,
  },
};

export const SUC_DEFAULT_ITEMS: SucUniformItem[] = [
  {
    id: "winter-jacket",
    group: "winter",
    label: "동복 재킷",
    defaultUnitPrice: 90_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 3,
    badge: "확인 필요",
  },
  {
    id: "winter-shirt",
    group: "winter",
    label: "동복 셔츠·블라우스",
    defaultUnitPrice: 45_000,
    defaultQuantity: 2,
    minQuantity: 0,
    maxQuantity: 5,
    badge: "확인 필요",
    note: "교육부 조사에서 정장형 동복 셔츠는 학교별 1만원에서 17만 8천원까지 차이가 확인됐습니다.",
  },
  {
    id: "winter-bottom",
    group: "winter",
    label: "동복 바지·치마",
    defaultUnitPrice: 65_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 4,
    badge: "확인 필요",
    note: "교육부 조사에서 정장형 동복 바지 가격은 학교별 2만원에서 9만 9천원까지 차이가 확인됐습니다.",
  },
  {
    id: "knit-vest",
    group: "winter",
    label: "조끼·니트",
    defaultUnitPrice: 45_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 3,
    badge: "확인 필요",
  },
  {
    id: "summer-shirt",
    group: "summer",
    label: "하복 상의",
    defaultUnitPrice: 43_000,
    defaultQuantity: 2,
    minQuantity: 0,
    maxQuantity: 5,
    badge: "확인 필요",
  },
  {
    id: "summer-bottom",
    group: "summer",
    label: "하복 바지·치마",
    defaultUnitPrice: 50_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 4,
    badge: "확인 필요",
  },
  {
    id: "casual-top",
    group: "summer",
    label: "생활복 상의",
    defaultUnitPrice: 40_000,
    defaultQuantity: 2,
    minQuantity: 0,
    maxQuantity: 5,
    badge: "확인 필요",
  },
  {
    id: "casual-bottom",
    group: "summer",
    label: "생활복 하의",
    defaultUnitPrice: 45_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 4,
    badge: "확인 필요",
  },
  {
    id: "pe-winter",
    group: "pe",
    label: "동복 체육복 세트",
    defaultUnitPrice: 70_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 3,
    badge: "확인 필요",
  },
  {
    id: "pe-summer",
    group: "pe",
    label: "하복 체육복 세트",
    defaultUnitPrice: 50_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 3,
    badge: "확인 필요",
  },
  {
    id: "extra-shirt",
    group: "extra",
    label: "추가 셔츠·생활복 상의",
    defaultUnitPrice: 40_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 6,
    badge: "입력값",
  },
  {
    id: "name-tag",
    group: "extra",
    label: "명찰·마크·수선비",
    defaultUnitPrice: 10_000,
    defaultQuantity: 1,
    minQuantity: 0,
    maxQuantity: 5,
    badge: "입력값",
  },
];

export const SUC_DEFAULT_INPUT: SucInput = {
  schoolLevel: "middle",
  uniformType: "mixed",
  scenario: "standard",
  supportEnabled: true,
  supportAmount: 300_000,
  extraRiskRatio: SUC_SCENARIOS.standard.extraRiskRatio,
  items: SUC_DEFAULT_ITEMS.map((item) => ({
    id: item.id,
    unitPrice: item.defaultUnitPrice,
    quantity: item.defaultQuantity,
  })),
};

export const SUC_GROUP_LABELS: Record<SucItemGroup, string> = {
  winter: "동복",
  summer: "하복·생활복",
  pe: "체육복",
  extra: "추가 구매",
};

export const SUC_SOURCES = [
  {
    label: "중부일보, 2027학년도 교복 상한가 동결 보도 (2026-12-16)",
    url: "https://www.joongboo.com/news/articleView.html?idxno=363745528",
    badge: "확인 필요" as SucEvidenceBadge,
  },
  {
    label: "나라장터, 반포고 2027학년도 교복 입찰 공고 (서울 상한가격)",
    url: "https://www.g2b.go.kr/pn/pnp/pnpe/UntyAtchFile/downloadFile.do?bidPbancNo=R26BK01656799&bidPbancOrd=000&fileType=&fileSeq=3&prcmBsneSeCd=01",
    badge: "공식" as SucEvidenceBadge,
  },
  {
    label: "머니투데이, 2027학년도 구매부터 생활복 상한가 적용 보도 (2026-05-12)",
    url: "https://www.mt.co.kr/policy/2026/05/12/2026051211142333924",
    badge: "확인 필요" as SucEvidenceBadge,
  },
  {
    label: "영남일보, 대구 생활형 교복 품목별 상한가 보도 (2026-06-28)",
    url: "https://www.yeongnam.com/web/view.php?key=20260628026502547",
    badge: "확인 필요" as SucEvidenceBadge,
  },
  {
    label: "서울시, 2026년 입학준비금 안내",
    url: "https://news.seoul.go.kr/welfare/archives/528075",
    badge: "공식" as SucEvidenceBadge,
  },
  {
    label: "대한민국 정책브리핑 교복비 전수조사 보도",
    url: "https://www.korea.kr/news/policyNewsView.do?newsId=148964847",
    badge: "공식" as SucEvidenceBadge,
  },
  {
    label: "교육부 카드뉴스",
    url: "https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=340&boardSeq=106111&lev=0&m=020201&opType=N&page=4&s=moe",
    badge: "공식" as SucEvidenceBadge,
  },
  {
    label: "교육부 초·중·고 교육 자료 목록",
    url: "https://www.moe.go.kr/boardCnts/listRenew.do?boardID=316&m=0302&page=-41&s=moe&type=default",
    badge: "공식" as SucEvidenceBadge,
  },
];

export const SUC_FAQ = [
  {
    question: "2027학년도 교복 상한가는 얼마인가요?",
    answer:
      "동복과 하복 1세트가 34만 4,530원으로 2년 연속 동결됐습니다. 시도마다 조금 다를 수 있고, 서울은 동복 4종 24만 5,380원과 하복 2종 9만 9,150원입니다. 생활복과 체육복은 이 금액에 들어 있지 않습니다.",
  },
  {
    question: "생활복에도 상한가가 있나요?",
    answer:
      "교육부는 2027학년도 구매부터 생활복 5개 품목에 상한가를 두기로 했습니다. 대구는 2026년 6월부터 도입한 것으로 보도됐고, 금액은 후드점퍼 6만 8천원, 집업티 5만 4천원, 맨투맨 4만원, 긴바지 2만 9천원, 반팔티 2만 8천원입니다. 다른 지역 금액과 부가세 포함 여부는 확인하지 못했으니 학교 안내문을 보세요.",
  },
  {
    question: "중학교 교복비는 평균 얼마인가요?",
    answer:
      "교육부가 2026년 2~4월 중·고등학교를 조사한 평균 낙찰가는 정장형 26만 5,753원, 생활형 15만 2,877원입니다. 2027학년도 평균은 아직 확인하지 못했고, 2027학년도 자료로 확인한 것은 상한가입니다. 학교마다 품목 수가 달라 실제 총액은 차이가 납니다.",
  },
  {
    question: "정장형 교복과 생활형 교복은 가격 차이가 큰가요?",
    answer:
      "공개된 평균 낙찰가 기준으로는 정장형이 생활형보다 약 11만원 높습니다. 다만 생활복, 체육복, 추가 셔츠를 함께 사면 총액은 품목 구성에 따라 달라집니다.",
  },
  {
    question: "체육복도 교복비에 포함해서 봐야 하나요?",
    answer:
      "입학 초기에 함께 구매하는 경우가 많아 예산을 잡을 때는 포함하는 편이 안전합니다. 학교마다 필수 여부와 구매처가 다르므로 안내문을 확인해야 합니다.",
  },
  {
    question: "교복 지원금은 자동으로 반영되나요?",
    answer:
      "아니요. 지역마다 금액과 주는 방식이 달라 직접 입력해야 합니다. 처음 들어 있는 30만원은 서울시가 2026년 중·고 신입생에게 준 입학준비금을 예로 든 것입니다. 2027년 금액은 학교 안내문이나 교육청 공지에서 확인하세요.",
  },
  {
    question: "학교 안내문을 아직 못 받았는데 계산해도 되나요?",
    answer:
      "네. 정장형, 생활형, 혼합형 프리셋으로 대략적인 예산을 먼저 볼 수 있습니다. 안내문을 받은 뒤 품목별 단가와 수량을 수정하면 더 현실적인 결과가 나옵니다.",
  },
  {
    question: "교복 셔츠는 몇 벌 사는 게 좋나요?",
    answer:
      "세탁 주기와 아이 활동량에 따라 다르지만 상의는 2벌 이상 구매하는 경우가 많습니다. 계산기에서는 추가 셔츠·생활복 상의를 따로 조절할 수 있습니다.",
  },
  {
    question: "고등학교 교복비도 이 계산기로 볼 수 있나요?",
    answer:
      "네. 중학교와 고등학교 모두 동복, 하복, 생활복, 체육복 구조가 비슷하므로 학교급을 고등학교로 선택해 계산할 수 있습니다. 다만 정확한 금액은 학교 안내문 단가 입력이 가장 중요합니다.",
  },
  {
    question: "기준보다 높게 나오면 비싼 교복인가요?",
    answer:
      "반드시 그렇지는 않습니다. 이 계산기는 체육복과 추가 셔츠까지 더하므로 기준보다 높게 나오기 쉽습니다. 학교 가격이 비싼지 보려면 안내문의 동복과 하복 금액만 더해 상한가와 비교하세요.",
  },
];

export const SUC_SEO_CONTENT = {
  introTitle: "중학교 교복비는 평균보다 품목 구성이 더 중요합니다",
  intro: [
    "중학교 입학을 앞두면 책가방이나 학용품보다 먼저 큰 금액으로 느껴지는 비용이 교복비입니다. 교복은 한 번 사면 끝나는 것처럼 보이지만 실제로는 동복, 하복, 생활복, 체육복, 추가 셔츠, 명찰과 수선비까지 한꺼번에 청구되는 경우가 많습니다.",
    "학교 가격이 비싼지 보려면 안내문에서 동복과 하복 금액만 더해 상한가와 비교하세요. 2027학년도 상한가는 동복과 하복 1세트에 34만 4,530원이고, 서울은 동복 24만 5,380원과 하복 9만 9,150원으로 나뉩니다. 생활복과 체육복은 따로 붙는 금액이라 상한가 안에 들어 있다고 보면 안 됩니다.",
    "이 계산기는 학교 안내문에 적힌 품목별 단가와 수량을 직접 넣어 첫 교복 구매 총액을 계산하도록 만들었습니다. 아직 안내문을 받기 전이라면 정장형, 생활형, 혼합형 프리셋으로 대략적인 예산을 먼저 볼 수 있습니다.",
    "교복 지원금이 있는 지역이라면 지원금 금액을 직접 입력해 실제 본인부담액을 볼 수 있습니다. 다만 교복 지원은 교육청과 지자체, 학교에 따라 현금·현물·바우처 등 지급 방식이 다르므로 최종 판단은 안내문과 공지를 확인해야 합니다.",
    "교복비를 줄이려면 전체 총액만 보지 말고 추가 구매 가능성이 높은 품목을 따로 봐야 합니다. 셔츠, 생활복 상의, 바지처럼 자주 입거나 세탁 주기가 짧은 품목은 처음 구매 금액보다 1년차 추가 구매 예산이 더 중요할 수 있습니다.",
    "교육부 전수조사에 참여한 5,687개교 중 교복을 착용하는 학교는 5,437개교로 95.6%에 달하고, 이 중 학교가 직접 구매를 주관하는 학교는 5,236개교로 96.3%를 차지합니다. 정장형과 생활형을 함께 착용하는 혼합형 학교가 60.5%로 가장 많고, 정장형만 쓰는 학교는 26%, 생활형만 쓰는 학교는 13.5%에 그칩니다. 학교별 평균 품목 수는 7개이지만 적게는 1개, 많게는 16개까지 차이가 나기 때문에 같은 정장형이라도 총액이 크게 달라질 수 있습니다.",
  ],
  inputPoints: [
    "학교 교복 유형이 정장형, 생활형, 혼합형 중 어디에 가까운지 먼저 선택하세요.",
    "학교 안내문을 받았다면 품목별 단가와 수량을 직접 수정하세요.",
    "교복 지원금이 있으면 금액을 입력해 지원금 차감 후 본인부담액을 확인하세요.",
    "세탁 주기까지 고려하려면 표준 구매 또는 여유 구매 시나리오를 선택하세요.",
  ],
  criteria: [
    "정장형 평균 낙찰가 265,753원과 생활형 평균 낙찰가 152,877원은 교육부의 2026년 2~4월 중·고교 조사 결과입니다. 혼합형 기준 418,630원은 두 금액을 더한 추정값입니다.",
    "품목별 기본 단가는 학교별 차이가 커서 참고값이며, 실제 결제 금액은 학교 안내문 단가를 우선해야 합니다.",
    "지원금은 지역별로 달라 자동 판정하지 않고 사용자가 직접 입력합니다.",
    "계산 결과는 구매 예산 계획을 위한 추정값이며 실제 결제 금액과 다를 수 있습니다.",
  ],
};

export const SUC_RELATED_LINKS = [
  {
    href: "/reports/elementary-school-ready-cost-2026/",
    label: "초등학교 입학 준비 비용 2026",
    description: "책가방, 실내화, 문구, 체육복까지 초등 입학 전 준비물을 확인합니다.",
  },
  {
    href: "/tools/child-tutoring-cost-calculator/",
    label: "아이 사교육비 계산기",
    description: "월 학원비와 연간 교육비가 얼마나 쌓이는지 계산합니다.",
  },
  {
    href: "/tools/year-end-tax-refund-calculator/",
    label: "연말정산 환급금 계산기",
    description: "교육비 지출과 세액공제 항목을 함께 확인합니다.",
  },
  {
    href: "/reports/high-school-private-education-cost-2026/",
    label: "고등학교 사교육비 2026",
    description: "학교급별 사교육비 평균과 부담 흐름을 비교합니다.",
  },
];

export function calcSchoolUniformCost(input: SucInput) {
  const itemMap = new Map(SUC_DEFAULT_ITEMS.map((item) => [item.id, item]));
  const groupTotals = new Map<SucItemGroup, number>();
  let uniformSubtotal = 0;

  for (const item of input.items) {
    const meta = itemMap.get(item.id);
    if (!meta) continue;
    const lineTotal = Math.max(0, item.unitPrice) * Math.max(0, item.quantity);
    uniformSubtotal += lineTotal;
    groupTotals.set(meta.group, (groupTotals.get(meta.group) ?? 0) + lineTotal);
  }

  const supportApplied = input.supportEnabled ? Math.min(Math.max(0, input.supportAmount), uniformSubtotal) : 0;
  const outOfPocket = Math.max(uniformSubtotal - supportApplied, 0);
  const extraRiskBudget = Math.round(uniformSubtotal * Math.max(0, input.extraRiskRatio));
  const firstYearBudget = outOfPocket + extraRiskBudget;
  const preset = SUC_PRESETS.find((item) => item.id === input.uniformType) ?? SUC_PRESETS[2];
  const ratioToAverage = preset.averageBidPrice > 0 ? uniformSubtotal / preset.averageBidPrice : 0;

  return {
    uniformSubtotal,
    supportApplied,
    outOfPocket,
    extraRiskBudget,
    firstYearBudget,
    groupTotals: Object.fromEntries(groupTotals),
    ratioToAverage,
    averageLabel:
      ratioToAverage < 0.85
        ? "기준보다 낮음"
        : ratioToAverage <= 1.15
          ? "기준과 비슷"
          : ratioToAverage <= 1.5
            ? "높은 편"
            : "매우 높은 편",
  };
}
