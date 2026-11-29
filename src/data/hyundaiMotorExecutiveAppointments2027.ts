export const meta = {
  slug: "hyundai-motor-executive-appointments-2027",
  title: "현대차그룹 임원인사 2027 | 모비스·트랜시스·SDV 조직 변화",
  description: "현대차그룹 11월 26일 사장단 인사에서 공개된 계열사 4곳의 대표 인사와 국내생산·안전 보직, SDV·전동화 과제를 비교합니다.",
  ogImage: "/og/reports/hyundai-motor-executive-appointments-2027.png",
  checkedAt: "2026-11-26",
};

export const sources = {
  leadership: { title: "현대자동차그룹 2026년 대표이사·사장단 인사", url: "https://www.hyundai.com/worldwide/en/newsroom/detail/0000001310", kind: "official", publishedAt: "2026-11-26" },
  followUp: { title: "연합뉴스 사장단 인사 및 후속 일정 보도", url: "https://www.yna.co.kr/view/AKR20261126062800003", kind: "reference", publishedAt: "2026-11-26" },
  hyundai: { title: "현대자동차 이사회 현황", url: "https://www.hyundai.com/worldwide/en/company/ir/management-information/governance", kind: "official" },
  kia: { title: "기아 기업정보·대표이사 현황", url: "https://worldwide.kia.com/ko/company/investor-relations/corporate-information", kind: "official" },
  autoever: { title: "현대오토에버 이사회 현황", url: "https://www.hyundai-autoever.com/kor/ir/management-information/board-of-directors/contents.do?cntnSeq=185", kind: "official" },
  strategy: { title: "현대차그룹 새만금 AI 밸리 투자 발표", url: "https://www.hyundaimotorgroup.com/ko/news/hyundai-motor-group-ai-data-center-saemangeum-investment", kind: "official", publishedAt: "2026-10-30" },
} as const;

export const entities = {
  mobis: "현대모비스", transys: "현대트랜시스", engineering: "현대엔지니어링",
  kefico: "현대케피코", hyundai: "현대자동차", kia: "기아",
  autoever: "현대오토에버", "42dot": "42dot",
} as const;
type EntityId = keyof typeof entities;
type SourceId = keyof typeof sources;
type Appointment = {
  id: string;
  entity: EntityId;
  person: string;
  previousEntity: EntityId;
  previousRole: string;
  role: string;
  kind: "representativeDirector" | "operatingRole";
  stage: "reported" | "officiallyAnnounced" | "confirmed";
  effectiveAt?: string;
  focus: string;
  detail: string;
};

export const announcement = { id: "leadership-2026-11-26", season: 2027, kind: "leadership", source: "leadership", publishedAt: sources.leadership.publishedAt } as const;
const announced = "officiallyAnnounced";
export const appointments: Appointment[] = [
  { id: "baek", entity: "mobis", person: "백철승", previousEntity: "transys", previousRole: "대표이사 부사장", role: "대표이사 사장", kind: "representativeDirector", stage: announced, focus: "수익성·전동화·전장", detail: "현대트랜시스에서의 운영 개선 경험을 바탕으로 수익성과 사업 구성을 개선하고 전동화·전장 경쟁력을 강화하는 과제를 맡습니다." },
  { id: "park", entity: "transys", person: "박찬영", previousEntity: "hyundai", previousRole: "구매본부장", role: "대표이사 부사장", kind: "representativeDirector", stage: announced, focus: "전동화 조달·공급망", detail: "전동화 부품 조달과 현지화 경험을 파워트레인·전동화·시트 사업의 생산 및 원가 경쟁력 강화에 연결합니다." },
  { id: "na", entity: "engineering", person: "나태준", previousEntity: "engineering", previousRole: "건축사업본부장", role: "대표이사 부사장", kind: "representativeDirector", stage: announced, focus: "첨단산업 건설·프로젝트 관리", detail: "전기차·배터리 공장과 데이터센터 등 첨단산업 시설 건설을 확대하고 프로젝트 위험을 관리하는 과제를 맡습니다." },
  { id: "yoo", entity: "kefico", person: "유지한", previousEntity: "hyundai", previousRole: "SDV플랫폼담당", role: "대표이사 부사장", kind: "representativeDirector", stage: announced, focus: "차량 제어·전동화·SDV", detail: "차량 제어와 소프트웨어 중심 자동차(SDV) 개발 경험을 바탕으로 차세대 제품과 전동화 전략을 뒷받침합니다. SDV에는 차량 소프트웨어 구조, 제어, 업데이트가 포함됩니다." },
  { id: "oh", entity: "hyundai", person: "오준동", previousEntity: "kefico", previousRole: "대표이사 부사장", role: "국내생산담당 겸 최고안전보건책임자(CSO)", kind: "operatingRole", stage: announced, focus: "유연생산·제조 데이터·품질·안전", detail: "국내 공장에서 유연 생산체계와 데이터 기반 제조·품질 경쟁력을 높이고 안전을 담당하는 보직입니다." },
];

