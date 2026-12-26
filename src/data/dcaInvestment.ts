// 적립식 투자 계산기 데이터
// 연도별 수익률은 dcaReturns.ts(자동 생성)에 있고, 여기서는 자산 목록과 문구만 관리한다.
import { calcDca } from "../../public/scripts/dca-investment-core.js";
import { DCA_END_YEAR, DCA_FETCHED_AT, DCA_RETURNS, USD_KRW_YEAR_END } from "./dcaReturns.ts";

export type AssetCategory = "INDEX_US" | "INDEX_KR" | "STOCK_US" | "STOCK_KR" | "ETF";
export type Currency = "USD" | "KRW";

export interface DcaAssetMeta {
  id: string;
  name: string;
  nameEn: string;
  category: AssetCategory;
  currency: Currency;
  color: string;
  sector?: string;
}

export interface DcaAsset extends DcaAssetMeta {
  /** 1월부터 12월까지 온전한 시세가 있는 첫 해 */
  availableFrom: number;
  /** 배당을 뺀 가격 수익률 */
  yearlyReturns: Record<number, number>;
  dividendYields?: Record<number, number>;
}

export const DCA_ASSET_META: DcaAssetMeta[] = [
  { id: "SP500", name: "S&P500", nameEn: "S&P 500", category: "INDEX_US", currency: "USD", color: "#1D9E75" },
  { id: "NASDAQ100", name: "나스닥100", nameEn: "Nasdaq 100", category: "INDEX_US", currency: "USD", color: "#534AB7" },
  { id: "DJIA", name: "다우존스", nameEn: "DJIA", category: "INDEX_US", currency: "USD", color: "#1E40AF" },
  { id: "RUSSELL2000", name: "러셀2000", nameEn: "Russell 2000", category: "INDEX_US", currency: "USD", color: "#9333EA" },
  { id: "KOSPI", name: "코스피", nameEn: "KOSPI", category: "INDEX_KR", currency: "KRW", color: "#E63B2E" },
  { id: "KOSDAQ", name: "코스닥", nameEn: "KOSDAQ", category: "INDEX_KR", currency: "KRW", color: "#0EA5E9" },
  { id: "AAPL", name: "Apple", nameEn: "AAPL", category: "STOCK_US", currency: "USD", color: "#1E293B" },
  { id: "MSFT", name: "Microsoft", nameEn: "MSFT", category: "STOCK_US", currency: "USD", color: "#0078D4" },
  { id: "NVDA", name: "Nvidia", nameEn: "NVDA", category: "STOCK_US", currency: "USD", color: "#76B900", sector: "SEMICONDUCTOR" },
  { id: "AMZN", name: "Amazon", nameEn: "AMZN", category: "STOCK_US", currency: "USD", color: "#FF9900" },
  { id: "GOOGL", name: "Alphabet", nameEn: "GOOGL", category: "STOCK_US", currency: "USD", color: "#4285F4" },
  { id: "META", name: "Meta", nameEn: "META", category: "STOCK_US", currency: "USD", color: "#0866FF" },
  { id: "TSLA", name: "Tesla", nameEn: "TSLA", category: "STOCK_US", currency: "USD", color: "#CC0000" },
  { id: "SEC", name: "삼성전자", nameEn: "005930", category: "STOCK_KR", currency: "KRW", color: "#1428A0", sector: "SEMICONDUCTOR" },
  { id: "SKHYNIX", name: "SK하이닉스", nameEn: "000660", category: "STOCK_KR", currency: "KRW", color: "#EA0029", sector: "SEMICONDUCTOR" },
  { id: "HMC", name: "현대차", nameEn: "005380", category: "STOCK_KR", currency: "KRW", color: "#002C5F" },
  { id: "KIA", name: "기아", nameEn: "000270", category: "STOCK_KR", currency: "KRW", color: "#05141F" },
  { id: "NAVER", name: "NAVER", nameEn: "035420", category: "STOCK_KR", currency: "KRW", color: "#03C75A" },
  { id: "LGES", name: "LG에너지솔루션", nameEn: "373220", category: "STOCK_KR", currency: "KRW", color: "#C8102E" },
  { id: "SBIO", name: "삼성바이오로직스", nameEn: "207940", category: "STOCK_KR", currency: "KRW", color: "#1464C0" },
  { id: "HANWHA_AERO", name: "한화에어로스페이스", nameEn: "012450", category: "STOCK_KR", currency: "KRW", color: "#F37321" },
  { id: "DOOSAN_ENER", name: "두산에너빌리티", nameEn: "034020", category: "STOCK_KR", currency: "KRW", color: "#003B8E" },
  { id: "SKSQUARE", name: "SK스퀘어", nameEn: "402340", category: "STOCK_KR", currency: "KRW", color: "#E1002A" },
  { id: "HD_HHI", name: "HD현대중공업", nameEn: "329180", category: "STOCK_KR", currency: "KRW", color: "#002F6C" },
  { id: "KBFG", name: "KB금융", nameEn: "105560", category: "STOCK_KR", currency: "KRW", color: "#5B3A29" },
  { id: "AVGO", name: "Broadcom", nameEn: "AVGO", category: "STOCK_US", currency: "USD", color: "#C0172B", sector: "SEMICONDUCTOR" },
  { id: "BRKB", name: "Berkshire Hathaway", nameEn: "BRK.B", category: "STOCK_US", currency: "USD", color: "#1F3A5F" },
  { id: "WMT", name: "Walmart", nameEn: "WMT", category: "STOCK_US", currency: "USD", color: "#0071CE" },
  { id: "PLTR", name: "Palantir", nameEn: "PLTR", category: "STOCK_US", currency: "USD", color: "#101820" },
  { id: "JPM", name: "JPMorgan Chase", nameEn: "JPM", category: "STOCK_US", currency: "USD", color: "#0C2340" },
  { id: "ORCL", name: "Oracle", nameEn: "ORCL", category: "STOCK_US", currency: "USD", color: "#F80000" },
  { id: "CELLTRION", name: "셀트리온", nameEn: "068270", category: "STOCK_KR", currency: "KRW", color: "#00A0E9" },
  { id: "HYUNDAI_ROTEM", name: "현대로템", nameEn: "064350", category: "STOCK_KR", currency: "KRW", color: "#004098" },
  { id: "ALTEOGEN", name: "알테오젠", nameEn: "196170", category: "STOCK_KR", currency: "KRW", color: "#7B3FE4" },
  { id: "SSDI", name: "삼성SDI", nameEn: "006400", category: "STOCK_KR", currency: "KRW", color: "#1428A0" },
  { id: "HFG", name: "하나금융지주", nameEn: "086790", category: "STOCK_KR", currency: "KRW", color: "#008485" },
  { id: "LLY", name: "Eli Lilly", nameEn: "LLY", category: "STOCK_US", currency: "USD", color: "#D52B1E" },
  { id: "V", name: "Visa", nameEn: "V", category: "STOCK_US", currency: "USD", color: "#1A1F71" },
  { id: "COST", name: "Costco", nameEn: "COST", category: "STOCK_US", currency: "USD", color: "#E31837" },
  { id: "NFLX", name: "Netflix", nameEn: "NFLX", category: "STOCK_US", currency: "USD", color: "#E50914" },
  { id: "XOM", name: "Exxon Mobil", nameEn: "XOM", category: "STOCK_US", currency: "USD", color: "#D81E05" },
  { id: "AMD", name: "AMD", nameEn: "AMD", category: "STOCK_US", currency: "USD", color: "#ED1C24", sector: "SEMICONDUCTOR" },
  { id: "MU", name: "Micron", nameEn: "MU", category: "STOCK_US", currency: "USD", color: "#0071C5", sector: "SEMICONDUCTOR" },
  { id: "KAKAO", name: "카카오", nameEn: "035720", category: "STOCK_KR", currency: "KRW", color: "#F59E0B" },
  { id: "POSCO", name: "POSCO홀딩스", nameEn: "005490", category: "STOCK_KR", currency: "KRW", color: "#64748B" },
  { id: "QQQ", name: "QQQ", nameEn: "Invesco QQQ", category: "ETF", currency: "USD", color: "#7C3AED" },
  { id: "SCHD", name: "SCHD (배당)", nameEn: "Schwab SCHD", category: "ETF", currency: "USD", color: "#16A34A" },
  { id: "TLT", name: "TLT (장기채)", nameEn: "iShares TLT", category: "ETF", currency: "USD", color: "#2563EB" },
  { id: "GLD", name: "GLD (금)", nameEn: "SPDR GLD", category: "ETF", currency: "USD", color: "#D97706" },
  { id: "ARKK", name: "ARKK", nameEn: "ARK Innovation", category: "ETF", currency: "USD", color: "#0D9488" },
  { id: "VOO", name: "VOO (S&P500)", nameEn: "Vanguard VOO", category: "ETF", currency: "USD", color: "#005A8E" },
  { id: "VTI", name: "VTI (전체시장)", nameEn: "Vanguard VTI", category: "ETF", currency: "USD", color: "#00A1E0" },
  { id: "SMH", name: "SMH (반도체)", nameEn: "VanEck SMH", category: "ETF", currency: "USD", color: "#FF6B35" },
  { id: "TQQQ", name: "TQQQ (3배레버리지)", nameEn: "ProShares TQQQ", category: "ETF", currency: "USD", color: "#FF1493" },
  { id: "BND", name: "BND (채권)", nameEn: "Vanguard BND", category: "ETF", currency: "USD", color: "#708090" },
  { id: "TIGER_SP500", name: "TIGER 미국S&P500", nameEn: "TIGER US S&P500", category: "ETF", currency: "KRW", color: "#FF6600" },
  { id: "TSM", name: "TSMC", nameEn: "Taiwan Semiconductor", category: "STOCK_US", currency: "USD", color: "#007B5E", sector: "SEMICONDUCTOR" },
  { id: "ASML", name: "ASML", nameEn: "ASML Holding", category: "STOCK_US", currency: "USD", color: "#0072CE", sector: "SEMICONDUCTOR" },
  { id: "QCOM", name: "QCOM (퀄컴)", nameEn: "Qualcomm", category: "STOCK_US", currency: "USD", color: "#3253DC", sector: "SEMICONDUCTOR" },
  { id: "ADBE", name: "ADBE (어도비)", nameEn: "Adobe", category: "STOCK_US", currency: "USD", color: "#FF0000" },
  { id: "COIN", name: "COIN (코인베이스)", nameEn: "Coinbase", category: "STOCK_US", currency: "USD", color: "#1652F0" },
  { id: "UBER", name: "UBER (우버)", nameEn: "Uber Technologies", category: "STOCK_US", currency: "USD", color: "#1A202C" },
  { id: "INTC", name: "INTC (인텔)", nameEn: "Intel", category: "STOCK_US", currency: "USD", color: "#00AEEF" },
  { id: "ECOPROBM", name: "에코프로비엠", nameEn: "EcoPro BM", category: "STOCK_KR", currency: "KRW", color: "#2ECC71" },
  { id: "ECOPRO", name: "에코프로", nameEn: "EcoPro", category: "STOCK_KR", currency: "KRW", color: "#27AE60" },
  { id: "KRAFTON", name: "크래프톤", nameEn: "Krafton", category: "STOCK_KR", currency: "KRW", color: "#8B5CF6" },
  { id: "KAKAOBANK", name: "카카오뱅크", nameEn: "KakaoBank", category: "STOCK_KR", currency: "KRW", color: "#E6AC00" },
  { id: "SHINHAN", name: "신한금융지주", nameEn: "Shinhan Financial", category: "STOCK_KR", currency: "KRW", color: "#0046A6" },
  { id: "LGE", name: "LG전자", nameEn: "LG Electronics", category: "STOCK_KR", currency: "KRW", color: "#A50034" },
  { id: "SKT", name: "SK텔레콤", nameEn: "SK Telecom", category: "STOCK_KR", currency: "KRW", color: "#EA002C" },
  { id: "LRCX", name: "Lam Research", nameEn: "LRCX", category: "STOCK_US", currency: "USD", color: "#5B21B6", sector: "SEMICONDUCTOR" },
  { id: "KLAC", name: "KLA", nameEn: "KLAC", category: "STOCK_US", currency: "USD", color: "#7C3AED", sector: "SEMICONDUCTOR" },
  { id: "AMAT", name: "Applied Materials", nameEn: "AMAT", category: "STOCK_US", currency: "USD", color: "#0EA5E9", sector: "SEMICONDUCTOR" },
  { id: "AMKR", name: "Amkor", nameEn: "AMKR", category: "STOCK_US", currency: "USD", color: "#F59E0B", sector: "SEMICONDUCTOR" },
  { id: "HMS", name: "한미반도체", nameEn: "042700", category: "STOCK_KR", currency: "KRW", color: "#DC2626", sector: "SEMICONDUCTOR" },
  { id: "WONIK", name: "원익IPS", nameEn: "240810", category: "STOCK_KR", currency: "KRW", color: "#059669", sector: "SEMICONDUCTOR" },
  { id: "SPETA", name: "이수페타시스", nameEn: "007660", category: "STOCK_KR", currency: "KRW", color: "#B45309", sector: "SEMICONDUCTOR" },
  { id: "ISC", name: "ISC", nameEn: "095340", category: "STOCK_KR", currency: "KRW", color: "#0891B2", sector: "SEMICONDUCTOR" },
  { id: "LINO", name: "리노공업", nameEn: "058470", category: "STOCK_KR", currency: "KRW", color: "#6366F1", sector: "SEMICONDUCTOR" },
  { id: "OKINS", name: "오킨스전자", nameEn: "080580", category: "STOCK_KR", currency: "KRW", color: "#84CC16", sector: "SEMICONDUCTOR" },
  { id: "SOXL", name: "SOXL (반도체 3배)", nameEn: "Direxion SOXL", category: "ETF", currency: "USD", color: "#DC2626" },
  { id: "TECL", name: "TECL (기술주 3배)", nameEn: "Direxion TECL", category: "ETF", currency: "USD", color: "#7C3AED" },
  { id: "QLD", name: "QLD (나스닥 2배)", nameEn: "ProShares QLD", category: "ETF", currency: "USD", color: "#0EA5E9" },
  { id: "USD", name: "USD (반도체 2배)", nameEn: "ProShares USD", category: "ETF", currency: "USD", color: "#F59E0B" },
  { id: "NVDL", name: "NVDL (엔비디아 2배)", nameEn: "GraniteShares NVDL", category: "ETF", currency: "USD", color: "#76B900" },
];

