import { SAC_FX_RATES, SAC_LIVING_COSTS, SAC_SCHOOLS, type SeaCountry } from "./southeastAsiaInternationalSchoolCostCalculator2026.ts";

// 국제학교 계산기 한 페이지의 데이터. 국내 7곳은 이 파일, 동남아 28곳은 위 파일의 값을 쓴다.

export type KoreaRegion = "jeju" | "seoul_songdo";
/** school: 학교가 공개한 학비표를 직접 확인. estimate: 학교 페이지를 열지 못해 외부 학비 자료의 원화 환산 총액을 씀 */
export type FeeEvidence = "school" | "estimate";

export type TuitionTier = {
  key: string;
  label: string;
  /** 연간 학비 원화 부분 */
  krw: number;
  /** 연간 학비 달러 부분 */
  usd: number;
  /** 연간 기숙사비(원). 확인한 학년에만 넣는다 */
  boardingKrw?: number;
  years: number;
};

export type KoreaSchool = {
  id: string;
  name: string;
  nameKo: string;
  region: KoreaRegion;
  type: "제주 국제학교" | "외국교육기관" | "외국인학교";
  curriculum: string;
  tiers: TuitionTier[];
  /** 돌려받지 않는 첫해 비용. 학비에서 빼 주는 예치금은 넣지 않고 설명에 적는다 */
  oneTimeKrw: number;
  oneTimeUsd: number;
  oneTimeNote: string;
  boardingNote: string;
  discountNote?: string;
  evidence: FeeEvidence;
  feeYear: string;
  checkedAt: string;
  sourceUrl: string;
  sourceLabel: string;
  note?: string;
};

export const IST_META = {
  slug: "international-school-tuition-calculator-2026",
  title: "국제학교 학비 계산기",
  seoTitle: "국제학교 학비 계산기 2026 | 제주·서울·동남아 바로 비교",
  seoDescription:
    "학교와 학년을 고르면 국제학교 연간 학비와 첫해 비용을 원화로 바로 계산. 제주·서울·송도 7곳, 동남아 28곳 학비 비교표와 입학 자격 정리 포함.",
  description: "제주·서울·송도 7곳과 동남아 28곳 가운데 학교와 학년을 고르면 1년 학비와 첫해 비용, 다닐 기간 전체 비용을 계산합니다.",
  updatedAt: "2026-12-29",
  defaultExchangeRate: 1339,
};

const DB = "International Schools Database";

