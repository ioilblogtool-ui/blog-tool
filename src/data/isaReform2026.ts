export type PolicyStatus =
  | "GOVERNMENT_ANNOUNCED"
  | "BILL_SUBMITTED"
  | "ASSEMBLY_PASSED"
  | "PROMULGATED"
  | "EFFECTIVE";

// 조세특례제한법 법률 제22152호 (2026-12-22 공포)
const LAW_AMENDMENT_URL = "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292831";
const LAW_FULL_URL = "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292831";
const INCOME_TAX_LAW_URL = "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292829";
const RURAL_TAX_LAW_URL = "https://www.law.go.kr/LSW/lsRvsDocInfoR.do?lsiSeq=292823";

export const ISA_REFORM_META = {
  slug: "isa-reform-2026",
  title: "2027년 ISA, 확정된 변경 내용",
  description:
    "2026년 12월 22일 공포된 조세특례제한법의 ISA 내용을 정리했습니다. 생산적금융 ISA 신설, 청년 소득공제 조건과 기존 ISA의 납입한도 이월 유지를 확인하세요.",
  seoTitle: "2026 ISA 개편 확정 | 생산적금융 ISA 비과세·이월 유지",
  seoDescription:
    "12월 22일 공포된 ISA 세법을 정리했습니다. 2027년 생산적금융 ISA는 총 2억원까지 이자·배당 비과세, 기존 ISA는 이월과 비과세 200만·400만원이 그대로 유지됩니다.",
  updatedAt: "2026-12-25",
  policyStatus: "PROMULGATED" as PolicyStatus,
  policyStatusLabel: "법률 공포",
  nextMilestone:
    "2027년 1월 1일부터 시행하며, 청년 나이와 국내주식형 펀드의 투자 비율은 시행령에서 정합니다",
  dataNote:
    "이 페이지는 2026년 12월 22일 공포된 조세특례제한법(법률 제22152호) 개정문을 기준으로 정리했습니다. 8월 정부안과 달라진 내용은 최종 법률에 맞췄습니다.",
};

export type TimelineStep = {
  status: PolicyStatus;
  label: string;
  dateLabel: string;
  isCurrent: boolean;
  isDone: boolean;
};

export const ISA_REFORM_TIMELINE: TimelineStep[] = [
  { status: "GOVERNMENT_ANNOUNCED", label: "정부 세제개편안 발표", dateLabel: "2026년 8월 3일", isCurrent: false, isDone: true },
  { status: "ASSEMBLY_PASSED", label: "국회 본회의 의결", dateLabel: "2026년 12월 2일", isCurrent: false, isDone: true },
  { status: "PROMULGATED", label: "법률 공포", dateLabel: "2026년 12월 22일", isCurrent: true, isDone: true },
  { status: "EFFECTIVE", label: "시행", dateLabel: "2027년 1월 1일", isCurrent: false, isDone: false },
];

export type DraftVsFinalRow = {
  id: string;
  category: string;
  draft: string;
  final: string;
};

export const ISA_REFORM_DRAFT_VS_FINAL: DraftVsFinalRow[] = [
  { id: "current-carryover", category: "기존 ISA 한도 이월", draft: "폐지", final: "그대로 유지" },
  { id: "current-period", category: "기존 ISA 계약기간", draft: "총 5년 이내로 제한", final: "제한 없음 (3년 이상, 연장 가능)" },
  { id: "new-carryover", category: "생산적금융 ISA 한도 이월", draft: "없음", final: "이월 가능" },
  { id: "new-period", category: "생산적금융 ISA 계약기간", draft: "최대 10년", final: "최대 기간 없음 (3년 이상, 연장 가능)" },
  { id: "new-deadline", category: "생산적금융 ISA 가입 기한", draft: "2029년 말까지", final: "종료일 없음 (2027년 1월 1일부터)" },
];

export type ConfidenceLevel = "법률 확인" | "시행령 위임";

export type CompareRow = {
  id: string;
  category: string;
  currentIsa: string;
  productiveFinanceIsa: string;
  confidence: ConfidenceLevel;
  sourceLabel: string;
  sourceUrl: string;
};