const byYear = (from: number, values: number[]) => Object.fromEntries(values.map((v, i) => [from + i, v]));

export const DCA_ASSETS: DcaAsset[] = DCA_ASSET_META.map((meta) => {
  const returns = DCA_RETURNS[meta.id];
  if (!returns) throw new Error(`수익률이 없는 자산: ${meta.id}`);
  return {
    ...meta,
    availableFrom: returns.from,
    yearlyReturns: byYear(returns.from, returns.price),
    ...(returns.dividend && { dividendYields: byYear(returns.from, returns.dividend) }),
  };
});

export const USD_KRW_RATES = USD_KRW_YEAR_END;
export { DCA_END_YEAR, DCA_FETCHED_AT };

/** 월 30만원 예시. 화면 기본값(환율 반영, 배당 재투자)과 같은 조건 */
export const DCA_EXAMPLE_MONTHLY = 300_000;
export const dcaExample = (id: string, years: number) => {
  const asset = DCA_ASSETS.find((a) => a.id === id);
  if (!asset) throw new Error(`예시 자산 없음: ${id}`);
  return calcDca(asset, DCA_EXAMPLE_MONTHLY, DCA_END_YEAR - years + 1, years, true, true, USD_KRW_RATES);
};
export const wonText = (won: number) => {
  const man = Math.round(won / 10_000);
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  return [eok && `${eok}억`, rest && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ") + "원";
};
const exampleText = (id: string, years: number) => `약 ${wonText(dcaExample(id, years).finalValue)}`;

export const DCA_EXAMPLE_IDS = ["SP500", "NASDAQ100", "KOSPI", "SEC", "GLD", "BND"];
export const DCA_EXAMPLE_YEARS = [5, 10, 20];

// ── 투자 기간 옵션 ────────────────────────────────────────────────────────────
export const PERIOD_OPTIONS = [
  { value: 3,  label: '3년' },
  { value: 5,  label: '5년' },
  { value: 7,  label: '7년' },
  { value: 10, label: '10년' },
  { value: 15, label: '15년' },
  { value: 20, label: '20년' },
];

// ── 기본 선택 자산 ────────────────────────────────────────────────────────────
export const DEFAULT_SELECTED_ASSETS = ['SP500', 'NASDAQ100', 'KOSPI', 'AAPL', 'SEC'];

// ── FAQ ───────────────────────────────────────────────────────────────────────
export const DCA_FAQ = [
  {
    question: "매달 30만원씩 10년 투자하면 얼마가 되나요?",
    answer: `${DCA_END_YEAR - 9}년부터 ${DCA_END_YEAR}년까지 실제 시세로 계산하면 원금 3,600만원이 S&P500은 ${exampleText("SP500", 10)}, 나스닥100은 ${exampleText("NASDAQ100", 10)}, 코스피는 ${exampleText("KOSPI", 10)}이 됐습니다. 배당을 다시 투자하고 환율 변화도 반영한 세전 금액입니다.`,
  },
  {
    question: "적립식 투자(DCA)가 무엇인가요?",
    answer: "정해진 금액을 매달 꾸준히 사는 방법입니다. 가격이 쌀 때는 많이, 비쌀 때는 적게 사게 되어 언제 들어갈지 고민을 줄여 줍니다. 다만 계속 오르는 시장에서는 처음에 한꺼번에 넣은 것보다 수익이 적을 수 있습니다.",
  },
  {
    question: "수익률 데이터는 어디서 왔나요?",
    answer: `해마다 마지막 거래일 종가로 계산했습니다. 미국 자산과 배당은 야후 파이낸스, 한국 지수와 종목 가격은 네이버 금융 시세를 썼고 ${DCA_FETCHED_AT.replaceAll("-", ".")}에 받았습니다.`,
  },
  {
    question: "환율 반영을 켜면 무엇이 달라지나요?",
    answer: "미국 자산을 원화로 샀을 때의 결과를 보여 줍니다. 달러가 비싸지면 수익이 늘고, 싸지면 줄어듭니다. 환율 변화 없이 자산 자체의 수익만 보려면 끄면 됩니다.",
  },
  {
    question: "배당과 세금은 어떻게 반영되나요?",
    answer: "배당 재투자를 켜면 받은 배당으로 같은 자산을 다시 샀다고 봅니다. 배당소득세, 해외주식 양도소득세, 매매 수수료와 환전 비용은 빼지 않아서 실제로 손에 쥐는 돈은 이보다 적습니다.",
  },
  {
    question: "늦게 상장한 종목은 어떻게 비교하나요?",
    answer: "1월부터 12월까지 시세가 온전히 있는 첫 해부터 계산하고, 자산 이름 옆에 실제 적립 기간을 적었습니다. 기간이 짧으면 원금도 적으니 최종 금액보다 연 수익률로 비교하는 편이 낫습니다.",
  },
  {
    question: "레버리지 ETF도 적립식으로 하면 유리한가요?",
    answer: "하루 수익률의 2배나 3배를 따라가는 상품이라 오르내림이 반복되면 기초 지수가 제자리여도 손실이 날 수 있습니다. 과거 결과가 좋아 보여도 중간에 반토막 넘게 떨어진 해가 여러 번 있었습니다.",
  },
];

// ── 다음 리포트 CTA ───────────────────────────────────────────────────────────
export const DCA_NEXT_REPORT = {
  href: "/reports/us-rich-top10-patterns/",
  eyebrow: "이어서 보면 좋은 리포트",
  title: "세계 부자 TOP 10 성공 패턴",
  desc: "세계 최대 자산가들이 어떤 방식으로 자산을 쌓았는지 정리한 리포트입니다. 장기 투자와 자산 배분의 실제 패턴을 확인할 수 있습니다.",
  badges: ["장기 투자", "자산 배분"],
  cta: "세계 부자 TOP 10 패턴 보기",
  sub: [
    {
      href: "/reports/korea-rich-top10-assets/",
      title: "한국 부자 TOP 10 자산 비교",
      desc: "국내 최상위 자산가들의 보유 자산 구조를 비교합니다.",
      badges: ["한국", "자산"],
    },
    {
      href: "/tools/salary-tier/",
      title: "연봉 티어 계산기",
      desc: "내 연봉이 전체에서 어느 위치인지 바로 확인합니다.",
      badges: ["연봉", "비교"],
    },
    {
      href: "/tools/household-income/",
      title: "가구 소득 계산기",
      desc: "가구 소득 기준으로 투자 가능 금액을 가늠할 수 있습니다.",
      badges: ["가구", "소득"],
    },
  ],
};

// ── 외부 참고 링크 ────────────────────────────────────────────────────────────
export const DCA_EXTERNAL_LINKS = [
  {
    title: "S&P Global — S&P 500 Index",
    desc: "S&P500 지수 구성·수익률·배당 기준 데이터를 공식 확인",
    source: "S&P Global",
    href: "https://www.spglobal.com/spdji/en/indices/equity/sp-500/",
  },
  {
    title: "한국거래소 주요 지수 현황",
    desc: "코스피·코스닥150 지수 수익률과 구성 종목을 공식 확인",
    source: "KRX 한국거래소",
    href: "https://www.krx.co.kr/",
  },
  {
    title: "Yahoo Finance Chart",
    desc: "미국 지수·주식·ETF의 연말 종가와 배당 기록에 사용",
    source: "Yahoo Finance",
    href: "https://finance.yahoo.com/",
  },
  {
    title: "네이버 금융 시세",
    desc: "한국 지수와 종목의 연말 종가에 사용",
    source: "네이버 금융",
    href: "https://finance.naver.com/",
  },
  {
    title: "원/달러 환율(DEXKOUS)",
    desc: "환율 반영에 쓴 연말 원/달러 환율",
    source: "미국 연방준비제도 FRED",
    href: "https://fred.stlouisfed.org/series/DEXKOUS",
  },
  {
    title: "국세청 해외주식 양도소득세 안내",
    desc: "해외주식 수익 과세 기준과 신고 방법 공식 확인",
    source: "국세청",
    href: "https://www.nts.go.kr/",
  },
  {
    title: "금융투자협회 ISA 계좌 안내",
    desc: "절세 투자 계좌인 ISA 납입 한도와 비과세 조건 공식 확인",
    source: "금융투자협회",
    href: "https://www.kofia.or.kr/",
  },
];

// ── 제휴 상품 ─────────────────────────────────────────────────────────────────
export const DCA_AFFILIATE_PRODUCTS = [
  {
    tag: "투자 입문",
    title: "존 보글의 인덱스 펀드 혁명",
    desc: "S&P500 인덱스 적립식 투자의 이론적 토대를 만든 존 보글의 장기 투자 원칙서",
    cta: "쿠팡에서 보기 →",
    href: "https://link.coupang.com/a/egWHcT",
  },
  {
    tag: "재테크",
    title: "돈의 속성",
    desc: "연봉·성과급을 자산으로 키우는 국내 대표 재테크 베스트셀러",
    cta: "쿠팡에서 보기 →",
    href: "https://link.coupang.com/a/egWHPo",
  },
  {
    tag: "절세 계좌",
    title: "ISA 계좌로 미국 ETF 투자",
    desc: "국내 ETF·해외주식 수익을 비과세로 관리하는 ISA 계좌 활용 가이드",
    cta: "쿠팡에서 보기 →",
    href: "https://link.coupang.com/a/egWIny",
  },
  {
    tag: "포트폴리오",
    title: "투자 포트폴리오 기록 노트",
    desc: "월별 투자 금액과 평가액을 직접 기록하는 플래너형 투자 다이어리",
    cta: "쿠팡에서 보기 →",
    href: "https://link.coupang.com/a/egWJas",
  },
];

