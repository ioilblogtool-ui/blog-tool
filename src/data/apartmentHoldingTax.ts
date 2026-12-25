export type HomeCountType = "one" | "two" | "threePlus";
export type OwnershipType = "single" | "spouseJoint" | "jointOther";
export type RegionType = "general" | "regulated";

export interface ApartmentHoldingTaxInput {
  taxYear: number;
  officialPrice: number;
  homeCountType: HomeCountType;
  isOneHouseholdOneHome: boolean;
  ownershipType: OwnershipType;
  ownershipShareRate: number;
  regionType: RegionType;
  holdingYears: number;
  age: number;
  /** 2027년부터: 6월 1일 현재 소유한 주택에 거주하는지 */
  isResident: boolean;
  residenceYears: number;
  /** 2027년부터: 2주택 이상일 때 거주 중인 주택의 공시가격 */
  residentHomePrice: number | null;
  propertyTaxFairMarketRatio: number | null;
  comprehensiveTaxFairMarketRatio: number | null;
  comprehensiveTaxDeductionOverride: number | null;
  applyTaxBurdenCap: boolean;
  /** 세부담상한 비교용 전년도 재산세(본인 몫). 지방교육세·도시지역분은 뺀다 */
  previousYearPropertyTax: number | null;
  /** 세부담상한 비교용 전년도 종부세(본인 몫). 농어촌특별세는 뺀다 */
  previousYearComprehensiveTax: number | null;
  /** 2023년까지 재산세가 과세된 적이 있는 주택인지. 재산세 세부담상한은 이런 주택에만 2028년까지 남아 있다 */
  taxedBefore2024: boolean;
  targetHoldingTax: number | null;
  officialPriceChangeRate: number;
}

export interface TaxBracket {
  min: number;
  max: number | null;
  rate: number;
  deduction: number;
  label: string;
}

export interface TaxCreditRate {
  minValue: number;
  maxValue: number | null;
  rate: number;
  label: string;
}

/** 2027년부터 적용하는 거주 여부별 종부세 기준 (개정 종합부동산세법 제7조·제8조·제9조제8항) */
export interface ResidenceRule {
  liabilityOneHome: number;
  liabilityGeneral: number;
  oneHomeResident: number;
  oneHomeNonResident: number;
  spouseJointResident: number;
  spouseJointNonResident: number;
  generalBase: number;
  generalResidentExtra: number;
  residenceCreditRates: TaxCreditRate[];
}

export interface HoldingTaxYearConfig {
  year: number;
  propertyTaxFairMarketRatio: number;
  propertyTaxOneHomeSpecialRatios: Array<{
    /** null 이면 상한 없음 */
    maxOfficialPrice: number | null;
    ratio: number;
    label: string;
  }>;
  comprehensiveTaxFairMarketRatio: number;
  comprehensiveTaxDeductionGeneral: number;
  comprehensiveTaxDeductionOneHome: number;
  localEducationTaxRate: number;
  ruralSpecialTaxRate: number;
  propertyTaxBrackets: TaxBracket[];
  propertyTaxSpecialBrackets: TaxBracket[];
  comprehensiveTaxBracketsGeneral: TaxBracket[];
  comprehensiveTaxBracketsMultiHome: TaxBracket[];
  seniorCreditRates: TaxCreditRate[];
  longHoldingCreditRates: TaxCreditRate[];
  oneHomeCreditLimitRate: number;
  /** 1세대 1주택 세액공제 금액 한도. 없으면 한도 없음 */
  oneHomeCreditLimitAmount?: number;
  residenceRule?: ResidenceRule;
  /** 종전 지방세법 제122조 각 호. 2024년 전에 과세된 주택은 부칙(제19230호) 제15조에 따라 2028년까지 적용 */
  propertyTaxBurdenCaps: Array<{
    /** null 이면 상한 없음 */
    maxOfficialPrice: number | null;
    rate: number;
  }>;
  /** 종합부동산세법 제10조: 전년도 재산세 + 종부세 대비 상한(%) */
  comprehensiveTaxBurdenCapRate: number;
  sourceLabel: string;
  sourceUpdatedAt: string;
  notes: string[];
}

