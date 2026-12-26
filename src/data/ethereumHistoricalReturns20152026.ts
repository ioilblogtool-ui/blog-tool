// 달러 가격: Coin Metrics 일별 기준가(UTC 마감). 최고가와 최저가도 하루 마감 가격 기준이다.
// 환율과 기준일은 비트코인 연도별 리포트와 같은 값을 쓴다.
import { BTC_AS_OF, BTC_YEARS, formatKrw, formatPct } from "./bitcoinAnnualReturn.ts";

export { formatKrw, formatPct };
export const ETH_AS_OF = BTC_AS_OF;
// 2026년 6월 30일 가격. 6월 말 기준으로 쓴 비트마인, ETF 자금 흐름 리포트용(BTC_PRICE_JUNE_2026과 같은 날)
export const ETH_PRICE_JUNE_2026 = 1568.2;

type RawRow = {
  year: number;
  end: number;
  high: number;
  low: number;
  marketPhase: string;
  mainEvent: string;
  interpretation: string;
};

export type EthereumReturnRow = RawRow & {
  usdKrw: number;
  endKrw: number;
  returnRate: number | null;
};

export interface EthereumMilestone {
  year: string;
  title: string;
  body: string;
  tag: string;
}

export interface EthereumTheme {
  title: string;
  summary: string;
  bullets: string[];
}

export interface EthereumSource {
  label: string;
  organization: string;
  href: string;
  note: string;
}

export interface EthereumFaq {
  q: string;
  a: string;
}

export interface EthereumDrawdownEvent {
  label: string;
  period: string;
  peakPrice: number;
  troughPrice: number;
  recovery: string;
  cause: string;
}

export const ETHEREUM_HISTORICAL_RETURNS_SLUG = "ethereum-historical-returns-2015-2026";

const RAW_ROWS: RawRow[] = [
  { year: 2015, end: 0.94884, high: 1.8848, low: 0.42, marketPhase: "출시", mainEvent: "7월 메인넷 출시, 8월 거래 시작", interpretation: "거래가 막 시작돼 가격이 하루에도 크게 흔들렸습니다. 1년을 채우지 않아 수익률은 계산하지 않았습니다." },
  { year: 2016, end: 8.12633, high: 20.7289, low: 0.92037, marketPhase: "첫 상승과 해킹", mainEvent: "6월 더다오(The DAO) 해킹, 이더리움 클래식과 분리", interpretation: "6월에 20달러를 넘었다가 해킹 사건으로 12월 초까지 67% 떨어졌습니다. 그래도 연초보다는 8배 넘게 올랐습니다." },
  { year: 2017, end: 742.255, high: 823.847, low: 8.17785, marketPhase: "코인 공개 열풍", mainEvent: "이더리움으로 새 코인을 발행하는 ICO 유행", interpretation: "새 코인을 사려면 이더리움이 필요해 수요가 몰렸습니다. 한 해 상승률로는 지금까지 가장 큽니다." },
  { year: 2018, end: 130.79, high: 1380.145, low: 82.8302, marketPhase: "거품 붕괴", mainEvent: "부실 코인 정리, 각국 규제 강화", interpretation: "1월 최고가에서 12월까지 94% 떨어졌습니다. 이더리움 역사에서 가장 깊은 하락입니다." },
  { year: 2019, end: 128.511, high: 334.035, low: 103.299, marketPhase: "제자리", mainEvent: "코인 대출·교환 서비스(디파이) 준비기", interpretation: "6월에 334달러까지 올랐지만 연말에는 연초 수준으로 돌아왔습니다." },
  { year: 2020, end: 739.026, high: 751.208, low: 110.328, marketPhase: "디파이 확산", mainEvent: "3월 코로나 급락, 여름부터 디파이 성장, 12월 스테이킹 시작", interpretation: "3월에 110달러까지 밀렸다가 연말에 739달러로 끝났습니다. 저점에서 약 6.7배 오른 셈입니다." },
  { year: 2021, end: 3686.95, high: 4811.156, low: 730.914, marketPhase: "NFT 유행", mainEvent: "NFT 거래 급증, 수수료 일부를 없애는 EIP-1559 도입", interpretation: "11월에 4,811달러까지 올랐습니다. 이 기록은 2025년 8월에야 깨졌습니다." },
  { year: 2022, end: 1195.33, high: 3832.366, low: 992.79, marketPhase: "금리 인상과 하락", mainEvent: "5월 루나 붕괴, 9월 지분증명 전환(더 머지), 11월 FTX 파산", interpretation: "기술적으로 가장 큰 변화가 있었지만 가격은 3분의 1로 줄었습니다. 좋은 소식이 곧바로 가격을 올리지는 않았습니다." },
  { year: 2023, end: 2279.08, high: 2378.567, low: 1200.006, marketPhase: "회복", mainEvent: "4월 스테이킹 출금 시작", interpretation: "맡긴 이더리움을 찾을 수 있게 되면서 불확실성이 줄었고, 가격도 연말로 갈수록 올랐습니다." },
  { year: 2024, end: 3332.45, high: 4072.904, low: 2207.343, marketPhase: "ETF 상장", mainEvent: "3월 덴쿤 업그레이드, 7월 미국 현물 ETF 거래 시작", interpretation: "주식 계좌로도 살 수 있게 됐지만, 3월에 찍은 최고가는 ETF 상장 뒤에도 넘지 못했습니다." },
  { year: 2025, end: 2968.13, high: 4831.105, low: 1471.091, marketPhase: "신고가 뒤 하락", mainEvent: "기업들의 이더리움 매수, 8월 역대 최고가, 10월 급락", interpretation: "4월 1,471달러에서 8월 4,831달러까지 올랐다가 연말에는 연초보다 낮게 끝났습니다." },
  { year: 2026, end: 1560.82, high: 3356.499, low: 1322.554, marketPhase: "하락", mainEvent: "미국 현물 ETF 10주 연속 자금 유출, 12월 초 1,300달러대", interpretation: "1월 14일이 올해 최고가였고 12월 5일에 최저가를 기록했습니다. 올해 수익률은 아직 확정된 값이 아닙니다." },
];