export const IST_SCHOOLS: KoreaSchool[] = [
  {
    id: "nlcs-jeju", name: "NLCS Jeju", nameKo: "노스런던컬리지에잇스쿨 제주", region: "jeju", type: "제주 국제학교",
    curriculum: "영국식(IGCSE), 12~13학년은 IB",
    tiers: [
      { key: "reception", label: "Reception (유치)", krw: 20_704_990, usd: 12_000, years: 1 },
      { key: "y1_6", label: "1~6학년 (Year 1~6)", krw: 23_004_700, usd: 13_334, boardingKrw: 14_912_340, years: 6 },
      { key: "y7_9", label: "7~9학년 (Year 7~9)", krw: 24_087_920, usd: 13_962, boardingKrw: 17_259_780, years: 3 },
      { key: "y10_11", label: "10~11학년 (Year 10~11)", krw: 27_389_609, usd: 15_871, boardingKrw: 17_259_780, years: 2 },
      { key: "y12_13", label: "12~13학년 (Year 12~13)", krw: 29_023_910, usd: 16_814, boardingKrw: 17_679_780, years: 2 },
    ],
    oneTimeKrw: 0, oneTimeUsd: 600,
    oneTimeNote: "지원비와 입학비 각 $300(7월 확인). 예치금 $2,000은 따로 냅니다.",
    boardingNote: "기숙사는 Year 3부터, 식비 별도",
    discountNote: "학비를 한 번에 내면 2% 할인",
    evidence: "school", feeYear: "2026~27학년도", checkedAt: "2026-12-29",
    sourceUrl: "https://www.nlcsjeju.co.kr/admissions/fees/", sourceLabel: "NLCS Jeju 학비 안내",
  },
  {
    id: "kis-jeju", name: "KIS Jeju", nameKo: "한국국제학교 제주", region: "jeju", type: "제주 국제학교",
    curriculum: "미국식(AP)",
    tiers: [
      { key: "jk_k", label: "JK~K (유치)", krw: 17_340_000, usd: 8_764, years: 2 },
      { key: "g1_5", label: "1~5학년", krw: 18_490_000, usd: 9_184, years: 5 },
      { key: "g6_8", label: "6~8학년", krw: 18_890_000, usd: 9_542, years: 3 },
      { key: "g9", label: "9학년", krw: 22_500_000, usd: 11_294, boardingKrw: 16_900_000, years: 1 },
      { key: "g10", label: "10학년", krw: 23_340_000, usd: 11_718, boardingKrw: 16_900_000, years: 1 },
      { key: "g11", label: "11학년", krw: 24_130_000, usd: 12_106, boardingKrw: 16_900_000, years: 1 },
      { key: "g12", label: "12학년", krw: 24_960_000, usd: 12_528, boardingKrw: 16_900_000, years: 1 },
    ],
    oneTimeKrw: 3_400_000, oneTimeUsd: 0,
    oneTimeNote: "응시료 40만원과 입학금 300만원. 등록 예치금 300만원은 학비에서 빼 줍니다. 프로그램·기술비 110만원은 매년 따로 냅니다.",
    boardingNote: "기숙사는 8~12학년, 식비 별도",
    evidence: "school", feeYear: "2026~27학년도", checkedAt: "2026-12-29",
    sourceUrl: "https://kis.ac/tuition-and-fees/", sourceLabel: "KIS Jeju 학비 안내",
    note: "학교는 학기별 금액으로 안내합니다. 두 학기를 더해 1년 학비로 계산했습니다.",
  },
  {
    id: "sja-jeju", name: "SJA Jeju", nameKo: "세인트존스베리아카데미 제주", region: "jeju", type: "제주 국제학교",
    curriculum: "미국식(AP)",
    tiers: [
      { key: "k_g5", label: "유치~5학년", krw: 36_895_838, usd: 0, years: 5 },
      { key: "g6_8", label: "6~8학년", krw: 39_327_314, usd: 0, years: 3 },
      { key: "g9_12", label: "9~12학년", krw: 41_196_670, usd: 0, years: 4 },
    ],
    oneTimeKrw: 9_000_000, oneTimeUsd: 0,
    oneTimeNote: "지원비 40만원, 등록비 500만원, 국제학생비 360만원",
    boardingNote: "기숙사비는 확인하지 못해 계산에서 뺐습니다",
    evidence: "estimate", feeYear: "2026~27학년도", checkedAt: "2026-12-29",
    sourceUrl: "https://www.international-schools-database.com/in/jeju/st-johnsbury-academy-jeju/fees", sourceLabel: DB,
  },
  {
    id: "branksome-hall-asia", name: "Branksome Hall Asia", nameKo: "브랭섬홀 아시아", region: "jeju", type: "제주 국제학교",
    curriculum: "IB",
    tiers: [
      { key: "lowest", label: "학비가 가장 낮은 학년", krw: 41_547_200, usd: 0, years: 6 },
      { key: "highest", label: "학비가 가장 높은 학년", krw: 50_823_200, usd: 0, years: 3 },
    ],
    oneTimeKrw: 0, oneTimeUsd: 0,
    oneTimeNote: "예치금 300만원은 첫 학비에서 빼 줍니다. 지원비는 학교에 확인하세요.",
    boardingNote: "기숙사가 있지만 올해 금액은 확인하지 못해 계산에서 뺐습니다",
    discountNote: "셋째 자녀 15%, 넷째부터 30% 할인",
    evidence: "school", feeYear: "2026년 7월 안내", checkedAt: "2026-07-08",
    sourceUrl: "https://www.branksome.asia/admissions/tuition-fees", sourceLabel: "Branksome Hall Asia 학비 안내",
    note: "학년별 금액은 확인하지 못했습니다. 학교가 안내한 가장 낮은 금액과 가장 높은 금액만 넣었습니다.",
  },
  {
    id: "dulwich-seoul", name: "Dulwich College Seoul", nameKo: "덜위치칼리지서울영국학교", region: "seoul_songdo", type: "외국인학교",
    curriculum: "영국식(IGCSE), 12~13학년은 IB",
    tiers: [
      { key: "nursery_reception", label: "Nursery~Reception (유치)", krw: 42_740_000, usd: 0, years: 2 },
      { key: "y1_6", label: "1~6학년 (Year 1~6)", krw: 43_050_000, usd: 0, years: 6 },
      { key: "y7_9", label: "7~9학년 (Year 7~9)", krw: 45_370_000, usd: 0, years: 3 },
      { key: "y10_11", label: "10~11학년 (Year 10~11)", krw: 46_660_000, usd: 0, years: 2 },
      { key: "y12_13", label: "12~13학년 (Year 12~13)", krw: 47_940_000, usd: 0, years: 2 },
    ],
    oneTimeKrw: 4_400_000, oneTimeUsd: 0,
    oneTimeNote: "지원비 40만원과 시설비 400만원. 예치금 300만원은 따로 내고, 조건에 맞으면 돌려받습니다.",
    boardingNote: "기숙사 안내 없음",
    discountNote: "1년 치를 한 번에 내면 5%, 자녀 3명 이상이 다니면 1인당 5% 할인",
    evidence: "school", feeYear: "2026~27학년도", checkedAt: "2026-12-29",
    sourceUrl: "https://seoul.dulwich.org/admissions/apply/fees", sourceLabel: "Dulwich College Seoul 학비 안내",
  },
  {
    id: "sfs-seoul", name: "Seoul Foreign School", nameKo: "서울외국인학교", region: "seoul_songdo", type: "외국인학교",
    curriculum: "IB, 영국식",
    tiers: [
      { key: "k1_2", label: "유치 (만 3~4세)", krw: 44_151_809, usd: 0, years: 2 },
      { key: "k3_g5", label: "유치 마지막 해~5학년", krw: 45_422_301, usd: 0, years: 6 },
      { key: "g6_8", label: "6~8학년", krw: 47_578_743, usd: 0, years: 3 },
      { key: "g9_12", label: "9~12학년", krw: 53_462_099, usd: 0, years: 4 },
    ],
    oneTimeKrw: 6_550_000, oneTimeUsd: 0,
    oneTimeNote: "지원비 40만원, 등록비 65만원, 입학금 550만원",
    boardingNote: "기숙사 안내 없음",
    evidence: "estimate", feeYear: "2026~27학년도", checkedAt: "2026-12-29",
    sourceUrl: "https://www.international-schools-database.com/in/seoul/seoul-foreign-school/fees", sourceLabel: DB,
  },
  {
    id: "chadwick-songdo", name: "Chadwick International", nameKo: "채드윅송도국제학교", region: "seoul_songdo", type: "외국교육기관",
    curriculum: "IB",
    tiers: [
      { key: "k_g5", label: "유치~5학년", krw: 53_395_066, usd: 0, years: 6 },
      { key: "g6_8", label: "6~8학년", krw: 57_173_836, usd: 0, years: 3 },
      { key: "g9_12", label: "9~12학년", krw: 62_317_487, usd: 0, years: 4 },
    ],
    oneTimeKrw: 6_400_000, oneTimeUsd: 0,
    oneTimeNote: "지원비 40만원, 입학금 100만원, 시설비 500만원. 등록비 300만원이 더 있다는 자료도 있습니다.",
    boardingNote: "기숙사 안내 없음",
    evidence: "estimate", feeYear: "2026~27학년도", checkedAt: "2026-12-29",
    sourceUrl: "https://www.international-schools-database.com/in/seoul/chadwick-international-school-seoul/fees", sourceLabel: DB,
  },
];