export interface ApartmentHoldingTaxPreset {
  id: string;
  label: string;
  description: string;
  input: Partial<ApartmentHoldingTaxInput>;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
  desc: string;
}

export const AHT_META = {
  slug: "apartment-holding-tax",
  title: "아파트 보유세 계산기",
  seoTitle: "아파트 보유세 계산기 2026 | 재산세·종부세 내 아파트는 얼마?",
  description:
    "공시가격만 입력하면 재산세·종합부동산세·농특세까지 2026~2028년 기준으로 즉시 계산. 1세대1주택 감면·고령자공제 반영해 내 아파트 보유세가 정확히 얼마인지 30초 만에 확인하세요.",
  updatedAt: "2026-12-25",
  caution:
    "이 계산기는 공시가격 기준 간이 추정 도구입니다. 실제 고지세액은 지자체 조례, 감면, 합산배제, 세부담상한, 공동명의 판단, 납세자별 주택 합산 방식에 따라 달라질 수 있습니다.",
};

export const AHT_DEFAULT_INPUT: ApartmentHoldingTaxInput = {
  taxYear: 2026,
  officialPrice: 1_200_000_000,
  homeCountType: "one",
  isOneHouseholdOneHome: true,
  ownershipType: "single",
  ownershipShareRate: 100,
  regionType: "general",
  holdingYears: 10,
  age: 65,
  isResident: true,
  residenceYears: 10,
  residentHomePrice: null,
  propertyTaxFairMarketRatio: null,
  comprehensiveTaxFairMarketRatio: null,
  comprehensiveTaxDeductionOverride: null,
  applyTaxBurdenCap: false,
  previousYearPropertyTax: null,
  previousYearComprehensiveTax: null,
  taxedBefore2024: true,
  targetHoldingTax: 3_000_000,
  officialPriceChangeRate: 10,
};

const DUPLICATE_TAX_NOTE =
  "종부세는 과세표준에 이미 매겨진 재산세(중복분)를 시행령 계산식대로 뺀 뒤 세액공제를 적용한 금액입니다.";

