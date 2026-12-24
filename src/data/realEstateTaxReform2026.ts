export const RTR_META = {
  slug: "real-estate-tax-reform-2026",
  title: "2027년 부동산 세금, 확정된 변경 내용",
  description:
    "2026년 12월 22일 공포된 종합부동산세법과 소득세법 개정 내용을 정리했습니다. 실거주 1주택 종부세 공제 14억 원, 다주택 양도세 중과 완화, 거주 중심 장기공제를 확인하세요.",
  seoTitle: "2026 부동산 세제개편 확정 | 2027년 종부세·양도세 변경",
  seoDescription:
    "12월 22일 공포된 부동산 세법을 정리했습니다. 1주택 종부세 공제 실거주 14억·비거주 12억, 2027년 다주택 양도세 중과 +5%p, 거주 중심 장기공제의 시행 시기를 비교합니다.",
  updatedAt: "2026-12-25",
  policyStatus: "PROMULGATED" as const,
  policyStatusLabel: "법률 공포",
  nextMilestone:
    "2027년 1월 1일부터 시행하며, 장기공제 개편은 2028년 양도분부터 적용합니다. 공정시장가액비율과 중과 완화 대상 주택은 시행령에서 정합니다",
  dataNote:
    "이 페이지는 2026년 12월 22일 공포된 종합부동산세법(법률 제22153호)과 소득세법(법률 제22151호) 개정문을 기준으로 정리했습니다. 8월 정부안과 달라진 내용은 최종 법률에 맞췄습니다.",
};

export type PolicyStatus =
  | "RUMOR"
  | "GOVERNMENT_REVIEW"
  | "GOVERNMENT_ANNOUNCED"
  | "BILL_SUBMITTED"
  | "ASSEMBLY_PASSED"
  | "PROMULGATED"
  | "EFFECTIVE";

export type TimelineStep = {
  status: PolicyStatus;
  label: string;
  dateLabel: string;
  isCurrent: boolean;
  isDone: boolean;
};

export const RTR_TIMELINE: TimelineStep[] = [
  { status: "GOVERNMENT_REVIEW", label: "정부·전문가 의견수렴", dateLabel: "2026년 7월", isCurrent: false, isDone: true },
  { status: "GOVERNMENT_REVIEW", label: "대통령 주재 종합토론회", dateLabel: "2026년 7월 23일", isCurrent: false, isDone: true },
  { status: "GOVERNMENT_ANNOUNCED", label: "정부 세제개편안 발표", dateLabel: "2026년 8월 3일", isCurrent: false, isDone: true },
  { status: "ASSEMBLY_PASSED", label: "국회 본회의 의결", dateLabel: "2026년 12월 2일", isCurrent: false, isDone: true },
  { status: "PROMULGATED", label: "법률 공포", dateLabel: "2026년 12월 22일", isCurrent: true, isDone: true },
  { status: "EFFECTIVE", label: "시행", dateLabel: "2027년 1월 1일부터 항목별 시행", isCurrent: false, isDone: false },
];

/**
 * "법률 확정" = 공포된 법률에 들어간 내용
 * "시행령 예정" = 법률이 시행령에 맡겨 아직 숫자가 정해지지 않은 내용
 * "변경 없음" = 이번 개정에 들어가지 않은 내용
 */
export type PolicySourceType = "법률 확정" | "시행령 예정" | "변경 없음";

export type ReviewItem = {
  id: string;
  category: string;
  current: string;
  reviewDirection: string;
  sourceType: PolicySourceType;
  sourceLabel: string;
  sourceUrl: string;
};

