import { WELFARE_SOURCES, WELFARE_YEARS } from "./welfareThresholds.ts";

export type SourceLabel = "공식" | "확인 필요" | "추정" | "참고";
export type WelfareGroup = "basic" | "low-income" | "family" | "youth" | "disability" | "senior" | "voucher" | "region";
export type Priority = "최우선" | "높음" | "상황별" | "계절성" | "확인";

export interface MedianIncomeRow {
  householdSize: number;
  median2026: number;
  median2027: number;
  increaseRate: number;
  livelihood: number;
  medical: number;
  housing: number;
  education: number;
}

export interface WelfareBenefitItem {
  id: string;
  group: WelfareGroup;
  name: string;
  target: string;
  incomeCriteria: string;
  supportType: string;
  supportSummary: string;
  applicationChannel: string;
  priority: Priority;
  sourceLabel: SourceLabel;
  sourceUrl?: string;
  updatedAt: string;
  notes: string[];
}

export interface AudienceRecommendation {
  id: string;
  audience: string;
  firstCheck: string[];
  reason: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface ApplicationChecklist {
  id: string;
  label: string;
  description: string;
  requiredFor: string[];
}

export const GWB_META = {
  slug: "2026-government-welfare-benefits",
  title: "2027 정부 복지지원금 완전 정복",
  seoTitle: "정부 복지지원금 2027 총정리 | 중위소득·생계급여 기준표",
  seoDescription:
    "2027년 4인 가구 중위소득 692만 원, 생계급여 221만 원 기준표와 복지지원금 21개를 비교합니다. 주거·청년월세·한부모·장애인·바우처 금액과 신청처, 준비 서류까지 확인하세요.",
  description:
    "2027년 기준 중위소득과 정부 복지지원금 21개를 생계·주거·청년·가족·장애인·바우처별로 비교합니다.",
  updatedAt: "2026-12-28",
  dataNote:
    "기준 중위소득과 기초생활보장 급여별 선정기준은 2027년 1월 1일부터 적용되는 고시 금액입니다. 2027년 금액이 아직 발표되지 않은 제도는 2026년 금액이라고 적고 확인 필요로 표시했습니다.",
};

// 고시 금액은 복지 계산기와 같은 표(welfareThresholds.ts)에서 가져온다. 여기에 숫자를 따로 적지 않는다.
const amountOf = (year: 2026 | 2027, size: number, key: "median" | "livelihood" | "medical" | "housing" | "education") => {
  const { amount } = WELFARE_YEARS[year].rows[size][key];
  if (amount === null) throw new Error(`${year}년 ${size}인 ${key} 기준이 비어 있습니다`);
  return amount;
};

export const GWB_MEDIAN_INCOME_ROWS: MedianIncomeRow[] = [1, 2, 3, 4, 5, 6, 7].map((householdSize) => {
  const median2026 = amountOf(2026, householdSize, "median");
  const median2027 = amountOf(2027, householdSize, "median");
  return {
    householdSize,
    median2026,
    median2027,
    increaseRate: median2027 / median2026 - 1,
    livelihood: amountOf(2027, householdSize, "livelihood"),
    medical: amountOf(2027, householdSize, "medical"),
    housing: amountOf(2027, householdSize, "housing"),
    education: amountOf(2027, householdSize, "education"),
  };
});

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const FOUR = GWB_MEDIAN_INCOME_ROWS[3];
const FOUR_2026_LIVELIHOOD = amountOf(2026, 4, "livelihood");

export const GWB_BENEFIT_ITEMS: WelfareBenefitItem[] = [
  {
    id: "livelihood-benefit",
    group: "basic",
    name: "생계급여",
    target: "소득인정액이 기준 중위소득 32% 이하인 가구",
    incomeCriteria: "중위 32% 이하",
    supportType: "현금",
    supportSummary: "선정기준에서 소득인정액을 뺀 금액을 매달 지급합니다. 2027년 최대액은 1인 875,533원, 4인 2,217,563원입니다.",
    applicationChannel: "복지로 또는 주소지 읍면동 주민센터",
    priority: "최우선",
    sourceLabel: "공식",
    sourceUrl: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156772464",
    updatedAt: "2027년 기준",
    notes: ["실제 지급액은 소득·재산 조사와 가구 특성에 따라 달라질 수 있습니다.","부모와 따로 사는 20대 청년의 몫을 나눠 주는 예산이 2027년에 반영됐습니다."],
  },
  {
    id: "medical-benefit",
    group: "basic",
    name: "의료급여",
    target: "소득인정액이 기준 중위소득 40% 이하인 가구",
    incomeCriteria: "중위 40% 이하",
    supportType: "서비스",
    supportSummary: "의료비 본인부담을 낮춰주는 기초생활보장 급여입니다. 2027년 4인 선정기준은 월 2,771,954원입니다.",
    applicationChannel: "복지로 또는 주소지 읍면동 주민센터",
    priority: "최우선",
    sourceLabel: "공식",
    sourceUrl: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156772464",
    updatedAt: "2027년 기준",
    notes: ["부양의무자 기준 등 별도 확인이 필요할 수 있습니다."],
  },
  {
    id: "housing-benefit",
    group: "basic",
    name: "주거급여",
    target: "소득인정액이 기준 중위소득 48% 이하인 임차·자가 가구",
    incomeCriteria: "중위 48% 이하",
    supportType: "현금·수선",
    supportSummary: "임차료 또는 자가 수선유지비를 지원합니다. 2027년 4인 선정기준은 월 3,326,345원입니다.",
    applicationChannel: "복지로 또는 주소지 읍면동 주민센터",
    priority: "최우선",
    sourceLabel: "공식",
    sourceUrl: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156772464",
    updatedAt: "2027년 기준",
    notes: ["지역과 가구원 수별 기준임대료는 별도 확인이 필요합니다."],
  },
  {
    id: "education-benefit",
    group: "basic",
    name: "교육급여",
    target: "소득인정액이 기준 중위소득 50% 이하인 학생 가구",
    incomeCriteria: "중위 50% 이하",
    supportType: "바우처",
    supportSummary: "교육활동지원비는 2027년 3월 1일부터 연 초등 513,000원, 중등 714,000원, 고등 945,000원입니다.",
    applicationChannel: "복지로 또는 교육청 안내",
    priority: "높음",
    sourceLabel: "공식",
    sourceUrl: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156772464",
    updatedAt: "2027년 기준",
    notes: ["학생 자녀가 있는 가구는 교육비 지원과 함께 확인하세요."],
  },
  {
    id: "near-poor",
    group: "low-income",
    name: "차상위계층 혜택",
    target: "소득인정액이 중위 50% 이하지만 기초생활수급자가 아닌 가구",
    incomeCriteria: "중위 50% 이하 (4인 월 3,464,943원)",
    supportType: "감면·바우처",
    supportSummary: "의료비 본인부담 경감, 통신비·전기·가스요금 감면, 문화누리카드로 이어질 수 있습니다.",
    applicationChannel: "복지로 또는 주민센터",
    priority: "높음",
    sourceLabel: "확인 필요",
    updatedAt: "2027년 기준 · 사업별 공고 확인 필요",
    notes: ["혜택 항목마다 세부 기준이 달라 개별 확인이 필요합니다."],
  },
  {
    id: "emergency-welfare",
    group: "low-income",
    name: "긴급복지지원",
    target: "실직, 질병, 폐업, 화재 등 갑작스러운 위기 가구",
    incomeCriteria: "중위 75% 이하와 재산·금융재산 기준",
    supportType: "현금·서비스",
    supportSummary: "생계, 의료, 주거 등 긴급한 생활 안정을 지원합니다.",
    applicationChannel: "주민센터 또는 보건복지상담센터",
    priority: "높음",
    sourceLabel: "확인 필요",
    updatedAt: "2027년 지원 금액 공고 확인 필요",
    notes: ["위기 사유 증빙이 중요합니다."],
  },
  {
    id: "single-parent",
    group: "family",
    name: "한부모가족 지원",
    target: "아동을 양육하는 한부모·조손가족",
    incomeCriteria: "2026년 중위 65% 이하 · 2027년 66% 확대 예산 편성",
    supportType: "현금·감면",
    supportSummary: "2026년 기준 18세 미만 자녀 1명당 월 23만 원의 아동양육비를 지원합니다.",
    applicationChannel: "복지로 또는 주민센터",
    priority: "높음",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.korea.kr/news/policyNewsView.do?newsId=148971914",
    updatedAt: "2026년 금액 · 2027년 사업안내 확인 필요",
    notes: ["2027년 소득 기준과 지원액은 새해 사업안내에서 확인하세요."],
  },
  {
    id: "multi-child",
    group: "family",
    name: "다자녀 지원",
    target: "자녀 2~3명 이상 가구",
    incomeCriteria: "지자체·사업별 상이",
    supportType: "감면·서비스",
    supportSummary: "공공요금, 교육, 주거, 교통 분야에서 추가 혜택을 확인할 수 있습니다.",
    applicationChannel: "정부24, 지자체, 주민센터",
    priority: "상황별",
    sourceLabel: "확인 필요",
    updatedAt: "지역별 공고 확인 필요",
    notes: ["다자녀 기준은 지역마다 다를 수 있습니다."],
  },
  {
    id: "child-allowance",
    group: "family",
    name: "아동수당",
    target: "2027년 10세 미만 아동 (2026년은 9세 미만)",
    incomeCriteria: "보편 지원 성격",
    supportType: "현금",
    supportSummary: "기본 월 10만 원입니다. 비수도권·인구감소지역은 추가 지원이 있습니다.",
    applicationChannel: "복지로 또는 주민센터",
    priority: "높음",
    sourceLabel: "공식",
    sourceUrl: "https://www.korea.kr/news/policyNewsView.do?newsId=148963373",
    updatedAt: "2027년 연령 기준",
    notes: ["2027년 출생아는 7월부터 시작할 아동기본수당 개편 대상인지 함께 확인하세요."],
  },
  {
    id: "parent-benefit",
    group: "family",
    name: "부모급여",
    target: "2세 미만(0~23개월) 영아를 양육하는 가구",
    incomeCriteria: "보편 지원 성격",
    supportType: "현금",
    supportSummary: "가정보육 기준 0세 월 100만 원, 1세 월 50만 원입니다.",
    applicationChannel: "복지로 또는 주민센터",
    priority: "높음",
    sourceLabel: "공식",
    sourceUrl: "https://www.mohw.go.kr/menu.es?mid=a10711030600",
    updatedAt: "현행 금액 · 2027년 7월 개편 예정",
    notes: ["어린이집을 이용하면 보육료를 뺀 차액을 받습니다. 2027년 출생아는 아이맞이지원금 소급 지원 예산이 반영됐습니다."],
  },
  {
    id: "youth-savings",
    group: "youth",
    name: "청년미래적금",
    target: "만 19~34세 청년",
    incomeCriteria: "개인·가구 소득 기준 확인",
    supportType: "금융",
    supportSummary: "3년 만기 적금에 정부기여금을 더해 줍니다. 청년도약계좌는 2025년 12월에 신규 가입이 끝났습니다.",
    applicationChannel: "취급 금융기관",
    priority: "상황별",
    sourceLabel: "확인 필요",
    sourceUrl: "https://m.korea.kr/briefing/pressReleaseView.do?newsId=156785240",
    updatedAt: "2027년 신청 일정 공고 확인 필요",
    notes: ["2026년 2차 신청은 10월 16일에 끝났습니다."],
  },
  {
    id: "youth-rent",
    group: "youth",
    name: "청년월세지원",
    target: "부모와 따로 사는 무주택 청년",
    incomeCriteria: "2026년 본인 중위 60%·원가구 100% 이하 · 2027년 본인 기준 완화 예정",
    supportType: "현금",
    supportSummary: "월 최대 20만 원을 최대 24개월 지원합니다.",
    applicationChannel: "복지로 또는 지자체",
    priority: "높음",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.korea.kr/news/policyNewsView.do?newsId=148977643",
    updatedAt: "2027년 접수 일정 공고 확인 필요",
    notes: ["보증금, 월세, 연령, 거주 요건을 함께 확인하세요."],
  },
  {
    id: "youth-tomorrow",
    group: "youth",
    name: "청년내일저축계좌",
    target: "근로 중인 저소득 청년",
    incomeCriteria: "근로소득과 가구 소득 기준",
    supportType: "금융",
    supportSummary: "본인 저축에 정부 매칭 지원을 더해 줍니다. 2027년 신규 인원은 2만 명에서 3만 5천 명으로 늘어납니다.",
    applicationChannel: "복지로 또는 주민센터",
    priority: "상황별",
    sourceLabel: "확인 필요",
    sourceUrl: "https://m.korea.kr/briefing/pressReleaseView.do?newsId=156792116",
    updatedAt: "2027년 모집 공고 확인 필요",
    notes: ["근로 유지와 교육 이수 등 유지 조건이 있을 수 있습니다."],
  },
  {
    id: "job-support",
    group: "youth",
    name: "국민취업지원제도",
    target: "구직자와 저소득층",
    incomeCriteria: "유형별 소득·재산 기준",
    supportType: "현금·서비스",
    supportSummary: "구직촉진수당은 2026년 월 60만 원입니다. 2027년 예산에는 첫 취업 청년의 수당을 65만 원으로 올리는 내용이 담겼습니다.",
    applicationChannel: "고용센터 또는 국민취업지원제도 누리집",
    priority: "상황별",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.korea.kr/news/policyNewsView.do?newsId=148977643",
    updatedAt: "2027년 적용 대상 공고 확인 필요",
    notes: ["취업 상태와 구직활동 계획이 중요합니다."],
  },
  {
    id: "disability-pension",
    group: "disability",
    name: "장애인연금",
    target: "만 18세 이상 중증장애인",
    incomeCriteria: "2026년 소득인정액 단독 140만 원·부부 224만 원 이하",
    supportType: "현금",
    supportSummary: "2026년 기초급여는 월 최대 349,700원이며 부가급여는 따로 더해집니다.",
    applicationChannel: "복지로 또는 주민센터",
    priority: "높음",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.mohw.go.kr/menu.es?mid=a10710030100",
    updatedAt: "2026년 금액 · 2027년 고시 확인 필요",
    notes: ["장애 정도와 소득인정액 기준을 함께 확인하세요."],
  },
  {
    id: "disability-allowance",
    group: "disability",
    name: "장애수당",
    target: "만 18세 이상 등록장애인 중 장애인연금 대상 중증장애인이 아닌 사람",
    incomeCriteria: "기초·차상위 등 별도 기준",
    supportType: "현금",
    supportSummary: "2026년 기준 월 6만 원, 보장시설 수급자는 월 3만 원입니다.",
    applicationChannel: "복지로 또는 주민센터",
    priority: "상황별",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.mohw.go.kr/menu.es?mid=a10710030100",
    updatedAt: "2026년 금액 · 2027년 고시 확인 필요",
    notes: ["장애인연금과 중복 가능 여부를 확인하세요."],
  },
  {
    id: "basic-pension",
    group: "senior",
    name: "기초연금",
    target: "만 65세 이상 어르신",
    incomeCriteria: "2026년 소득인정액 단독 247만 원·부부 395만 2천 원 이하",
    supportType: "현금",
    supportSummary: "2026년 최대 월 349,700원입니다. 2027년 선정기준액과 금액은 아직 고시되지 않았습니다.",
    applicationChannel: "복지로, 국민연금공단, 주민센터",
    priority: "높음",
    sourceLabel: "확인 필요",
    updatedAt: "2026년 금액 · 2027년 고시 확인 필요",
    notes: ["국민연금 수급액과 부부 가구 여부에 따라 감액될 수 있습니다."],
  },
  {
    id: "energy-voucher",
    group: "voucher",
    name: "에너지바우처",
    target: "기초생활수급 가구 중 노인·영유아·장애인·임산부·한부모·다자녀 등이 있는 세대",
    incomeCriteria: "생계·의료·주거·교육급여 수급자",
    supportType: "바우처",
    supportSummary: "2026년도 총액은 1인 295,200원, 2인 407,500원, 3인 532,700원, 4인 이상 701,300원이며 2027년 5월 31일까지 씁니다.",
    applicationChannel: "주민센터 또는 에너지바우처 공식 안내",
    priority: "계절성",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.energyv.or.kr",
    updatedAt: "2026년도 신청은 12월 31일 마감",
    notes: ["차상위계층은 이 바우처의 대상이 아닙니다."],
  },
  {
    id: "culture-card",
    group: "voucher",
    name: "문화누리카드",
    target: "6세 이상 기초생활수급자·차상위계층",
    incomeCriteria: "수급·차상위 여부 확인",
    supportType: "바우처",
    supportSummary: "2026년 1인당 연 15만 원이며 청소년기·준고령기는 1만 원을 더 받습니다.",
    applicationChannel: "문화누리카드 누리집 또는 주민센터",
    priority: "상황별",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.mnuri.kr",
    updatedAt: "2026년 금액 · 2027년 발급 공고 확인 필요",
    notes: ["연간 지원금과 자동재충전 여부를 확인하세요."],
  },
  {
    id: "food-support",
    group: "voucher",
    name: "농식품 바우처",
    target: "생계급여 가구 중 임산부·영유아·아동·34세 이하 청년이 있는 가구",
    incomeCriteria: "생계급여 수급 (중위 32% 이하)",
    supportType: "바우처·현물",
    supportSummary: "2027년 월 지원액은 1인 5만 원, 2인 8만 1천 원, 3인 10만 3천 원, 4인 12만 5천 원으로 평균 25% 오릅니다.",
    applicationChannel: "행정복지센터, 농식품 바우처 누리집, 전화 1551-0857",
    priority: "상황별",
    sourceLabel: "확인 필요",
    sourceUrl: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794677",
    updatedAt: "신청 2026-12-21 ~ 2027-12-10",
    notes: ["2026년에 받던 가구는 자격 확인 뒤 자동으로 이어집니다."],
  },
  {
    id: "local-support",
    group: "region",
    name: "지자체 추가 지원금",
    target: "거주 지역별 취약계층·청년·가족",
    incomeCriteria: "지자체 조례와 공고 기준",
    supportType: "혼합",
    supportSummary: "서울, 경기 등 지역별로 긴급지원, 청년수당, 교통비, 돌봄 지원이 추가될 수 있습니다.",
    applicationChannel: "지자체 누리집 또는 주민센터",
    priority: "확인",
    sourceLabel: "확인 필요",
    updatedAt: "지역별 공고 확인 필요",
    notes: ["예산 소진과 공고 기간에 따라 신청 가능 여부가 빠르게 달라집니다."],
  },
];

export const GWB_AUDIENCE_RECOMMENDATIONS: AudienceRecommendation[] = [
  {
    id: "low-income-single",
    audience: "소득이 낮은 1인 가구",
    firstCheck: ["생계급여", "주거급여", "긴급복지지원"],
    reason: "소득인정액이 낮다면 생계·주거급여를 먼저 확인하고, 최근 위기 사유가 있으면 긴급복지도 함께 확인하세요.",
    ctaLabel: "수급자격 계산하기",
    ctaHref: "/tools/welfare-benefit-eligibility/",
  },
  {
    id: "young-renter",
    audience: "월세 사는 청년",
    firstCheck: ["청년월세지원", "주거급여", "청년미래적금"],
    reason: "주거비 부담이 큰 청년은 월세 지원과 자산형성 상품의 소득 기준을 나누어 비교하는 것이 좋습니다.",
    ctaLabel: "청년 지원 비교",
    ctaHref: "#youth-benefits",
  },
  {
    id: "single-parent-family",
    audience: "자녀 있는 한부모",
    firstCheck: ["한부모가족 지원", "교육급여", "문화누리카드"],
    reason: "한부모가족 지원은 기초생활보장과 별도 기준으로 확인할 수 있어 자녀 연령과 소득 기준을 함께 보세요.",
    ctaLabel: "가족 지원 확인",
    ctaHref: "#family-benefits",
  },
  {
    id: "disabled-household",
    audience: "중증장애인 가구",
    firstCheck: ["장애인연금", "의료급여", "에너지바우처"],
    reason: "장애인연금과 의료·에너지 지원은 생활비 부담을 직접 줄이는 핵심 제도입니다.",
    ctaLabel: "장애 지원 확인",
    ctaHref: "#family-benefits",
  },
  {
    id: "senior-alone",
    audience: "노인 단독 가구",
    firstCheck: ["기초연금", "생계급여", "의료급여"],
    reason: "기초연금 수급 여부와 별개로 소득인정액에 따라 생계·의료급여도 확인할 수 있습니다.",
    ctaLabel: "노후 지원 확인",
    ctaHref: "#family-benefits",
  },
];

export const GWB_APPLICATION_CHECKLIST: ApplicationChecklist[] = [
  { id: "id-card", label: "신분증", description: "주민등록증, 운전면허증 등 본인 확인 서류", requiredFor: ["공통"] },
  { id: "bankbook", label: "통장 사본", description: "급여·지원금 지급 계좌 확인용", requiredFor: ["현금성 급여", "일부 바우처"] },
  { id: "lease", label: "임대차계약서", description: "주거급여, 청년월세지원 등 주거비 지원 신청 시 필요", requiredFor: ["주거급여", "청년월세지원"] },
  { id: "family", label: "가족관계증명서", description: "가구원, 한부모, 다자녀, 조손 관계 확인", requiredFor: ["한부모", "가족 지원", "교육급여"] },
  { id: "income-asset", label: "소득·재산 확인 자료", description: "근로소득, 사업소득, 금융재산, 부채 확인", requiredFor: ["기초생활보장", "차상위", "청년 자산형성"] },
  { id: "crisis", label: "위기 사유 증빙", description: "실직, 질병, 폐업, 화재 등 긴급복지 신청 사유", requiredFor: ["긴급복지"] },
];

export const GWB_CHANGE_ITEMS = [
  { id: "median-income", title: "기준 중위소득 6.70% 인상", desc: `4인 가구 기준 중위소득이 ${won(FOUR.median2026)}에서 ${won(FOUR.median2027)}으로 올랐습니다.`, label: "공식", impact: "high" },
  { id: "livelihood-line", title: "생계급여 4인 월 최대 221만 원", desc: `4인 생계급여 기준이 월 ${won(FOUR_2026_LIVELIHOOD)}에서 ${won(FOUR.livelihood)}으로 올랐습니다. 2026년에 조금 넘어 떨어진 가구는 다시 확인하세요.`, label: "공식", impact: "high" },
  { id: "food-voucher", title: "농식품 바우처 평균 25% 인상", desc: "4인 가구 월 지원액이 10만 원에서 12만 5천 원으로 오르고 신청은 2026년 12월 21일에 시작했습니다.", label: "공식", impact: "medium" },
  { id: "youth-policy", title: "청년 지원 기준 변화", desc: "청년내일저축계좌 신규 인원이 3만 5천 명으로 늘고 청년월세 소득 기준은 완화될 예정입니다. 모집 일정은 공고를 확인하세요.", label: "확인 필요", impact: "medium" },
];

export const GWB_SOURCE_LINKS = [
  {
    source: "보건복지부",
    title: "2027년 기준 중위소득 보도자료",
    href: WELFARE_SOURCES.release.url,
    desc: "2027년 기준 중위소득과 기초생활보장 급여별 선정기준",
  },
  {
    source: "보건복지부",
    title: "2027년 생계·의료급여 선정기준 고시",
    href: WELFARE_SOURCES.notice2027.url,
    desc: "고시 제2026-157호, 2027년 1월 1일 시행",
  },
  {
    source: "보건복지부",
    title: "2027년 확정 예산",
    href: "https://m.korea.kr/briefing/pressReleaseView.do?newsId=156792116",
    desc: "청년내일저축계좌 인원, 청년 생계급여 분리 지급",
  },
  {
    source: "농림축산식품부",
    title: "2027년 농식품 바우처",
    href: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794677",
    desc: "지원금 인상과 신청 기간",
  },
  {
    source: "복지로",
    title: "복지서비스 통합 조회",
    href: "https://www.bokjiro.go.kr",
    desc: "복지급여 신청, 서비스 안내, 모의계산",
  },
  {
    source: "문화누리카드",
    title: "문화누리카드 공식 안내",
    href: "https://www.mnuri.kr",
    desc: "문화·여행·체육 바우처 신청과 사용처 안내",
  },
  {
    source: "에너지바우처",
    title: "에너지바우처 공식 안내",
    href: "https://www.energyv.or.kr",
    desc: "전기·가스·난방비 바우처 신청 기준",
  },
];

export const GWB_FAQ = [
  {
    question: "2027년 4인 가구 기준 중위소득은 얼마인가요?",
    answer: `2027년 4인 가구 기준 중위소득은 월 ${won(FOUR.median2027)}입니다. 2026년 ${won(FOUR.median2026)}에서 ${(FOUR.increaseRate * 100).toFixed(2)}% 올랐고 2027년 1월 1일부터 적용됩니다.`,
  },
  {
    question: "2026년에 탈락했는데 2027년에 다시 신청해도 되나요?",
    answer: `네. 선정기준이 올라 다시 신청할 수 있습니다. 4인 가구 생계급여 기준은 ${won(FOUR_2026_LIVELIHOOD)}에서 ${won(FOUR.livelihood)}으로 약 14만 원 올랐습니다. 소득인정액이 이 사이에 있던 가구라면 주민센터에서 다시 확인하세요.`,
  },
  {
    question: "생계급여와 주거급여를 동시에 받을 수 있나요?",
    answer: "가능할 수 있습니다. 다만 각 급여의 선정기준과 조사 항목이 다르며 실제 수급 여부는 소득인정액과 가구 상황을 기준으로 결정됩니다.",
  },
  {
    question: "기초생활수급자가 아니어도 받을 수 있는 지원금이 있나요?",
    answer: "네. 차상위계층 혜택, 한부모가족 지원, 청년월세지원, 문화누리카드, 긴급복지지원 등 별도 기준으로 확인할 수 있는 제도가 있습니다.",
  },
  {
    question: "청년 지원금은 부모 소득도 보나요?",
    answer: "제도마다 다릅니다. 청년미래적금, 청년월세지원, 청년내일저축계좌는 개인 소득과 가구 소득 기준이 각각 다르게 적용될 수 있어 신청 전 공식 공고를 확인해야 합니다.",
  },
  {
    question: "차상위계층과 기초생활수급자는 무엇이 다른가요?",
    answer: "기초생활수급자는 생계·의료·주거·교육급여 대상이 되는 저소득 가구이고, 차상위계층은 소득인정액이 중위 50% 이하지만 수급자가 아닌 가구로, 감면·바우처·의료비 경감 등 일부 지원을 받을 수 있습니다.",
  },
  {
    question: "정부지원금은 어디에서 신청하나요?",
    answer: "대부분 복지로, 정부24, 주소지 읍면동 주민센터에서 확인할 수 있습니다. 청년 자산형성 상품처럼 금융기관이나 전담 기관을 통해 신청하는 제도도 있습니다.",
  },
  {
    question: "지역별 추가 지원금은 어떻게 확인하나요?",
    answer: "거주 지자체 누리집, 복지로 지역서비스, 주민센터 상담으로 확인하는 것이 가장 정확합니다. 지역 지원은 예산 소진이나 공고 기간에 따라 빠르게 달라질 수 있습니다.",
  },
  {
    question: "수급 기준을 조금 넘으면 아무 지원도 못 받나요?",
    answer: "아닙니다. 기준을 조금 넘는 경우에도 차상위, 긴급복지, 지자체 지원, 청년·가족·장애 특화 지원을 확인해볼 수 있습니다.",
  },
];

export const GWB_RELATED_LINKS = [
  { href: "/reports/government-benefit-calendar-2027/", label: "2027 정부 지원금 신청 캘린더", desc: "대상별 신청 기간과 공식 접수처 확인" },
  { href: "/reports/near-poverty-tier-benefits-2026/", label: "2027 차상위계층 혜택 총정리", desc: "수급자가 아닌 저소득 가구의 감면·바우처" },
  { href: "/tools/welfare-benefit-eligibility/", label: "복지급여 수급 자격 계산기", desc: "가구원 수, 소득, 재산을 입력해 급여별 가능성을 간이 확인" },
  { href: "/tools/daycare-vs-kindergarten-cost/", label: "어린이집 vs 유치원 비용 계산기", desc: "자녀 양육비와 교육급여 맥락 연결" },
  { href: "/reports/daycare-kindergarten-cost-2026/", label: "2026 어린이집·유치원 비용 리포트", desc: "육아 가구 생활비 부담 분석" },
  { href: "/reports/newlywed-cost-2026/", label: "2026 신혼부부 생활비 리포트", desc: "가구 생활비와 주거비 맥락" },
  { href: "/tools/newlywed-rent-vs-buy/", label: "신혼부부 전월세 vs 매매 계산기", desc: "주거비 부담과 주거급여 맥락" },
  { href: "/tools/year-end-tax-refund-calculator/", label: "연말정산 환급금 계산기", desc: "소득·세금·지원금 흐름 연결" },
];

export const GWB_SEO_CONTENT = {
  introTitle: "2027 정부 복지지원금, 기준 중위소득부터 신청 서류까지",
  intro: [
    "정부 복지지원금은 제도마다 소득기준, 신청처, 지원 방식이 다릅니다. 생계급여처럼 현금으로 지급되는 제도도 있고, 문화누리카드나 에너지바우처처럼 사용처가 정해진 바우처도 있습니다. 이 리포트는 2027년에 먼저 확인할 복지제도 21개를 한 화면에서 비교하도록 정리했습니다.",
    `2027년 4인 가구 기준 중위소득은 월 ${won(FOUR.median2027)}입니다. 생계급여는 기준 중위소득 32%, 의료급여는 40%, 주거급여는 48%, 교육급여는 50% 이하 기준을 사용합니다. 같은 가구라도 생계급여는 어렵지만 주거급여나 교육급여는 확인할 수 있는 경우가 있습니다.`,
    "기초생활수급자가 아니어도 확인할 수 있는 지원은 많습니다. 차상위계층 혜택, 한부모가족 지원, 청년월세지원, 청년미래적금, 국민취업지원제도, 문화누리카드, 긴급복지지원처럼 별도 기준으로 신청 가능한 제도가 있습니다.",
    "지원금 신청에서 중요한 것은 신청처와 서류입니다. 대부분의 복지급여는 복지로 또는 주민센터에서 확인할 수 있지만 청년 자산형성 상품은 금융기관, 취업지원 제도는 고용센터를 통해 신청하는 경우가 있습니다. 임대차계약서, 통장 사본, 가족관계증명서, 소득·재산 확인 자료를 미리 준비하면 상담이 빨라집니다.",
    "이 리포트는 2027년 고시 금액과 제도별 공고를 바탕으로 작성한 참고 자료입니다. 실제 수급 여부와 지원금액은 소득·재산 조사, 가구 특성, 지자체 예산, 신청 시점에 따라 달라질 수 있습니다. 본인 가구 기준으로 먼저 확인하려면 복지급여 수급 자격 계산기를 함께 사용하세요.",
    `2027년에는 1인부터 7인 가구까지 기준 중위소득이 똑같이 약 6.70% 올랐습니다. 1인 가구는 ${won(GWB_MEDIAN_INCOME_ROWS[0].median2026)}에서 ${won(GWB_MEDIAN_INCOME_ROWS[0].median2027)}으로, 4인 가구는 ${won(FOUR.median2026)}에서 ${won(FOUR.median2027)}으로 바뀝니다. 소득이 그대로라면 2026년에 기준을 조금 넘던 가구가 2027년에는 대상이 될 수 있습니다.`,
  ],
  inputPoints: [
    "2027년 기준 중위소득과 생계·의료·주거·교육급여 선정기준을 확인할 수 있습니다.",
    "청년·한부모·장애인·노인·바우처 지원을 한 페이지에서 비교할 수 있습니다.",
    "신청 전 준비해야 할 공통 서류와 수급 탈락 시 대체 지원을 확인할 수 있습니다.",
  ],
  criteria: [
    "기준 중위소득과 기초생활보장 선정기준은 2027년 1월 1일 시행 고시 금액을 사용합니다.",
    "2027년 금액이 발표되지 않은 제도는 2026년 금액으로 표시했으며 공식 공고 확인이 필요합니다.",
    "예상 혜택과 우선순위는 이해를 돕기 위한 참고 정보입니다.",
    "실제 신청과 최종 판정은 복지로, 정부24, 주민센터, 전담기관에서 확인해야 합니다.",
  ],
};