export const ISA_REFORM_COMPARE_ROWS: CompareRow[] = [
  {
    id: "tax-free-limit",
    category: "비과세 범위",
    currentIsa: "순이익 200만원 (서민형·농어민형 400만원)",
    productiveFinanceIsa: "계좌에서 생긴 이자·배당소득 전액",
    confidence: "법률 확인",
    sourceLabel: "제91조의18·제91조의29",
    sourceUrl: LAW_FULL_URL,
  },
  {
    id: "excess-tax",
    category: "한도 초과분 세율",
    currentIsa: "9.9% 분리과세 (지방소득세 포함)",
    productiveFinanceIsa: "비과세 금액 한도가 없어 해당 없음",
    confidence: "법률 확인",
    sourceLabel: "제91조의18·제91조의29",
    sourceUrl: LAW_FULL_URL,
  },
  {
    id: "total-limit",
    category: "총 납입한도",
    currentIsa: "1억원",
    productiveFinanceIsa: "2억원 (모든 금융회사 계좌 합산)",
    confidence: "법률 확인",
    sourceLabel: "제91조의18·제91조의29",
    sourceUrl: LAW_FULL_URL,
  },
  {
    id: "annual-limit",
    category: "연간 납입한도",
    currentIsa: "2,000만원 + 쓰지 않은 한도 이월",
    productiveFinanceIsa: "2,000만원 + 쓰지 않은 한도 이월",
    confidence: "법률 확인",
    sourceLabel: "제91조의18·제91조의29",
    sourceUrl: LAW_FULL_URL,
  },
  {
    id: "contract-period",
    category: "계약기간",
    currentIsa: "3년 이상, 만료 전 연장 가능",
    productiveFinanceIsa: "3년 이상, 만료 전 연장 가능",
    confidence: "법률 확인",
    sourceLabel: "제91조의18·제91조의29",
    sourceUrl: LAW_FULL_URL,
  },
  {
    id: "eligibility",
    category: "가입 대상",
    currentIsa: "19세 이상, 또는 직전 연도 근로소득이 있는 15세 이상",
    productiveFinanceIsa: "19세 이상, 또는 직전 연도 근로소득이 있는 15세 이상",
    confidence: "법률 확인",
    sourceLabel: "제91조의18·제91조의29",
    sourceUrl: LAW_FULL_URL,
  },
  {
    id: "excluded",
    category: "혜택 제외 대상",
    currentIsa: "직전 3년 중 한 번이라도 금융소득종합과세 대상이었던 사람",
    productiveFinanceIsa: "직전 3년 중 한 번이라도 금융소득종합과세 대상이었던 사람",
    confidence: "법률 확인",
    sourceLabel: "제129조의2",
    sourceUrl: LAW_FULL_URL,
  },
  {
    id: "investment-target",
    category: "투자 대상",
    currentIsa: "예금·적금, 국내 상장주식, 펀드, 해외지수를 따르는 국내 상장 ETF 등",
    productiveFinanceIsa: "국내 상장주식, 국내주식형 펀드·ETF, 국민성장펀드, BDC, 예탁금 (해외주식형 펀드 제외)",
    confidence: "시행령 위임",
    sourceLabel: "제91조의29 제2항",
    sourceUrl: LAW_AMENDMENT_URL,
  },
  {
    id: "youth-deduction",
    category: "청년 소득공제",
    currentIsa: "없음",
    productiveFinanceIsa: "납입액의 10%, 연 200만원까지 (소득 기준 있음)",
    confidence: "시행령 위임",
    sourceLabel: "제91조의29 제3항",
    sourceUrl: LAW_AMENDMENT_URL,
  },
  {
    id: "early-termination",
    category: "3년 전 해지",
    currentIsa: "감면받은 세금 추징",
    productiveFinanceIsa: "감면받은 세금 추징, 청년 소득공제분은 별도 추징",
    confidence: "법률 확인",
    sourceLabel: "제91조의18·제91조의29",
    sourceUrl: LAW_FULL_URL,
  },
];

export type CarryoverRow = {
  scenario: "current" | "productive";
  year: string;
  nextYearAvailableLimit: string;
};

// 연간 납입한도 = 2천만원 × (1 + 가입 후 경과연수) − 누적 납입금액
// 경과연수 상한: 기존 ISA 4년, 생산적금융 ISA 9년
export const ISA_REFORM_CARRYOVER_EXAMPLE: CarryoverRow[] = [
  { scenario: "current", year: "2026년 가입, 500만원 납입", nextYearAvailableLimit: "2027년 최대 3,500만원" },
  { scenario: "current", year: "2026년 가입, 납입 없음", nextYearAvailableLimit: "2027년 최대 4,000만원" },
  { scenario: "productive", year: "2027년 가입, 500만원 납입", nextYearAvailableLimit: "2028년 최대 3,500만원" },
  { scenario: "productive", year: "2027년 가입, 납입 없음", nextYearAvailableLimit: "2028년 최대 4,000만원" },
];

