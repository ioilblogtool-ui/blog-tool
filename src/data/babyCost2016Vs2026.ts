import {
  BREAST_SUPPLIES_MONTHLY,
  PRICE_DATE,
  SUPPORT_2026,
  diaperMonthAfterFirst,
  diaperUnit,
  diaperYear,
  formulaCan,
  formulaMonthAfterFirst,
  formulaYear,
} from "./babyFirstYearCost2026.ts";

// 2016년 5월 한국소비자단체협의회 조사에서 가장 싼 판매처의 가격
const PRICE_2016 = { absolute: 15_807, imperial: 19_667, diaperPack: 32_900, diaperCount: 54 * 3 };
const DIAPER_2016 = Math.round(PRICE_2016.diaperPack / PRICE_2016.diaperCount);
const ABSOLUTE_2026 = formulaCan("absolute");
const IMPERIAL_2026 = formulaCan("imperial");
const DIAPER_2026 = diaperUnit("hagisMagic");
const BUDGET_DIAPER_2026 = diaperUnit("bosomiAction");

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const manwon = (value: number) => `${(value / 10_000).toFixed(2)}만`;
const rise = (before: number, after: number) => Math.round((after / before - 1) * 100);
const FORMULA_RISE = `+${rise(PRICE_2016.imperial, IMPERIAL_2026)}~${rise(PRICE_2016.absolute, ABSOLUTE_2026)}%`;
const DIAPER_RISE = `+${rise(DIAPER_2016, DIAPER_2026)}%`;

export type BabyCostKpi = {
  label: string;
  value: string;
  sub: string;
  accent?: "up" | "neutral" | "warning";
};

export type BabyCostContextRow = {
  label: string;
  value: string;
  sub: string;
};

export type BabyCostAnnualRow = {
  year: number;
  births: number;
  fertilityRate: number;
};

export type BabyCostCompareRow = {
  label: string;
  value2016: string;
  value2026: string;
  changeLabel: string;
  note: string;
};

export type BabyCostItemRow = {
  item: string;
  cost2016: string;
  cost2026: string;
  changePoint: string;
  interpretation: string;
};

export type BabyCostStructureNote = {
  title: string;
  body: string;
};

export type BabyCostSupportScenario = {
  label: string;
  cost: string;
  support: string;
  result: string;
};

export type BabyCostReferenceLink = {
  label: string;
  href: string;
};

export type BabyCostFeelDefaults = Record<
  StageMode,
  { formula: number; diaper: number; daycare: number; parentPay: number }
>;