export const ethereumReturnRows: EthereumReturnRow[] = RAW_ROWS.map((row, i) => {
  const { usdKrw } = BTC_YEARS.find((btc) => btc.year === row.year)!;
  return { ...row, usdKrw, endKrw: row.end * usdKrw, returnRate: i ? (row.end / RAW_ROWS[i - 1].end - 1) * 100 : null };
});

const first = ethereumReturnRows[0];
const latest = ethereumReturnRows[ethereumReturnRows.length - 1];
const peakRow = ethereumReturnRows.reduce((a, b) => (b.high > a.high ? b : a));
const btcLatest = BTC_YEARS[BTC_YEARS.length - 1];

// 그 해 마지막 날 샀을 때 지금 몇 배인지(원화). 비트코인도 같은 날 산 것으로 계산
export const ethereumBuyRows = ethereumReturnRows.slice(0, -1).map((row) => ({
  year: row.year,
  buyKrw: row.endKrw,
  multiple: latest.endKrw / row.endKrw,
  btcMultiple: btcLatest.endKrw / BTC_YEARS.find((btc) => btc.year === row.year)!.endKrw,
}));

export const ethereumSummary = {
  price: latest.end,
  priceKrw: latest.endKrw,
  peakPrice: peakRow.high,
  peakDate: "2025년 8월 22일",
  fromPeak: (latest.end / peakRow.high - 1) * 100,
  multipleUsd: latest.end / first.end,
};