export const annualKrw = (tier: Pick<TuitionTier, "krw" | "usd">) => tier.krw + tier.usd * IST_META.defaultExchangeRate;

/** 초등학생이 들어가는 구간. 학년별 금액이 없는 학교는 첫 구간을 쓴다 */
export const elementaryTier = ({ tiers }: Pick<KoreaSchool, "tiers">) => tiers.find(({ key }) => ["y1_6", "g1_5", "k_g5", "k3_g5"].includes(key)) ?? tiers[0];

// ── 학교 유형 (교육부 종합안내의 제도 비교표) ──────────────

export const IST_TYPE_ROWS = [
  { type: "제주 국제학교", examples: "NLCS Jeju, KIS Jeju, SJA Jeju, Branksome Hall Asia", qualification: "제한 없음", quota: "제한 없음", recognition: "인정" },
  { type: "외국교육기관", examples: "채드윅송도국제학교, 대구국제학교", qualification: "제한 없음", quota: "초·중등은 총 정원의 30%, 시도 규칙으로 50%까지", recognition: "두 학교 모두 인정" },
  { type: "외국인학교", examples: "서울외국인학교, 덜위치칼리지서울영국학교", qualification: "내국인은 해외에 3년 이상 거주해야 함", quota: "정원의 30%, 시도 규칙으로 50%까지", recognition: "국어·사회를 해마다 102시간 이상 가르치는 등 요건을 갖춘 학교만 인정" },
  { type: "인가받지 않은 국제학교", examples: "이름만 국제학교인 학원·교육시설", qualification: "시설마다 다름", quota: "해당 없음", recognition: "인정되지 않아 검정고시가 필요" },
];

