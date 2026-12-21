export type SemiconductorCompanySlug = "samsung-electronics" | "sk-hynix" | "micron" | "tsmc";
export type SemiconductorBusinessType = "integrated" | "memory" | "foundry";
export type ForecastCurrency = "KRW" | "USD" | "TWD";
export type ForecastYear = 2026 | 2027 | 2028;
export type ForecastBadge = "공식" | "컨센서스" | "시나리오" | "환산" | "추정" | "주의";
export type ScenarioKey = "bear" | "base" | "bull";
export type MetricKey = "revenue" | "operatingProfit" | "operatingMargin" | "revenueCagr" | "opCagr" | "forwardPer" | "evEbitda";

export interface SemiconductorCompany {
  slug: SemiconductorCompanySlug;
  companyName: string;
  shortName: string;
  ticker: string;
  exchange: string;
  currency: ForecastCurrency;
  businessType: SemiconductorBusinessType;
  countryLabel: string;
  description: string;
  coreDrivers: string[];
  keyRisks: string[];
  investorQuestion: string;
}

export interface SemiconductorForecast {
  companySlug: SemiconductorCompanySlug;
  year: ForecastYear;
  /** 같은 출처에서 확인한 매출이 없으면 비워 둔다. 다른 증권사 매출과 섞어 이익률을 만들지 않는다. */
  revenue?: number;
  operatingProfit: number;
  operatingMargin?: number;
  netIncome?: number;
  capex?: number;
  sourceType: "official" | "consensus" | "scenario";
  sourceLabel: string;
  sourceUrl?: string;
  sourceDate: string;
  badge: ForecastBadge;
  note?: string;
}

export interface FxRateSet {
  asOf: string;
  usdKrw: number;
  twdKrw: number;
  twdUsd: number;
  sourceLabel: string;
  badge: ForecastBadge;
}

export interface SemiconductorScenario {
  companySlug: SemiconductorCompanySlug;
  scenario: ScenarioKey;
  label: string;
  year: 2028;
  operatingProfit: number;
  targetMultiple: number;
  impliedMarketCap: number;
  impliedUpside?: number;
  assumptions: string[];
  caution: string;
}

export interface ReportedResult {
  companySlug: SemiconductorCompanySlug;
  period: string;
  revenue: string;
  operatingProfit: string;
  announcedAt: string;
}

export interface BrokerEstimate {
  companySlug: "samsung-electronics" | "sk-hynix";
  broker: string;
  asOf: string;
  op2027?: number;
  op2028?: number;
  note?: string;
}

export interface SemiconductorSource {
  id: string;
  label: string;
  organization: string;
  url: string;
  asOf: string;
  badge: ForecastBadge;
  note: string;
}

export interface ForecastKpiCard {
  label: string;
  value: string;
  description: string;
  badge: ForecastBadge;
  tone: "neutral" | "memory" | "foundry" | "caution" | "growth";
}

export interface BusinessModelMatrixItem {
  companySlug: SemiconductorCompanySlug;
  revenueSource: string;
  aiBenefit: string;
  marginDriver: string;
  mainRisk: string;
}

export interface RelatedReportLink {
  label: string;
  href: string;
  description: string;
}

export interface SemiconductorStocksForecastData {
  meta: {
    slug: string;
    title: string;
    description: string;
    h1: string;
    eyebrow: string;
    updatedAt: string;
    forecastRange: string;
    caution: string;
  };
  fx: FxRateSet;
  companies: SemiconductorCompany[];
  forecasts: SemiconductorForecast[];
  reportedResults: ReportedResult[];
  brokerEstimates: BrokerEstimate[];
  scenarios: SemiconductorScenario[];
  kpiCards: ForecastKpiCard[];
  businessMatrix: BusinessModelMatrixItem[];
  sources: SemiconductorSource[];
  relatedLinks: RelatedReportLink[];
  risks: string[];
  seoIntro: string[];
  seoInputPoints: string[];
  seoCriteria: string[];
  faq: { q: string; a: string }[];
}

