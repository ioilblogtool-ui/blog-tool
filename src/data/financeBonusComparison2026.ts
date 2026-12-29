// 은행 성과급 비교 (/tools/finance-bonus-comparison/)
// 지급률은 노사 합의 보도로 확인한 값만 쓴다. 새 합의가 나오면 BANK_ROWS·BANK_PLANS·AS_OF 를 함께 고친다.
import { bankBonus, estimateBase } from "../../public/scripts/bank-bonus-core.js";

export const AS_OF = "2026년 12월 29일";

export interface FinanceBonusSectorInfo {
  sector: "bank" | "securities" | "insurance";
  label: string;
  basisDescription: string;
  variabilityNote: string;
  keyDifference: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
  description?: string;
}

export const BANK_ROWS = [
  {
    id: "shinhan", name: "신한은행", rate: "기본급 350%+α", extra: "최대 520% 전망. 우리사주 100만 원 별도",
    status: "합의", timing: "12월 30일에 150% 먼저 지급. 나머지는 2027년에 지급하고, 추가분은 3월 결산 뒤 결정",
    source: { label: "재경일보 2026.12.29", href: "https://news.jkn.co.kr/post/1208194" },
  },
  {
    id: "nh", name: "NH농협은행", rate: "기본급 200%+500만 원", extra: "2025년분 200%에서 정액 500만 원 추가",
    status: "합의", timing: "12월 28일 타결. 지급일은 보도되지 않음",
    source: { label: "재경일보 2026.12.29", href: "https://news.jkn.co.kr/post/1208194" },
  },
  {
    id: "kb", name: "KB국민은행", rate: "2025년분 300%", extra: "현금 250%와 우리사주 50%. 특별격려금 700만 원 별도",
    status: "협상 중", timing: "2025년분은 두 차례 부결 끝에 2026년 2월 지급 결정",
    source: { label: "SBS Biz 2026.2.13", href: "https://v.daum.net/v/20260213110300029" },
  },
  {
    id: "hana", name: "하나은행", rate: "2025년분 280%", extra: "현금 200만 원 별도",
    status: "협상 중", timing: "2025년분은 2026년 1월 말 무렵 합의. 2024년분은 1월에 200%를 먼저 지급",
    source: { label: "한국경제 2026.2.1", href: "https://www.hankyung.com/article/2026020164191" },
  },
  {
    id: "woori", name: "우리은행", rate: "2025년분 218%", extra: "기본연봉의 13분의 1 기준. 특별격려금 850만 원 별도",
    status: "협상 중", timing: "격려금은 2026년 초 지급. 2026년분 지급일은 미정",
    source: { label: "뉴스웍스 2026.12.29", href: "https://www.newsworks.co.kr/news/articleView.html?idxno=908489" },
  },
] as const;

/** 계산기에서 고르는 조건. rate 는 %, flat 은 만 원 */
export const BANK_PLANS = [
  { id: "shinhan", bank: "신한은행", label: "신한은행 합의 (350%)", rate: 350, flat: 100 },
  { id: "shinhan-max", bank: "신한은행", label: "신한은행 전망 최대 (520%)", rate: 520, flat: 100 },
  { id: "shinhan-first", bank: "신한은행", label: "신한은행 12월 30일 지급분 (150%)", rate: 150, flat: 0 },
  { id: "nh", bank: "NH농협은행", label: "NH농협은행 합의 (200%+500만 원)", rate: 200, flat: 500 },
  { id: "kb", bank: "KB국민은행", label: "KB국민은행 2025년분 (300%+700만 원)", rate: 300, flat: 700 },
  { id: "hana", bank: "하나은행", label: "하나은행 2025년분 (280%+200만 원)", rate: 280, flat: 200 },
  { id: "woori", bank: "우리은행", label: "우리은행 2025년분 (218%+850만 원)", rate: 218, flat: 850 },
];