export const babyCost2016Vs2026 = {
  meta: {
    slug: "baby-cost-2016-vs-2026",
    title: "아이 키우는 비용 2016 vs 2026 비교 | 분유·기저귀·어린이집 얼마나 올랐나",
    subtitle:
      "아이 키우는 비용을 2016년과 2026년으로 비교. 같은 브랜드의 분유와 기저귀가 얼마나 올랐는지, 부모급여와 보육료를 빼면 한 달에 얼마가 남는지 바로 확인할 수 있습니다.",
    methodology:
      "출생아 수·합계출산율은 통계청 공식 통계, 평균 초혼 연령은 2024년 혼인이혼 통계, 부모급여는 보건복지부 정책 페이지, 2026년 보육료는 아이사랑 공지 기준을 사용했습니다. 분유와 기저귀는 나라에서 내는 평균 가격 통계가 없어, 2016년 5월 한국소비자단체협의회 조사의 최저가와 " +
      `${PRICE_DATE} 다나와 대표 가격을 같은 브랜드끼리 비교했습니다.`,
    caution:
      "2026년 4월 8일 현재 연간 출생아 수·합계출산율 최신 연간 값은 2025년 잠정 통계까지입니다. 분유는 2016년 조사가 2·3단계, 2026년이 1단계 3캔 묶음이고, 기저귀는 같은 하기스 4단계지만 제품 이름이 다릅니다. 파는 곳과 행사에 따라 실제 가격은 달라집니다.",
    updatedAt: `분유·기저귀 가격과 지원금은 ${PRICE_DATE}, 출생 통계는 2026년 4월 8일에 확인했습니다.`,
  },
  reportLead:
    "공식 통계로 보면 출생아 수는 2016년 40만 6,243명에서 2025년 잠정 25만 4,457명으로 줄었고, 합계출산율도 1.17명에서 0.80명으로 낮아졌습니다. 같은 기간 육아 현장에서는 분유·기저귀 같은 반복지출의 체감이 커졌고, 어린이집 보육료는 나라가 바우처로 내 주기 때문에 부모가 직접 부담하는 돈과 나눠서 봐야 합니다.",
  kpis: [
    { label: "출생아 수 변화", value: "-37.4%", sub: "2016 40.6만 → 2025 25.4만(잠정)", accent: "warning" },
    { label: "합계출산율 변화", value: "1.17 → 0.80", sub: "2016 대비 2025 잠정치", accent: "warning" },
    { label: "0세반 보육료 지원단가", value: "+39.7%", sub: "41.8만 → 58.4만", accent: "up" },
    { label: "부모급여", value: "0세 월 100만원", sub: "1세 월 50만원, 2026 기준", accent: "up" },
    { label: "분유 800g 1통", value: FORMULA_RISE, sub: `앱솔루트 명작 ${won(PRICE_2016.absolute)} → ${won(ABSOLUTE_2026)}`, accent: "up" },
    { label: "기저귀 1장", value: DIAPER_RISE, sub: `하기스 4단계 ${DIAPER_2016}원 → ${DIAPER_2026}원`, accent: "up" },
  ] satisfies BabyCostKpi[],
  contextRows: [
    { label: "2016 출생아 수", value: "406,243명", sub: "합계출산율 1.172명" },
    { label: "2024 출생아 수", value: "238,317명", sub: "합계출산율 0.748명" },
    { label: "2025 출생아 수", value: "254,457명", sub: "합계출산율 0.800명, 잠정" },
    { label: "평균 초혼 연령", value: "남 33.9 / 여 31.6", sub: "2024년 혼인이혼 통계" },
  ] satisfies BabyCostContextRow[],
  annualRows: [
    { year: 2016, births: 406243, fertilityRate: 1.172 },
    { year: 2017, births: 357771, fertilityRate: 1.052 },
    { year: 2018, births: 326822, fertilityRate: 0.977 },
    { year: 2019, births: 302676, fertilityRate: 0.918 },
    { year: 2020, births: 272337, fertilityRate: 0.837 },
    { year: 2021, births: 260562, fertilityRate: 0.808 },
    { year: 2022, births: 249186, fertilityRate: 0.778 },
    { year: 2023, births: 230028, fertilityRate: 0.721 },
    { year: 2024, births: 238317, fertilityRate: 0.748 },
    { year: 2025, births: 254457, fertilityRate: 0.8 },
  ] satisfies BabyCostAnnualRow[],
  compareRows: [
    { label: "분유 800g 1통", value2016: `${manwon(PRICE_2016.absolute)}~${manwon(PRICE_2016.imperial)}원`, value2026: `${manwon(IMPERIAL_2026)}~${manwon(ABSOLUTE_2026)}원`, changeLabel: FORMULA_RISE, note: "앱솔루트 명작과 임페리얼 비교" },
    { label: "기저귀 1장", value2016: `${DIAPER_2016}원`, value2026: `${DIAPER_2026}원`, changeLabel: DIAPER_RISE, note: "하기스 4단계(대형) 비교" },
    { label: "어린이집 0세반 지원단가", value2016: "41.8만원", value2026: "58.4만원", changeLabel: "+39.7%", note: "공식 보육료 지원단가 기준" },
    { label: "부모 현금지원", value2016: "부모급여 없음", value2026: "0세 월 100만원 / 1세 월 50만원", changeLabel: "지원 확대", note: "어린이집에 다니면 보육료를 뺀 나머지를 현금으로 받음" },
  ] satisfies BabyCostCompareRow[],
  itemRows: [
    {
      item: "분유",
      cost2016: `앱솔루트 명작 최저 ${won(PRICE_2016.absolute)}, 임페리얼XO 최저 ${won(PRICE_2016.imperial)}`,
      cost2026: `앱솔루트 명작 2FL ${won(ABSOLUTE_2026)}, 임페리얼드림 XO 골드 ${won(IMPERIAL_2026)}`,
      changePoint: `800g 한 통에 ${FORMULA_RISE}`,
      interpretation: "같은 브랜드라도 오른 폭이 크게 다릅니다. 지금은 한 통에 5만~6만원대인 수입 분유까지 고를 수 있어 제품 선택에 따른 차이가 더 큽니다.",
    },
    {
      item: "기저귀",
      cost2016: `하기스 보송보송 4단계 ${PRICE_2016.diaperCount}매 최저 ${won(PRICE_2016.diaperPack)}(장당 ${DIAPER_2016}원)`,
      cost2026: `하기스 매직컴포트 밴드형 4단계 116매(장당 ${DIAPER_2026}원)`,
      changePoint: `장당 ${DIAPER_RISE}`,
      interpretation: `보솜이 액션핏처럼 장당 ${BUDGET_DIAPER_2026}원인 제품도 있어, 브랜드를 바꾸면 오른 폭을 줄일 수 있습니다.`,
    },
    {
      item: "어린이집",
      cost2016: "0세반 41.8만 / 1세반 36.8만 / 2세반 30.4만",
      cost2026: "0세반 58.4만 / 1세반 51.5만 / 2세반 42.6만",
      changePoint: "정부지원 단가 +40% 안팎",
      interpretation: "이 금액은 나라가 어린이집에 내 주는 돈입니다. 부모는 기본 보육료를 내지 않고, 특별활동비 같은 추가 비용만 어린이집에 따라 냅니다.",
    },
  ] satisfies BabyCostItemRow[],
  structureNotes: [
    {
      title: "출생 통계의 최신 연간 값은 2025년 잠정까지입니다",
      body: "이 페이지는 2026년 4월 8일 현재 공표된 최신 연간 출생 통계인 2025년 잠정치를 기준으로 연도별 흐름을 보여줍니다.",
    },
    {
      title: "어린이집 보육료는 부모가 내는 돈이 아닙니다",
      body: "2026년 0세는 부모급여 100만원에서 보육료 58만 4천원을 뺀 41만 6천원을 현금으로 받습니다. 1세는 보육료 51만 5천원이 부모급여 50만원보다 커서 현금은 없지만, 보육료는 그대로 전액 지원됩니다.",
    },
    {
      title: "분유와 기저귀는 반복구매 체감이 핵심입니다",
      body: "대표 상품 가격 자체도 올랐지만, 월별 누적 구매가 이어진다는 점에서 부모 체감은 더 크게 나타납니다.",
    },
    {
      title: "육아비는 주거·결혼 비용 위에 겹쳐집니다",
      body: "평균 초혼 연령이 남 33.9세, 여 31.6세까지 올라온 환경에서 육아가 시작되기 때문에 같은 금액도 더 무겁게 느껴질 수 있습니다.",
    },
  ] satisfies BabyCostStructureNote[],
  references: {
    official: [
      { label: "2025년 출생통계(잠정) 통계청", href: "https://www.kostat.go.kr/boardDownload.es?bid=204&list_no=443686&seq=1" },
      { label: "2024년 혼인이혼 통계 통계청", href: "https://www.kostat.go.kr/board.es?act=view&bid=204&list_no=435601&mid=a10301020300&ref_bid=&tag=" },
      { label: "부모급여 보건복지부 정책 페이지", href: "https://www.mohw.go.kr/menu.es?mid=a10711030600" },
    ] satisfies BabyCostReferenceLink[],
    policy: [
      { label: "2026년 보육료 인상 및 부모급여 차액 공지", href: "https://www.childcare.go.kr/?BVIEWGB=2&bgb=1&bid=1895876&cb_sido_code=&cb_sigun_code=&flag=Sl&menuno=326&offset=&programId=&searchStr=&searchType=1" },
      { label: "중앙육아종합지원센터 0~5세반 보육료", href: "https://central.childcare.go.kr/lcentral/d1_30000/d1_600058/d1_600320/d1_600322.jsp" },
      { label: "출산~2세 지원금 계산기", href: "/tools/birth-support-total/" },
    ] satisfies BabyCostReferenceLink[],
    reading: [
      { label: "2016년 영아 대상 기관보육 내실화 방안 연구", href: "https://repo.kicce.re.kr/bitstream/2019.oak/793/2/%EC%98%81%EC%95%84%20%EB%8C%80%EC%83%81%20%EA%B8%B0%EA%B4%80%EB%B3%B4%EC%9C%A1%20%EB%82%B4%EC%8B%A4%ED%99%94%20%EB%B0%A9%EC%95%88%20%EC%97%B0%EA%B5%AC%3A%20%EA%B0%80%EC%A0%95%EC%96%B4%EB%A6%B0%EC%9D%B4%EC%A7%91%EC%9D%84%20%EC%A4%91%EC%8B%AC%EC%9C%BC%EB%A1%9C.pdf" },
      { label: "2016년 분유·기저귀 가격조사 기사", href: "https://www.wowtv.co.kr/NewsCenter/News/Read?articleId=A201605300532" },
      { label: "신생아~돌 육아 비용 가이드", href: "/reports/baby-cost-guide-first-year/" },
    ] satisfies BabyCostReferenceLink[],
  },
  relatedLinks: [
    { label: "출산~2세 지원금 계산기", href: "/tools/birth-support-total/" },
    { label: "육아휴직 + 육아기 단축근무 계산기", href: "/tools/parental-leave-short-work-calculator/" },
    { label: "신생아~돌 육아 비용 가이드", href: "/reports/baby-cost-guide-first-year/" },
  ] satisfies BabyCostReferenceLink[],
  faq: [
    {
      q: "왜 2026년 리포트인데 출산율 차트는 2025년까지인가요?",
      a: "2026년 4월 8일 현재 통계청이 공표한 최신 연간 출생아 수·합계출산율은 2025년 잠정치까지이기 때문입니다. 그래서 연도별 차트는 2016~2025로 구성했습니다.",
    },
    {
      q: "어린이집 비용은 왜 단순 가격비교로 끝내지 않나요?",
      a: "보육료는 부모가 아니라 나라가 어린이집에 내기 때문입니다. 단가가 올랐다고 부모 부담이 그만큼 늘지는 않습니다. 0세는 부모급여에서 보육료를 뺀 41만 6천원을 현금으로 받고, 1세는 현금 없이 보육료만 지원받습니다.",
    },
    {
      q: "분유·기저귀 값은 공식 통계가 아닌가요?",
      a: `나라에서 내는 평균 가격 통계가 없어 두 시점의 판매 가격을 비교했습니다. 2016년은 한국소비자단체협의회 조사의 최저가이고, 2026년은 ${PRICE_DATE} 다나와 대표 가격입니다. 조사 방법과 분유 단계가 달라 오른 폭은 대략적인 참고값입니다.`,
    },
    {
      q: "부모급여가 있으면 육아비 부담이 거의 없어지나요?",
      a: "분유와 기저귀값만 보면 0세는 부모급여로 모두 낼 수 있습니다. 하지만 1세가 되어 어린이집에 다니면 현금이 나오지 않아 분유, 기저귀, 간식값을 직접 내야 합니다. 집세나 휴직으로 줄어든 월급은 이 비교에 들어 있지 않습니다.",
    },
  ],
  /** 한 달 금액. 분유는 앱솔루트 명작 2FL, 기저귀는 하기스 매직컴포트 밴드형 */
  feelDefaults: {
    newborn: {
      formula: Math.round(formulaYear("absolute") / 12),
      diaper: Math.round(diaperYear("hagisMagic") / 12),
      daycare: SUPPORT_2026.daycareAge0,
      parentPay: SUPPORT_2026.parentPayAge0,
    },
    infant: {
      formula: formulaMonthAfterFirst("absolute"),
      diaper: diaperMonthAfterFirst("hagisMagic"),
      daycare: SUPPORT_2026.daycareAge1,
      parentPay: SUPPORT_2026.parentPayAge1,
    },
  } satisfies BabyCostFeelDefaults,
};