export const semiconductorCompanies: SemiconductorCompany[] = [
  {
    slug: "samsung-electronics",
    companyName: "삼성전자",
    shortName: "삼성전자",
    ticker: "005930.KS",
    exchange: "KRX",
    currency: "KRW",
    businessType: "integrated",
    countryLabel: "한국",
    description: "메모리, 파운드리, 모바일, 가전을 함께 보유한 종합 반도체·전자 기업입니다.",
    coreDrivers: ["DS부문 메모리 이익", "HBM4 공급", "파운드리 적자 축소", "주주환원"],
    keyRisks: ["2028년 이익 급감 전망", "스마트폰 수익성", "파운드리 수익성"],
    investorQuestion: "2027년 이후에도 메모리 이익이 늘어나는가, 2027년이 정점인가?",
  },
  {
    slug: "sk-hynix",
    companyName: "SK하이닉스",
    shortName: "SK하이닉스",
    ticker: "000660.KS",
    exchange: "KRX",
    currency: "KRW",
    businessType: "memory",
    countryLabel: "한국",
    description: "DRAM, HBM, NAND에 집중된 메모리 반도체 기업입니다.",
    coreDrivers: ["HBM 고마진", "DRAM ASP", "AI 서버 수요", "공급 규율"],
    keyRisks: ["2028년 이익 급감 전망", "고객 집중", "D램 증설"],
    investorQuestion: "HBM 고마진이 2028년까지 유지될 수 있는가?",
  },
  {
    slug: "micron",
    companyName: "Micron Technology",
    shortName: "Micron",
    ticker: "MU",
    exchange: "NASDAQ",
    currency: "USD",
    businessType: "memory",
    countryLabel: "미국",
    description: "미국 대표 메모리 반도체 기업으로 DRAM, NAND, HBM을 공급합니다.",
    coreDrivers: ["HBM 램프업", "DRAM 가격", "미국 상장 프리미엄", "데이터센터 수요"],
    keyRisks: ["HBM 후발 점유율", "NAND 변동성", "FY 기준 비교 착시"],
    investorQuestion: "FY2027 급증 이후 FY2028에도 80%대 이익률을 지킬 수 있는가?",
  },
  {
    slug: "tsmc",
    companyName: "TSMC",
    shortName: "TSMC",
    ticker: "TSM",
    exchange: "NYSE ADR",
    currency: "TWD",
    businessType: "foundry",
    countryLabel: "대만",
    description: "AI GPU와 ASIC 선단공정을 담당하는 글로벌 파운드리 1위 기업입니다.",
    coreDrivers: ["HPC 매출", "3nm·2nm", "AI ASIC", "선단공정 가격"],
    keyRisks: ["Capex 증가", "지정학 리스크", "고객 집중"],
    investorQuestion: "AI 파운드리 프리미엄이 높은 Capex 부담을 계속 상쇄할 수 있는가?",
  },
];

export const fxRateSet: FxRateSet = {
  asOf: "2026-12-21",
  usdKrw: 1332.8,
  twdKrw: 40.32,
  twdUsd: 0.03025,
  sourceLabel: "하나은행 고시 환율(네이버 금융, 2026-12-21)",
  badge: "환산",
};