export const ISA_REFORM_CARRYOVER_INSIGHT =
  "두 계좌 모두 가입한 해부터 매년 2,000만원씩 한도가 쌓이고, 지금까지 넣은 금액을 뺀 만큼 납입할 수 있습니다. 기존 ISA는 총 1억원, 생산적금융 ISA는 총 2억원까지 쌓입니다. 한도는 가입한 뒤부터 늘어나므로 계좌를 만들지 않은 해의 한도는 쌓이지 않습니다.";

export type TaxExampleRow = { account: string; calculation: string; tax: string };

export const ISA_REFORM_TAX_EXAMPLE: TaxExampleRow[] = [
  { account: "일반 계좌", calculation: "1,000만원 × 15.4%", tax: "154만원" },
  { account: "기존 ISA 일반형", calculation: "(1,000만원 − 200만원) × 9.9%", tax: "79만 2,000원" },
  { account: "기존 ISA 서민형", calculation: "(1,000만원 − 400만원) × 9.9%", tax: "59만 4,000원" },
  { account: "생산적금융 ISA", calculation: "이자·배당 전액 비과세", tax: "0원" },
];

export type ExplainerCard = {
  id: string;
  question: string;
  answer: string;
};

export const ISA_REFORM_EXPLAINERS: ExplainerCard[] = [
  {
    id: "productive-finance-isa-explainer",
    question: "생산적금융 ISA란?",
    answer:
      "국내 주식과 국내 기업에 투자하는 돈에 세금 혜택을 주려고 새로 만든 ISA입니다. 2027년 1월 1일부터 가입하는 계좌에 적용하며, 총 2억원까지 넣고 이자·배당소득세를 내지 않습니다. 증권사 중개형, 일임형, 신탁형으로 만들 수 있습니다.",
  },
  {
    id: "domestic-fund-explainer",
    question: "어떤 ETF를 담을 수 있나?",
    answer:
      "국내 상장주식에 60% 이상 투자하는 펀드와 ETF가 대상입니다. 정확한 비율은 60% 이상 범위에서 시행령으로 정합니다. S&P500·나스닥100처럼 해외주식에 투자하는 ETF는 국내에 상장됐더라도 담을 수 없습니다.",
  },
  {
    id: "bdc-explainer",
    question: "BDC란?",
    answer:
      "비상장 기업 등에 투자하는 기업성장집합투자기구입니다. 최종 법률에서 생산적금융 ISA의 투자 대상에 포함됐습니다. 비상장 기업에 투자하는 만큼 가격 변동과 환매 조건을 상품 설명서에서 먼저 확인해야 합니다.",
  },
  {
    id: "tax-free-meaning-explainer",
    question: "\"전액 비과세\"는 무엇이 비과세인가?",
    answer:
      "계좌에서 생긴 이자소득과 배당소득입니다. 국내 상장주식의 매매차익은 일반 계좌에서도 대주주가 아니면 대부분 세금이 없습니다. 따라서 새로 얻는 혜택은 주로 배당금과 ETF 분배금에서 나옵니다. 감면분에 붙는 농어촌특별세도 비과세 대상에 들어갔습니다.",
  },
  {
    id: "transfer-explainer",
    question: "만기 자금을 옮길 수 있나?",
    answer:
      "기존 ISA·청년도약계좌·청년미래적금이 만기되면 잔액을 생산적금융 ISA로 옮길 수 있습니다. 해지한 달의 다음 달 말일까지 넣으면 연간 납입한도를 넘어도 됩니다. 총한도 2억원의 예외는 아닙니다.",
  },
  {
    id: "comprehensive-tax-explainer",
    question: "금융소득이 많아도 가입할 수 있나?",
    answer:
      "가입일이나 연장일 기준 직전 3년 중 한 번이라도 이자·배당소득이 연 2,000만원을 넘어 금융소득종합과세 대상이었다면 혜택을 받지 못합니다. 이 제한은 기존 ISA와 생산적금융 ISA에 똑같이 적용됩니다.",
  },
];

export type YouthRuleRow = { label: string; value: string };