export const ethereumMilestones: EthereumMilestone[] = [
  {
    year: "2013-2014",
    title: "비탈릭 부테린의 백서와 ICO",
    tag: "창업",
    body:
      "비탈릭은 비트코인이 돈의 장부라면, 더 일반적인 프로그램을 실행하는 블록체인도 가능하다고 봤습니다. 2014년 크라우드세일은 ETH를 네트워크 사용료이자 초기 자금 조달 수단으로 만들었습니다.",
  },
  {
    year: "2015",
    title: "이더리움 메인넷 출시",
    tag: "출시",
    body:
      "2015년 7월 메인넷이 열리며 스마트컨트랙트와 분산 애플리케이션을 실제로 배포할 수 있는 범용 블록체인이 등장했습니다.",
  },
  {
    year: "2016",
    title: "The DAO와 체인 분기",
    tag: "위기",
    body:
      "DAO 해킹은 코드 취약점, 불변성, 커뮤니티 거버넌스를 한꺼번에 드러낸 사건입니다. 이후 이더리움과 이더리움 클래식으로 갈라졌습니다.",
  },
  {
    year: "2017",
    title: "ICO와 ERC-20 표준",
    tag: "토큰",
    body:
      "ERC-20은 토큰 발행을 표준화했고, 수많은 프로젝트가 이더리움 위에서 자금을 조달했습니다. 2017년 가격 급등의 핵심 배경입니다.",
  },
  {
    year: "2020",
    title: "DeFi Summer",
    tag: "금융",
    body:
      "Uniswap, Aave, Compound, MakerDAO 같은 프로토콜이 사용자를 모으며 이더리움은 탈중앙 금융의 기본 결제·담보 레이어가 됐습니다.",
  },
  {
    year: "2021",
    title: "NFT와 EIP-1559",
    tag: "NFT",
    body:
      "NFT 거래가 대중화되며 블록공간 수요가 폭증했고, EIP-1559는 수수료 구조와 ETH 소각 메커니즘을 도입했습니다.",
  },
  {
    year: "2022",
    title: "The Merge",
    tag: "PoS",
    body:
      "이더리움은 작업증명에서 지분증명으로 전환했습니다. 가격과 별개로 네트워크 경제 구조와 에너지 사용 구조가 바뀐 가장 큰 업그레이드입니다.",
  },
  {
    year: "2024-2026",
    title: "L2, 스테이블코인, AI 에이전트 결제",
    tag: "인프라",
    body:
      "수수료가 싼 보조 네트워크(L2)와 달러 연동 코인이 이더리움 위에서 늘었습니다. 다음 업그레이드인 글램스테르담은 2027년 1월 26일을 목표로 시험 중입니다.",
  },
];

export const ethereumThemes: EthereumTheme[] = [
  {
    title: "ICO: ETH는 토큰 발행 시장의 연료였다",
    summary:
      "2017년 상승의 핵심은 단순 투기만이 아니라 ERC-20 기반 토큰 발행이 쉬워졌다는 점입니다.",
    bullets: [
      "프로젝트는 자체 체인을 만들지 않고 이더리움 위에서 토큰을 발행할 수 있었습니다.",
      "ETH는 ICO 참여와 네트워크 수수료에 쓰이며 수요가 커졌습니다.",
      "2018년 하락은 ICO 과열과 부실 프로젝트 정리의 반작용이었습니다.",
    ],
  },
  {
    title: "스마트컨트랙트: 가격보다 중요한 차별점",
    summary:
      "이더리움의 핵심은 ETH라는 코인 자체보다, 조건에 따라 자동 실행되는 계약을 범용적으로 배포할 수 있다는 점입니다.",
    bullets: [
      "대출, 거래소, NFT, 스테이블코인, DAO가 같은 실행 환경을 공유합니다.",
      "프로그램 오류가 곧 돈의 손실로 이어질 수 있어 보안 리스크도 큽니다.",
      "가스비는 네트워크 사용량과 ETH 수요를 연결하는 지표입니다.",
    ],
  },
  {
    title: "DeFi와 NFT: 사용량이 늘어난 시기",
    summary:
      "2020년 DeFi, 2021년 NFT는 이더리움이 실제 사용되는 네트워크라는 인식을 강화했습니다.",
    bullets: [
      "DEX, 대출, 스테이블코인 담보, 유동성 공급이 ETH 수요를 만들었습니다.",
      "NFT는 예술·게임·멤버십 등 비금융 사용 사례를 대중화했습니다.",
      "동시에 높은 가스비는 L2 확장의 필요성을 크게 키웠습니다.",
    ],
  },
  {
    title: "Merge와 스테이킹: 보유 자산에서 생산 자산으로",
    summary:
      "2022년 Merge 이후 ETH는 네트워크 보안에 예치하고 보상을 받을 수 있는 자산으로 바뀌었습니다.",
    bullets: [
      "검증자는 ETH를 예치하고 블록 검증 보상을 받습니다.",
      "스테이킹 수익률은 ETH를 주식 배당처럼 보이게 만들지만, 가격 변동성과 슬래싱 리스크가 있습니다.",
      "BitMine 같은 ETH 트레저리 기업은 보유 ETH를 스테이킹해 반복 수익을 기대하는 모델을 설명합니다.",
    ],
  },
  {
    title: "L2와 스테이블코인: 이더리움은 결제의 백엔드가 됐다",
    summary:
      "Base, Arbitrum, Optimism, Polygon 같은 확장 네트워크는 저렴한 거래를 처리하고 이더리움을 정산층으로 활용합니다.",
    bullets: [
      "스테이블코인은 달러 표시 가치와 온체인 정산을 결합합니다.",
      "AI 에이전트는 API·데이터·툴 사용료를 작은 단위로 자주 결제해야 해 온체인 결제와 잘 맞습니다.",
      "이더리움 생태계는 토큰 표준, 지갑, 스마트컨트랙트, L2가 이미 있어 결제 실험의 기본 인프라가 됩니다.",
    ],
  },
];

