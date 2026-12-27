/**
 * 상세 안내(SeoContent) 본문 끝에 붙는 핵심 계산기 문장 링크.
 * - 글 내용에서 자연스럽게 이어지는 계산기만 넣는다. 한 페이지에 최대 2개.
 * - 본문이나 관련 목록에 이미 같은 계산기 링크가 있는 페이지에는 넣지 않는다.
 * - 공무원 글에는 야근수당 계산기를 넣지 않는다. (초과근무수당 기준이 근로기준법과 다름)
 * scripts/check-core-calculator-links.mjs 가 검사한다.
 */
export interface CoreCalculatorSentence {
  before: string;
  href: string;
  label: string;
  after: string;
}

const CGT = { href: "/tools/capital-gains-tax-calculator/", label: "양도소득세 계산기" };
const GIFT = { href: "/tools/gift-tax-calculator/", label: "증여세 계산기" };
const OVERTIME = { href: "/tools/overtime-pay-calculator/", label: "야근수당 계산기" };
const HEALTH = { href: "/tools/health-insurance-premium-calculator/", label: "건강보험료 계산기" };
const GAJUM = { href: "/tools/apt-cheonyak-gajum-calculator/", label: "아파트 청약 가점 계산기" };
const JEONSE = { href: "/tools/jeonse-vs-wolse-calculator/", label: "전세 vs 월세 손익 계산기" };
const CONVERT = { href: "/tools/jeonwolse-conversion/", label: "전월세 전환율 계산기" };
const REFINANCE = { href: "/tools/loan-refinancing-calculator/", label: "대출 갈아타기 계산기" };
const ACQUISITION = { href: "/tools/real-estate-acquisition-tax/", label: "부동산 취득세 계산기" };

const SENTENCES = {
  cgtSell: { ...CGT, before: "나중에 집을 팔 때 낼 세금은 ", after: "에서 파는 해별로 비교할 수 있습니다." },
  cgtHolding: { ...CGT, before: "계속 보유할지 팔지 고민 중이라면 ", after: "에서 팔 때 낼 세금도 함께 확인하세요." },
  cgtProfit: { ...CGT, before: "집값이 올라도 팔 때 세금을 내면 남는 돈은 줄어듭니다. ", after: "에서 세금을 확인해 보세요." },
  giftHome: { ...GIFT, before: "집값 일부를 가족에게 받는다면 ", after: "에서 관계별 공제와 낼 세금을 먼저 확인하세요." },
  giftWedding: { ...GIFT, before: "결혼 자금을 부모에게 받는다면 ", after: "에서 혼인·출산 공제를 적용한 세금을 확인할 수 있습니다." },
  giftOther: { ...GIFT, before: "배우자나 부모, 형제에게 주는 경우는 ", after: "에서 관계별 공제로 계산할 수 있습니다." },
  overtimeShift: { ...OVERTIME, before: "밤 근무나 휴일 근무가 있다면 ", after: "에 근무 시간을 넣어 법정 수당을 확인할 수 있습니다." },
  overtimeContract: { ...OVERTIME, before: "연봉에 야근수당이 포함된 계약이라면 ", after: "에서 실제 야근 시간만큼 받고 있는지 확인해 보세요." },
  overtimePart: { ...OVERTIME, before: "하루 8시간을 넘기거나 밤 10시 이후에 일한 시간은 ", after: "에서 따로 계산해 보세요." },
  healthPay: { ...HEALTH, before: "월급에서 빠지는 건강보험료와 장기요양보험료만 보려면 ", after: "에 월급을 넣어 보세요." },
  healthRetire: { ...HEALTH, before: "퇴직하면 건강보험이 지역가입자로 바뀔 수 있습니다. ", after: "의 퇴직 전환 비교에서 달라지는 보험료를 확인하세요." },
  healthCriteria: { ...HEALTH, before: "건강보험료 고지액을 모르고 월급만 안다면 ", after: "로 본인 부담액을 먼저 추정해 볼 수 있습니다." },
  gajumNew: { ...GAJUM, before: "새 아파트 분양도 생각한다면 ", after: "에서 내 점수를 확인해 보세요." },
  jeonseRent: { ...JEONSE, before: "바로 사지 않고 빌려 살 생각이라면 ", after: "에서 어느 쪽이 비용이 적은지 비교할 수 있습니다." },
  jeonseChoice: { ...JEONSE, before: "전세와 월세 사이에서 고민 중이라면 ", after: "에서 대출 이자와 보증금까지 넣어 비교해 보세요." },
  convertRenew: { ...CONVERT, before: "집주인이 보증금 일부를 월세로 바꾸자고 하면 ", after: "에서 법정 상한을 넘는지 확인하세요." },
  refinanceHome: { ...REFINANCE, before: "이미 받은 주택담보대출이 있다면 ", after: "에서 수수료를 빼고도 이득인지 확인할 수 있습니다." },
  refinanceBudget: { ...REFINANCE, before: "매달 나가는 대출이자를 줄이고 싶다면 ", after: "에서 수수료를 뺀 절감액을 확인해 보세요." },
  acquisitionBuy: { ...ACQUISITION, before: "집을 살 때는 매매가 말고 취득세도 필요합니다. ", after: "에서 지방교육세까지 더한 금액을 확인하세요." },
  acquisitionMulti: { ...ACQUISITION, before: "이미 집이 있거나 조정대상지역에서 산다면 취득세가 크게 늘 수 있습니다. ", after: "에서 주택 수별 세율을 확인하세요." },
  acquisitionBeforeCut: { ...ACQUISITION, before: "감면을 받기 전 취득세가 얼마인지는 ", after: "에서 확인할 수 있습니다." }
} satisfies Record<string, CoreCalculatorSentence>;