// ── 입학 준비 ───────────────────────────────────────

export const IST_TIMELINE = [
  { when: "1년~1년 반 전", what: "학교를 추리고 입학설명회에 갑니다. 우리 아이가 지원할 수 있는 유형인지 먼저 확인합니다." },
  { when: "6개월~1년 전", what: "영문 성적표, 재학증명서, 교사 추천서를 준비합니다." },
  { when: "3~6개월 전", what: "지원서를 내고 영어·수학 시험과 면접을 봅니다." },
  { when: "1~3개월 전", what: "합격하면 예치금과 입학금을 냅니다. 교복, 통학버스, 기숙사도 이때 신청합니다." },
];

export const IST_DOCUMENTS = [
  "최근 2~3년 성적표(영문)와 재학증명서",
  "교사 추천서",
  "여권 사본과 예방접종 증명서",
  "외국인학교에 지원하는 내국인은 해외 거주 3년을 보여 줄 출입국사실증명서",
];

// ── 계산기 데이터 ────────────────────────────────────

export const IST_REGIONS = [
  { id: "jeju", label: "제주", group: "국내" },
  { id: "seoul_songdo", label: "서울·송도", group: "국내" },
  { id: "MY", label: "말레이시아", group: "동남아" },
  { id: "TH", label: "태국", group: "동남아" },
  { id: "VN", label: "베트남", group: "동남아" },
] as const;

const SEA_COUNTRIES: Record<SeaCountry, string> = { MY: "말레이시아", TH: "태국", VN: "베트남" };