export const semiconductorForecasts: SemiconductorForecast[] = [
  { companySlug: "samsung-electronics", year: 2026, revenue: 719.6, operatingProfit: 381.6, operatingMargin: 53.0, sourceType: "consensus", sourceLabel: "네이버 금융 컨센서스", sourceUrl: "https://finance.naver.com/item/main.naver?code=005930", sourceDate: "2026-12-21", badge: "컨센서스", note: "전사 연결 기준입니다. 1~3분기 실적 254.1조 원에 4분기 전망이 더해진 추정입니다." },
  { companySlug: "samsung-electronics", year: 2027, operatingProfit: 609, sourceType: "consensus", sourceLabel: "에프앤가이드 컨센서스(더구루 보도)", sourceUrl: "https://www.theguru.co.kr/mobile/article.html?no=109901", sourceDate: "2026-11-21", badge: "컨센서스", note: "영업이익만 보도됐습니다. 매출 컨센서스는 확인하지 못했습니다." },
  { companySlug: "samsung-electronics", year: 2028, operatingProfit: 590.9, sourceType: "consensus", sourceLabel: "NH투자증권 전망(연합인포맥스 보도)", sourceUrl: "https://kbthink.com/news-list/view.html?newsId=20261124084534675", sourceDate: "2026-11-24", badge: "추정", note: "증권사 한 곳의 전망입니다. 확인한 5곳은 122.2조~807.8조 원으로 갈립니다." },
  { companySlug: "sk-hynix", year: 2026, revenue: 364.2, operatingProfit: 284.8, operatingMargin: 78.2, sourceType: "consensus", sourceLabel: "네이버 금융 컨센서스", sourceUrl: "https://finance.naver.com/item/main.naver?code=000660", sourceDate: "2026-12-21", badge: "컨센서스", note: "1~3분기 실적 181.5조 원에 4분기 전망이 더해진 추정입니다." },
  { companySlug: "sk-hynix", year: 2027, operatingProfit: 462, sourceType: "consensus", sourceLabel: "에프앤가이드 컨센서스(더구루 보도)", sourceUrl: "https://www.theguru.co.kr/mobile/article.html?no=109901", sourceDate: "2026-11-21", badge: "컨센서스", note: "영업이익만 보도됐습니다. 매출 컨센서스는 확인하지 못했습니다." },
  { companySlug: "sk-hynix", year: 2028, operatingProfit: 523.1, sourceType: "consensus", sourceLabel: "NH투자증권 전망(연합인포맥스 보도)", sourceUrl: "https://kbthink.com/news-list/view.html?newsId=20261124084534675", sourceDate: "2026-11-24", badge: "추정", note: "증권사 한 곳의 전망입니다. 확인한 4곳은 34.6조~611.4조 원으로 갈립니다." },
  { companySlug: "micron", year: 2026, revenue: 133.2, operatingProfit: 99.3, operatingMargin: 74.6, sourceType: "official", sourceLabel: "Micron FY2026 확정 실적(GAAP)", sourceUrl: "https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000018/a2026q4ex991-pressrelease.htm", sourceDate: "2026-09-30", badge: "공식", note: "2026년 9월 3일에 끝난 회계연도의 확정 실적입니다. 전망치가 아닙니다." },
  { companySlug: "micron", year: 2027, revenue: 277.6, operatingProfit: 232.7, operatingMargin: 83.8, sourceType: "consensus", sourceLabel: "StockAnalysis 집계 전망", sourceUrl: "https://stockanalysis.com/stocks/mu/forecast/", sourceDate: "2026-12-18", badge: "컨센서스", note: "2027년 8월에 끝나는 회계연도 기준입니다. 매출 전망에는 33명이 참여했습니다." },
  { companySlug: "micron", year: 2028, revenue: 314, operatingProfit: 259, operatingMargin: 82.5, sourceType: "consensus", sourceLabel: "Global Equity Briefing이 인용한 컨센서스", sourceUrl: "https://www.globalequitybriefing.com/p/what-will-microns-share-price-be", sourceDate: "2026-10-05", badge: "컨센서스", note: "12월 실적 발표 전에 집계된 값입니다. 매출은 야후 파이낸스 집계(3,138억 달러)와 비슷합니다." },
  { companySlug: "tsmc", year: 2026, revenue: 5.62, operatingProfit: 3.32, operatingMargin: 59.1, sourceType: "consensus", sourceLabel: "골드만삭스 전망(Chip Dispatch 보도)", sourceUrl: "https://chipdispatch.com/articles/nt-3-3-trillion-capex-goldman-ups-tsmc-thesis-after-surge", sourceDate: "2026-12-10", badge: "추정", note: "영업이익은 매출 전망에 영업이익률 전망을 곱해 계산했습니다." },
  { companySlug: "tsmc", year: 2027, revenue: 7.683, operatingProfit: 4.62, operatingMargin: 60.1, sourceType: "consensus", sourceLabel: "골드만삭스 전망(KuCoin 뉴스 보도)", sourceUrl: "https://www.kucoin.com/news/flash/goldman-sachs-report-tsmc-november-revenue-surges-64-yoy-ai-and-advanced-nodes-drive-buy-rating", sourceDate: "2026-12-10", badge: "추정", note: "영업이익은 매출 전망에 영업이익률 전망을 곱해 계산했습니다." },
  { companySlug: "tsmc", year: 2028, revenue: 9.941, operatingProfit: 6.11, operatingMargin: 61.5, sourceType: "consensus", sourceLabel: "골드만삭스 전망(Chip Dispatch 보도)", sourceUrl: "https://chipdispatch.com/articles/nt-3-3-trillion-capex-goldman-ups-tsmc-thesis-after-surge", sourceDate: "2026-12-10", badge: "추정", note: "영업이익은 매출 전망에 영업이익률 전망을 곱해 계산했습니다. 뱅크오브아메리카는 매출 9.65조 대만달러, 이익률 62.2%로 봅니다." },
];

/** 2026-12-21까지 발표된 확정 실적. 전망과 섞이지 않게 따로 둔다. */
export const reportedResults: ReportedResult[] = [
  { companySlug: "samsung-electronics", period: "2026년 1~3분기", revenue: "3분기 195.3조원", operatingProfit: "누적 254.1조원", announcedAt: "2026-10-29" },
  { companySlug: "sk-hynix", period: "2026년 1~3분기", revenue: "3분기 104.6조원", operatingProfit: "누적 181.5조원", announcedAt: "2026-10-28" },
  { companySlug: "micron", period: "FY2027 1분기(9~11월)", revenue: "$63.6B", operatingProfit: "$52.8B", announcedAt: "2026-12-17" },
  { companySlug: "tsmc", period: "2026년 3분기", revenue: "NT$1.49조", operatingProfit: "NT$0.88조", announcedAt: "2026-10-15" },
];

/** 증권사별 영업이익 전망(조 원). 2028년 값이 낮은 순. */
export const brokerEstimates: BrokerEstimate[] = [
  { companySlug: "samsung-electronics", broker: "BNK투자증권", asOf: "2026-10", op2027: 438.6, op2028: 122.2 },
  { companySlug: "samsung-electronics", broker: "키움증권", asOf: "2026-11", op2027: 540.6, op2028: 300.5 },
  { companySlug: "samsung-electronics", broker: "NH투자증권", asOf: "2026-11", op2027: 571.0, op2028: 590.9 },
  { companySlug: "samsung-electronics", broker: "iM증권", asOf: "2026-11-04", op2027: 629.9, op2028: 750.0, note: "매출 973.3조 → 1,168.5조" },
  { companySlug: "samsung-electronics", broker: "LS증권", asOf: "2026-11", op2027: 703.3, op2028: 807.8 },
  { companySlug: "samsung-electronics", broker: "하나증권", asOf: "2026-12-17", op2027: 616.2, note: "2027년 매출 1,005.4조" },
  { companySlug: "samsung-electronics", broker: "KB증권", asOf: "2026-11-02", op2027: 640 },
  { companySlug: "sk-hynix", broker: "BNK투자증권", asOf: "2026-11", op2027: 313.7, op2028: 34.6 },
  { companySlug: "sk-hynix", broker: "키움증권", asOf: "2026-11", op2027: 383.2, op2028: 231.6 },
  { companySlug: "sk-hynix", broker: "NH투자증권", asOf: "2026-11", op2027: 483.7, op2028: 523.1 },
  { companySlug: "sk-hynix", broker: "LS증권", asOf: "2026-11-16", op2027: 528.1, op2028: 611.4 },
  { companySlug: "sk-hynix", broker: "한국투자증권", asOf: "2026-11-03", op2027: 507.8, note: "2027년 매출 619조" },
  { companySlug: "sk-hynix", broker: "KB증권", asOf: "2026-11-02", op2027: 470 },
];

