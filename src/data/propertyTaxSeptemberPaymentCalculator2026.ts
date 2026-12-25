export type PropertyTaxMode = "july" | "house" | "land" | "manual";
export type JulyInputBasis = "baseTax" | "totalPayment";
export type LandTaxType = "aggregate" | "separate" | "farmland" | "specialGeneral" | "specialHighRate";

export interface PropertyTaxSeptemberInput {
  mode: PropertyTaxMode;
  julyHousingAmount: number;
  julyInputBasis: JulyInputBasis;
  paidAllInJuly: boolean;
  includeLandTax: boolean;
  landTaxType: LandTaxType;
  landTaxBase: number;
  housingPublicPrice: number;
  fairMarketValueRatio: number | null; // null = 자동
  useSingleHomeSpecialRate: boolean;
  includeUrbanTax: boolean;
  localEducationTax: number | null; // null = 자동
  regionalResourceFacilityTax: number;
  manualHousingTax: number;
  manualLandTax: number;
  taxCreditAmount: number;
}

export const PROPERTY_TAX_SEPTEMBER_META = {
  slug: "property-tax-september-payment-calculator-2026",
  title: "재산세 9월분 납부액 계산기 2026",
  seoTitle: "재산세 9월분 납부액 계산기 2026 | 주택 2기분·토지분 재산세",
  seoDescription:
    "2026년 9월 재산세 납부액을 계산합니다. 7월 주택분 고지액으로 9월 2기분을 추정하고, 토지분 재산세와 납부기간까지 함께 확인하세요.",
  updatedAt: "2026-12-25",
  dataNote:
    "지방세법상 토지분 재산세와 주택 2기분 납기는 매년 9월 16일부터 9월 30일까지입니다. 실제 납부액은 지방자치단체 고지서와 위택스·이택스 확인 결과가 우선합니다.",
};

export const PROPERTY_TAX_SEPTEMBER_DUE_DATES = {
  start: "2026년 9월 16일",
  end: "2026년 9월 30일",
  label: "2026년 9월 16일~9월 30일",
};

export const PROPERTY_TAX_SEPTEMBER_DEFAULT_INPUT: PropertyTaxSeptemberInput = {
  mode: "july",
  julyHousingAmount: 250_000,
  julyInputBasis: "totalPayment",
  paidAllInJuly: false,
  includeLandTax: false,
  landTaxType: "aggregate",
  landTaxBase: 100_000_000,
  housingPublicPrice: 600_000_000,
  fairMarketValueRatio: null,
  useSingleHomeSpecialRate: true,
  includeUrbanTax: true,
  localEducationTax: null,
  regionalResourceFacilityTax: 0,
  manualHousingTax: 250_000,
  manualLandTax: 0,
  taxCreditAmount: 0,
};

export const PROPERTY_TAX_SEPTEMBER_MODES = [
  { id: "july", label: "7월 고지액 기준", summary: "7월 주택분으로 9월 2기분 추정" },
  { id: "house", label: "공시가격 기준", summary: "공시가격과 세율표로 주택분 추정" },
  { id: "land", label: "토지 과세표준", summary: "토지 유형별 본세 계산" },
  { id: "manual", label: "직접 합산", summary: "고지서 항목을 직접 입력" },
];

export const PROPERTY_TAX_SEPTEMBER_CHECKLIST = [
  "2026년 6월 1일 기준 소유 여부",
  "7월 주택분이 일시부과되었는지",
  "9월 주택 2기분 고지서가 있는지",
  "토지분 고지서가 별도로 있는지",
  "공동명의 지분별 고지 여부",
  "감면·세부담 상한 적용 여부",
  "지방교육세·지역자원시설세 포함 여부",
  "자동이체·전자송달 세액공제 여부",
  "위택스·이택스 납부 가능 여부",
];

export const PROPERTY_TAX_SEPTEMBER_FAQ = [
  {
    question: "7월에 냈는데 9월에도 재산세가 나오나요?",
    answer:
      "주택분 재산세는 원칙적으로 연세액의 절반을 7월에, 나머지 절반을 9월에 냅니다. 다만 해당 연도 부과세액이 20만 원 이하인 경우에는 조례에 따라 7월에 한 번에 부과될 수 있습니다.",
  },
  {
    question: "9월 재산세 납부기간은 언제인가요?",
    answer: "토지분과 주택 2기분 재산세는 매년 9월 16일부터 9월 30일까지 납부합니다.",
  },
  {
    question: "토지분 재산세는 왜 9월에 나오나요?",
    answer:
      "지방세법상 토지 재산세 납기는 매년 9월 16일부터 9월 30일까지입니다. 주택과 별도로 토지를 보유하고 있으면 9월 고지액이 커질 수 있습니다.",
  },
  {
    question: "공시가격으로 계산한 값과 고지서가 다른 이유는 무엇인가요?",
    answer:
      "공정시장가액비율, 세부담 상한, 감면, 공동소유, 지자체 조례, 지방교육세, 지역자원시설세가 반영되면 단순 계산값과 달라질 수 있습니다.",
  },
  {
    question: "9월 재산세에는 재산세 말고 무엇이 더 붙나요?",
    answer:
      "도시지역에 있는 주택과 토지에는 과세표준의 0.14%인 도시지역분이, 모든 재산세에는 재산세의 20%인 지방교육세가 함께 붙습니다. 공시가격 6억 원인 1세대 1주택이라면 9월 재산세 17만 4,000원에 도시지역분 18만 4,800원, 지방교육세 3만 4,800원이 더해져 약 39만 3,600원입니다.",
  },
  {
    question: "1세대 1주택 공정시장가액비율은 몇 %인가요?",
    answer:
      "2026년 재산세에는 공시가격 3억 원 이하 43%, 3억 원 초과 6억 원 이하 44%, 6억 원 초과 45%를 적용합니다. 다주택자와 법인은 60%입니다. 특례세율은 공시가격 9억 원 이하에만 적용되지만, 이 비율은 9억 원을 넘어도 1세대 1주택이면 45%입니다.",
  },
  {
    question: "1세대 1주택 특례는 항상 적용되나요?",
    answer:
      "아닙니다. 시가표준액 9억 원 이하 등 요건을 충족해야 하며, 실제 적용 여부는 지방자치단체 고지서 기준으로 확인해야 합니다.",
  },
];