export type StageMode = "newborn" | "infant";
export type FeedingMode = "formula" | "mixed" | "breast";
export type ChildcareMode = "home" | "daycare";

export function formatCostManwon(value: number) {
  return `${Number((value / 10000).toFixed(1))}만원`;
}

/** 보육료는 바우처로 전액 지원되므로 부모가 내는 돈에 넣지 않고, 현금으로 받는 돈에서만 뺀다 */
export function calcBabyCostFeelings(stageMode: StageMode, feedingMode: FeedingMode, childcareMode: ChildcareMode) {
  const stage = babyCost2016Vs2026.feelDefaults[stageMode];
  const feedingCost = {
    formula: stage.formula,
    mixed: Math.round(stage.formula / 2) + BREAST_SUPPLIES_MONTHLY,
    breast: BREAST_SUPPLIES_MONTHLY,
  }[feedingMode];
  const diaperCost = stage.diaper;
  const monthlyCost = feedingCost + diaperCost;
  const cashSupport =
    childcareMode === "daycare" ? Math.max(stage.parentPay - stage.daycare, 0) : stage.parentPay;
  const netBurden = Math.max(monthlyCost - cashSupport, 0);
  const left = Math.max(cashSupport - monthlyCost, 0);

  return {
    feedingCost,
    diaperCost,
    monthlyCost,
    cashSupport,
    netBurden,
    left,
    largestLabel: feedingCost > diaperCost ? (feedingMode === "breast" ? "수유용품" : "분유") : "기저귀",
    daycareNote: childcareMode === "daycare" ? `보육료 ${formatCostManwon(stage.daycare)}은 전액 지원` : "어린이집을 이용하지 않음",
    resultNote: netBurden > 0 ? "부모가 직접 내야 하는 돈" : `지원금이 ${formatCostManwon(left)} 남음`,
  };
}