/** 계산기 스크립트가 읽는 값. 외화 학비는 foreign, 통화는 currency 로 통일한다 */
export const IST_CALC_DATA = {
  rates: { USD: IST_META.defaultExchangeRate, ...Object.fromEntries(SAC_FX_RATES.map(({ currency, krwPerUnit }) => [currency, krwPerUnit])) },
  rateDate: SAC_FX_RATES[0].asOfDate,
  schools: [
    ...IST_SCHOOLS.map((school) => ({
      id: school.id, name: `${school.name} (${school.nameKo})`, shortName: school.name, region: school.region, currency: "USD",
      tiers: school.tiers.map(({ key, label, krw, usd, boardingKrw, years }) => ({ key, label, krw, foreign: usd, boardingKrw, years })),
      start: elementaryTier(school).key,
      oneTimeKrw: school.oneTimeKrw, oneTimeForeign: school.oneTimeUsd, oneTimeNote: school.oneTimeNote,
      evidence: school.evidence === "school" ? `학교 안내 확인, ${school.feeYear}` : `외부 자료의 원화 환산 총액(참고), ${school.feeYear}`,
      notes: [school.boardingNote, school.discountNote, school.note].filter(Boolean),
      sourceUrl: school.sourceUrl, sourceLabel: school.sourceLabel, checkedAt: school.checkedAt, living: null,
    })),
    ...SAC_SCHOOLS.map((school) => {
      const cost = SAC_LIVING_COSTS.find(({ city }) => city === school.city);
      const rent = cost?.monthlyRentLocal[school.tier];
      return {
        id: school.id, name: `${school.name} (${school.cityLabel})`, shortName: school.name, region: school.country, currency: school.currency,
        tiers: school.tuitionTiers.map(({ tierKey, tierLabel, annualLocal }) => ({ key: tierKey, label: tierLabel, krw: 0, foreign: annualLocal, years: 5 })),
        start: (school.tuitionTiers[1] ?? school.tuitionTiers[0]).tierKey,
        oneTimeKrw: 0, oneTimeForeign: 0, oneTimeNote: "입학금과 예치금은 확인하지 못했습니다. 학교에 물어보세요.",
        evidence: school.dataConfidence === "official_confirmed" ? "학교 안내 확인" : "검색 요약(참고)",
        notes: [school.dataNote].filter(Boolean),
        sourceUrl: school.sourceUrl, sourceLabel: `${SEA_COUNTRIES[school.country]} 학교 학비 자료`, checkedAt: school.asOfDate,
        // 집세를 뺀 4인 가족 생활비 + 학교 가격대에 맞춘 방 3개 집 월세 (현지 통화, 월)
        living: cost?.monthlyFamilyExclRentLocal && rent ? cost.monthlyFamilyExclRentLocal + rent : null,
      };
    }),
  ],
};

// ── 설명 ────────────────────────────────────────────

export const IST_FAQ = [
  {
    question: "제주와 서울 국제학교 중 어디가 더 저렴한가요?",
    answer: "초등 통학 기준으로는 제주가 대체로 낮습니다. KIS Jeju가 약 3,000만원대 초반이고 서울·송도 세 곳은 모두 4,000만원을 넘습니다. 다만 제주에서 기숙사를 이용하면 해마다 1,500만~1,800만원가량이 더 듭니다.",
  },
  {
    question: "한국 국적 아이도 국제학교에 갈 수 있나요?",
    answer: "제주 국제학교 네 곳은 국적이나 해외 거주 조건이 없습니다. 채드윅 송도 같은 외국교육기관도 거주 조건은 없지만 내국인 비율에 한도가 있습니다. 서울외국인학교와 덜위치 같은 외국인학교는 내국인이라면 해외에 3년 이상 거주했어야 합니다. 입학시험과 면접은 어느 학교든 따로 통과해야 합니다.",
  },
  {
    question: "국제학교를 졸업하면 국내 학력으로 인정되나요?",
    answer: "제주 국제학교 네 곳과 채드윅송도국제학교, 대구국제학교는 인정됩니다. 외국인학교는 국어와 사회를 해마다 102시간 이상 가르치는 등 요건을 갖춘 곳만 인정되므로 학교에 확인해야 합니다. 인가받지 않은 국제학교는 인정되지 않아 국내 대학에 가려면 검정고시를 봐야 합니다.",
  },
  {
    question: "환율이 오르면 학비도 오르나요?",
    answer: "학비 일부를 달러로 받는 학교는 원화로 내는 돈이 늘어납니다. NLCS Jeju 1~6학년은 환율이 100원 오르면 1년에 약 133만원을 더 냅니다. 덜위치칼리지서울은 전액 원화로 받아 영향이 없습니다.",
  },
  {
    question: "동남아 국제학교로 가면 정말 저렴한가요?",
    answer: "학비만 보면 낮은 학교가 많지만, 부모가 함께 살면 집세와 생활비가 붙습니다. 방콕이나 쿠알라룸푸르에서는 생활비가 학비보다 클 수 있습니다. 계산기에서 동남아 학교를 고르고 '부모와 함께 거주'를 켜면 생활비를 더한 금액을 볼 수 있습니다.",
  },
  {
    question: "계산 결과와 실제 청구 금액이 다를 수 있나요?",
    answer: "네. 학교는 해마다 학비를 바꾸고, 급식비·교복·통학버스·체험학습비는 이 계산에 들어 있지 않습니다. 서울외국인학교, 채드윅, SJA Jeju는 학교 학비표를 직접 확인하지 못해 외부 자료의 원화 환산액을 썼습니다. 지원하기 전에 학교 입학처에서 금액을 확인하세요.",
  },
];