/** 비교 막대에 넣는 조건 */
export const BAR_PLANS = [
  { id: "shinhan", note: "2026년분" },
  { id: "nh", note: "2026년분" },
  { id: "kb", note: "2025년분" },
  { id: "hana", note: "2025년분" },
  { id: "woori", note: "2025년분" },
].map((bar) => ({ ...bar, ...BANK_PLANS.find((p) => p.id === bar.id)!, note: bar.note }));

/** 신한은행 지급률 변화 */
export const SHINHAN_HISTORY = [
  { year: "2024년", agreed: "280%", paid: "-" },
  { year: "2025년", agreed: "350%+α", paid: "420%" },
  { year: "2026년", agreed: "350%+α", paid: "최대 520% 전망" },
];

export const SECURITIES = [
  {
    name: "미래에셋증권",
    sectorLabel: "대형 증권사",
    structureSummary:
      "IB·리테일·WM·트레이딩 부문별 성과 연동 인센티브. 부문별 편차가 매우 크며 IB 고성과자는 억대 인센티브 가능",
    keyRisks: [
      "부문별 편차 극단적 (IB vs 리테일 지원 부서)",
      "시장 상황(주식 거래량·IB 딜 수)에 따라 변동성 큼",
      "평균값으로 개인 성과급 추정 불가",
    ],
    specialNote:
      "IB·트레이딩·PB 등 고성과 부문과 일반 리테일·지원 부서의 성과급 차이가 수배~수십 배입니다.",
    caution:
      "증권사는 부문·직군·개인 성과에 따라 실제 지급액이 극단적으로 달라집니다.",
  },
  {
    name: "한국투자증권",
    sectorLabel: "대형 증권사",
    structureSummary:
      "한국금융지주 비상장 자회사. 업계 상위권 성과급으로 알려져 있으며 IB 부문 인센티브가 특히 높은 편",
    keyRisks: [
      "비상장사로 공시 기반 데이터 제한",
      "IB 딜 실적에 따른 연도별 변동성 큼",
      "부문별 편차 극단적",
    ],
    specialNote:
      "비상장사(한국금융지주 자회사). IB 부문은 업계 최고 수준으로 알려짐",
    caution: "비상장사로 공식 공시가 제한적입니다.",
  },
  {
    name: "삼성증권",
    sectorLabel: "대형 증권사",
    structureSummary:
      "삼성그룹 계열 증권사. 삼성전자 등 그룹사 기준이 일부 적용되지만 증권업 특성상 부문별 성과 연동 인센티브가 핵심",
    keyRisks: [
      "삼성그룹 계열이지만 증권업 특성으로 부문 편차 존재",
      "WM(자산관리) 강점으로 WM 부문 인센티브 상대적으로 높은 편",
      "시장 상황에 따른 변동성",
    ],
    specialNote: "삼성그룹 계열이나 성과급 구조는 삼성전자(반도체)와 상이. 증권업 특성 적용",
    caution:
      "삼성증권 성과급은 삼성전자와 다른 구조입니다. 부문별 실제 지급액과 다를 수 있습니다.",
  },
];

export const FINANCE_SECTOR_INFO: FinanceBonusSectorInfo[] = [
  {
    sector: "bank",
    label: "은행 (시중·특수)",
    basisDescription:
      "기본급(또는 통상임금)에 노사가 합의한 지급률을 곱하고, 격려금을 따로 더함",
    variabilityNote: "은행마다 지급률과 기준 금액, 별도 격려금이 달라 지급률만으로 비교하기 어려움",
    keyDifference:
      "해마다 노사 협상으로 지급률을 정하고, 실적에 따른 추가분은 결산 뒤에 정하기도 함",
  },
  {
    sector: "securities",
    label: "증권사",
    basisDescription:
      "부문별(IB·리테일·WM·트레이딩) 실적 연동 인센티브. 딜 수수료·거래량 직접 연동",
    variabilityNote: "부문·직군·개인 성과에 따라 0원에서 수억 원까지 편차 극단적",
    keyDifference:
      "같은 회사 내에서도 IB 딜러와 리테일 지원 부서 성과급이 수십 배 차이 날 수 있음",
  },
  {
    sector: "insurance",
    label: "보험사 (내근직 기준)",
    basisDescription:
      "내근직: 그룹사 기준 상여 + 경영성과급 / 설계사: 수수료 구조 (이 계산기 적용 제외)",
    variabilityNote: "내근직은 은행과 유사한 구조. 설계사는 수수료로 비교 불가",
    keyDifference:
      "설계사 성과급은 수수료 구조로 이 도구 적용 범위 제외. 내근직 기준만 비교 가능",
  },
];

