// 양도소득세 계산기 문구와 사례. 계산식은 public/scripts/capital-gains-tax-core.js에 있다.
import { TAX_BRACKETS, capitalGainsTax, formatEok } from "../../public/scripts/capital-gains-tax-core.js";

const BRACKET_LABELS = ["1,400만 이하 6%", "5,000만 이하 15%", "8,800만 이하 24%", "1.5억 이하 35%", "3억 이하 38%", "5억 이하 40%", "10억 이하 42%", "10억 초과 45%"];
// 퇴직금 중간정산 계산기도 이 세율표를 쓴다
export const CGT_TAX_BRACKETS = TAX_BRACKETS.map((row, index) => ({ ...row, label: BRACKET_LABELS[index] }));

export const CGT_META = {
  slug: "capital-gains-tax-calculator",
  title: "양도소득세 계산기",
  seoTitle: "양도소득세 계산기 2026·2027 | 1주택 비과세·다주택 중과 계산",
  seoDescription:
    "판 가격과 산 가격, 보유·거주 기간을 입력하면 양도소득세를 바로 계산합니다. 2027년 다주택 중과 완화와 1주택 공제 변경을 반영해 파는 해별 세금도 비교합니다.",
  description:
    "1주택 비과세, 장기공제, 단기세율, 다주택 중과를 반영해 부동산을 팔 때 낼 세금을 계산합니다. 2026년부터 2029년 이후까지 파는 해별로 비교할 수 있습니다.",
  updatedAt: "2026-12",
  caution:
    "예상 금액입니다. 일시적 2주택, 상속주택, 공동명의, 같은 해에 여러 건을 판 경우는 따로 계산하지 않으니 신고 전에 홈택스나 세무사에게 확인하세요.",
  dataNote:
    "2026년 12월 22일 공포된 개정 소득세법(법률 제22151호)을 반영했습니다. 2027~2028년 중과 완화를 받는 주택의 세부 조건은 시행령에서 정해지며, 여기서는 2년 이상 보유한 집에 적용했습니다.",
};

export const CGT_DEFAULTS = {
  saleYear: 2026,
  propertyType: "house",
  houseCount: "one",
  adjustedZone: false,
  surchargeExcluded: false,
  fileIn2027: false,
  nonBusinessLand: false,
  residenceYears: 2,
  sellPrice: 600_000_000,
  acquirePrice: 300_000_000,
  expenses: 10_000_000,
  holdingMonths: 60,
};

export const CGT_SALE_YEARS = [
  { value: 2026, label: "2026년", optionLabel: "2026년 (5월 10일 이후)" },
  { value: 2027, label: "2027년", optionLabel: "2027년" },
  { value: 2028, label: "2028년", optionLabel: "2028년" },
  { value: 2029, label: "2029년 이후", optionLabel: "2029년 이후" },
];

export const CGT_PROPERTY_TYPES = [
  { value: "house", label: "주택 (아파트·다세대·단독)" },
  { value: "land", label: "토지" },
  { value: "commercial", label: "상가·업무용 건물" },
];

export const CGT_HOUSE_COUNTS = [
  { value: "one", label: "1주택", desc: "12억 이하 비과세 검토" },
  { value: "two", label: "2주택", desc: "조정대상지역이면 중과" },
  { value: "three_plus", label: "3주택 이상", desc: "조정대상지역이면 중과" },
];

export const CGT_QUICK_SELL = [
  { label: "3억", value: 300_000_000 },
  { label: "5억", value: 500_000_000 },
  { label: "7억", value: 700_000_000 },
  { label: "10억", value: 1_000_000_000 },
  { label: "15억", value: 1_500_000_000 },
  { label: "20억", value: 2_000_000_000 },
];

