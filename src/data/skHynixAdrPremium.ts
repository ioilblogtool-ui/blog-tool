export type AdrPresetScenario = {
  id: string;
  label: string;
  krxPrice: number;
  fxRate: number;
  adsPrice: number;
  note: string;
};

export type AdrInfoCard = {
  label: string;
  value: string;
  description: string;
};

export type AdrFaq = {
  question: string;
  answer: string;
};

export type AdrRelatedLink = {
  href: string;
  label: string;
  description: string;
};

// SK하이닉스 ADR 확정 스펙 (2026-07-10 나스닥 상장 기준) — 계산 상수, 사용자 입력 대상 아님
export const ADR_SPEC = {
  exchange: "Nasdaq Global Select Market",
  ticker: "SKHY",
  ipoPricePerAds: 149,
  adsPerShare: 10, // ADS 10주 = 한국 보통주 1주
  listedAt: "2026-07-10",
};

export const toolMeta = {
  slug: "sk-hynix-adr-premium-calculator",
  title: "SK하이닉스 ADR 계산기 2026 | SKHY 프리미엄·세금 비교",
  description:
    "국내 주가와 나스닥 SKHY 주가·환율을 입력하면 SK하이닉스 ADR 프리미엄(할증·할인) % 바로 계산. 국내 주식과 SKHY의 양도세·환전 비용 비교표 포함.",
  h1: "SK하이닉스 ADR(SKHY) 프리미엄 계산기",
  eyebrow: "ADR 프리미엄 계산",
  updatedAt: "2026-12-25",
};

// 예시값 — 실제 계산 시 사용자가 증권사 앱 등에서 확인한 최신 값으로 교체해야 함
export const defaultInputs = {
  krxPrice: 2050000,
  fxRate: 1380,
  adsPrice: 149,
};

export const infoCards: AdrInfoCard[] = [
  {
    label: "ADR이란",
    value: "미국예탁증서",
    description:
      "해외 기업의 주식을 미국 예탁기관이 보관하고, 이를 근거로 미국 증시에서 달러로 거래할 수 있게 만든 증서입니다.",
  },
  {
    label: "프리미엄/디스카운트란",
    value: "가격 괴리 %",
    description:
      "SKHY 가격을 원화로 환산한 값이 국내 주가보다 비싸면 프리미엄(할증, 역김치프리미엄), 싸면 디스카운트(할인, 김치프리미엄)라고 부릅니다.",
  },
  {
    label: "재정거래란",
    value: "가격차 차익거래",
    description:
      "이론상 싼 쪽을 사서 비싼 쪽에 파는 거래지만, 국내 주식을 SKHY로 바꾸는 데 한도가 있고 세금·환전 비용도 들어 계산상 프리미엄만큼 실현되지 않는 경우가 많습니다.",
  },
];

export const presetScenarios: AdrPresetScenario[] = [
  {
    id: "premium",
    label: "할증(프리미엄) 10% 예시",
    krxPrice: 2050000,
    fxRate: 1380,
    adsPrice: 163.4,
    note: "나스닥 SKHY가 국내보다 10% 비싼 예시 값입니다.",
  },
  {
    id: "discount",
    label: "할인(디스카운트) 8% 예시",
    krxPrice: 2050000,
    fxRate: 1380,
    adsPrice: 136.7,
    note: "나스닥 SKHY가 국내보다 8% 싼 예시 값입니다.",
  },
  {
    id: "neutral",
    label: "등가(0%) 예시",
    krxPrice: 2050000,
    fxRate: 1380,
    adsPrice: 148.55,
    note: "국내 주가와 SKHY 환산가가 거의 같은 예시 값입니다.",
  },
];