const CONFIG_2026: HoldingTaxYearConfig = {
    year: 2026,
    propertyTaxFairMarketRatio: 60,
    propertyTaxOneHomeSpecialRatios: [
      { maxOfficialPrice: 300_000_000, ratio: 43, label: "1세대 1주택 3억 이하 특례" },
      { maxOfficialPrice: 600_000_000, ratio: 44, label: "1세대 1주택 6억 이하 특례" },
      { maxOfficialPrice: null, ratio: 45, label: "1세대 1주택 6억 초과 특례" },
    ],
    comprehensiveTaxFairMarketRatio: 60,
    comprehensiveTaxDeductionGeneral: 900_000_000,
    comprehensiveTaxDeductionOneHome: 1_200_000_000,
    localEducationTaxRate: 20,
    ruralSpecialTaxRate: 20,
    propertyTaxBrackets: [
      { min: 0, max: 60_000_000, rate: 0.1, deduction: 0, label: "6천만 원 이하" },
      { min: 60_000_000, max: 150_000_000, rate: 0.15, deduction: 30_000, label: "6천만~1억5천만 원" },
      { min: 150_000_000, max: 300_000_000, rate: 0.25, deduction: 180_000, label: "1억5천만~3억 원" },
      { min: 300_000_000, max: null, rate: 0.4, deduction: 630_000, label: "3억 원 초과" },
    ],
    propertyTaxSpecialBrackets: [
      { min: 0, max: 60_000_000, rate: 0.05, deduction: 0, label: "특례 6천만 원 이하" },
      { min: 60_000_000, max: 150_000_000, rate: 0.1, deduction: 30_000, label: "특례 6천만~1억5천만 원" },
      { min: 150_000_000, max: 300_000_000, rate: 0.2, deduction: 180_000, label: "특례 1억5천만~3억 원" },
      { min: 300_000_000, max: null, rate: 0.35, deduction: 630_000, label: "특례 3억 원 초과" },
    ],
    comprehensiveTaxBracketsGeneral: [
      { min: 0, max: 300_000_000, rate: 0.5, deduction: 0, label: "3억 원 이하" },
      { min: 300_000_000, max: 600_000_000, rate: 0.7, deduction: 600_000, label: "3억~6억 원" },
      { min: 600_000_000, max: 1_200_000_000, rate: 1, deduction: 2_400_000, label: "6억~12억 원" },
      { min: 1_200_000_000, max: 2_500_000_000, rate: 1.3, deduction: 6_000_000, label: "12억~25억 원" },
      { min: 2_500_000_000, max: 5_000_000_000, rate: 1.5, deduction: 11_000_000, label: "25억~50억 원" },
      { min: 5_000_000_000, max: 9_400_000_000, rate: 2, deduction: 36_000_000, label: "50억~94억 원" },
      { min: 9_400_000_000, max: null, rate: 2.7, deduction: 101_800_000, label: "94억 원 초과" },
    ],
    comprehensiveTaxBracketsMultiHome: [
      { min: 0, max: 300_000_000, rate: 0.5, deduction: 0, label: "3억 원 이하" },
      { min: 300_000_000, max: 600_000_000, rate: 0.7, deduction: 600_000, label: "3억~6억 원" },
      { min: 600_000_000, max: 1_200_000_000, rate: 1, deduction: 2_400_000, label: "6억~12억 원" },
      { min: 1_200_000_000, max: 2_500_000_000, rate: 2, deduction: 14_400_000, label: "12억~25억 원" },
      { min: 2_500_000_000, max: 5_000_000_000, rate: 3, deduction: 39_400_000, label: "25억~50억 원" },
      { min: 5_000_000_000, max: 9_400_000_000, rate: 4, deduction: 89_400_000, label: "50억~94억 원" },
      { min: 9_400_000_000, max: null, rate: 5, deduction: 183_400_000, label: "94억 원 초과" },
    ],
    seniorCreditRates: [
      { minValue: 60, maxValue: 65, rate: 20, label: "60세 이상 65세 미만" },
      { minValue: 65, maxValue: 70, rate: 30, label: "65세 이상 70세 미만" },
      { minValue: 70, maxValue: null, rate: 40, label: "70세 이상" },
    ],
    longHoldingCreditRates: [
      { minValue: 5, maxValue: 10, rate: 20, label: "5년 이상 10년 미만" },
      { minValue: 10, maxValue: 15, rate: 40, label: "10년 이상 15년 미만" },
      { minValue: 15, maxValue: null, rate: 50, label: "15년 이상" },
    ],
    oneHomeCreditLimitRate: 80,
    propertyTaxBurdenCaps: [
      { maxOfficialPrice: 300_000_000, rate: 105 },
      { maxOfficialPrice: 600_000_000, rate: 110 },
      { maxOfficialPrice: null, rate: 130 },
    ],
    comprehensiveTaxBurdenCapRate: 150,
    sourceLabel: "국가법령정보센터 지방세법·종합부동산세법 2026년 시행 기준",
    sourceUpdatedAt: "2026-12-25",
    notes: [
      "1세대 1주택 재산세 비율은 공시가격 3억 이하 43%, 6억 이하 44%, 6억 초과 45%이고, 낮은 특례세율은 9억 이하에만 적용합니다.",
      "종합부동산세 공제금액, 세율, 고령자·장기보유 세액공제는 종합부동산세법 및 시행규칙 별지 서식의 주택 기준을 사용했습니다.",
      DUPLICATE_TAX_NOTE,
      "세부담상한은 고급 기준에 전년도 세액을 넣고 켤 때만 적용합니다. 재산세 과세표준상한과 도시지역분은 계산에 넣지 않았습니다.",
    ],
};

const won = (eok: number) => eok * 100_000_000;

// 개정 종합부동산세법 제9조제1항제1호가목: 2027년, 2주택 이하
const BRACKETS_2027_UP_TO_TWO: TaxBracket[] = [
  { min: 0, max: won(3), rate: 0.5, deduction: 0, label: "3억 원 이하" },
  { min: won(3), max: won(6), rate: 0.7, deduction: 600_000, label: "3억~6억 원" },
  { min: won(6), max: won(12), rate: 1.3, deduction: 4_200_000, label: "6억~12억 원" },
  { min: won(12), max: won(25), rate: 1.5, deduction: 6_600_000, label: "12억~25억 원" },
  { min: won(25), max: won(50), rate: 2, deduction: 19_100_000, label: "25억~50억 원" },
  { min: won(50), max: won(94), rate: 2.7, deduction: 54_100_000, label: "50억~94억 원" },
  { min: won(94), max: null, rate: 3.5, deduction: 129_300_000, label: "94억 원 초과" },
];