export const businessModelMatrix: BusinessModelMatrixItem[] = [
  { companySlug: "samsung-electronics", revenueSource: "메모리·파운드리·MX·가전", aiBenefit: "메모리 가격 상승과 HBM4 공급 확대가 동시에 작동", marginDriver: "DS부문 메모리 이익과 파운드리 적자 축소", mainRisk: "전사 실적 혼합으로 반도체 순수 수혜가 희석될 수 있음" },
  { companySlug: "sk-hynix", revenueSource: "DRAM·HBM·NAND", aiBenefit: "HBM과 AI 서버 DRAM 수요에 가장 직접 노출", marginDriver: "고마진 HBM과 범용 DRAM ASP", mainRisk: "고객 집중과 2028년 공급 확대" },
  { companySlug: "micron", revenueSource: "DRAM·NAND·HBM", aiBenefit: "미국 상장 메모리 대표주로 2027년 HBM 물량까지 완판", marginDriver: "DRAM 가격과 HBM 인증·공급 확대", mainRisk: "한국 2사 대비 HBM 점유율 확인 필요" },
  { companySlug: "tsmc", revenueSource: "AI GPU·ASIC 파운드리", aiBenefit: "엔비디아·빅테크 AI 칩 생산 수요 흡수", marginDriver: "3nm·2nm 선단공정과 HPC 매출 비중", mainRisk: "Capex 부담과 지정학 리스크" },
];

export const semiconductorScenarios: SemiconductorScenario[] = semiconductorCompanies.flatMap((company) => {
  const base = semiconductorForecasts.find((item) => item.companySlug === company.slug && item.year === 2028)!;
  const nativeName = company.currency === "KRW" ? "조원" : company.currency === "USD" ? "십억 달러" : "조 대만달러";
  // 배수 기준: 2026-12-21 시가총액 ÷ 영업이익. 삼성전자 약 2.8배·SK하이닉스 약 3.1배(2026E),
  // 마이크론 약 3.9배(FY2027E), TSMC 약 18배(2026E).
  const multiples: Record<ScenarioKey, number> = company.businessType === "foundry"
    ? { bear: 14, base: 18, bull: 22 }
    : { bear: 2, base: 3, bull: 4 };
  const brokerOp = (broker: string) =>
    brokerEstimates.find((item) => item.companySlug === company.slug && item.broker === broker)?.op2028;
  const isKorean = company.currency === "KRW";
  const operatingProfitBy: Record<ScenarioKey, number> = {
    bear: brokerOp("키움증권") ?? base.operatingProfit * 0.82,
    base: base.operatingProfit,
    bull: brokerOp("LS증권") ?? base.operatingProfit * 1.18,
  };
  const basisBy: Record<ScenarioKey, string> = isKorean
    ? { bear: "키움증권 2028년 영업이익 전망", base: "NH투자증권 2028년 영업이익 전망", bull: "LS증권 2028년 영업이익 전망" }
    : { bear: "기준 영업이익에서 18% 줄어든다는 가정", base: "표의 2028년 영업이익 전망", bull: "기준 영업이익에서 18% 늘어난다는 가정" };
  return (["bear", "base", "bull"] as ScenarioKey[]).map((scenario) => {
    const operatingProfit = Math.round(operatingProfitBy[scenario] * 100) / 100;
    const targetMultiple = multiples[scenario];
    return {
      companySlug: company.slug,
      scenario,
      label: scenario === "bear" ? "보수" : scenario === "base" ? "기준" : "낙관",
      year: 2028,
      operatingProfit,
      targetMultiple,
      impliedMarketCap: Math.round(operatingProfit * targetMultiple * 10) / 10,
      assumptions: [
        scenario === "bear" ? "AI 서버 투자 둔화와 공급 증가" : scenario === "base" ? "AI 서버 투자와 공급 부족이 완만하게 지속" : "HBM·선단공정 공급 부족 장기화",
        company.businessType === "foundry" ? "선단공정 가동률과 Capex 효율이 핵심 변수" : "DRAM·HBM ASP와 공급 증가 속도가 핵심 변수",
        `${basisBy[scenario]} (${nativeName})`,
      ],
      caution: "목표주가가 아니라 영업이익과 배수 가정에 따른 단순 시가총액 범위입니다.",
    };
  });
});