export const ISA_REFORM_YOUTH_RULES: YouthRuleRow[] = [
  { label: "공제 금액", value: "그해 납입액의 10%, 연 200만원까지" },
  { label: "가입할 때 소득", value: "직전 연도 총급여 7,500만원 이하 또는 종합소득금액 6,300만원 이하" },
  { label: "공제받는 해 소득", value: "총급여 8,500만원 또는 종합소득금액 7,000만원을 넘으면 그해 공제 없음" },
  { label: "나이", value: "시행령에서 정함" },
  { label: "만기 전 인출·중도해지", value: "인출액 또는 납입액의 2.4% 추징 (실제 감면세액이 더 적다고 증명하면 그 금액)" },
];

export type PersonaCard = {
  id: string;
  persona: string;
  direction: "기존 ISA 유리" | "생산적금융 ISA 유리" | "혜택 제한적" | "조건 확인";
  summary: string;
};

export const ISA_REFORM_PERSONA_SCENARIOS: PersonaCard[] = [
  {
    id: "overseas-index-etf",
    persona: "S&P500·나스닥100 ETF 중심 투자자",
    direction: "기존 ISA 유리",
    summary:
      "생산적금융 ISA에는 해외주식형 ETF를 담을 수 없습니다. 국내에 상장된 해외지수 ETF는 지금처럼 기존 ISA에서 투자하면 됩니다.",
  },
  {
    id: "domestic-dividend",
    persona: "국내 배당주 장기 투자자",
    direction: "생산적금융 ISA 유리",
    summary:
      "배당소득 전액이 비과세입니다. 배당과 분배금이 쌓여 기존 ISA의 비과세 한도 200만원을 넘는다면 차이가 커집니다.",
  },
  {
    id: "short-term-stock-trading",
    persona: "국내 주식 단기 매매 투자자",
    direction: "혜택 제한적",
    summary:
      "국내 상장주식 매매차익은 일반 계좌에서도 대부분 비과세입니다. 배당을 거의 받지 않는다면 새 계좌로 줄어드는 세금이 적습니다.",
  },
  {
    id: "youth-investor",
    persona: "총급여 7,500만원 이하 청년",
    direction: "조건 확인",
    summary:
      "소득공제까지 받을 수 있지만 만기 전에 원금을 빼면 추징됩니다. 나이 기준은 시행령이 나온 뒤 확인하세요.",
  },
];

export type FaqItem = { question: string; answer: string };

export const ISA_REFORM_FAQ: FaqItem[] = [
  {
    question: "2026 ISA 개편안은 확정된 건가요?",
    answer:
      "네. 생산적금융 ISA를 담은 조세특례제한법이 2026년 12월 22일 법률 제22152호로 공포됐고 2027년 1월 1일 시행합니다. 청년 나이와 국내주식형 펀드의 투자 비율 등 세부 기준은 시행령에서 정합니다.",
  },
  {
    question: "기존 ISA의 납입한도 이월이 없어지나요?",
    answer:
      "아니요. 8월 정부안에는 이월 폐지와 계약기간 5년 제한이 있었지만 최종 법률에는 들어가지 않았습니다. 기존 ISA는 연 2,000만원 한도에서 쓰지 않은 금액을 계속 이월할 수 있고, 만료 전에 계약을 연장할 수 있습니다.",
  },
  {
    question: "생산적금융 ISA와 기존 ISA를 동시에 가입할 수 있나요?",
    answer:
      "법률에 두 계좌의 동시 보유를 막는 조항은 없습니다. 기존 ISA의 1인 1계좌 제한은 기존 ISA에만 적용하고, 납입한도도 기존 ISA 1억원과 생산적금융 ISA 2억원으로 따로 정했습니다. 실제 가입 절차는 금융회사 안내를 확인하세요.",
  },
  {
    question: "생산적금융 ISA는 언제부터 가입할 수 있나요?",
    answer:
      "세금 혜택은 2027년 1월 1일 이후 가입분부터 적용합니다. 다만 금융회사가 상품과 전산을 준비해야 하므로 실제 계좌를 여는 날은 회사마다 다를 수 있습니다. 거래하는 증권사나 은행의 출시 공지를 확인하세요.",
  },
  {
    question: "생산적금융 ISA에서 미국 ETF에 투자할 수 있나요?",
    answer:
      "미국에 상장된 ETF는 물론, 국내에 상장된 S&P500·나스닥100 ETF처럼 해외주식에 투자하는 펀드도 제외됩니다. 국내에 상장된 해외지수 ETF는 기존 ISA에서 투자할 수 있습니다.",
  },
  {
    question: "청년 소득공제는 누가 받을 수 있나요?",
    answer:
      "직전 연도 총급여가 7,500만원 이하이거나 종합소득금액이 6,300만원 이하인 청년입니다. 납입액의 10%를 연 200만원까지 소득에서 빼주므로 2,000만원을 넣으면 최대 금액을 공제받습니다. 청년 나이는 시행령에서 정합니다.",
  },
  {
    question: "중간에 돈을 빼면 세금을 다시 내나요?",
    answer:
      "가입 후 3년 안에 해지하거나 원금보다 많이 인출하면 감면받은 소득세를 추징합니다. 청년 소득공제를 받았다면 3년이 지났더라도 계약 만기 전에 뺀 납입금의 2.4%를 추징합니다. 사망 등 부득이한 사유는 제외합니다.",
  },
  {
    question: "기존 ISA를 해지하고 옮겨야 하나요?",
    answer:
      "서두를 필요는 없습니다. 기존 ISA의 비과세 한도와 이월은 그대로이고, 3년을 채우기 전에 해지하면 세금 혜택이 사라집니다. 만기된 뒤에는 잔액을 다음 달 말일까지 생산적금융 ISA로 옮길 수 있습니다.",
  },
];