export const IST_SEO_INTRO = [
  "국제학교 학비는 원화와 달러를 섞어 받는 곳이 많고 학년이 오를수록 비싸집니다. 그래서 같은 학교라도 아이 학년과 환율에 따라 1년에 내는 돈이 수백만원씩 달라집니다. 이 계산기는 학교가 받는 원화와 달러 금액을 따로 두고 최근 환율로 더합니다.",
  "첫해에는 지원비, 입학금, 시설비처럼 한 번 내고 돌려받지 않는 돈이 붙습니다. 학비에서 빼 주거나 졸업할 때 돌려주는 예치금은 비용에 넣지 않고 따로 적었습니다.",
  "다닐 기간 전체 금액은 지금 고른 학년의 학비가 그대로라고 보고 재학 기간을 곱한 값입니다. 학년이 오르거나 학비가 인상되면 실제 금액은 더 커집니다.",
  "학비를 감당할 수 있는지와 입학할 수 있는지는 다른 문제입니다. 외국인학교는 내국인에게 해외 거주 3년을 요구하므로, 학교를 고르기 전에 입학 자격 표부터 확인하는 편이 좋습니다.",
];

export const IST_SEO_CRITERIA = [
  "NLCS Jeju, KIS Jeju, 덜위치칼리지서울은 2026~27학년도 학비표를 2026년 12월 29일에 확인했습니다. Branksome Hall Asia는 2026년 7월 8일에 확인한 금액입니다.",
  "서울외국인학교, 채드윅, SJA Jeju는 외부 자료의 원화 환산 총액이라 환율 칸을 바꿔도 금액이 변하지 않습니다.",
  "동남아 28곳의 학비와 생활비는 2026년 7월 9일에 확인한 값이고, 환율은 2026년 12월 29일 값입니다.",
  "입학 자격과 내국인 비율은 교육부의 외국교육기관 및 외국인학교 종합안내를 따랐습니다.",
];

export const IST_SOURCES = [
  { href: "https://www.isi.go.kr/EgovPageLink.do?link=isi/kr/serviceIntro/service04&menuId=A004", label: "외국교육기관 및 외국인학교 종합안내: 학교 유형 비교" },
  { href: "https://www.law.go.kr/법령/외국인학교및외국인유치원의설립ㆍ운영에관한규정", label: "외국인학교 및 외국인유치원의 설립ㆍ운영에 관한 규정" },
  { href: "https://star.moe.go.kr/web/contents/m30103.do?id=22570&schM=view", label: "교육부 학교생활기록부 질의응답: 학력인정 외국교육기관" },
];

export const IST_RELATED_LINKS = [
  { href: "/reports/english-kindergarten-vs-regular-kindergarten-cost-2026/", label: "영어유치원 vs 일반유치원 비용 비교" },
  { href: "/tools/child-tutoring-cost-calculator/", label: "아이 사교육비 계산기" },
  { href: "/tools/salary/", label: "연봉 실수령액 계산기" },
];