export const RTR_REVIEW_ITEMS: ReviewItem[] = [
  {
    id: "one-house-deduction",
    category: "1세대 1주택 종부세 기본공제",
    current: "공시가격 12억 원 (실거주·비거주 동일)",
    reviewDirection: "2027년부터 실거주 14억 원, 비거주 12억 원. 1세대 1주택자는 공시가격 14억 원 이하면 거주하지 않아도 종부세 대상이 아님",
    sourceType: "법률 확정",
    sourceLabel: "종합부동산세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292835",
  },
  {
    id: "general-deduction",
    category: "그 밖의 개인 종부세 기본공제",
    current: "9억 원",
    reviewDirection: "2027년부터 4억 원 + 5억 원 × (거주하는 집 가격 ÷ 전체 주택 가격)",
    sourceType: "법률 확정",
    sourceLabel: "종합부동산세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292835",
  },
  {
    id: "high-price-rate",
    category: "종부세 세율",
    current: "과세표준 6억~12억 원 구간 1.0%",
    reviewDirection: "2027년부터 같은 구간 1.3%, 그 위 구간도 인상",
    sourceType: "법률 확정",
    sourceLabel: "종합부동산세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292835",
  },
  {
    id: "tax-base-standard",
    category: "종부세 다주택 중과",
    current: "3주택 이상은 높은 세율표 적용",
    reviewDirection: "2027년까지 3주택 이상 별도 세율 유지, 2028년부터 주택 수와 관계없이 한 가지 세율표 적용",
    sourceType: "법률 확정",
    sourceLabel: "종합부동산세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292835",
  },
  {
    id: "holding-credit",
    category: "1주택 종부세 장기 세액공제",
    current: "5년 이상 보유하면 공제",
    reviewDirection: "거주 기간 기준으로 변경. 2027년은 보유·거주 중 유리한 쪽. 공제 한도 2027년 800만 원, 2028년부터 600만 원",
    sourceType: "법률 확정",
    sourceLabel: "종합부동산세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292835",
  },
  {
    id: "fair-market-ratio",
    category: "종부세 공정시장가액비율",
    current: "주택분 60%",
    reviewDirection: "법에서 정한 하한이 60%에서 70%로 상향. 실제 적용 비율은 시행령에서 결정",
    sourceType: "시행령 예정",
    sourceLabel: "종합부동산세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292835",
  },
  {
    id: "multi-house-transfer-surcharge",
    category: "다주택 양도세 중과",
    current: "조정대상지역 2주택 +20%p, 3주택 이상 +30%p",
    reviewDirection: "2027년 +5%p / +10%p, 2028년 +10%p / +15%p, 2029년부터 다시 +20%p / +30%p. 대상 주택의 조건은 시행령에서 결정",
    sourceType: "법률 확정",
    sourceLabel: "소득세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292829",
  },
  {
    id: "long-term-deduction",
    category: "1세대 1주택 장기공제",
    current: "보유 연 4% + 거주 연 4%, 최대 80%",
    reviewDirection: "2028년 보유 연 2% + 거주 연 6%, 2029년부터 거주 연 8%만 인정. 최대 80%는 유지",
    sourceType: "법률 확정",
    sourceLabel: "소득세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292829",
  },
  {
    id: "deduction-cap",
    category: "주택 장기공제 한도액",
    current: "한도 없음",
    reviewDirection: "2028년 20억 원, 2029년부터 10억 원 (1인당 연간, 주택별로 각각)",
    sourceType: "법률 확정",
    sourceLabel: "소득세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292829",
  },
  {
    id: "long-residence-basic-deduction",
    category: "10년 거주 1주택 양도소득 기본공제",
    current: "연 250만 원",
    reviewDirection: "2027년부터 10년 이상 거주하고 30억 원 이하에 팔면 연 2,500만 원",
    sourceType: "법률 확정",
    sourceLabel: "소득세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292829",
  },
  {
    id: "non-business-land",
    category: "비사업용 토지 양도세",
    current: "기본세율 +10%p, 장기공제 최대 30%",
    reviewDirection: "2028년부터 기본세율 +20%p, 장기공제 없음",
    sourceType: "법률 확정",
    sourceLabel: "소득세법 개정문",
    sourceUrl: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292829",
  },
];

/**
 * 2026년 세제개편 검토와는 별개로 이미 시행 중인 제도.
 * 인구감소지역 세컨드홈 특례는 2025-08 확대 시행됐으므로 위 RTR_REVIEW_ITEMS(검토 중 항목)에는 포함하지 않는다.
 */
export const RTR_CURRENT_POLICY = {
  title: "인구감소지역 세컨드홈 특례는 이미 시행 중입니다",
  body:
    "비수도권 인구감소지역(및 인구감소 관심지역) 주택의 세컨드홈 특례 가액 기준은 2025년 8월 확대 시행되어 공시가격 9억 원 이하까지 적용됩니다. 수도권 일부 대상 지역은 4억 원 이하 기준이 유지됩니다. 이번 세법 개정과는 별개입니다.",
  sourceLabel: "한국경제 (2025-08-17)",
  sourceUrl: "https://www.hankyung.com/article/2025081742506",
};

export type ImpactCard = {
  id: string;
  title: string;
  direction: "영향 제한 가능" | "부담 증가 가능" | "기준에 따라 다름" | "현재 특례 확인";
  summary: string;
};