export type RelatedLink = { label: string; href: string; desc: string };

export const ISA_REFORM_RELATED_LINKS: RelatedLink[] = [
  {
    label: "ISA 계좌 절세 시뮬레이터",
    href: "/tools/isa-tax-calculator/",
    desc: "일반형·서민형·농어민형 기존 ISA의 비과세 혜택을 계산합니다.",
  },
  {
    label: "ETF 분배금 세후 비교 계산기",
    href: "/tools/etf-distribution-tax-calculator/",
    desc: "국내 ETF·미국 ETF·ISA 계좌 분배금 세후 실수령을 비교합니다.",
  },
  {
    label: "배당 목표 역산 계산기",
    href: "/tools/dividend-target-calculator/",
    desc: "월 배당금 목표에 필요한 투자금을 세전·세후로 계산합니다.",
  },
  {
    label: "2027년 부동산 세금 변경",
    href: "/reports/real-estate-tax-reform-2026/",
    desc: "같은 날 공포된 종합부동산세법·소득세법의 부동산 내용을 정리했습니다.",
  },
];

export type SourceTableRow = {
  date: string;
  source: string;
  content: string;
  nature: string;
  url: string;
};

export const ISA_REFORM_SOURCE_TABLE: SourceTableRow[] = [
  {
    date: "2026-12-22",
    source: "조세특례제한법 일부개정법률 (법률 제22152호)",
    content: "제91조의29 신설: 생산적금융 ISA의 비과세, 투자 대상, 납입한도, 청년 소득공제, 추징",
    nature: "공포 법률",
    url: LAW_AMENDMENT_URL,
  },
  {
    date: "2026-12-22",
    source: "조세특례제한법 전체 조문",
    content: "제91조의18 기존 ISA의 비과세 한도·이월 계산식, 제129조의2 금융소득종합과세 대상자 제외",
    nature: "공포 법률",
    url: LAW_FULL_URL,
  },
  {
    date: "2026-12-22",
    source: "소득세법 일부개정법률 (법률 제22151호)",
    content: "제59조의3: 생산적금융 ISA 만기 자금도 연금계좌 전환 세액공제 대상에 추가",
    nature: "공포 법률",
    url: INCOME_TAX_LAW_URL,
  },
  {
    date: "2026-12-22",
    source: "농어촌특별세법 일부개정법률 (법률 제22147호)",
    content: "제4조: 생산적금융 ISA 감면분을 농어촌특별세 비과세 대상에 추가",
    nature: "공포 법률",
    url: RURAL_TAX_LAW_URL,
  },
  {
    date: "2026-08-03",
    source: "재정경제부 2026년 세제개편안 문답자료",
    content: "최종 법률과 비교한 8월 정부안 (기존 ISA 이월 폐지·계약기간 제한)",
    nature: "정부안 (확정 전 자료)",
    url: "https://mofe.go.kr/com/cmm/fms/FileDown.do?atchFileId=ATCH_000000000032335&fileSn=8",
  },
  {
    date: "2026-08-03",
    source: "아주경제",
    content: "8월 정부안의 생산적금융 ISA 이월 불가·최장 10년·2029년 가입 기한",
    nature: "언론 보도 (정부안)",
    url: "https://www.ajunews.com/view/20260803101556407",
  },
];