export const ethereumDrawdownEvents: EthereumDrawdownEvent[] = [
  { label: "코인 공개 거품 붕괴", period: "2018년 1월 → 2018년 12월", peakPrice: 1380.145, troughPrice: 82.8302, recovery: "3년 뒤인 2021년 1월", cause: "2017년에 쏟아진 새 코인 상당수가 실패하면서 자금이 빠져나갔습니다." },
  { label: "금리 인상과 루나 붕괴", period: "2021년 11월 → 2022년 6월", peakPrice: 4811.156, troughPrice: 992.79, recovery: "3년 9개월 뒤인 2025년 8월", cause: "미국 금리가 빠르게 오르고 5월 루나 붕괴로 코인 대출 업체가 잇따라 무너졌습니다." },
  { label: "거래 시작 직후", period: "2015년 8월 → 2015년 10월", peakPrice: 1.8848, troughPrice: 0.42, recovery: "5개월 뒤인 2016년 1월", cause: "거래 규모가 아주 작아 적은 매도에도 가격이 크게 흔들렸습니다." },
  { label: "이번 하락", period: "2025년 8월 → 2026년 12월", peakPrice: 4831.105, troughPrice: 1322.554, recovery: "아직 회복 전", cause: "2025년 10월 급락 뒤 매수세가 약해졌고, 미국 현물 ETF에서 자금이 계속 빠져나갔습니다." },
  { label: "더다오 해킹", period: "2016년 6월 → 2016년 12월", peakPrice: 20.7289, troughPrice: 6.73352, recovery: "9개월 뒤인 2017년 3월", cause: "투자 모임 더다오가 해킹당해 약 360만 개가 빠져나갔고, 처리 방법을 두고 이더리움이 둘로 갈라졌습니다." },
];

export const ethereumSources: EthereumSource[] = [
  { label: "이더리움 일별 가격", organization: "Coin Metrics", href: "https://docs.coinmetrics.io/api/v4/", note: "연말가, 최고가, 최저가와 하락폭 계산에 썼습니다." },
  { label: "원·달러 환율", organization: "미국 연준(FRED)", href: "https://fred.stlouisfed.org/series/DEXKOUS", note: "해마다 마지막으로 고시된 환율로 원화 가격을 계산했습니다." },
  { label: "이더리움 ETF 10주 연속 유출", organization: "비인크립토", href: "https://kr.beincrypto.com/ethereum-etfs-record-outflow-streak-bitcoin/", note: "2026년 12월 4일까지 약 34억 달러가 빠져나갔다는 보도입니다." },
  { label: "더 머지 설명", organization: "ethereum.org", href: "https://ethereum.org/en/roadmap/merge/", note: "2022년 지분증명 전환을 설명한 공식 문서입니다." },
  { label: "글램스테르담 일정", organization: "Bankless", href: "https://www.bankless.com/read/news/ethereum-devs-pencil-in-jan-26th-for-glamsterdam-mainnet", note: "다음 업그레이드 목표일을 2027년 1월 26일로 잡았다는 보도입니다." },
];

const row = (year: number) => ethereumReturnRows.find((item) => item.year === year)!;
const buy = (year: number) => ethereumBuyRows.find((item) => item.year === year)!;
const usd = formatUsd;
const times = (value: number) => `${value.toLocaleString("ko-KR", { maximumFractionDigits: value >= 100 ? 0 : 1 })}배`;