export const RTR_IMPACT_BY_TYPE: ImpactCard[] = [
  {
    id: "one-house-resident",
    title: "실거주 1주택자",
    direction: "영향 제한 가능",
    summary:
      "종부세 기본공제가 12억 원에서 14억 원으로 늘어납니다. 10년 이상 거주했다면 양도세 장기공제 80%도 그대로이고, 30억 원 이하에 팔 때 기본공제가 2,500만 원으로 커집니다. 공시가격이 높은 집은 세율 인상으로 종부세가 늘 수 있습니다.",
  },
  {
    id: "one-house-non-resident",
    title: "비거주 1주택자 (전세·공실)",
    direction: "부담 증가 가능",
    summary:
      "종부세 기본공제는 12억 원으로 유지됩니다. 정부안에 있던 9억 원 축소는 최종 법률에서 빠졌습니다. 다만 2028년부터 양도세의 보유 기간 공제가 줄고 2029년에는 없어지므로, 거주 기간이 짧으면 양도세가 늘어납니다.",
  },
  {
    id: "low-price-multi-house",
    title: "저가주택 다주택자",
    direction: "기준에 따라 다름",
    summary:
      "2028년부터 3주택 이상 별도 세율이 없어집니다. 반면 기본공제는 4억 원에 거주하는 집의 비중만큼 최대 5억 원을 더하는 방식이라, 거주하지 않는 집이 많으면 공제가 9억 원보다 줄어듭니다.",
  },
  {
    id: "high-price-house",
    title: "고가·초고가 주택 보유자",
    direction: "부담 증가 가능",
    summary:
      "과세표준 6억 원을 넘는 구간의 종부세율이 오르고 공정시장가액비율 하한도 70%로 올라갑니다. 양도세 장기공제에는 2028년 20억 원, 2029년부터 10억 원 한도가 생깁니다.",
  },
  {
    id: "multi-house-seller",
    title: "매도를 고려 중인 다주택자",
    direction: "기준에 따라 다름",
    summary:
      "조정대상지역 집의 양도세 중과가 2027년에 가장 낮습니다. 2주택 +5%p, 3주택 이상 +10%p이고 2028년에는 +10%p, +15%p로 오릅니다. 2026년 5월 10일 이후 판 집도 2027년에 신고하면 2027년 세율을 적용합니다.",
  },
  {
    id: "population-decline-buyer",
    title: "인구감소지역 주택 매수자",
    direction: "현재 특례 확인",
    summary:
      "세컨드홈 특례 가액 기준(공시가격 9억 원 이하, 수도권 일부 4억 원 이하)은 이미 시행 중인 제도입니다. 이번 세법 개정과는 별개이므로, 매수 예정 지역이 특례 대상인지와 취득일 기준을 먼저 확인하세요.",
  },
];

export type ExplainerCard = {
  id: string;
  question: string;
  answer: string;
};

export const RTR_EXPLAINERS: ExplainerCard[] = [
  {
    id: "fair-market-ratio-explainer",
    question: "공정시장가액비율이란? (재산세 vs 종부세 구분)",
    answer:
      "공정시장가액비율은 공시가격에서 과세표준을 계산할 때 곱하는 비율입니다. 지방세인 재산세와 국세인 종합부동산세에 각각 별도의 공정시장가액비율이 있어 혼동하기 쉽습니다. 이번 개정은 종부세 비율의 법정 하한을 60%에서 70%로 올렸고, 실제 비율은 시행령에서 정합니다. 재산세 비율은 이번 종합부동산세법 개정 대상이 아닙니다.",
  },
  {
    id: "tax-base-explainer",
    question: "종부세 다주택 중과가 없어지면 뭐가 달라지나?",
    answer:
      "지금은 3주택 이상이면 더 높은 세율표를 적용합니다. 2028년부터는 주택 수와 관계없이 합산한 공시가격이 같으면 같은 세율을 적용합니다. 다만 과세표준 6억 원을 넘는 구간의 세율은 지금의 2주택 이하 세율보다 높아집니다.",
  },
  {
    id: "long-term-deduction-explainer",
    question: "장기보유특별공제는 어떻게 바뀌나?",
    answer:
      "지금까지는 실거주 없이 오래 보유하기만 해도 공제를 받을 수 있어, 전세를 준 장기보유 고가주택도 상당한 공제를 받는 경우가 있었습니다. 2027년에 파는 집까지는 지금과 같고, 2028년부터 주택은 '장기거주 소득공제'로 바뀝니다. 2028년에는 보유 연 2%와 거주 연 6%를 더하고, 2029년부터는 거주 연 8%만 인정합니다.",
  },
];