export const representatives = appointments.filter(({ kind }) => kind === "representativeDirector");
export const operations = appointments.filter(({ kind }) => kind === "operatingRole");
export const representativeCount = new Set(representatives.map(({ entity }) => entity)).size;
export const statusLabels: Record<Appointment["stage"], string> = { reported: "보도 확인", officiallyAnnounced: "그룹 공식 발표", confirmed: "법인 선임·보임 확인" };

type FollowUp = { entity: EntityId; role?: string; source?: SourceId; officers: string; organization: string };
const pending = "공식 발표 확인 중";
export const planned = "2026년 12월 중순 예정으로 보도";
export const followUps: FollowUp[] = [
  { entity: "hyundai", role: "호세 무뇨스 사장·최영일 부사장 등 대표이사 현황", source: "hyundai", officers: pending, organization: pending },
  { entity: "kia", role: "송호성 사장·송민수 부사장 대표이사 현황", source: "kia", officers: pending, organization: pending },
  { entity: "autoever", role: "류석문 대표이사 현황", source: "autoever", officers: pending, organization: pending },
  { entity: "mobis", officers: pending, organization: pending },
  { entity: "42dot", officers: pending, organization: pending },
];

const personAt = (entity: EntityId) => appointments.find((item) => item.entity === entity)?.person;
export const faq = [
  { question: "현대차그룹 2027 시즌 사장단 인사는 언제 발표됐나요?", answer: announcement.publishedAt + "에 발표했습니다. 2027은 이 리포트의 인사 시즌 표기입니다." },
  { question: "현대모비스 신임 대표로 누가 발표됐나요?", answer: "현대트랜시스 대표이사였던 " + personAt("mobis") + "이 현대모비스 대표이사 사장으로 승진 보임됐습니다." },
  { question: "현대트랜시스와 현대엔지니어링 대표 인사는 누구인가요?", answer: "현대트랜시스는 " + personAt("transys") + ", 현대엔지니어링은 " + personAt("engineering") + "입니다." },
  { question: "현대케피코 인사는 SDV와 어떤 관련이 있나요?", answer: personAt("kefico") + "은 현대자동차 SDV플랫폼을 담당했습니다. 그룹 발표는 차량 제어와 전동화 제품의 경쟁력 강화를 과제로 제시했습니다." },
  { question: "현대자동차의 국내생산·안전 보직은 어떻게 바뀌나요?", answer: personAt("hyundai") + "이 국내생산담당 겸 최고안전보건책임자로 발표됐습니다. 대표이사 현황은 현대자동차 이사회 자료에서 별도로 확인할 수 있습니다." },
  { question: "기아와 현대오토에버의 후속 인사는 발표됐나요?", answer: meta.checkedAt + " 기준 두 회사의 후속 정기 임원인사와 조직개편 공식 발표를 확인 중입니다." },
];

export function validateHyundaiAppointments() {
  const ids = [announcement.id, ...appointments.map(({ id }) => id)];
  if (new Set(ids).size !== ids.length) throw new Error("Duplicate Hyundai appointment ID");
  if (representativeCount !== 4 || representatives.length !== 4 || operations.length !== 1) {
    throw new Error("Unexpected Hyundai leadership announcement coverage");
  }
  for (const item of appointments) {
    if (!entities[item.entity] || !entities[item.previousEntity]) throw new Error("Unknown Hyundai legal entity: " + item.id);
  }
  for (const item of followUps) {
    if (!entities[item.entity] || (item.source && !sources[item.source])) throw new Error("Invalid follow-up reference");
  }
}