type SentenceId = keyof typeof SENTENCES;

export const PAGE_SENTENCES: Record<string, readonly [SentenceId] | readonly [SentenceId, SentenceId]> = {
  // 집을 사려는 사람
  "/tools/home-purchase-fund/": ["acquisitionMulti", "giftHome"],
  "/tools/income-home-affordability/": ["acquisitionBuy", "gajumNew"],
  "/tools/newlywed-rent-vs-buy/": ["giftWedding", "jeonseChoice"],
  "/reports/first-home-buyer-benefits-2026/": ["acquisitionBeforeCut", "giftHome"],
  "/reports/seoul-housing-affordability-map-2026/": ["acquisitionBuy", "gajumNew"],
  "/reports/dongtan-20-billion-apartment-affordability-2026/": ["acquisitionBuy", "giftHome"],
  "/reports/seoul-84-apartment-prices/": ["acquisitionBuy", "gajumNew"],
  "/reports/seoul-apartment-price-2026/": ["acquisitionBuy", "cgtSell"],
  "/reports/seoul-housing-2016-vs-2026/": ["cgtProfit", "jeonseRent"],
  "/reports/seoul-apartment-jeonse-report/": ["acquisitionBuy"],
  "/reports/2026-seoul-apt-cheonyak-cutline/": ["acquisitionBuy", "jeonseRent"],
  "/tools/samsung-electronics-housing-loan-benefit-calculator/": ["acquisitionBuy"],
  "/reports/samsung-shuttle-real-estate-2026/": ["acquisitionBuy", "jeonseRent"],
  "/reports/sk-hynix-shuttle-real-estate-2026/": ["acquisitionBuy", "jeonseRent"],
  "/reports/yongin-vs-pyeongtaek-cluster-housing-2026/": ["acquisitionBuy", "gajumNew"],
  "/reports/dongtan-hot-apartment-ranking-2026/": ["acquisitionBuy", "cgtProfit"],
  "/reports/gyeonggi-south-leader-apartment-comparison-2026/": ["acquisitionBuy", "cgtSell"],
  "/reports/bundang-redevelopment-vs-dongtan-newbuild-2026/": ["cgtSell", "gajumNew"],
  "/reports/bundang-apartment-price-2026/": ["cgtSell", "jeonseRent"],
  "/reports/dongtan-apartment-price-2026/": ["gajumNew", "cgtSell"],
  "/reports/gwanggyo-apartment-price-2026/": ["cgtSell", "jeonseRent"],
  "/reports/hanam-misa-apartment-price-2026/": ["gajumNew", "cgtSell"],
  "/reports/suji-apartment-price-2026/": ["cgtSell", "jeonseRent"],
  "/reports/suwon-yeongtong-apartment-price-2026/": ["gajumNew", "jeonseRent"],

  // 집을 가진 사람
  "/tools/apartment-holding-tax/": ["cgtHolding", "refinanceHome"],
  "/tools/property-tax-september-payment-calculator-2026/": ["cgtHolding", "refinanceHome"],
  "/reports/property-tax-payment-2026/": ["cgtHolding", "refinanceHome"],
  "/reports/multi-house-tax-2026/": ["cgtHolding"],
  "/reports/president-bundang-apartment-mortgage-sale-2026/": ["cgtSell"],
  "/tools/apartment-interior-cost-calculator/": ["cgtSell"],
  "/reports/seoul-mortgage-refinancing-2026/": ["refinanceHome"],
  "/tools/couple-monthly-cashflow-calculator/": ["refinanceBudget"],

  // 전세·월세로 사는 사람
  "/tools/youth-rent-support-calculator/": ["jeonseChoice", "convertRenew"],
  "/tools/housing-benefit-income-recognition/": ["convertRenew"],
  "/tools/moving-cost-calculator/": ["jeonseChoice"],
  "/reports/single-household-living-cost-2026/": ["jeonseChoice", "convertRenew"],

  // 결혼·증여
  "/tools/gift-tax-child-calculator/": ["giftOther"],
  "/tools/wedding-budget-calculator/": ["giftWedding", "jeonseChoice"],
  "/reports/wedding-cost-2016-vs-2026/": ["giftWedding", "jeonseChoice"],
  "/reports/newlywed-cost-2026/": ["giftWedding", "jeonseChoice"],
  "/reports/newlywed-government-support-2026/": ["giftWedding"],

  // 직장인 급여
  "/tools/four-insurance-calculator/": ["healthPay"],
  "/reports/employee-tax-insurance-rates-2026/": ["healthPay", "overtimeContract"],
  "/reports/employee-tax-insurance-rates-2027/": ["healthPay", "overtimeContract"],
  "/tools/negotiation/": ["overtimeContract", "healthPay"],
  "/tools/salary/": ["overtimeContract"],
  "/tools/salary-tier/": ["overtimeContract"],
  "/reports/it-si-sm-salary-comparison-2026/": ["overtimeContract"],
  "/reports/it-salary-top10/": ["overtimeContract"],
  "/reports/new-employee-salary-2026/": ["overtimeContract", "healthPay"],
  "/reports/large-company-salary-growth-by-years-2026/": ["overtimeContract"],
  "/tools/nurse-salary-calculator/": ["overtimeShift"],
  "/reports/nurse-salary-2026/": ["overtimeShift"],
  "/tools/pharmacist-salary-calculator/": ["overtimeShift"],
  "/reports/pharmacist-salary-2026/": ["overtimeShift"],
  "/tools/cleaning-job-salary-calculator-2026/": ["overtimePart"],
  "/tools/caregiver-certificate-roi-calculator-2026/": ["overtimeShift"],
  "/reports/work-study-vs-part-time-comparison-2026/": ["overtimePart"],

  // 퇴직·건강보험
  "/tools/unemployment-benefit-calculator/": ["healthRetire"],
  "/tools/peak-wage-retirement-calculator/": ["healthRetire"],
  "/tools/retirement-dc-db-calculator/": ["healthRetire"],
  "/tools/retirement-fund-depletion/": ["healthRetire"],
  "/tools/pension-optimal-age/": ["healthRetire"],
  "/reports/pension-age-comparison-2026/": ["healthRetire"],
  "/reports/retirement-pension-dc-db-irp-2026/": ["healthRetire"],
  "/reports/retirement-pension-db-to-dc-peak-wage-2026/": ["healthRetire"],
  "/tools/postnatal-care-income-eligibility/": ["healthCriteria"]
};

export const getCoreCalculatorSentences = (pathname: string): readonly CoreCalculatorSentence[] => {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return (PAGE_SENTENCES[path] ?? []).map((id) => SENTENCES[id]);
};