export const faq: AdrFaq[] = [
  {
    question: "SK하이닉스 ADR(SKHY)이 뭔가요?",
    answer:
      "SK하이닉스는 2026년 7월 10일 미국 나스닥(Nasdaq Global Select Market)에 ADR을 상장했습니다. 티커는 SKHY이며, 미국예탁증서(ADR)는 해외 주식을 미국 증시에서 달러로 거래할 수 있게 만든 증서입니다.",
  },
  {
    question: "SKHY 프리미엄은 어떻게 계산하나요?",
    answer:
      "SKHY 주가에 ADS 10주=보통주 1주 비율(10배)을 곱해 원/달러 환율로 환산한 뒤, 국내 주가와 비교해 차이를 퍼센트로 계산합니다. 이 계산기는 세 값(국내 주가, 환율, SKHY 주가)만 입력하면 비율을 자동 반영합니다.",
  },
  {
    question: "프리미엄이 있으면 실제로 차익거래가 가능한가요?",
    answer:
      "어렵습니다. 2026년 7월 보도 기준으로 SKHY를 국내 주식으로 바꾸는 것은 가능하지만, 국내 주식을 SKHY로 바꾸는 것은 발행 한도(전체 주식의 2.5%)에 여유가 있어야 합니다. 여기에 환전 수수료와 양도소득세, 결제일 차이도 있습니다. 이 계산기는 투자 실행을 권유하지 않는 참고용 도구입니다.",
  },
  {
    question: "ADS 10주가 왜 보통주 1주와 같나요?",
    answer:
      "SK하이닉스 ADR은 상장 당시 ADS 10주가 한국 보통주 1주를 나타내는 구조로 확정됐습니다. 그래서 ADS 가격을 보통주 가치로 환산하려면 10을 곱해야 합니다.",
  },
  {
    question: "환율은 어떤 걸 입력해야 하나요?",
    answer:
      "매매기준율을 입력하는 것을 권장합니다. 현찰환율은 은행 우대율에 따라 달라져 실제 시장 가격 비교에는 매매기준율이 더 적합합니다.",
  },
  {
    question: "SKHY가 더 비싸면 김치프리미엄인가요?",
    answer:
      "반대입니다. 김치프리미엄은 국내 가격이 해외보다 비싼 상태를 말합니다. 나스닥 SKHY가 국내 주가보다 비싸면 역김치프리미엄이라고 부르며, 2026년 7월 상장 직후가 이런 상태였습니다.",
  },
  {
    question: "SK하이닉스를 SKHY로 사면 세금이 더 많이 나오나요?",
    answer:
      "매매차익에 붙는 세금은 대체로 SKHY가 많습니다. 국내 상장 주식은 대주주가 아니면 장내 매매차익에 양도소득세가 없지만, SKHY는 해외주식으로 분류돼 연간 손익 합산 250만원을 넘는 금액에 22%(지방세 포함)가 붙습니다. 국내 주식은 팔 때 증권거래세 등 0.20%를 냅니다.",
  },
  {
    question: "SKHY 배당금 세금은 어떻게 되나요?",
    answer:
      "SK하이닉스는 한국 법인이라 SKHY로 받는 배당도 한국에서 생긴 배당입니다. 예탁기관을 거치면서 수수료가 빠지고, 적용 세율과 정산 방식은 증권사 안내를 확인해야 합니다. 국내 주식 배당은 15.4%를 원천징수합니다.",
  },
  {
    question: "SK하이닉스는 왜 나스닥 ADR 상장을 했나요?",
    answer:
      "공식 목적은 HBM·첨단 메모리 생산능력 확대를 위한 국내 신규 팹 건설과 장비 투자 재원 확보입니다. 이와 별개로 시장에서는 미국 기관투자자 기반 확대, 코리아 디스카운트 완화, 마이크론 대비 밸류에이션 격차 축소 등을 기대효과로 거론했습니다.",
  },
  {
    question: "ADR이 상장되면 제가 가진 국내 주식은 어떻게 되나요?",
    answer:
      "보유 주식 수는 그대로입니다. 다만 약 1,779만 주의 신주가 발행돼 지분율은 그만큼 희석됩니다.",
  },
];

export const relatedLinks: AdrRelatedLink[] = [
  {
    href: "/tools/overseas-stock-capital-gains-tax-calculator/",
    label: "해외주식 양도소득세 계산기",
    description: "SKHY를 판 뒤 낼 세금 계산",
  },
  {
    href: "/reports/stock-brokerage-fee-comparison-2026/",
    label: "증권사 수수료 비교",
    description: "해외주식 환전 스프레드 참고",
  },
  {
    href: "/reports/sk-hynix-bonus-2027/",
    label: "하이닉스 2027 성과급 전망",
    description: "PS·PI 예상 규모 비교",
  },
];