export const semiconductorSources: SemiconductorSource[] = [
  { id: "samsung-q3", label: "삼성전자 2026년 3분기 실적", organization: "삼성전자 뉴스룸", url: "https://news.samsung.com/kr/삼성전자-2026년-3분기-실적-발표", asOf: "2026-10-29", badge: "공식", note: "3분기 매출 195.3조 원, 영업이익 107.4조 원입니다. 1분기 57.2조, 2분기 89.5조 원을 더하면 254.1조 원입니다." },
  { id: "hynix-q3", label: "SK하이닉스 2026년 3분기 실적", organization: "SK하이닉스 뉴스룸", url: "https://news.skhynix.co.kr/q3-2026-business-results/", asOf: "2026-10-28", badge: "공식", note: "3분기 매출은 104.6조 원이고 1~3분기 영업이익은 181.5조 원입니다." },
  { id: "micron-fy26", label: "Micron FY2026 연간 실적", organization: "Micron(SEC 8-K)", url: "https://www.sec.gov/Archives/edgar/data/0000723125/000072312526000018/a2026q4ex991-pressrelease.htm", asOf: "2026-09-30", badge: "공식", note: "매출 1,331.9억 달러, GAAP 영업이익 993.4억 달러입니다." },
  { id: "micron-fq1", label: "Micron FY2027 1분기 실적", organization: "한국경제 보도", url: "https://www.hankyung.com/article/2026121894751", asOf: "2026-12-18", badge: "공식", note: "매출 636.1억 달러, 영업이익 527.6억 달러입니다. 2분기 매출 가이던스는 680억 달러입니다." },
  { id: "tsmc-q3", label: "TSMC 2026년 3분기 실적", organization: "TSMC(SEC 6-K)", url: "https://www.sec.gov/Archives/edgar/data/0001046179/000104617926000726/a3q26e_withguidancexfinal.htm", asOf: "2026-10-15", badge: "공식", note: "매출 1조 4,942억 대만달러, 영업이익률 58.7%입니다. 4분기 이익률 가이던스는 56.5~58.5%입니다." },
  { id: "naver-samsung", label: "삼성전자 2026년 컨센서스", organization: "네이버 금융", url: "https://finance.naver.com/item/main.naver?code=005930", asOf: "2026-12-21", badge: "컨센서스", note: "매출 719.6조 원, 영업이익 381.6조 원입니다." },
  { id: "naver-hynix", label: "SK하이닉스 2026년 컨센서스", organization: "네이버 금융", url: "https://finance.naver.com/item/main.naver?code=000660", asOf: "2026-12-21", badge: "컨센서스", note: "매출 364.2조 원, 영업이익 284.8조 원입니다." },
  { id: "fnguide-2027", label: "2027년 영업이익 컨센서스", organization: "더구루(에프앤가이드 집계)", url: "https://www.theguru.co.kr/mobile/article.html?no=109901", asOf: "2026-11-21", badge: "컨센서스", note: "삼성전자 609조 원, SK하이닉스 462조 원입니다." },
  { id: "infomax-2028", label: "증권사별 2027~2028년 전망", organization: "연합인포맥스(KB의 생각)", url: "https://kbthink.com/news-list/view.html?newsId=20261124084534675", asOf: "2026-11-24", badge: "추정", note: "BNK·키움·NH투자증권의 두 회사 전망과 LS증권의 삼성전자 전망을 비교한 기사입니다." },
  { id: "hana-samsung", label: "하나증권 삼성전자 2027년 전망", organization: "더파워", url: "https://www.thepowernews.co.kr/view.php?ud=202612171455482854de3f0aa1be_7", asOf: "2026-12-17", badge: "추정", note: "2027년 매출 1,005.4조 원, 영업이익 616.2조 원입니다." },
  { id: "im-samsung", label: "iM증권 삼성전자 전망", organization: "이투데이", url: "https://www.etoday.co.kr/news/view/2643763", asOf: "2026-11-04", badge: "추정", note: "2028년 매출 1,168.5조 원, 영업이익 750.0조 원입니다." },
  { id: "kiwoom-samsung", label: "키움증권 삼성전자 4분기 전망", organization: "이투데이", url: "https://www.etoday.co.kr/news/view/2660239", asOf: "2026-12-14", badge: "추정", note: "4분기 영업이익 전망을 134조 원에서 124조 원으로 낮췄습니다." },
  { id: "kb-samsung", label: "KB증권 삼성전자 전망", organization: "KB증권(KB의 생각)", url: "https://kbthink.com/securities-view.html?docId=20261030132159147K", asOf: "2026-11-02", badge: "추정", note: "2027년 영업이익 640조 원입니다." },
  { id: "kb-hynix", label: "KB증권 SK하이닉스 전망", organization: "비즈니스포스트", url: "https://www.businesspost.co.kr/BP?command=article_view&num=450875", asOf: "2026-11-02", badge: "추정", note: "2027년 영업이익 470조 원입니다." },
  { id: "ls-hynix", label: "LS증권 SK하이닉스 전망", organization: "이투데이", url: "https://www.etoday.co.kr/news/view/2648375", asOf: "2026-11-16", badge: "추정", note: "영업이익 2027년 528.1조 원, 2028년 611.4조 원입니다." },
  { id: "kis-hynix", label: "한국투자증권 SK하이닉스 전망", organization: "이투데이", url: "https://www.etoday.co.kr/news/view/2643248", asOf: "2026-11-03", badge: "추정", note: "2027년 매출 619조 원, 영업이익 507.8조 원입니다." },
  { id: "micron-fy27", label: "Micron FY2027 전망", organization: "StockAnalysis", url: "https://stockanalysis.com/stocks/mu/forecast/", asOf: "2026-12-18", badge: "컨센서스", note: "매출 2,776억 달러, 영업이익 2,327억 달러입니다." },
  { id: "micron-fy28", label: "Micron FY2028 전망", organization: "Global Equity Briefing", url: "https://www.globalequitybriefing.com/p/what-will-microns-share-price-be", asOf: "2026-10-05", badge: "컨센서스", note: "매출 3,140억 달러, 영업이익 2,590억 달러입니다." },
  { id: "tsmc-gs", label: "골드만삭스 TSMC 전망", organization: "Chip Dispatch", url: "https://chipdispatch.com/articles/nt-3-3-trillion-capex-goldman-ups-tsmc-thesis-after-surge", asOf: "2026-12-10", badge: "추정", note: "매출 2026년 5.62조, 2028년 9.94조 대만달러와 연도별 이익률입니다." },
  { id: "tsmc-gs-2027", label: "골드만삭스 TSMC 2027년 매출", organization: "KuCoin 뉴스", url: "https://www.kucoin.com/news/flash/goldman-sachs-report-tsmc-november-revenue-surges-64-yoy-ai-and-advanced-nodes-drive-buy-rating", asOf: "2026-12-10", badge: "추정", note: "2027년 매출 7.683조 대만달러와 이익률 60.1%입니다." },
  { id: "tsmc-bofa", label: "뱅크오브아메리카 TSMC 전망", organization: "BigGo Finance", url: "https://finance.biggo.com/news/a102d480-9919-4b6c-9f2a-466fdc34a33e", asOf: "2026-11", badge: "추정", note: "매출 2026년 5.59조, 2027년 7.85조, 2028년 9.65조 대만달러입니다." },
];

