// LG전자 경영성과급 자료. 계산기(tools/lg-bonus)와 리포트(reports/lg-bonus-2026)가 함께 쓴다.
// 지급률은 회사가 사내 설명회에서 공지한 값을 언론이 보도한 것이다. 2026년분이 발표되면 LG_AS_OF 와 lgDivisions, LG_RATE_HISTORY 를 고친다.
export const LG_AS_OF = "2026년 12월 30일";

export type LgDivisionCode = "HS" | "MS" | "VS" | "ES";
export type LgRankCode = "STAFF" | "ASSISTANT_MANAGER" | "MANAGER" | "DEPUTY_GM" | "GM";
export type LgScenarioCode = "LOW" | "MID" | "HIGH";

export interface LgDivisionConfig {
  code: LgDivisionCode;
  label: string;
  description: string;
  /** 2025년분(2026년 2월 지급) 지급률 범위, 월 기본급 대비 % */
  low: number;
  high: number;
  profitQ3: string;
  trend: string;
}

export interface LgRankPreset {
  code: LgRankCode;
  label: string;
  defaultMonthlyBase: number;
  defaultAnnualSalary: number;
}

export interface LgRelatedLink {
  href: string;
  label: string;
  desc: string;
}

export interface LgAffiliateProduct {
  url: string;
  tag: string;
  title: string;
  desc: string;
}

export const lgDivisions: LgDivisionConfig[] = [
  {
    code: "HS", label: "HS (생활가전)", description: "냉장고·세탁기·청소기",
    low: 200, high: 320, profitQ3: "2,592억 원",
    trend: "2026년 3분기 영업이익이 1년 전보다 줄었습니다. 소속 사업부에 따라 지급률이 다릅니다.",
  },
  {
    code: "MS", label: "MS (TV·오디오)", description: "TV·모니터·오디오",
    low: 47, high: 47, profitQ3: "1,467억 원",
    trend: "2025년 적자로 지급률이 47%까지 떨어졌고, 2026년 3분기에는 흑자를 냈습니다.",
  },
  {
    code: "VS", label: "VS (전장)", description: "차량용 인포테인먼트·부품",
    low: 539, high: 539, profitQ3: "1,903억 원",
    trend: "2년 연속 지급률 1위입니다. 2026년 영업이익은 약 8,500억 원으로 전망됩니다.",
  },
  {
    code: "ES", label: "ES (냉난방공조)", description: "에어컨·상업용 공조·데이터센터 냉각",
    low: 215, high: 445, profitQ3: "872억 원",
    trend: "2026년 3분기 영업이익이 1년 전보다 줄었습니다. 사업부별 차이가 가장 큽니다.",
  },
];

/** 실적 연도별 지급률 (다음 해 2월 지급). 2024년 말 조직 개편으로 H&A·HE·BS 가 HS·MS·ES 등으로 바뀌었다. */
export const LG_RATE_HISTORY = [
  { area: "생활가전", y2023: "445~665%", y2024: "170~470%", y2025: "200~320%", note: "2024년분까지 에어컨 포함(H&A)" },
  { area: "TV·오디오", y2023: "200~300%", y2024: "80~140%", y2025: "47%", note: "HE → MS" },
  { area: "전장", y2023: "455~500%", y2024: "510%", y2025: "539%", note: "VS" },
  { area: "냉난방공조", y2023: "생활가전에 포함", y2024: "370%", y2025: "215~445%", note: "2024년분은 H&A 에어솔루션사업부" },
  { area: "B2B(BS)", y2023: "135~185%", y2024: "50%", y2025: "-", note: "조직 개편으로 없어짐" },
];

export const LG_PAY_DATES = [
  { year: "2023년분", notice: "2024년 1월 26일", pay: "2024년 2월 2일" },
  { year: "2024년분", notice: "2025년 1월 24일", pay: "2025년 2월 5일" },
  { year: "2025년분", notice: "2026년 1월 30일", pay: "2026년 2월 10일" },
  { year: "2026년분", notice: "발표 전", pay: "2027년 2월 초 예상" },
];