export type SimulationRow = {
  baseAmount: string;
  at60: string;
  at70: string;
  at80: string;
  increaseVs60: string;
};

export const RTR_FAIR_MARKET_SIMULATION: SimulationRow[] = [
  { baseAmount: "3억 원", at60: "1.8억 원", at70: "2.1억 원", at80: "2.4억 원", increaseVs60: "+33.3%" },
  { baseAmount: "5억 원", at60: "3억 원", at70: "3.5억 원", at80: "4억 원", increaseVs60: "+33.3%" },
  { baseAmount: "10억 원", at60: "6억 원", at70: "7억 원", at80: "8억 원", increaseVs60: "+33.3%" },
  { baseAmount: "20억 원", at60: "12억 원", at70: "14억 원", at80: "16억 원", increaseVs60: "+33.3%" },
];

export const RTR_SIMULATION_NOTE =
  "위 표는 과세표준(공시가격 반영분)만 계산한 값입니다. 과세표준은 최대 33.3% 증가하지만, 최종 세액이 그대로 그만큼 오르는 것은 아닙니다. 세율 구간, 세부담 상한, 세액공제에 따라 실제 증가율은 달라집니다. 법에서 정한 하한은 2027년부터 70%이고 실제 비율은 시행령에서 정합니다. 앞선 언론 시뮬레이션에서는 특정 고가 단독주택 사례에서 비율 60%→80% 가정 시 보유세가 약 697만 원에서 808만 원으로 약 15.9% 증가하는 것으로 분석된 바 있습니다.";

export type ProcedureRow = { item: string; procedure: string; speed: string };

export const RTR_LAW_VS_DECREE: ProcedureRow[] = [
  { item: "종부세 기본공제·세율", procedure: "2027년 6월 1일 과세분부터", speed: "법률 확정" },
  { item: "종부세 3주택 이상 별도 세율 폐지", procedure: "2028년 과세분부터", speed: "법률 확정" },
  { item: "종부세 공정시장가액비율", procedure: "2027년 과세분부터 하한 70%", speed: "실제 비율은 시행령에서 결정" },
  { item: "다주택 양도세 중과 완화", procedure: "2027~2028년 양도분", speed: "대상 주택 조건은 시행령에서 결정" },
  { item: "10년 거주 1주택 기본공제 2,500만 원", procedure: "2027년 1월 1일 양도분부터", speed: "법률 확정" },
  { item: "장기거주 소득공제·한도액", procedure: "2028년 1월 1일 양도분부터", speed: "법률 확정" },
  { item: "비사업용 토지 +20%p", procedure: "2028년 1월 1일 양도분부터", speed: "법률 확정" },
];

export type LtdRow = { period: string; until2027: string; in2028: string; from2029: string };

// 1세대 1주택, 보유 기간과 거주 기간별 공제율
export const RTR_LTD_CURRENT: LtdRow[] = [
  { period: "5년 보유, 5년 거주", until2027: "40%", in2028: "40%", from2029: "40%" },
  { period: "10년 보유, 2년 거주", until2027: "48%", in2028: "32%", from2029: "16%" },
  { period: "10년 보유, 5년 거주", until2027: "60%", in2028: "50%", from2029: "40%" },
  { period: "10년 보유, 10년 거주", until2027: "80%", in2028: "80%", from2029: "80%" },
];

export const RTR_CHECKLIST: string[] = [
  "2027년 공시가격이 나오면 합산 금액이 종부세 기준을 넘는지 확인",
  "1세대 1주택이면 실제 거주 여부와 전입일 확인",
  "보유 기간과 실제 거주 기간을 나눠서 정리",
  "다주택이면 거주하는 집이 전체 주택 가격에서 차지하는 비중 계산",
  "다주택 매도 계획이 있으면 2027년과 2028년 양도세 비교",
  "2026년 5월 10일 이후 조정대상지역 집을 팔았다면 2027년 신고 때 완화 세율 확인",
  "공정시장가액비율과 중과 완화 대상을 정하는 시행령 확인",
];

export type FaqItem = { question: string; answer: string };