const man = (won: number) => `${Math.round(won / 10_000).toLocaleString("ko-KR")}만 원`;
const EXAMPLE_SALARY = 80_000_000;
const exampleBase = estimateBase(EXAMPLE_SALARY);
const example = (rate: number) => man(bankBonus({ base: exampleBase, rate }));

export const FBC_FAQ: FaqItem[] = [
  {
    question: "신한은행 성과급은 얼마인가요?",
    answer: `2026년 노사 합의는 기본급의 350%+α입니다. 실적에 따른 추가분까지 더하면 최대 520%로 전망되지만, 추가분은 2027년 3월 결산 결과를 보고 정합니다. 연봉 8,000만 원이고 월 기본급이 ${man(exampleBase)}이라면 350%는 세전 ${example(350)}, 520%는 ${example(520)}입니다.`,
  },
  {
    question: "신한은행 성과급은 언제 들어오나요?",
    answer: "기본급의 150%를 2026년 12월 30일에 먼저 지급하기로 했습니다. 나머지는 2027년에 지급하며 날짜는 노사가 더 협의합니다.",
  },
  {
    question: "국민은행·하나은행·우리은행 성과급은 정해졌나요?",
    answer: `${AS_OF} 보도 기준으로 세 은행은 협상 중입니다. 2025년분은 국민은행 300%, 하나은행 280%, 우리은행 218%였고 격려금을 따로 줬습니다. 2026년분 지급률은 합의가 나와야 알 수 있습니다.`,
  },
  {
    question: "은행 성과급의 기본급은 연봉을 12로 나눈 금액인가요?",
    answer: "아닙니다. 은행은 매달 월급 외에 명절 등에 급여를 더 주는 곳이 있어 연봉을 12로 나누면 기본급이 실제보다 크게 나옵니다. 신한은행은 보도에서 연봉을 16으로 나눠 추산했고, 우리은행은 기본연봉의 13분의 1을 씁니다. 급여명세서의 기본급을 넣는 것이 가장 정확합니다.",
  },
  {
    question: "증권사 성과급이 수억이라는 게 사실인가요?",
    answer:
      "사실이지만 IB 딜러, PB 고성과자 등 특정 부문·직군에 해당하는 이야기입니다. 일반 리테일 영업이나 지원 부서와 같은 기준으로 볼 수 없으며, 부문·개인 실적에 따라 편차가 극단적입니다.",
  },
  {
    question: "보험사 설계사도 성과급이 있나요?",
    answer:
      "설계사는 수수료 구조로 운영되므로 이 계산기 적용 범위에서 제외합니다. 이 도구는 보험사 내근직(본사·지점 사무직) 기준만 다룹니다.",
  },
  {
    question: "은행에서 증권사로 이직하면 성과급이 늘어나나요?",
    answer:
      "이직 후 배치 부문(IB·리테일·WM 등)에 따라 크게 다릅니다. 증권사 고성과 부문은 은행 대비 높을 수 있지만 변동성이 커지는 구조임을 인지해야 합니다. 안정성 vs 성과 연동 중 어떤 가치를 우선하는지 고려하세요.",
  },
];