export const LG_SOURCES = [
  { label: "뉴스핌: 2025년도 지급률 VS 539%·MS 47% (2026.1.30)", href: "https://www.newspim.com/news/view/20260130001262" },
  { label: "아시아경제: LG전자 2025년도 경영성과급 확정 공지 (2026.1.30)", href: "https://view.asiae.co.kr/article/2026013019212990183" },
  { label: "전자신문: 2024년도 사업부별 지급률 (2025.1.24)", href: "https://www.etnews.com/20250124000234" },
  { label: "한경비즈니스: 2023년도 지급률 (2024.1.27)", href: "https://magazine.hankyung.com/business/article/202401275508b" },
  { label: "이투데이: 2026년 3분기 사업본부별 실적 (2026.10.28)", href: "https://m.etoday.co.kr/news/view/2641303" },
  { label: "비즈니스포스트: 2026년 4분기·전장 연간 전망 (2026.11.2)", href: "https://www.businesspost.co.kr/BP?command=article_view&num=450915" },
];

// 직급별 월 기본급·연봉은 공개 자료가 아닌 예시값이다.
export const lgRankPresets: LgRankPreset[] = [
  { code: "STAFF",             label: "사원", defaultMonthlyBase: 3200000,  defaultAnnualSalary: 55000000  },
  { code: "ASSISTANT_MANAGER", label: "대리", defaultMonthlyBase: 4000000,  defaultAnnualSalary: 70000000  },
  { code: "MANAGER",           label: "과장", defaultMonthlyBase: 4900000,  defaultAnnualSalary: 85000000  },
  { code: "DEPUTY_GM",         label: "차장", defaultMonthlyBase: 5900000,  defaultAnnualSalary: 100000000 },
  { code: "GM",                label: "부장", defaultMonthlyBase: 7000000,  defaultAnnualSalary: 120000000 },
];

export const lgScenarioOptions: Array<{ code: LgScenarioCode; label: string }> = [
  { code: "LOW", label: "최저" },
  { code: "MID", label: "중간" },
  { code: "HIGH", label: "최고" },
];

/** 2025년분 지급률 범위에서 고른 위치의 지급률(%) */
export const lgRate = (division: LgDivisionConfig, scenario: LgScenarioCode) =>
  scenario === "LOW" ? division.low : scenario === "HIGH" ? division.high : (division.low + division.high) / 2;

export const lgRateLabel = ({ low, high }: LgDivisionConfig) => (low === high ? `${low}%` : `${low}~${high}%`);

export const LG_RELATED_CALCULATORS: LgRelatedLink[] = [
  { href: "/tools/bonus-simulator/",                   label: "대기업 성과급 시뮬레이터",  desc: "삼성·SK하이닉스·현대차 4개사 비교" },
  { href: "/tools/samsung-bonus/",                     label: "삼성전자 성과급 계산기",     desc: "OPI·TAI·2026년 합의 계산" },
  { href: "/tools/sk-hynix-bonus/",                    label: "SK하이닉스 성과급 계산기",   desc: "PS·PI 실수령 계산" },
  { href: "/tools/hyundai-bonus/",                     label: "현대차 성과급 계산기",       desc: "임단협 패키지 계산" },
  { href: "/reports/corporate-bonus-comparison-2026/", label: "2026 대기업 성과급 비교",    desc: "리포트 보기" },
];

export const LG_AFFILIATE_PRODUCTS: LgAffiliateProduct[] = [
  {
    tag: "재테크",
    title: "세이노의 가르침",
    desc: "성과급을 자산으로 키우는 전략을 다루는 국내 대표 재테크 베스트셀러",
    url: "https://link.coupang.com/a/efD3Lx",
  },
  {
    tag: "커리어",
    title: "퇴사 준비생의 도쿄 / 커리어 가이드",
    desc: "대기업 커리어 전략과 이직·연봉 협상을 정리한 직장인 필독 커리어 도서",
    url: "https://link.coupang.com/a/efD7x0",
  },
  {
    tag: "투자 입문",
    title: "존 리의 금융문맹 탈출",
    desc: "연봉·성과급을 어떻게 운용할지 고민하는 직장인에게 추천하는 투자 입문서",
    url: "https://link.coupang.com/a/efD6PQ",
  },
];