/** 같은 출처에서 값을 찾지 못한 칸에 쓰는 문구 */
export const UNCONFIRMED_LABEL = "미확인";

export function getCompany(slug: SemiconductorCompanySlug) {
  return semiconductorCompanies.find((company) => company.slug === slug)!;
}

export function getCompanyForecasts(slug: SemiconductorCompanySlug) {
  return semiconductorForecasts.filter((item) => item.companySlug === slug).sort((a, b) => a.year - b.year);
}

export function calcCagr(start: number, end: number, years: number) {
  if (start <= 0 || end <= 0 || years <= 0) return 0;
  return (Math.pow(end / start, 1 / years) - 1) * 100;
}

export function formatMargin(value?: number) {
  if (value === undefined) return UNCONFIRMED_LABEL;
  return `${value.toFixed(1)}%`;
}

export function formatMultiple(value: number) {
  return `${value.toFixed(1).replace(".0", "")}배`;
}

export function formatNativeCurrency(value: number | undefined, currency: ForecastCurrency) {
  if (value === undefined) return UNCONFIRMED_LABEL;
  if (currency === "KRW") return `${value.toLocaleString("ko-KR", { maximumFractionDigits: 1 })}조원`;
  if (currency === "USD") return `$${value.toLocaleString("ko-KR", { maximumFractionDigits: 1 })}B`;
  return `NT$${value.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}조`;
}

export function convertToKrw(value: number, currency: ForecastCurrency, fx: FxRateSet = fxRateSet) {
  if (currency === "KRW") return value;
  if (currency === "USD") return (value * fx.usdKrw) / 1000;
  return value * fx.twdKrw;
}

export function convertToUsd(value: number, currency: ForecastCurrency, fx: FxRateSet = fxRateSet) {
  if (currency === "USD") return value;
  if (currency === "KRW") return (value * 1000) / fx.usdKrw;
  return value * fx.twdUsd * 1000;
}

export function formatKrwFromNative(value: number | undefined, currency: ForecastCurrency, fx: FxRateSet = fxRateSet) {
  if (value === undefined) return UNCONFIRMED_LABEL;
  return `약 ${convertToKrw(value, currency, fx).toLocaleString("ko-KR", { maximumFractionDigits: 1 })}조원`;
}

export function formatUsdFromNative(value: number | undefined, currency: ForecastCurrency, fx: FxRateSet = fxRateSet) {
  if (value === undefined) return UNCONFIRMED_LABEL;
  return `약 $${convertToUsd(value, currency, fx).toLocaleString("ko-KR", { maximumFractionDigits: 1 })}B`;
}