// 같은 항 제2호: 2027년 3주택 이상, 2028년부터는 주택 수와 관계없이 적용
const BRACKETS_SINGLE_RATE: TaxBracket[] = [
  { min: 0, max: won(3), rate: 0.5, deduction: 0, label: "3억 원 이하" },
  { min: won(3), max: won(6), rate: 0.7, deduction: 600_000, label: "3억~6억 원" },
  { min: won(6), max: won(12), rate: 1.3, deduction: 4_200_000, label: "6억~12억 원" },
  { min: won(12), max: won(25), rate: 2, deduction: 12_600_000, label: "12억~25억 원" },
  { min: won(25), max: won(50), rate: 3, deduction: 37_600_000, label: "25억~50억 원" },
  { min: won(50), max: won(94), rate: 4, deduction: 87_600_000, label: "50억~94억 원" },
  { min: won(94), max: null, rate: 5, deduction: 181_600_000, label: "94억 원 초과" },
];

const RESIDENCE_RULE: ResidenceRule = {
  liabilityOneHome: won(14),
  liabilityGeneral: won(9),
  oneHomeResident: won(14),
  oneHomeNonResident: won(12),
  spouseJointResident: won(9),
  spouseJointNonResident: won(6),
  generalBase: won(4),
  generalResidentExtra: won(5),
  residenceCreditRates: [
    { minValue: 5, maxValue: 10, rate: 20, label: "거주 5년 이상 10년 미만" },
    { minValue: 10, maxValue: 15, rate: 40, label: "거주 10년 이상 15년 미만" },
    { minValue: 15, maxValue: null, rate: 50, label: "거주 15년 이상" },
  ],
};

const RATIO_NOTE =
  "종부세 공정시장가액비율 70%는 개정 법률의 하한을 넣은 가정입니다. 실제 비율은 시행령에서 정하며 2026년 12월 25일 현재 개정 시행령은 공포되지 않았습니다.";
const PROPERTY_TAX_NOTE =
  "재산세는 2026년 기준이 그대로 이어진다고 가정했습니다. 1세대 1주택 특례세율과 43~45% 비율은 2026년분까지만 정해져 있어 연장되지 않으면 재산세가 늘어납니다.";

const CONFIG_2027: HoldingTaxYearConfig = {
  ...CONFIG_2026,
  year: 2027,
  // 법정 하한. 시행령(제2조의4)이 개정되면 실제 값으로 바꾼다.
  comprehensiveTaxFairMarketRatio: 70,
  comprehensiveTaxBracketsGeneral: BRACKETS_2027_UP_TO_TWO,
  comprehensiveTaxBracketsMultiHome: BRACKETS_SINGLE_RATE,
  // 제9조제9항: 2027년에만 보유기간 공제(절반 수준)와 거주기간 공제 중 큰 쪽
  longHoldingCreditRates: [
    { minValue: 5, maxValue: 10, rate: 10, label: "보유 5년 이상 10년 미만" },
    { minValue: 10, maxValue: 15, rate: 20, label: "보유 10년 이상 15년 미만" },
    { minValue: 15, maxValue: null, rate: 25, label: "보유 15년 이상" },
  ],
  oneHomeCreditLimitAmount: 8_000_000,
  residenceRule: RESIDENCE_RULE,
  sourceLabel: "종합부동산세법 제22153호 (2026년 12월 22일 공포)",
  sourceUpdatedAt: "2026-12-25",
  notes: [
    RATIO_NOTE,
    PROPERTY_TAX_NOTE,
    "2027년에는 거주기간 공제(20~50%)와 보유기간 공제(10~25%) 중 큰 쪽을 적용하고, 고령자 공제와 합쳐 800만 원까지만 뺍니다.",
    DUPLICATE_TAX_NOTE,
  ],
};