export const CGT_QUICK_ACQUIRE = [
  { label: "1억", value: 100_000_000 },
  { label: "2억", value: 200_000_000 },
  { label: "3억", value: 300_000_000 },
  { label: "5억", value: 500_000_000 },
  { label: "8억", value: 800_000_000 },
  { label: "10억", value: 1_000_000_000 },
];

const taxOf = (input: Partial<typeof CGT_DEFAULTS>) => capitalGainsTax({ ...CGT_DEFAULTS, ...input }).total;
const taxText = (input: Partial<typeof CGT_DEFAULTS>) => {
  const total = taxOf(input);
  return total ? `세금 약 ${formatEok(total)}` : "세금 없음";
};

const CASES: { label: string; desc: string; input: Partial<typeof CGT_DEFAULTS> }[] = [
  {
    label: "1주택, 10억에 매도",
    desc: "4억에 사서 5년 보유·거주, 2027년 양도",
    input: { saleYear: 2027, adjustedZone: true, sellPrice: 1_000_000_000, acquirePrice: 400_000_000, expenses: 15_000_000, residenceYears: 5 },
  },
  {
    label: "1주택, 15억에 매도",
    desc: "5억에 사서 8년 보유·4년 거주, 2027년 양도",
    input: { saleYear: 2027, adjustedZone: true, sellPrice: 1_500_000_000, acquirePrice: 500_000_000, expenses: 20_000_000, holdingMonths: 96, residenceYears: 4 },
  },
  {
    label: "2주택, 조정대상지역 집 매도",
    desc: "3억에 사서 5년 뒤 6억에, 2027년 양도",
    input: { saleYear: 2027, houseCount: "two", adjustedZone: true, residenceYears: 0 },
  },
  {
    label: "2주택, 그 밖의 지역 집 매도",
    desc: "2억에 사서 6년 뒤 5억에, 2027년 양도",
    input: { saleYear: 2027, houseCount: "two", sellPrice: 500_000_000, acquirePrice: 200_000_000, expenses: 8_000_000, holdingMonths: 72, residenceYears: 0 },
  },
  {
    label: "산 지 1년 안 된 집 매도",
    desc: "3억에 사서 11개월 뒤 4억에, 2027년 양도",
    input: { saleYear: 2027, sellPrice: 400_000_000, expenses: 5_000_000, holdingMonths: 11, residenceYears: 0 },
  },
  {
    label: "10년 보유한 토지 매도",
    desc: "1억에 사서 3억에, 2027년 양도",
    input: { saleYear: 2027, propertyType: "land", sellPrice: 300_000_000, acquirePrice: 100_000_000, expenses: 5_000_000, holdingMonths: 120, residenceYears: 0 },
  },
];

export const CGT_SIMULATION_CASES = CASES.map((item) => ({ ...item, taxNote: taxText(item.input) }));

export const CGT_YEAR_RULES = [
  { period: "2026년", surcharge: "+20%p / +30%p", oneHouse: "보유 연 4% + 거주 연 4%, 최대 80%", otherHouse: "보유 연 2%, 최대 30%" },
  { period: "2027년", surcharge: "+5%p / +10%p", oneHouse: "보유 연 4% + 거주 연 4%, 최대 80%", otherHouse: "보유 연 2%, 최대 30%" },
  { period: "2028년", surcharge: "+10%p / +15%p", oneHouse: "보유 연 2% + 거주 연 6%, 최대 80% (한도 20억 원)", otherHouse: "보유 연 1%(최대 15%)와 거주 연 2%(최대 30%) 중 높은 쪽" },
  { period: "2029년 이후", surcharge: "+20%p / +30%p", oneHouse: "거주 연 8%, 최대 80% (한도 10억 원)", otherHouse: "거주 연 2%, 최대 30%" },
];

const surchargeExample = { houseCount: "two", adjustedZone: true, residenceYears: 0 };
const surcharge2026 = formatEok(taxOf({ ...surchargeExample, saleYear: 2026 }));
const surcharge2027 = formatEok(taxOf({ ...surchargeExample, saleYear: 2027 }));
const surcharge2028 = formatEok(taxOf({ ...surchargeExample, saleYear: 2028 }));