const opCagrRanking = semiconductorCompanies
  .map((company) => {
    const list = getCompanyForecasts(company.slug);
    return { company, cagr: calcCagr(list[0].operatingProfit, list[2].operatingProfit, 2) };
  })
  .sort((a, b) => b.cagr - a.cagr);

export const semiconductorStocksForecast2026_2028: SemiconductorStocksForecastData = {
  meta: {
    slug: "semiconductor-stocks-forecast-2026-2028",
    title: "삼성전자·SK하이닉스·마이크론·TSMC 2026~2028 실적 전망 비교",
    description: "삼성전자 382조, SK하이닉스 285조 원. 2026년 영업이익 컨센서스와 2027~2028년 전망을 마이크론·TSMC와 비교합니다. 증권사별 2028년 전망 범위와 시나리오 포함.",
    h1: "반도체 4대장 2026~2028 실적 전망 비교",
    eyebrow: "투자 데이터 리포트",
    updatedAt: "2026-12-21",
    forecastRange: "2026E~2028E",
    caution: "이 페이지는 투자 권유가 아니라 공개자료와 증권사 전망을 모은 비교 리포트입니다. 마이크론 FY2026을 뺀 2026~2028년 연간 수치는 확정 실적이 아니며 실적 발표, 환율, 메모리 가격, AI 서버 투자, Capex 계획에 따라 바뀔 수 있습니다.",
  },
  fx: fxRateSet,
  companies: semiconductorCompanies,
  forecasts: semiconductorForecasts,
  reportedResults,
  brokerEstimates,
  scenarios: semiconductorScenarios,
  kpiCards: [
    { label: "2026E 영업이익률", value: "SK하이닉스 78.2%", description: "2026-12-21 컨센서스 기준입니다. 삼성전자는 53.0%입니다.", badge: "컨센서스", tone: "memory" },
    { label: "영업이익 CAGR", value: `${opCagrRanking[0].company.shortName} ${opCagrRanking[0].cagr.toFixed(1)}%`, description: "2026~2028년 연평균 증가율입니다. 마이크론은 FY2026이 9월 초에 끝나 출발점이 낮습니다.", badge: "추정", tone: "growth" },
    { label: "파운드리 2026E 이익률", value: "TSMC 59.1%", description: "골드만삭스 전망입니다. 3분기 실제 이익률은 58.7%였습니다.", badge: "추정", tone: "foundry" },
    { label: "SK하이닉스 2028E 범위", value: "34.6조~611.4조원", description: "증권사 4곳의 2028년 영업이익 전망입니다. 2027년이 정점이라는 의견과 계속 는다는 의견이 갈립니다.", badge: "주의", tone: "caution" },
  ],
  businessMatrix: businessModelMatrix,
  sources: semiconductorSources,
  relatedLinks: [
    { label: "미국·한국 반도체 ETF 비교 2026", href: "/reports/semiconductor-etf-2026/", description: "개별주가 부담스러울 때 ETF로 반도체 사이클을 담는 방법을 비교합니다." },
    { label: "반도체 산업 구조 한눈에 보기", href: "/reports/semiconductor-value-chain/", description: "엔비디아, TSMC, 삼성전자, SK하이닉스가 밸류체인에서 맡는 역할을 정리합니다." },
    { label: "ETF vs 직접투자 10년 비교", href: "/reports/etf-vs-direct-stock-10year-2026/", description: "개별 반도체주와 ETF 투자 방식의 장단점을 비교합니다." },
    { label: "국내 증권사 수수료·혜택 비교", href: "/reports/stock-brokerage-fee-comparison-2026/", description: "국내·미국 주식 거래비용을 확인할 때 연결합니다." },
  ],
  risks: [
    "AI 서버 Capex 둔화",
    "HBM 공급 과잉",
    "범용 DRAM·NAND 가격 하락",
    "환율 변동",
    "TSMC 지정학 리스크",
    "삼성전자 스마트폰·파운드리 수익성",
    "Micron 회계연도 비교 착시",
  ],
  seoIntro: [
    "2026년 반도체 실적은 5월에 정리했던 전망을 크게 넘었습니다. 삼성전자는 1~3분기에만 영업이익 254.1조 원, SK하이닉스는 181.5조 원을 냈습니다. 12월 21일 컨센서스는 2026년 연간 영업이익을 삼성전자 381.6조 원, SK하이닉스 284.8조 원으로 봅니다.",
    "2027년은 네 회사 모두 이익이 더 는다는 전망입니다. 11월 에프앤가이드 컨센서스는 삼성전자 609조 원, SK하이닉스 462조 원입니다. 마이크론은 2027년 8월에 끝나는 회계연도에 영업이익 2,327억 달러, TSMC는 2027년에 약 4.62조 대만달러가 예상됩니다.",
    "2028년은 의견이 크게 갈립니다. SK하이닉스의 2028년 영업이익을 LS증권은 611.4조 원, BNK투자증권은 34.6조 원으로 봅니다. 공급이 늘면서 메모리 가격이 떨어진다고 보느냐가 차이를 만듭니다. 그래서 2028년은 표의 한 숫자보다 증권사별 범위를 함께 봐야 합니다.",
    "이 리포트는 원통화 숫자를 먼저 보여주고, 원화·달러 환산은 규모를 비교하는 참고값으로 제공합니다. 같은 출처에서 매출을 찾지 못한 해는 '미확인'으로 적었습니다. 서로 다른 증권사의 매출과 영업이익을 섞어 이익률을 만들지 않았습니다.",
    "2026~2028년 연간 수치는 마이크론 FY2026 실적을 빼면 모두 추정입니다. 투자 판단 전에는 각 회사 공시와 최신 실적 발표를 확인해야 합니다.",
  ],
  seoInputPoints: [
    "삼성전자와 SK하이닉스는 같은 한국 반도체주라도 전사 실적 구조와 HBM 민감도가 다릅니다.",
    "Micron은 FY 기준, TSMC는 TWD 기준이므로 단순 숫자 비교 전에 기준을 맞춰야 합니다.",
    "2028년은 증권사별 차이가 커서 한 숫자보다 가장 낮은 전망과 높은 전망을 같이 봐야 합니다.",
  ],
  seoCriteria: [
    "삼성전자와 SK하이닉스는 조원, Micron은 십억 달러, TSMC는 조 대만달러를 원통화 기준으로 표시합니다.",
    "원화·달러 환산은 2026-12-21 하나은행 고시 환율(1달러 1,332.8원, 1대만달러 40.32원)을 쓴 참고값입니다.",
    "삼성전자·SK하이닉스의 2026·2027년은 컨센서스, 2028년은 두 회사를 함께 전망한 NH투자증권 값입니다. 연도별 출처가 달라 연평균 증가율은 참고용입니다.",
    "마이크론 FY2026은 확정 실적이고, TSMC 영업이익은 골드만삭스의 매출과 이익률 전망을 곱한 값입니다.",
    "시가총액 범위는 2028년 영업이익에 배수를 곱한 값입니다. 배수는 2026-12-21 시가총액이 영업이익의 몇 배인지를 참고해 메모리 2~4배, TSMC 14~22배로 가정했습니다.",
  ],
  faq: [
    { q: "2028년 전망은 왜 증권사마다 크게 다른가요?", a: "메모리 공급이 얼마나 빨리 늘고 가격이 언제 떨어지는지를 다르게 보기 때문입니다. SK하이닉스의 2028년 영업이익을 BNK투자증권은 34.6조 원, 키움증권은 231.6조 원, NH투자증권은 523.1조 원, LS증권은 611.4조 원으로 봅니다." },
    { q: "2027년 삼성전자와 SK하이닉스 영업이익 전망은 얼마인가요?", a: "2026년 11월 에프앤가이드 컨센서스는 삼성전자 609조 원, SK하이닉스 462조 원입니다. 확인한 증권사 전망은 삼성전자 438.6조~703.3조 원, SK하이닉스 313.7조~528.1조 원입니다." },
    { q: "이 페이지의 실적 전망은 공식 확정치인가요?", a: "아닙니다. 마이크론 FY2026만 확정 실적이고, 나머지 연간 수치는 컨센서스나 증권사 전망입니다. 회사가 이미 발표한 분기 실적은 따로 적었습니다." },
    { q: "삼성전자와 SK하이닉스는 왜 다르게 봐야 하나요?", a: "삼성전자는 메모리, 파운드리, 모바일, 가전이 섞인 종합 기업이고 SK하이닉스는 메모리와 HBM 비중이 훨씬 큽니다. 그래서 같은 반도체주라도 이익 민감도가 다릅니다." },
    { q: "Micron은 왜 FY 기준 주의가 필요한가요?", a: "Micron의 FY2026은 2026년 9월 3일에 끝났습니다. 한국 기업의 1~12월보다 약 4개월 빨라서, 메모리 가격이 오른 하반기 실적이 덜 들어 있습니다." },
    { q: "TSMC는 메모리 기업이 아닌데 왜 같이 비교하나요?", a: "TSMC는 AI GPU와 AI ASIC 생산을 담당하는 파운드리 핵심 기업입니다. AI 반도체 사이클을 보려면 메모리 3사와 TSMC를 함께 비교하는 것이 유용합니다." },
    { q: "시나리오상 시가총액은 목표주가인가요?", a: "아닙니다. 2028년 영업이익과 적용 배수 가정으로 계산한 단순 범위입니다. 목표주가나 매수·매도 의견이 아닙니다." },
    { q: "HBM 가격이 내려가면 어떤 기업이 가장 민감한가요?", a: "HBM과 DRAM 의존도가 높은 메모리 기업이 더 민감합니다. 다만 고객 계약, 제품 믹스, 범용 DRAM 가격, 환율에 따라 실제 영향은 달라집니다." },
  ],
};