const CONFIG_2028: HoldingTaxYearConfig = {
  ...CONFIG_2027,
  year: 2028,
  comprehensiveTaxBracketsGeneral: BRACKETS_SINGLE_RATE,
  longHoldingCreditRates: [],
  oneHomeCreditLimitAmount: 6_000_000,
  notes: [
    RATIO_NOTE,
    "정부는 2026년 8월 세제개편안에서 3주택 이상 등에 2028년부터 80%를 적용할 계획이라고 밝혔습니다. 고급 기준에서 비율을 80으로 바꿔 계산해 볼 수 있습니다.",
    PROPERTY_TAX_NOTE,
    "2028년부터 보유기간 공제는 없어지고 거주기간 공제(20~50%)만 남습니다. 고령자 공제와 합쳐 600만 원까지만 뺍니다.",
    DUPLICATE_TAX_NOTE,
  ],
};

export const AHT_YEAR_CONFIGS: HoldingTaxYearConfig[] = [CONFIG_2026, CONFIG_2027, CONFIG_2028];

export const AHT_PRESETS: ApartmentHoldingTaxPreset[] = [
  {
    id: "one-home-entry",
    label: "종부세 경계 1주택",
    description: "공시가격 12억 원, 1세대 1주택 기준",
    input: { officialPrice: 1_200_000_000, ownershipType: "single", ownershipShareRate: 100, homeCountType: "one", isOneHouseholdOneHome: true, holdingYears: 10, age: 65, isResident: true, residenceYears: 10 },
  },
  {
    id: "seoul-high",
    label: "서울 고가 1주택",
    description: "공시가격 18억 원, 장기보유 공제 확인",
    input: { officialPrice: 1_800_000_000, ownershipType: "single", ownershipShareRate: 100, homeCountType: "one", isOneHouseholdOneHome: true, holdingYears: 15, age: 70, isResident: true, residenceYears: 15 },
  },
  {
    id: "two-home",
    label: "2주택 보유자",
    description: "공시가격 9억 원, 일반 공제 기준",
    input: { officialPrice: 900_000_000, ownershipType: "single", ownershipShareRate: 100, homeCountType: "two", isOneHouseholdOneHome: false, holdingYears: 4, age: 55, isResident: true, residenceYears: 4, residentHomePrice: 500_000_000 },
  },
  {
    id: "joint-share",
    label: "부부 공동명의",
    description: "공시가격 15억 원, 지분 50%씩 각자 낼 때",
    input: { officialPrice: 1_500_000_000, homeCountType: "one", ownershipType: "spouseJoint", ownershipShareRate: 50, isOneHouseholdOneHome: true, holdingYears: 10, age: 65, isResident: true, residenceYears: 10 },
  },
];

export const AHT_RELATED_LINKS: RelatedLink[] = [
  { href: "/tools/home-purchase-fund/", label: "주택 매수 자금 계산기", desc: "취득 전 필요한 자기자본을 함께 확인" },
  { href: "/tools/real-estate-acquisition-tax/", label: "부동산 취득세 계산기", desc: "매수 시점 세금과 보유세를 나란히 비교" },
  { href: "/tools/jeonwolse-conversion/", label: "전월세 전환율 계산기", desc: "보유 대신 임차 비용을 환산" },
  { href: "/reports/seoul-apartment-price-2026/", label: "서울 아파트 가격 리포트", desc: "공시가격과 시세 변동을 함께 점검" },
  { href: "/reports/real-estate-tax-reform-2026/", label: "2027년 부동산 세금 바뀌는 점", desc: "종부세 공제·세율 변경 확인" },
];

export const AHT_SOURCE_LINKS = [
  {
    title: "종합부동산세법 개정문 제22153호 (2027년 시행)",
    href: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292835",
  },
  {
    title: "종합부동산세법 시행령 (공정시장가액비율)",
    href: "https://www.law.go.kr/법령/종합부동산세법시행령",
  },
  {
    title: "종합부동산세법 (2026년 시행)",
    href: "https://law.go.kr/LSW/lsInfoP.do?lsiSeq=280417",
  },
  {
    title: "종합부동산세법 시행규칙 (재산세 공제 계산서식)",
    href: "https://www.law.go.kr/법령/종합부동산세법시행규칙",
  },
  {
    title: "지방세법 부칙 (재산세 세부담상한 2028년까지 적용)",
    href: "https://www.law.go.kr/법령/지방세법/부칙",
  },
  {
    title: "지방세법 시행령 (재산세 공정시장가액비율)",
    href: "https://www.law.go.kr/법령/지방세법시행령/제109조",
  },
];