// 국내 주식과 SKHY 투자 비교. 양도세는 2026년 세법, 증권거래세 0.20%는 거래세 0.05% + 농어촌특별세 0.15%
export const comparisonRows: { area: string; korea: string; adr: string; winner: "korea" | "neutral"; note: string }[] = [
  { area: "양도소득세", korea: "없음(대주주 제외, 장내거래)", adr: "연 250만원 공제 후 22%(지방세 포함)", winner: "korea", note: "차익이 클수록 격차 커짐" },
  { area: "증권거래세", korea: "팔 때 0.20%(농어촌특별세 포함)", adr: "국내 증권거래세 없음", winner: "neutral", note: "손실이 나도 부과" },
  { area: "배당", korea: "15.4% 원천징수", adr: "예탁 수수료를 뺀 뒤 지급, 세율은 증권사 확인", winner: "neutral", note: "둘 다 한국 법인의 배당" },
  { area: "환전 비용", korea: "해당 없음", adr: "매수·매도 시 왕복 환전 스프레드", winner: "korea", note: "증권사별 우대율 상이" },
  { area: "거래 시간", korea: "한국 정규장", adr: "나스닥 정규장(한국시간 야간)", winner: "neutral", note: "대응 가능한 시간대 차이" },
  { area: "최소 매매단위", korea: "보통주 1주, 원화", adr: "ADS 1주(보통주 0.1주), 달러", winner: "neutral", note: "적은 금액으로 나눠 사기는 SKHY가 쉬움" },
];

const ADR_TAX_DEDUCTION = 2_500_000;
const ADR_TAX_RATE = 0.22;
export const taxExampleRows = [5_000_000, 10_000_000, 30_000_000].map((gain) => ({
  gain,
  adrTax: Math.round((gain - ADR_TAX_DEDUCTION) * ADR_TAX_RATE),
}));

export const decisionCards: { audience: string; reason: string }[] = [
  { audience: "국내 주식이 맞는 경우", reason: "매매차익에 양도소득세가 없고 환전 비용도 들지 않습니다. 오래 보유하면서 세금과 비용을 줄이고 싶을 때 유리합니다." },
  { audience: "SKHY가 맞는 경우", reason: "미국 지수·ETF와 한 계좌에서 관리하거나, 달러 자산으로 적은 금액씩 사고 싶을 때 편합니다. 국내보다 비싸게 사는 것은 아닌지 위 계산기로 먼저 확인하세요." },
];

export const listingFacts: { label: string; value: string; description: string }[] = [
  { label: "상장일·거래소", value: "2026-07-10 나스닥(SKHY)", description: "Nasdaq Global Select Market, 공모가 ADS 1주당 149달러" },
  { label: "조달 규모", value: "약 265억 달러", description: "한국 보통주 약 1,779만 주 신주 발행 기반" },
  { label: "기존 주주", value: "보유 주식 수 그대로", description: "신주 발행에 따른 지분율 희석은 존재" },
];

export const reasonCards: { tone: "confirmed" | "outlook"; title: string; description: string }[] = [
  { tone: "confirmed", title: "HBM·첨단 메모리 생산능력 확대", description: "조달한 자금은 국내 신규 팹 건설과 HBM 생산장비 투자 재원으로 쓰일 예정입니다." },
  { tone: "outlook", title: "미국 기관투자자 기반 확대", description: "미국 기관이 나스닥에서 직접 살 수 있게 됐습니다. 공모 당시 기관 주문은 물량의 약 7배였습니다." },
  { tone: "outlook", title: "코리아 디스카운트 완화", description: "미국 시장 유동성이 더해지면 일부 완화될 수 있다는 기대가 있습니다. 실제 완화 여부는 확인이 필요합니다." },
  { tone: "outlook", title: "마이크론과의 밸류에이션 격차 축소", description: "같은 시장에서 직접 비교되면서 격차가 줄 수 있다는 전망입니다. 실적과 수급에 따라 달라집니다." },
];

export const impactRows: { area: string; before: string; after: string }[] = [
  { area: "미국 투자자 접근성", before: "국내 상장분을 통한 투자만 가능", after: "나스닥에서 SKHY로 직접 매매" },
  { area: "국내 주가 흐름", before: "코스피 가격만 존재", after: "SKHY 가격과 서로 참고, 변동성 확대 가능(전망)" },
  { area: "외국인 수급", before: "국내 상장분 매매만 존재", after: "미국 기관 직접 참여 확대(전망)" },
];

export const sources: { label: string; url: string }[] = [
  { label: "머니투데이방송 · SKHY와 국내 주식 전환 한도 (2026-07-22)", url: "https://news.mtn.co.kr/news-detail/2026072109132121618" },
  { label: "뉴시스 · 상장 첫날 가격 차이와 역김치프리미엄 (2026-07-11)", url: "https://www.newsis.com/view/NISX20260711_0003705200" },
  { label: "아시아경제 · 국내 주식과 ADR의 매매차익 세금 (2026-07-28)", url: "https://core.asiae.co.kr/article/2026072715352630437" },
];
