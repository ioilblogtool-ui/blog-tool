import { GWB_MEDIAN_INCOME_ROWS, type MedianIncomeRow } from "./governmentWelfareBenefits2026.ts";

export type SourceLabel = "공식" | "확인 필요" | "추정";
export type NptGroup =
  | "verify"
  | "medical"
  | "jobs"
  | "disability"
  | "family"
  | "discount"
  | "voucher"
  | "education";

export interface NptBenefitItem {
  id: string;
  group: NptGroup;
  name: string;
  target: string;
  incomeCriteria: string;
  supportType: "현금" | "바우처" | "감면" | "서비스";
  supportSummary: string;
  applicationChannel: string;
  sourceLabel: SourceLabel;
  sourceUrl?: string;
  updatedAt: string;
  notes: string[];
}

export interface NptComparisonRow {
  label: string;
  basicLivelihood: string;
  nearPoverty: string;
}

export interface NptApplicationStep {
  id: string;
  step: number;
  title: string;
  desc: string;
}

export interface NptAudienceRecommendation {
  id: string;
  audience: string;
  firstCheck: string[];
  reason: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface NptFaq {
  question: string;
  answer: string;
}

export interface NptRelatedLink {
  href: string;
  label: string;
  desc?: string;
}

export { GWB_MEDIAN_INCOME_ROWS as NPT_MEDIAN_INCOME_ROWS };
export type { MedianIncomeRow };

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const FOUR = GWB_MEDIAN_INCOME_ROWS[3];

export const NPT_META = {
  slug: "near-poverty-tier-benefits-2026",
  title: "2027 차상위계층 혜택 총정리",
  seoTitle: "차상위계층 혜택 2027 총정리 | 소득기준·감면 금액 한눈에",
  seoDescription:
    "2027년 차상위계층 기준은 4인 가구 월 346만 원입니다. 통신비 월 최대 21,500원, 전기요금 월 8천 원 등 감면 금액과 문화누리카드·의료비 경감, 확인서 발급 절차까지 정리했습니다.",
  description:
    "기초생활수급자는 아니지만 소득이 낮은 가구가 확인할 수 있는 차상위계층 혜택 10종을 2027년 소득기준으로 비교합니다.",
  updatedAt: "2026-12-28",
  dataNote:
    "차상위계층 확인 기준(중위소득 50%)은 2027년 1월 1일부터 적용되는 기준 중위소득으로 계산했습니다. 혜택별 금액은 2026년 12월에 확인한 안내 기준이며, 2027년 금액이 발표되지 않은 항목은 확인 필요로 표시했습니다.",
};

export const NPT_COMPARISON_ROWS: NptComparisonRow[] = [
  { label: "소득기준", basicLivelihood: "생계 32%·의료 40%·주거 48%·교육 50%", nearPoverty: "대체로 중위 50% 이하" },
  { label: "지원 형태", basicLivelihood: "현금 급여(생계·주거·교육) + 의료급여", nearPoverty: "감면·바우처·서비스 중심" },
  { label: "대표 혜택", basicLivelihood: "생계급여, 의료급여, 주거급여, 교육급여", nearPoverty: "본인부담경감, 통신비 감면, 전기요금 할인, 문화누리카드" },
  { label: "확인 방법", basicLivelihood: "기초생활보장 수급자 선정", nearPoverty: "차상위계층 확인서 발급" },
];

export const NPT_BENEFIT_ITEMS: NptBenefitItem[] = [
  {
    id: "near-poverty-cert",
    group: "verify",
    name: "차상위계층 확인서",
    target: "중위소득 50% 이하이면서 기초생활수급자가 아닌 가구",
    incomeCriteria: "중위 50% 이하 (2027년 4인 월 3,464,943원)",
    supportType: "서비스",
    supportSummary: "개별 차상위 혜택 신청의 전제 조건이 되는 확인서 발급",
    applicationChannel: "복지로 또는 주소지 읍면동 주민센터",
    sourceLabel: "공식",
    sourceUrl: "https://www.bokjiro.go.kr",
    updatedAt: "2027년 기준",
    notes: ["확인서 자체만으로 혜택이 자동 적용되지 않습니다."],
  },
  {
    id: "medical-cost-reduction",
    group: "medical",
    name: "차상위 본인부담경감",
    target: "희귀난치성·중증질환자, 6개월 이상 치료하는 만성질환자, 18세 미만 아동",
    incomeCriteria: "중위 50% 이하 (질환별 세부 기준 확인 필요)",
    supportType: "감면",
    supportSummary: "건강보험은 유지하면서 병원 진료비 본인부담을 낮춰 줍니다.",
    applicationChannel: "복지로 또는 주민센터",
    sourceLabel: "확인 필요",
    updatedAt: "경감 비율 공고 확인 필요",
    notes: ["질환과 의료기관 종류에 따라 경감 비율이 다릅니다."],
  },
  {
    id: "self-support-program",
    group: "jobs",
    name: "차상위 자활사업",
    target: "근로 가능한 차상위 가구원",
    incomeCriteria: "중위 50% 이하 + 근로 가능 판정",
    supportType: "서비스",
    supportSummary: "자활근로에 참여해 소득을 얻고 자산형성 지원으로 연결",
    applicationChannel: "지역자활센터 또는 주민센터",
    sourceLabel: "확인 필요",
    updatedAt: "2027년 자활급여 공고 확인 필요",
    notes: ["근로 능력 평가 결과에 따라 참여 유형이 달라집니다."],
  },
  {
    id: "disability-allowance",
    group: "disability",
    name: "차상위 장애수당",
    target: "만 18세 이상 차상위 등록장애인 중 장애인연금 대상 중증장애인이 아닌 사람",
    incomeCriteria: "중위 50% 이하",
    supportType: "현금",
    supportSummary: "2026년 기준 월 6만 원, 보장시설 수급자는 월 3만 원",
    applicationChannel: "복지로 또는 주민센터",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.mohw.go.kr/menu.es?mid=a10710030100",
    updatedAt: "2026년 금액 · 2027년 고시 확인 필요",
    notes: ["장애 정도·등록 여부 확인이 필요합니다."],
  },
  {
    id: "single-parent-special",
    group: "family",
    name: "한부모가족 지원",
    target: "한부모·조손가구",
    incomeCriteria: "2026년 중위 65% 이하 · 2027년 66% 확대 예산 편성",
    supportType: "현금",
    supportSummary: "2026년 기준 18세 미만 자녀 1명당 월 23만 원의 아동양육비",
    applicationChannel: "복지로 또는 주민센터",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.korea.kr/news/policyNewsView.do?newsId=148971914",
    updatedAt: "2026년 금액 · 2027년 사업안내 확인 필요",
    notes: ["차상위 기준(50%)보다 소득 기준이 넓어 따로 확인해야 합니다."],
  },
  {
    id: "telecom-discount",
    group: "discount",
    name: "통신요금 감면",
    target: "차상위계층 확인서 보유자, 차상위 자활·장애수당·한부모가족 등과 가구원",
    incomeCriteria: "중위 50% 이하 등 차상위 자격",
    supportType: "감면",
    supportSummary: "이동전화 기본료 11,000원과 통화료 35% 감면, 월 최대 21,500원 (부가세 별도)",
    applicationChannel: "ARS 1523, 통신사 대리점, 주민센터, 복지로",
    sourceLabel: "공식",
    sourceUrl: "https://www.gov.kr/portal/rcvfvrSvc/dtlEx/172100000012",
    updatedAt: "2026년 12월 확인",
    notes: ["자동으로 적용되지 않아 신청해야 합니다."],
  },
  {
    id: "electricity-discount",
    group: "discount",
    name: "전기요금 할인",
    target: "차상위계층 확인서 보유자, 장애수당·한부모가족 지원 대상 등",
    incomeCriteria: "차상위 자격",
    supportType: "감면",
    supportSummary: "전기요금을 월 최대 8,000원, 여름철은 월 최대 10,000원 할인",
    applicationChannel: "한국전력공사(국번 없이 123) 또는 주민센터",
    sourceLabel: "공식",
    sourceUrl: "https://www.easylaw.go.kr/CSA/template/hwp/csm/1008/2-1-2-15/parsed/content.view.html",
    updatedAt: "2026년 12월 확인",
    notes: ["이사하면 다시 신청해야 합니다."],
  },
  {
    id: "gas-discount",
    group: "discount",
    name: "도시가스요금 할인",
    target: "차상위계층 확인서 보유자, 차상위 자활·장애·본인부담경감, 한부모가족",
    incomeCriteria: "차상위 자격",
    supportType: "감면",
    supportSummary: "난방용 겨울철(12~3월) 월 최대 9,000원, 자활·장애·본인부담경감·한부모는 월 최대 18,000원 할인",
    applicationChannel: "지역 도시가스사 또는 주민센터",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.yeonsu.go.kr/welfare/user/downscale/reduction.asp",
    updatedAt: "인천 연수구 안내 기준 · 지역 도시가스사 확인 필요",
    notes: ["그 밖의 달은 할인액이 더 적습니다."],
  },
  {
    id: "culture-card",
    group: "voucher",
    name: "문화누리카드",
    target: "6세 이상 기초생활수급자·차상위계층",
    incomeCriteria: "차상위 자격",
    supportType: "바우처",
    supportSummary: "2026년 1인당 연 15만 원, 청소년기·준고령기는 1만 원 추가",
    applicationChannel: "문화누리카드 누리집 또는 주민센터",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.mnuri.kr",
    updatedAt: "2026년 금액 · 2027년 발급 공고 확인 필요",
    notes: ["그해 12월 31일까지 쓰지 않은 금액은 사라집니다."],
  },
  {
    id: "lifelong-education-voucher",
    group: "education",
    name: "평생교육이용권(바우처)",
    target: "차상위 등 저소득 성인",
    incomeCriteria: "기초·차상위 우선 (지역별 공고 기준)",
    supportType: "바우처",
    supportSummary: "2026년 서울시 기준 1인당 연 최대 35만 원의 강좌 수강료",
    applicationChannel: "시·도 평생교육이용권 누리집",
    sourceLabel: "확인 필요",
    sourceUrl: "https://news.seoul.go.kr/welfare/archives/577928",
    updatedAt: "2027년 모집 공고 확인 필요",
    notes: ["매년 모집 시기와 예산이 제한적입니다."],
  },
];

export const NPT_APPLICATION_STEPS: NptApplicationStep[] = [
  { id: "step-1", step: 1, title: "신청", desc: "주소지 읍면동 주민센터 방문 또는 복지로 온라인 신청" },
  { id: "step-2", step: 2, title: "소득·재산 조사", desc: "소득인정액 산정을 위한 소득·재산·부채 자료 제출" },
  { id: "step-3", step: 3, title: "심사", desc: "중위소득 50% 이하 여부 및 기초생활수급자 해당 여부 확인" },
  { id: "step-4", step: 4, title: "확인서 발급", desc: "차상위계층 확인서 발급, 유효기간 내 개별 사업 신청 시 활용" },
  { id: "step-5", step: 5, title: "개별 사업 신청", desc: "확인서를 근거로 통신비·전기요금·바우처 등 개별 혜택 별도 신청" },
];

export const NPT_AUDIENCE_RECOMMENDATIONS: NptAudienceRecommendation[] = [
  {
    id: "rejected-basic-livelihood",
    audience: "기초수급 탈락 통보 받은 가구",
    firstCheck: ["차상위계층 확인서 발급"],
    reason: "기초수급 탈락은 자동으로 차상위 전환되지 않으므로 별도 신청이 필요합니다.",
    ctaLabel: "수급자격 재확인",
    ctaHref: "/tools/welfare-benefit-eligibility/",
  },
  {
    id: "chronic-illness",
    audience: "만성질환자가 있는 가구",
    firstCheck: ["차상위 본인부담경감"],
    reason: "질환별 의료비 본인부담을 경감받을 수 있는지 우선 확인합니다.",
    ctaLabel: "의료비 혜택 확인",
    ctaHref: "#benefit-list",
  },
  {
    id: "employable-member",
    audience: "근로 가능한 저소득 가구원",
    firstCheck: ["차상위 자활사업"],
    reason: "자활근로 참여로 소득 보전과 자산형성을 함께 도모할 수 있습니다.",
    ctaLabel: "자활 지원 확인",
    ctaHref: "#benefit-list",
  },
  {
    id: "single-parent",
    audience: "한부모·조손가구",
    firstCheck: ["한부모가족 지원"],
    reason: "2026년 기준 중위 65% 이하로 차상위보다 소득 기준이 넓습니다. 2027년 기준은 새해 사업안내에서 확인하세요.",
    ctaLabel: "가족 지원 확인",
    ctaHref: "#benefit-list",
  },
  {
    id: "high-energy-bill",
    audience: "냉난방비 부담이 큰 가구",
    firstCheck: ["전기요금 할인", "도시가스요금 할인"],
    reason: "전기와 가스는 신청처가 달라 각각 신청해야 합니다. 에너지바우처는 기초생활수급 가구만 받을 수 있습니다.",
    ctaLabel: "요금 할인 확인",
    ctaHref: "#benefit-list",
  },
];

export const NPT_FAQ: NptFaq[] = [
  {
    question: "차상위계층과 기초생활수급자는 무엇이 다른가요?",
    answer:
      "기초생활수급자는 생계·의료·주거·교육급여 등 현금성 급여를 받는 저소득 가구이고, 차상위계층은 소득인정액이 기준 중위소득 50% 이하지만 수급자가 아닌 가구입니다. 의료비 경감, 통신비·전기요금 감면, 문화누리카드 등을 사업별로 신청합니다.",
  },
  {
    question: "차상위계층 확인서만 있으면 모든 혜택을 다 받을 수 있나요?",
    answer:
      "아닙니다. 확인서는 차상위 자격을 증명하는 전제 조건일 뿐이며, 본인부담경감·자활사업·통신비 감면 등 개별 사업마다 별도 신청과 심사가 필요합니다.",
  },
  {
    question: "2027년 차상위계층 소득 기준은 얼마인가요?",
    answer:
      `소득인정액이 기준 중위소득 50% 이하이면서 기초생활수급자가 아닌 가구입니다. 2027년 기준은 1인 월 ${won(GWB_MEDIAN_INCOME_ROWS[0].education)}, 2인 ${won(GWB_MEDIAN_INCOME_ROWS[1].education)}, 3인 ${won(GWB_MEDIAN_INCOME_ROWS[2].education)}, 4인 ${won(FOUR.education)}입니다. 월급이 아니라 재산까지 환산한 소득인정액으로 비교합니다.`,
  },
  {
    question: "차상위계층도 에너지바우처를 받을 수 있나요?",
    answer:
      "차상위 자격만으로는 받을 수 없습니다. 2026년도 에너지바우처는 생계·의료·주거·교육급여 수급자 가운데 노인·영유아·장애인 등이 있는 세대가 대상입니다. 다만 연탄보일러를 바꾸려는 가구를 위한 연탄전환 에너지바우처는 중위 50% 이하 가구도 신청할 수 있습니다. 차상위 가구는 전기요금과 도시가스요금 할인을 먼저 확인하세요.",
  },
  {
    question: "우선돌봄 차상위는 없어졌나요?",
    answer:
      "우선돌봄 차상위는 2016년에 차상위계층 확인사업으로 바뀌었습니다. 따로 신청하는 제도가 아니며, 지금은 차상위계층 확인서를 발급받으면 됩니다.",
  },
  {
    question: "기초수급 심사에서 탈락하면 차상위로 자동 전환되나요?",
    answer: "자동 전환되지 않습니다. 탈락 통보를 받은 후 주민센터나 복지로에서 차상위계층 확인을 별도로 신청해야 합니다.",
  },
  {
    question: "차상위 기준에서도 벗어나면 받을 수 있는 지원이 없나요?",
    answer:
      "긴급복지지원, 지자체 개별 지원제도 등 추가 대안이 있습니다. 소득이 기준을 조금 넘더라도 위기 사유가 있다면 긴급복지지원을 먼저 확인하는 것이 좋습니다.",
  },
];

export const NPT_RELATED_LINKS: NptRelatedLink[] = [
  {
    href: "/tools/welfare-benefit-eligibility/",
    label: "복지급여 수급 자격 계산기",
    desc: "가구원 수, 소득, 재산을 입력해 수급·차상위 가능성을 간이 확인",
  },
  {
    href: "/reports/2026-government-welfare-benefits/",
    label: "2027 정부 복지지원금 완전 정복",
    desc: "생계·주거·청년·가족·장애·바우처 21개 제도 전체 비교",
  },
  {
    href: "/tools/livelihood-benefit-income-recognition/",
    label: "생계급여 소득인정액 계산기",
    desc: "생계급여와 차상위 경계선 비교",
  },
  {
    href: "/tools/housing-benefit-income-recognition/",
    label: "주거급여 소득인정액 계산기",
    desc: "주거급여 탈락 시 차상위 대안 연결",
  },
];

export const NPT_SEO_CONTENT = {
  introTitle: "2027 차상위계층 혜택, 소득 기준부터 신청까지",
  intro: [
    "기초생활보장 심사에서 탈락했다고 해서 받을 수 있는 지원이 없는 것은 아닙니다. 소득인정액이 기준 중위소득 50% 이하라면 차상위계층 확인서를 받아 의료비 경감, 통신비·전기요금 감면, 문화누리카드 등을 신청할 수 있습니다.",
    `2027년 4인 가구의 차상위계층 확인 기준은 월 ${won(FOUR.education)}입니다. 2026년 3,247,369원보다 약 21만 8천 원 올랐습니다. 2026년에 기준을 조금 넘었던 가구라면 2027년 1월 이후 다시 확인해 볼 만합니다.`,
    "확인서를 받았다고 혜택이 저절로 적용되지는 않습니다. 통신비는 통신사나 ARS 1523, 전기요금은 한국전력, 가스요금은 지역 도시가스사, 문화누리카드는 누리집이나 주민센터에 각각 신청해야 합니다.",
    "금액으로 보면 통신비가 월 최대 21,500원, 전기요금이 월 최대 8,000원(여름철 10,000원)입니다. 두 가지를 모두 최대로 받으면 한 달에 29,500원을 아낍니다. 실제 감면액은 요금제와 사용량에 따라 달라집니다.",
    "소득 기준이 50%가 아닌 제도도 있습니다. 한부모가족 지원은 2026년 기준 중위 65% 이하이고, 정부는 2027년에 66%로 넓히는 예산을 편성했습니다. 차상위 기준을 넘더라도 한부모가족이라면 따로 확인하세요.",
    "이 리포트는 2027년 기준 중위소득과 제도별 안내를 바탕으로 작성한 참고 자료입니다. 실제 확인서 발급과 혜택 지급은 소득·재산 조사와 사업별 심사에 따라 달라질 수 있습니다. 본인 가구 기준은 복지급여 수급자격 계산기로 먼저 확인할 수 있습니다.",
  ],
  inputPoints: [
    "2027년 차상위계층 확인 기준(중위소득 50%)을 가구원 수별로 확인할 수 있습니다.",
    "기초생활수급자와 차상위계층의 차이, 세부 혜택 10종을 한 페이지에서 비교할 수 있습니다.",
    "확인서 발급 절차와 기초수급 탈락 후 대안 경로를 확인할 수 있습니다.",
  ],
  criteria: [
    "차상위계층 확인 기준(중위 50%)은 2027년 1월 1일 시행 기준 중위소득을 사용합니다.",
    "혜택별 금액은 2026년 12월에 확인한 안내 기준이며 2027년 공고에서 달라질 수 있습니다.",
    "실제 확인서 발급과 개별 혜택 신청은 복지로, 정부24, 주민센터에서 확인해야 합니다.",
  ],
};