export const CGT_TAX_TIPS = [
  {
    title: "2년 보유와 거주 요건",
    body: "1세대 1주택은 2년 이상 보유하면 12억 원까지 세금이 없습니다. 살 때 조정대상지역이었다면 2년 거주도 필요합니다.",
  },
  {
    title: "다주택자는 파는 해",
    body: `3억에 사서 5년 뒤 6억에 파는 조정대상지역 2주택자의 세금은 2026년 ${surcharge2026}, 2027년 ${surcharge2027}, 2028년 ${surcharge2028}입니다.`,
  },
  {
    title: "실제로 산 기간",
    body: "2028년부터 보유 기간에 대한 공제가 줄고 2029년에는 없어집니다. 전세를 준 1주택자는 거주 기간을 먼저 확인하세요.",
  },
  {
    title: "필요경비 증빙",
    body: "취득세, 중개보수, 법무사 비용, 발코니 확장이나 보일러 교체 같은 자본적 지출은 증빙이 있으면 차익에서 뺍니다. 도배·장판 같은 수선비는 빠집니다.",
  },
  {
    title: "증여받은 집은 10년",
    body: "배우자나 부모·자녀에게 증여받아 10년 안에 팔면 증여한 사람이 산 가격으로 차익을 계산합니다. 2022년까지 증여받은 집은 5년입니다.",
  },
  {
    title: "일시적 2주택",
    body: "이사하려고 새집을 사고 3년 안에 기존 집을 팔면 1주택 비과세를 받을 수 있습니다. 이때는 1주택을 골라 계산하세요.",
  },
];

export const CGT_FAQ = [
  {
    question: "1세대 1주택 비과세 요건은 무엇인가요?",
    answer:
      "2년 이상 보유하고 양도가액이 12억 원 이하면 세금이 없습니다. 살 때 조정대상지역이었던 집은 2년 이상 거주도 해야 합니다. 12억 원을 넘으면 넘는 비율만큼의 차익에만 세금을 냅니다.",
  },
  {
    question: "다주택자 중과는 2027년에 얼마나 줄어드나요?",
    answer:
      "조정대상지역 집을 2027년에 팔면 가산세율이 2주택은 20%p에서 5%p로, 3주택 이상은 30%p에서 10%p로 줄어듭니다. 2028년에는 각각 10%p와 15%p이고, 2029년부터 다시 20%p와 30%p입니다. 완화를 받는 주택의 조건은 시행령에서 정합니다.",
  },
  {
    question: "2026년에 이미 팔았는데 완화된 세율을 받을 수 있나요?",
    answer:
      "2026년 5월 10일부터 12월 31일 사이에 완화 대상 주택을 팔고 2027년에 예정신고나 확정신고를 하면 2주택 5%p, 3주택 이상 10%p를 적용합니다. 개정 소득세법 부칙 제14조에 정해져 있습니다. 신고 기한은 넘기지 않도록 주의하세요.",
  },
  {
    question: "장기보유특별공제는 언제 바뀌나요?",
    answer:
      "2027년에 파는 집까지는 지금과 같습니다. 2028년 양도분부터 1주택 공제가 보유 연 2%와 거주 연 6%로 바뀌고, 2029년부터는 거주 기간만 연 8%씩 최대 80%를 인정합니다. 공제액 한도도 2028년 20억 원, 2029년부터 10억 원이 생깁니다.",
  },
  {
    question: "기본공제 2,500만 원은 누가 받나요?",
    answer:
      "2027년 1월 1일 이후 10년 이상 거주한 1세대 1주택을 30억 원 이하에 팔 때 받습니다. 가족 등 특수관계인에게 팔면 제외됩니다. 그 밖에는 1년에 250만 원입니다.",
  },
  {
    question: "2년 안에 팔면 세금이 얼마나 되나요?",
    answer:
      "주택은 1년 미만 70%, 1년 이상 2년 미만 60%이고 토지·상가는 각각 50%와 40%입니다. 기본세율이나 중과세율로 계산한 세금이 더 크면 큰 쪽을 냅니다. 여기에 지방소득세 10%가 더 붙습니다.",
  },
  {
    question: "양도소득세는 언제까지 신고하나요?",
    answer:
      "집을 판 달의 말일부터 2개월 안에 예정신고를 합니다. 예를 들어 1월에 잔금을 받았다면 3월 31일까지입니다. 기한을 넘기면 무신고 가산세 20%와 납부지연 가산세가 붙습니다.",
  },
];