export const FBC_RELATED_LINKS: RelatedLink[] = [
  {
    href: "/tools/bonus-simulator/",
    label: "대기업 성과급 시뮬레이터",
    description: "삼성전자·SK하이닉스·현대차와 함께 비교",
  },
  {
    href: "/tools/it-platform-bonus-comparison/",
    label: "IT 플랫폼 성과급 비교",
    description: "카카오·네이버·쿠팡·크래프톤·라인·토스",
  },
  {
    href: "/tools/bonus-after-tax-calculator/",
    label: "성과급 세후 실수령 계산기",
    description: "성과급에서 세금·4대보험 빼면 실제 입금액은?",
  },
  {
    href: "/tools/semiconductor-bonus-comparison/",
    label: "반도체 성과급 비교",
    description: "삼성전자·SK하이닉스·DB하이텍 비교",
  },
];

export const FBC_SEO_INTRO: string[] = [
  "은행 성과급은 해마다 노사가 협상해서 정합니다. 뉴스에 나오는 350%, 300% 같은 숫자는 연봉이 아니라 월 기본급에 곱하는 지급률입니다. 350%라면 월 기본급의 3.5배를 받는다는 뜻입니다. 그래서 같은 은행에 다녀도 직급과 근속에 따라 기본급이 다르면 받는 금액도 달라집니다.",
  "지급률이 높다고 꼭 더 많이 받는 것은 아닙니다. 우리은행은 2025년분 지급률이 218%로 낮아 보이지만 특별격려금 850만 원을 따로 줬습니다. 국민은행도 300%와 별도로 격려금을 지급했습니다. 이 계산기는 지급률로 계산한 금액에 보도로 확인된 정액 지급을 더해 비교합니다. 국민은행의 2025년분 별도 지급은 격려금 700만 원이라는 보도와 포인트 600만 원이라는 보도가 있어, 두 곳이 보도한 700만 원을 썼습니다.",
  "신한은행의 520%는 확정된 숫자가 아닙니다. 일부 기사는 520%+α에 합의했다고 썼지만, 은행은 350%+α까지만 정해졌고 추가분은 2027년 3월 결산 뒤 결정한다고 설명했습니다. 2025년에도 350%+α로 합의한 뒤 실제로는 420%를 지급했습니다. 추가분은 현금이 아니라 퇴직연금 계좌나 우리사주로 받습니다.",
  "성과급은 세금과 보험료를 뺀 뒤 들어옵니다. 연봉이 높을수록 성과급에 붙는 세율도 높아져 손에 쥐는 비율이 줄어듭니다. 우리사주나 포인트로 받는 몫도 이 계산에서는 현금처럼 보고 세금을 뺐으므로, 실제 입금액은 더 적을 수 있습니다.",
];

export const FBC_INPUT_POINTS: string[] = [
  "성과급을 뺀 연봉을 만 원 단위로 넣습니다. 8,000만 원이면 8,000입니다.",
  "급여명세서의 월 기본급을 알면 함께 넣습니다. 비워 두면 연봉을 16으로 나눠 추정합니다.",
  "은행을 고르면 지급률과 정액이 채워집니다. 새 합의가 나오면 숫자를 직접 바꿔 계산할 수 있습니다.",
];

export const FBC_CRITERIA: string[] = [
  `은행별 지급률은 노사 합의를 다룬 언론 보도를 ${AS_OF}까지 확인한 값입니다.`,
  "세후 금액은 연봉만 받을 때와 성과급까지 받을 때의 세금·4대보험 차이를 뺀 추정액입니다. 1인 가구와 2026년 보험료율 기준입니다.",
  "증권사와 보험사는 부서와 회사에 따라 차이가 커서 금액을 계산하지 않고 구조만 설명합니다.",
];

export const FBC_META = {
  title: "은행 성과급 비교 2026·2027",
  seoTitle: "은행 성과급 2026·2027 | 신한·국민·하나·우리 지급률 비교",
  seoDescription:
    "신한은행 성과급은 기본급 350%+α로 합의했고 최대 520%로 전망됩니다. 국민·하나·우리·농협은행 지급률과 지급 시기를 비교하고, 연봉을 넣어 세후 금액까지 바로 계산하세요.",
};