export const PROPERTY_TAX_SEPTEMBER_SEO_CONTENT = {
  introTitle: "9월 재산세는 주택 2기분과 토지분이 핵심입니다",
  intro: [
    "재산세는 과세기준일인 6월 1일 현재 소유자를 기준으로 부과됩니다. 건축물분은 7월, 토지분은 9월에 납부하고, 주택분은 일반적으로 연세액을 7월과 9월에 절반씩 나눠 냅니다.",
    "이 계산기는 7월 주택분 고지액을 알고 있는 사용자가 9월 2기분 예산을 빠르게 잡도록 설계했습니다. 공시가격 기준 추정과 토지 과세표준 기준 계산도 제공하지만, 실제 납부액은 지자체 고지서와 위택스·이택스 확인 결과가 우선합니다.",
    "7월에 주택분을 한 번만 냈다면 20만 원 이하 일시부과 또는 지자체 조례 적용 가능성이 있습니다. 9월에는 토지분이 함께 나올 수 있으므로 고지서 항목을 나눠 확인하는 것이 좋습니다.",
    "주택분 세율은 일반 과세표준 6천만 원 이하 0.1%에서 3억 원 초과 0.4%까지 4단계 누진 구조이고, 1세대 1주택 특례가 적용되면 같은 구간에서 0.05%~0.35%로 세율이 낮아집니다. 예를 들어 과세표준 3억 원 초과 구간이라면 일반 세율은 57만 원+초과분의 0.4%, 특례 세율은 42만 원+초과분의 0.35%로 계산돼 두 방식의 차이가 세액에 그대로 반영됩니다.",
    "토지분은 종합합산과세, 별도합산과세, 분리과세로 나뉘며 과세 방식에 따라 세율 구간이 다릅니다. 종합합산은 5천만 원 이하 0.2%부터 1억 원 초과 0.5%까지, 별도합산은 2억 원 이하 0.2%부터 10억 원 초과 0.4%까지 누진됩니다. 보유한 토지가 어떤 합산 방식으로 과세되는지는 고지서의 과세대상 구분란에서 확인할 수 있습니다. 분리과세 대상 토지는 농지·목장용지·임야 0.07%, 공장용지 등 0.2%, 골프장·고급오락장 4%로 세율이 하나이며 이 계산기에서도 고를 수 있습니다. 도시지역 밖의 농지라면 도시지역분 체크를 꺼 주세요.",
  ],
  inputPoints: [
    "7월 주택분 고지액으로 9월 주택 2기분을 추정합니다.",
    "7월 일시부과 여부를 켜면 9월 주택분을 0원으로 계산합니다.",
    "공시가격과 1세대 1주택 여부를 넣으면 공정시장가액비율(43~45%, 그 외 60%)이 자동으로 적용됩니다.",
    "토지 종합합산·별도합산·분리과세 기준으로 토지분 본세를 계산합니다.",
    "지방교육세와 도시지역분은 자동으로 더하며, 지역자원시설세와 세액공제는 직접 입력합니다.",
  ],
  criteria: [
    "토지분 납기는 매년 9월 16일부터 9월 30일까지입니다.",
    "주택분은 원칙적으로 7월과 9월에 연세액의 절반씩 부과됩니다.",
    "해당 연도 주택분 부과세액이 20만 원 이하이면 조례에 따라 7월에 일시부과될 수 있습니다.",
    "공시가격 기준 계산은 세부담 상한, 감면, 공동명의, 지자체 조례를 정밀 반영하지 않는 추정입니다.",
    "최종 납부액은 지방자치단체 고지서와 위택스·이택스 기준이 우선합니다.",
  ],
};

export const PROPERTY_TAX_SEPTEMBER_RELATED_LINKS = [
  { href: "/reports/property-tax-payment-2026/", label: "재산세 납부기간 2026", description: "7월·9월 재산세 납부 흐름을 정리합니다." },
  { href: "/tools/apartment-holding-tax/", label: "아파트 보유세 계산기", description: "재산세와 종합부동산세까지 함께 봅니다." },
  { href: "/tools/real-estate-acquisition-tax/", label: "부동산 취득세 계산기", description: "취득 단계 세금과 보유 단계 세금을 이어서 확인합니다." },
];