export const AHT_FAQ: FaqItem[] = [
  {
    question: "아파트 보유세는 어떤 세금의 합계인가요?",
    answer:
      "보통 재산세와 지방교육세, 종합부동산세와 농어촌특별세를 함께 봅니다. 종부세 대상이 아니면 재산세 영역만 부담하는 경우가 많습니다.",
  },
  {
    question: "공시가격과 시세 중 무엇을 입력해야 하나요?",
    answer:
      "보유세 계산은 공시가격을 기준으로 합니다. 실거래가나 호가가 아니라 공동주택 공시가격을 입력해야 계산 구조에 가깝습니다.",
  },
  {
    question: "1세대 1주택이면 종부세가 항상 없나요?",
    answer:
      "아닙니다. 1세대 1주택자는 종부세 공제금액이 일반보다 크지만, 공시가격이 공제금액을 넘으면 종부세 과세표준이 생길 수 있습니다.",
  },
  {
    question: "고령자·장기보유 공제는 재산세에도 적용되나요?",
    answer:
      "이 계산기에서는 종합부동산세 세액공제 비교에 적용합니다. 재산세 감면은 별도 요건과 지자체 고지 구조가 있어 실제 고지서를 확인해야 합니다.",
  },
  {
    question: "부부 공동명의 1주택은 종부세를 어떻게 계산하나요?",
    answer:
      "2026년에는 부부가 각자 지분에서 9억 원씩 빼고 내거나, 신청해서 한 사람이 1세대 1주택자로 12억 원 공제와 고령자·장기보유 세액공제를 받을 수 있습니다. 명의 형태에서 부부 공동명의를 고르면 두 방식의 금액을 함께 보여줍니다.",
  },
  {
    question: "재산세와 종부세를 이중으로 내는 건 아닌가요?",
    answer:
      "종부세 과세표준에 이미 매겨진 재산세는 종부세에서 뺍니다. 이 계산기도 종합부동산세법 시행령 계산식으로 중복분을 빼고, 뺀 금액을 세목별 계산 내역에 표시합니다.",
  },
  {
    question: "보유세는 1년에 최대 얼마까지 오를 수 있나요?",
    answer:
      "재산세는 2024년 전에 부과된 적이 있는 집이면 2028년까지 전년도의 105%(공시가격 3억 원 이하), 110%(6억 원 이하), 130%(6억 원 초과)를 넘지 못합니다. 종부세를 내면 재산세와 종부세의 합계가 전년도의 150%를 넘는 만큼 종부세에서 뺍니다. 고급 기준에 전년도 세액을 넣으면 두 상한을 적용해 볼 수 있습니다.",
  },
  {
    question: "계산 결과가 실제 고지서와 같나요?",
    answer:
      "같지 않을 수 있습니다. 실제 세액은 납세자별 합산, 공동명의, 합산배제, 감면, 세부담상한, 지자체 조례와 고지 시스템에 따라 달라집니다.",
  },
  {
    question: "2027년부터 바뀌는 종부세도 계산되나요?",
    answer:
      "네. 과세연도에서 2027년이나 2028년을 고르면 됩니다. 1세대 1주택 공제는 실거주 14억 원·비거주 12억 원이고, 세율과 세액공제 한도도 바뀐 법률대로 계산합니다. 공정시장가액비율은 시행령이 아직 나오지 않아 법률 하한인 70%로 가정했습니다.",
  },
  {
    question: "살고 있지 않은 집 한 채는 2027년에 종부세를 얼마부터 내나요?",
    answer:
      "1세대 1주택자는 거주 여부와 관계없이 공시가격이 14억 원을 넘을 때부터 냅니다. 다만 넘으면 비거주자는 14억 원이 아니라 12억 원만 빼고 계산하므로 같은 집이라도 세금이 더 많습니다.",
  },
];
