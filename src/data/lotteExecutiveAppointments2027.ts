export const meta = {
  slug: "lotte-executive-appointments-2027",
  title: "롯데 임원인사 2027 | 신유열 사장 승진·신임 임원 86명",
  description: "롯데 2027년도 정기 임원인사의 153명 승진, 신임 임원 86명, 신유열 사장과 경영전략실, 계열사·사업부 인사를 정리합니다.",
  ogImage: "/og/reports/lotte-executive-appointments-2027.png",
  asOf: "2026-11-29",
};
export const hubPath = "/reports/major-groups-executive-appointments-2027/#group-lotte";
export const sources = {
  general: { title: "연합뉴스 · 롯데 정기 임원인사", url: "https://www.yna.co.kr/view/AKR20261116105751030" },
  metrics: { title: "뉴시스 · 신임 임원과 발탁 승진", url: "https://nwww.newsis.com/view/NISX20261116_0003870254" },
  roster: { title: "뉴시스 · 롯데그룹 공개 인사 명단", url: "https://www.newsis.com/view/NISX20261116_0003869939" },
};
export const announcement = { date: "2026-11-16", season: 2027, scope: "롯데지주 포함 30개사", source: sources.general };
export const metrics = { companies: 30, promotions: 153, newExecutives: 86, fortiesShare: 44, specialPromotions: 19 };
const entities = {
  holdings: "롯데지주", biologics: "롯데바이오로직스", food: "롯데웰푸드", capital: "롯데캐피탈",
  home: "롯데홈쇼핑", logistics: "롯데글로벌로지스", hotel: "호텔롯데",
  materials: "롯데에너지머티리얼즈", shopping: "롯데쇼핑", chemical: "롯데케미칼",
};
const units = {
  preparedFood: { entity: "food", name: "푸드사업부" },
  supermarket: { entity: "shopping", name: "슈퍼사업부" },
  dutyFree: { entity: "hotel", name: "롯데면세점" },
  advancedMaterials: { entity: "chemical", name: "첨단소재사업" },
  strategy: { entity: "holdings", name: "경영전략실" },
} as const satisfies Record<string, { entity: keyof typeof entities; name: string }>;
const people = {
  shin: "신유열", seo: "서정호", choo: "추광식", parkJ: "박재홍", kwon: "권순근", parkD: "박두환",
  hwang: "황민재", heo: "허진성", shinJ: "신주백", kim: "김동하", joo: "주우현",
};
type Event = {
  id: string; person: keyof typeof people; entity: keyof typeof entities; unit?: keyof typeof units;
  type: string; role: string; status: "보도 확인" | "내정" | "공식 확인"; effectiveAt?: string;
  source: keyof typeof sources;
};
const events: Event[] = [
  { id: "shin-promotion", person: "shin", entity: "holdings", type: "승진", role: "사장", status: "보도 확인", source: "general" },
  { id: "shin-strategy", person: "shin", entity: "holdings", unit: "strategy", type: "보직", role: "경영전략실 총괄", status: "보도 확인", source: "general" },
  { id: "shin-bio", person: "shin", entity: "biologics", type: "겸직", role: "대표이사", status: "보도 확인", source: "roster" },
  { id: "seo", person: "seo", entity: "food", type: "승진", role: "대표이사 사장", status: "보도 확인", source: "roster" },
  { id: "choo", person: "choo", entity: "capital", type: "승진", role: "대표이사 사장", status: "보도 확인", source: "roster" },
  { id: "park-j", person: "parkJ", entity: "home", type: "법인 대표", role: "대표이사 전무", status: "내정", source: "roster" },
  { id: "kwon", person: "kwon", entity: "logistics", type: "법인 대표", role: "대표이사 전무", status: "내정", source: "roster" },
  { id: "park-d", person: "parkD", entity: "hotel", type: "법인 대표", role: "대표이사 사장", status: "내정", source: "roster" },
  { id: "hwang", person: "hwang", entity: "materials", type: "법인 대표", role: "대표이사 부사장", status: "내정", source: "roster" },
  { id: "heo", person: "heo", entity: "food", unit: "preparedFood", type: "사업부 대표", role: "전무", status: "내정", source: "roster" },
  { id: "shin-j", person: "shinJ", entity: "shopping", unit: "supermarket", type: "사업부 대표", role: "전무", status: "내정", source: "roster" },
  { id: "kim", person: "kim", entity: "hotel", unit: "dutyFree", type: "사업 단위 대표·승진", role: "부사장", status: "보도 확인", source: "roster" },
  { id: "joo", person: "joo", entity: "chemical", unit: "advancedMaterials", type: "사업 단위 대표·승진", role: "부사장", status: "보도 확인", source: "roster" },
];
export function leadershipRows() {
  const ids = new Set(events.map(({ id }) => id));
  const { companies, promotions, newExecutives, specialPromotions, fortiesShare } = metrics;
  if (ids.size !== events.length || [companies, promotions, newExecutives, specialPromotions].some((n) => !Number.isInteger(n) || n < 0)
      || newExecutives > promotions || specialPromotions > promotions || !Number.isFinite(fortiesShare) || fortiesShare < 0 || fortiesShare > 100) {
    throw new Error("롯데 인사 지표 또는 인사 ID를 확인하세요.");
  }
  return events.map((event) => {
    const unit = event.unit && units[event.unit];
    if (!people[event.person] || !entities[event.entity] || !sources[event.source] || (event.unit && (!unit || unit.entity !== event.entity))) {
      throw new Error(`롯데 임원인사 참조 오류: ${event.id}`);
    }
    return { ...event, personName: people[event.person], entityName: entities[event.entity], unitName: unit ? unit.name : undefined };
  });
}
export const related = [
  { href: "/reports/group-ownership-hub-2026/#lotte", label: "롯데그룹 지분구조" },
  { href: "/reports/large-company-salary-growth-by-years-2026/", label: "대기업 연차별 연봉 성장 비교" },
  { href: "/tools/ai-automation-hourly-roi/", label: "AI 자동화 절감 시간 계산기" },
];
export const faq = [
  { question: "롯데 2027년 정기 임원인사는 언제 발표됐나요?", answer: "2026년 11월 16일 발표됐습니다." },
  { question: "롯데 임원 승진자는 몇 명인가요?", answer: `롯데지주를 포함한 ${metrics.companies}개사에서 신임 임원 ${metrics.newExecutives}명을 포함해 총 ${metrics.promotions}명이 승진한 것으로 보도됐습니다.` },
  { question: "신임 임원 중 40대 비중은 얼마인가요?", answer: `보도된 ${metrics.fortiesShare}%의 분모는 신임 임원 ${metrics.newExecutives}명입니다.` },
  { question: "발탁 승진은 몇 명인가요?", answer: `${metrics.specialPromotions}명으로 보도됐습니다. 다른 승진 항목과의 중복 범위는 확인 중입니다.` },
  { question: "신유열 사장은 어떤 역할을 맡나요?", answer: "사장 승진과 경영전략실 총괄이 보도됐으며 공개 인사 명단에 롯데바이오로직스 대표이사 겸직이 기재됐습니다." },
  { question: "롯데쇼핑 마트와 슈퍼는 어떻게 달라지나요?", answer: "기존 통합 대표 체제에서 마트와 슈퍼를 별도 대표가 담당하는 방식으로 바뀐다고 보도됐습니다." },
  { question: "대표이사 인사가 발표된 곳은 어디인가요?", answer: "호텔롯데·롯데홈쇼핑·롯데글로벌로지스·롯데에너지머티리얼즈의 대표이사 내정이 공개 명단에 실렸습니다. 법인과 사업부별 상태는 본문 표에서 확인할 수 있습니다." },
  { question: "경영전략실의 역할은 무엇인가요?", answer: "중장기 그룹 전략과 사업 구성 조정, 신사업·글로벌 사업과 AI 전환을 담당하는 것으로 보도됐습니다." },
  { question: "대표이사 교체 규모는 전년과 비교할 수 있나요?", answer: "법인 범위와 사업부 포함 여부, 내정과 선임 확정의 기준이 같은지 확인 중입니다." },
];