export const CGT_INTRO = [
  "부동산을 팔면 산 가격과 비용을 뺀 이익에 양도소득세를 냅니다. 같은 집이라도 몇 채를 가졌는지, 얼마나 오래 살았는지, 어느 해에 파는지에 따라 세금이 크게 달라집니다.",
  "1세대 1주택은 2년 이상 보유하고 12억 원 이하에 팔면 세금이 없습니다. 12억 원을 넘겨도 전체 차익이 아니라 넘는 비율만큼만 계산합니다. 15억 원에 팔았다면 차익의 20%가 과세 대상입니다.",
  `조정대상지역의 다주택자는 2026년 5월 10일부터 다시 중과를 적용받고 있습니다. 2027년과 2028년에는 가산세율이 낮아집니다. 3억 원에 사서 5년 뒤 6억 원에 파는 2주택자라면 2026년 ${surcharge2026}에서 2027년 ${surcharge2027}으로 줄어듭니다.`,
  "1주택자는 2028년부터 실제로 산 기간이 더 중요해집니다. 10년 보유하고 10년 거주했다면 공제율은 80%로 그대로지만, 10년 보유하고 2년만 거주했다면 2027년 48%에서 2029년 16%로 줄어듭니다.",
  "계산 결과에서는 낼 세금과 함께 파는 해별 비교를 확인하세요. 보유·거주 기간이 늘어나는 효과는 비교에 넣지 않았으므로, 1~2년 뒤에 팔 계획이라면 기간도 늘려서 다시 계산하는 것이 정확합니다.",
];

export const CGT_SOURCES = [
  "세율과 중과: 소득세법 제55조·제104조, 개정 소득세법(법률 제22151호, 2026년 12월 22일 공포) 제104조 제8항·제9항",
  "장기공제: 2027년 양도분까지 현행 제95조, 2028년 양도분부터 개정 제95조",
  "기본공제: 제103조. 10년 이상 거주한 1주택은 2027년 양도분부터 2,500만 원",
  "비과세: 제89조. 양도가액 12억 원 이하 1세대 1주택",
  "지방소득세: 양도소득세의 10%",
];

export const CGT_SOURCE_LINKS = [
  { href: "https://www.law.go.kr/법령/소득세법/제104조", label: "소득세법 제104조 양도소득세 세율 (국가법령정보센터)" },
  { href: "https://www.law.go.kr/법령/소득세법/제95조", label: "소득세법 제95조 장기보유특별공제 (국가법령정보센터)" },
  { href: "https://www.hometax.go.kr/", label: "양도소득세 신고와 모의계산 (국세청 홈택스)" },
];

export const CGT_RELATED_LINKS = [
  { href: "/reports/real-estate-tax-reform-2026/", label: "2027년 부동산 세금 바뀌는 점" },
  { href: "/reports/multi-house-tax-2026/", label: "다주택자 세금 분석 2026" },
  { href: "/tools/gift-tax-calculator/", label: "증여세 계산기" },
  { href: "/tools/real-estate-acquisition-tax/", label: "부동산 취득세 계산기" },
  { href: "/tools/apartment-holding-tax/", label: "아파트 보유세 계산기" },
];