export const ethereumFaq: EthereumFaq[] = [
  { q: "이더리움은 지금 얼마인가요?", a: `${ETH_AS_OF} 기준 1개에 ${usd(latest.end)}, 원화로 약 ${formatKrw(latest.endKrw)}입니다. 역대 최고가인 ${ethereumSummary.peakDate}의 ${usd(peakRow.high)}보다 ${Math.abs(ethereumSummary.fromPeak).toFixed(0)}% 낮습니다.` },
  { q: "이더리움이 가장 많이 오른 해는 언제인가요?", a: `2017년입니다. ${usd(row(2016).end)}에서 ${usd(row(2017).end)}로 ${formatPct(row(2017).returnRate!)} 올랐습니다. 이더리움으로 새 코인을 발행하는 ICO가 유행하면서 수요가 몰렸습니다.` },
  { q: "2020년 말에 이더리움을 샀다면 지금 얼마인가요?", a: `100만 원어치를 샀다면 원화 기준 약 ${formatKrw(buy(2020).multiple * 1_000_000)}입니다. 1년 뒤인 2021년 말에 샀다면 약 ${formatKrw(buy(2021).multiple * 1_000_000)}으로 줄어, 산 시점에 따라 결과가 크게 다릅니다.` },
  { q: "비트코인과 이더리움 중 어느 쪽 수익률이 높았나요?", a: `2016년 말에 샀다면 이더리움이 ${times(buy(2016).multiple)}, 비트코인이 ${times(buy(2016).btcMultiple)}로 이더리움이 높습니다. 반대로 2021년부터 2025년까지는 어느 해 연말에 샀어도 지금은 비트코인 쪽 결과가 낫습니다.` },
  { q: "더 머지 때 이더리움 가격이 올랐나요?", a: `아닙니다. 2022년 9월에 전환이 끝났지만 그해 가격은 ${formatPct(row(2022).returnRate!)}였습니다. 금리 인상과 루나·FTX 사태의 영향이 더 컸습니다.` },
  { q: "다음 이더리움 업그레이드는 언제인가요?", a: "글램스테르담 업그레이드가 예정돼 있고, 개발자들은 2027년 1월 26일을 목표로 잡았습니다. 시험 결과에 따라 바뀔 수 있는 잠정 일정이며, 업그레이드가 가격 상승을 뜻하지는 않습니다." },
];

export const ethereumRelatedLinks = [
  { href: "/reports/bitcoin-annual-return-history/", label: "비트코인 연도별 가격" },
  { href: "/reports/bitcoin-gold-sp500-10year-comparison-2026/", label: "비트코인·금·S&P500 10년 비교" },
  { href: "/tools/coin-dca-calculator/", label: "코인 적립식 계산기" },
  { href: "/tools/coin-tax-calculator/", label: "코인 세금 계산기" },
  { href: "/reports/coin-exchange-comparison-2026/", label: "코인 거래소 수수료 비교" },
];

export const ethereumHistoricalReturns20152026 = {
  meta: {
    slug: ETHEREUM_HISTORICAL_RETURNS_SLUG,
    title: "이더리움 연도별 가격 2015~2026 | 매년 얼마 올랐나",
    description: `이더리움 가격을 2015년부터 ${ETH_AS_OF} ${formatKrw(latest.endKrw)}까지 원화와 달러로 정리했습니다. 연도별 수익률과 최고가, 산 해별 지금 금액 계산 포함.`,
    h1: "이더리움 연도별 가격, 매년 얼마나 올랐을까?",
    eyebrow: "이더리움 가격 역사",
    updatedAt: "2026.12.26",
    dateModified: "2026-12-26",
    dataBasis: `연말가는 그 해 마지막 날, 2026년은 ${ETH_AS_OF} 가격입니다. 최고가와 최저가는 하루 마감 가격 기준이라 장중 가격과 다를 수 있습니다.`,
    caution: "해외 가격에 환율을 곱한 값이라 국내 거래소 가격과 차이가 날 수 있습니다. 과거 기록이며 투자를 권하지 않습니다.",
  },
  rows: ethereumReturnRows,
  buyRows: ethereumBuyRows,
  summary: ethereumSummary,
  milestones: ethereumMilestones,
  themes: ethereumThemes,
  drawdownEvents: ethereumDrawdownEvents.map((event) => ({ ...event, drawdownPct: (event.troughPrice / event.peakPrice - 1) * 100 })),
  sources: ethereumSources,
  faq: ethereumFaq,
  relatedLinks: ethereumRelatedLinks,
};

export function formatUsd(value: number) {
  const digits = value >= 100 ? 0 : 2;
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

export function getReturnTone(value: number | null) {
  if (value === null) return "neutral";
  if (value >= 100) return "strong";
  if (value >= 0) return "positive";
  if (value <= -50) return "danger";
  return "negative";
}