const STAGES: StageMode[] = ["newborn", "infant"];
const FEEDINGS: FeedingMode[] = ["formula", "mixed", "breast"];
const CARES: ChildcareMode[] = ["home", "daycare"];

/** 화면 스크립트는 다시 계산하지 않고 이 표에서 골라 보여 준다 */
export const BABY_COST_RESULTS = Object.fromEntries(
  STAGES.flatMap((stage) =>
    FEEDINGS.flatMap((feeding) =>
      CARES.map((care) => {
        const result = calcBabyCostFeelings(stage, feeding, care);
        return [
          `${stage}-${feeding}-${care}`,
          {
            cost: formatCostManwon(result.monthlyCost),
            net: formatCostManwon(result.netBurden),
            netNote: result.resultNote,
            largest: result.largestLabel,
            support: formatCostManwon(result.cashSupport),
            supportNote: result.daycareNote,
          },
        ];
      }),
    ),
  ),
);

const scenario = (label: string, stage: StageMode, care: ChildcareMode): BabyCostSupportScenario => {
  const result = calcBabyCostFeelings(stage, "formula", care);
  return {
    label,
    cost: formatCostManwon(result.monthlyCost),
    support: formatCostManwon(result.cashSupport),
    result: result.netBurden > 0 ? `${formatCostManwon(result.netBurden)} 부담` : `${formatCostManwon(result.left)} 남음`,
  };
};
export const supportScenarios = [
  scenario("0세, 집에서 돌봄", "newborn", "home"),
  scenario("0세, 어린이집", "newborn", "daycare"),
  scenario("1세, 집에서 돌봄", "infant", "home"),
  scenario("1세, 어린이집", "infant", "daycare"),
];