export const RTR_FAQ: FaqItem[] = [
  {
    question: "2026 부동산 세제개편은 확정됐나요?",
    answer:
      "네. 2026년 12월 2일 국회 본회의를 통과했고 12월 22일 종합부동산세법과 소득세법 개정 법률이 공포됐습니다. 대부분 2027년 1월 1일부터 시행합니다. 종부세 공정시장가액비율과 양도세 중과 완화 대상 주택은 시행령에서 정합니다.",
  },
  {
    question: "전세를 준 1주택자의 종부세 공제는 9억 원으로 줄어드나요?",
    answer:
      "아닙니다. 9억 원은 8월 정부안에 있던 내용이고 최종 법률은 12억 원을 유지했습니다. 또 1세대 1주택자는 공시가격이 14억 원 이하면 거주하지 않아도 종부세를 내지 않습니다.",
  },
  {
    question: "실거주 1주택자도 종부세가 오르나요?",
    answer:
      "기본공제가 12억 원에서 14억 원으로 늘어 공시가격 14억 원까지는 종부세가 없습니다. 공시가격이 훨씬 높은 집은 과세표준 6억 원을 넘는 구간의 세율이 오르고 공정시장가액비율도 올라가 세금이 늘 수 있습니다.",
  },
  {
    question: "다주택자의 종부세 공제는 어떻게 바뀌나요?",
    answer:
      "9억 원을 똑같이 빼던 방식에서 4억 원에 최대 5억 원을 더하는 방식으로 바뀝니다. 더하는 금액은 5억 원에 거주하는 집이 전체 주택 가격에서 차지하는 비율을 곱해 구합니다. 가진 집에 전혀 거주하지 않으면 공제는 4억 원입니다.",
  },
  {
    question: "다주택 양도세 중과 완화는 언제까지인가요?",
    answer:
      "2027년과 2028년에 파는 집까지입니다. 조정대상지역 2주택은 2027년 +5%p, 2028년 +10%p이고 3주택 이상은 각각 +10%p, +15%p입니다. 2029년부터는 다시 +20%p와 +30%p를 적용합니다.",
  },
  {
    question: "장기보유특별공제는 바로 바뀌나요?",
    answer:
      "2027년에 파는 집까지는 지금과 같습니다. 2028년 1월 1일 이후 파는 집부터 거주 기간 중심으로 바뀝니다. 10년 보유하고 2년 거주한 1주택자의 공제율은 48%에서 2028년 32%, 2029년 16%로 줄어듭니다.",
  },
  {
    question: "집을 팔 계획이면 2027년이 유리한가요?",
    answer:
      "조정대상지역의 다주택자와 거주 기간이 짧은 1주택자는 2027년에 세율과 공제가 가장 유리한 편입니다. 오래 거주한 1주택자는 해가 바뀌어도 차이가 작습니다. 보유 기간, 차익, 집값에 따라 달라지므로 양도소득세 계산기에서 파는 해별로 비교해 보세요.",
  },
];

export type RelatedLink = { label: string; href: string; desc: string };

export const RTR_RELATED_LINKS: RelatedLink[] = [
  {
    label: "아파트 보유세 계산기",
    href: "/tools/apartment-holding-tax/",
    desc: "공정시장가액비율을 직접 조정해 재산세·종부세를 계산합니다.",
  },
  {
    label: "양도소득세 계산기",
    href: "/tools/capital-gains-tax-calculator/",
    desc: "2026년부터 2029년까지 파는 해별 양도세를 비교합니다.",
  },
  {
    label: "부동산 취득세 계산기",
    href: "/tools/real-estate-acquisition-tax/",
    desc: "매수 시 취득세를 미리 계산합니다.",
  },
  {
    label: "2026 다주택자 세금 완전 분석",
    href: "/reports/multi-house-tax-2026/",
    desc: "취득세·보유세·양도세 구조를 단계별로 정리한 심층 리포트입니다.",
  },
  {
    label: "2026 재산세 납부기간 총정리",
    href: "/reports/property-tax-payment-2026/",
    desc: "재산세 납부 일정과 6월 1일 과세기준일을 확인합니다.",
  },
];

export type SourceTableRow = {
  date: string;
  source: string;
  content: string;
  nature: string;
  url: string;
};

export const RTR_SOURCE_TABLE: SourceTableRow[] = [
  {
    date: "2026-12-22",
    source: "소득세법 일부개정법률 (법률 제22151호)",
    content: "장기거주 소득공제, 1주택 기본공제 2,500만 원, 다주택 중과 완화, 비사업용 토지",
    nature: "공포된 법률",
    url: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292829",
  },
  {
    date: "2026-12-22",
    source: "종합부동산세법 일부개정법률 (법률 제22153호)",
    content: "기본공제, 세율, 공정시장가액비율 하한, 거주 기간 세액공제",
    nature: "공포된 법률",
    url: "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292835",
  },
  {
    date: "2026-08-03",
    source: "뉴시스",
    content: "초고가·비거주 주택 종부세 인상, 2028년까지 다주택 매도 기회 부여 등 세제개편안 발표 내용",
    nature: "정부 발표 · 언론 보도",
    url: "https://www.newsis.com/view/NISX20260803_0003733454",
  },
  {
    date: "2026-08-03",
    source: "재정경제부 2026년 세제개편안 문답자료",
    content: "장기보유특별공제 거주 중심 개편, 종부세 기본공제·세율 변경 등 공식 문답자료",
    nature: "정부 공식 자료",
    url: "https://mofe.go.kr/com/cmm/fms/FileDown.do?atchFileId=ATCH_000000000032335&fileSn=8",
  },
  {
    date: "2026-08-04",
    source: "이데일리",
    content: "\"너무 복잡해진 세법\" 부동산 세제개편안에 대한 비판·시장 반응 보도",
    nature: "언론 보도",
    url: "https://www.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=06172966645544040",
  },
  {
    date: "2026-08-04",
    source: "KDI 경제정보센터",
    content: "2026 세제개편안 요약 자료",
    nature: "공공기관 자료",
    url: "https://eiec.kdi.re.kr/policy/callDownload.do?dtime=20260804151021&filenum=3&num=285041",
  },
  {
    date: "2026-08-03",
    source: "다음(언론사 종합)",
    content: "양도세 혜택 '보유'에서 '거주'로, 장특공제 공제한도 신설 등 양도세 개편 정리",
    nature: "언론 보도",
    url: "https://v.daum.net/v/11aes1tW5L",
  },
  {
    date: "2026-02-12",
    source: "연합뉴스",
    content: "5월 9일부터 최고 82.5% 다주택 양도세 중과 재시행, 계약 시 4~6개월 유예 안내",
    nature: "언론 보도",
    url: "https://www.yna.co.kr/view/AKR20260212075351002",
  },
  {
    date: "2026-07-16",
    source: "재정경제부 부동산 세제 국민 의견 경청 토론회",
    content: "종부세 가액 기준 전환, 장특공제 실거주 중심 개편 관련 전문가 제언",
    nature: "공식 토론회",
    url: "https://moef.go.kr/nw/nes/nesdta.do?bbsId=MOSFBBS_000000000028&menuNo=4010100",
  },
  {
    date: "2026-07-16",
    source: "연합뉴스",
    content: "\"종부세, 주택수 아닌 가액으로…장특공제는 거주 중심\" 토론회 보도",
    nature: "언론 보도",
    url: "https://www.yna.co.kr/view/AKR20260716101651002",
  },
  {
    date: "2026-06-25",
    source: "연합뉴스",
    content: "공정시장가액비율 60%→80% 가정 시 보유세 시뮬레이션",
    nature: "언론·전문가 분석",
    url: "https://www.yna.co.kr/view/AKR20260625043700003",
  },
  {
    date: "2026-07-10",
    source: "파이낸셜뉴스 등",
    content: "7월 23일 대통령 주재 부동산 대토론회, 8월 초 세제개편안 공개 계획 보도",
    nature: "언론 보도",
    url: "https://www.fnnews.com/news/202607101151492797",
  },
  {
    date: "2026-04-24",
    source: "한겨레",
    content: "대통령 \"실거주 기간 양도세 감면 확대, 비거주는 축소\" 발언",
    nature: "정책 발언",
    url: "https://www.hani.co.kr/arti/politics/politics_general/1255808.html",
  },
  {
    date: "현행",
    source: "국가법령정보센터 (지방세법 시행령)",
    content: "재산세 공정시장가액비율 규정",
    nature: "현행 법령",
    url: "https://www.law.go.kr/LSW/lumLsLinkPop.do?lspttninfSeq=120262",
  },
  {
    date: "2025-08-17",
    source: "한국경제",
    content: "인구감소지역 세컨드홈 특례 공시가격 9억 원으로 확대 시행",
    nature: "현행 제도 (시행 완료)",
    url: "https://www.hankyung.com/article/2025081742506",
  },
];
