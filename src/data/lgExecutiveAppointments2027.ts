export const meta = {
  slug: "lg-executive-appointments-2027",
  title: "LG 임원인사 2027 | LG전자·CNS·엔솔·화학 승진 비교",
  description: "LG전자·LG CNS·LG에너지솔루션·LG화학 등 LG 주요 법인의 2027년 임원인사, 주요 보직과 조직개편을 비교합니다.",
  ogImage: "/og/reports/lg-executive-appointments-2027.png",
  publishedAt: "2026-11-19",
  checkedAt: "2026-11-26",
};

export const sources = {
  electronics: { label: "LG전자 2027년도 인사·조직개편", url: "https://www.lg.co.kr/media/release/30800" },
  previous: { label: "LG전자 2026년도 인사·조직개편", url: "https://www.lge.co.kr/story/newsroom/234451" },
  cns: { label: "LG CNS 정기 임원인사", url: "https://www.lg.co.kr/media/release/30811" },
  energy: { label: "LG에너지솔루션 정기 임원인사", url: "https://www.lg.co.kr/media/release/30807" },
  chem: { label: "LG화학 정기 임원인사", url: "https://www.lg.co.kr/media/release/30810" },
  holding: { label: "㈜LG·LG경영개발원 인사", url: "https://www.lg.co.kr/media/release/30803" },
  display: { label: "LG디스플레이 정기 임원인사", url: "https://www.lg.co.kr/media/release/30808" },
};

type SourceId = keyof typeof sources;
type Count = { label: string; value: number; kind: "promotion" | "appointment" | "transfer" | "hire" | "movement" };
type Company = { id: string; name: string; focus: string; source: SourceId; counts: Count[]; total?: { value: number; label: string; includes: number[] } };
const count = (label: string, value: number, kind: Count["kind"] = "promotion"): Count => ({ label, value, kind });

export const companies: Company[] = [
  { id: "electronics", name: "LG전자", focus: "로봇·데이터센터 냉각", source: "electronics", counts: [count("사장 승진", 2), count("부사장 승진", 3), count("전무 승진", 10), count("상무", 29, "appointment")], total: { value: 44, label: "승진인사", includes: [0, 1, 2, 3] } },
  { id: "cns", name: "LG CNS", focus: "기업 AI 전환·금융·공공", source: "cns", counts: [count("부사장 승진", 1), count("전무 승진", 2), count("상무 신규 선임", 9, "appointment"), count("계열사 전입", 1, "transfer"), count("외부 영입", 1, "hire")] },
  { id: "energy", name: "LG에너지솔루션", focus: "차세대 전지·품질", source: "energy", counts: [count("부사장 승진", 1), count("전무 승진", 4), count("상무 신규 선임", 6, "appointment")], total: { value: 11, label: "신규 선임 포함", includes: [0, 1, 2] } },
  { id: "chem", name: "LG화학", focus: "고부가 소재·미래 R&D", source: "chem", counts: [count("부사장 승진", 2), count("전무 승진", 2), count("상무 신규 선임", 9, "appointment"), count("수석연구위원(상무) 신규 선임", 1, "appointment")], total: { value: 14, label: "수석연구위원 1명 포함", includes: [0, 1, 2, 3] } },
  { id: "holding", name: "㈜LG", focus: "지주회사 인사", source: "holding", counts: [count("전무 승진", 1), count("이동", 4, "movement")] },
  { id: "institute", name: "LG경영개발원", focus: "내부통제·AI 연구", source: "holding", counts: [count("부사장 승진", 1), count("전무 승진", 1), count("수석연구위원(상무) 선임", 2, "appointment"), count("이동", 3, "movement")] },
];
export const [electronics, cns, energy, chem, holding, institute] = companies;
export const promotionCount = (company: Company) => company.counts.filter(({ kind }) => kind === "promotion").reduce((total, { value }) => total + value, 0);
export const companySummary = (company: Company) => {
  if (company.total) return company.total.value + "명 · " + company.total.label;
  const appointed = company.counts.filter(({ kind }) => kind === "appointment").reduce((total, { value }) => total + value, 0);
  return "승진 " + promotionCount(company) + "명" + (appointed ? " · 신규 선임 " + appointed + "명" : "");
};

export const comparison = { prior: 33, current: electronics.total!.value, separatelyPublished: 34, indiaIncluded: 2 };
export const increase = comparison.current - comparison.prior;
export const rate = (100 * increase / comparison.prior).toFixed(1);
export const effective = { personnel: "2027-01-01", organization: "2026-12-01" };

type Role = { id: string; person: string; entityId: string; previous?: string; role: string; status: string; effectiveAt?: string; source: SourceId };
export const roles: Role[] = [
  { id: "ryu", person: "류재철", entityId: "electronics", role: "대표이사", status: "발표 당시 재임", source: "electronics" },
  { id: "baek", person: "백승태", entityId: "electronics", previous: "HS사업본부장", role: "HS사업본부장 사장", status: "사장 승진", effectiveAt: effective.personnel, source: "electronics" },
  { id: "lee", person: "이상우", entityId: "electronics", previous: "㈜LG 경영전략부문장", role: "MS사업본부장 겸 디스플레이사업부장 사장", status: "이동·사장 승진", effectiveAt: effective.personnel, source: "electronics" },
  { id: "bae", person: "배민", entityId: "cns", role: "디지털비즈니스사업부장", status: "부사장 승진", source: "cns" },
  { id: "kim-cns", person: "김지욱", entityId: "cns", role: "금융/공공사업부장", status: "전무 승진", source: "cns" },
  { id: "shim", person: "심규석", entityId: "chem", previous: "CTO", role: "첨단소재사업본부장", status: "보직 발표", source: "chem" },
  { id: "kim-chem", person: "김무용", entityId: "chem", previous: "팜한농 대표이사", role: "생명과학사업본부장", status: "부사장 승진·보직 발표", source: "chem" },
  { id: "choi", person: "최학용", entityId: "farmhannong", role: "팜한농 CEO", status: "CEO 선임 발표", source: "chem" },
  { id: "ha-head", person: "하범종", entityId: "institute", previous: "㈜LG 경영지원부문장", role: "원장 겸 정도경영TFT장", status: "원장 선임 발표", source: "holding" },
  { id: "ha-ceo", person: "하범종", entityId: "institute", role: "대표이사", status: "내정 · 주주총회와 이사회 절차 예정", source: "holding" },
  { id: "kim-ai", person: "김이른", entityId: "institute", role: "LG AI연구원 EXAONE Lab장", status: "수석연구위원 선임", source: "holding" },
  { id: "kang-ai", person: "강병준", entityId: "institute", role: "LG AI연구원 Physical Intelligence Lab 소속", status: "수석연구위원 선임", source: "holding" },
];
export const entityNames = new Map([...companies.map(({ id, name }) => [id, name] as const), ["farmhannong", "팜한농"] as const]);
export const faq = [
  { question: "LG전자 2027년도 임원 승진자는 몇 명인가요?", answer: "LG전자 발표 기준 사장 2명, 부사장 3명, 전무 10명, 상무 29명으로 총 " + comparison.current + "명입니다." },
  { question: "LG전자 임원 승진은 전년보다 얼마나 늘었나요?", answer: "2027년도 발표가 인용한 직전 " + comparison.prior + "명과 비교하면 " + increase + "명(" + rate + "%) 증가했습니다. 2026년도 발표의 " + comparison.separatelyPublished + "명에는 인도LG전자 2명이 포함돼 있습니다. 두 수치가 다른 이유는 확인 중입니다." },
  { question: "LG전자 사장 승진자는 누구인가요?", answer: "백승태 HS사업본부장과 이상우 MS사업본부장 겸 디스플레이사업부장입니다." },
  { question: "LG CNS는 몇 명을 승진시켰나요?", answer: "부사장·전무 승진 " + promotionCount(cns) + "명과 상무 신규 선임 9명을 발표했습니다. 계열사 전입과 외부 영입은 각각 1명입니다." },
  { question: "LG에너지솔루션과 LG화학은 몇 명인가요?", answer: "각 법인 발표 기준 LG에너지솔루션 " + energy.total!.value + "명, LG화학 " + chem.total!.value + "명입니다. 각 합계에 신규 선임이 포함됩니다." },
  { question: "로봇과 AI 데이터센터 관련 변화는 무엇인가요?", answer: "LG전자는 로보틱스와 데이터센터 냉각 사업의 역량을 강화합니다. LG CNS는 기업 AI 전환 인사를, LG경영개발원은 LG AI연구원 수석연구위원 선임을 발표했습니다." },
  { question: "LG전자 조직개편과 임원인사는 언제 적용되나요?", answer: "조직개편은 " + effective.organization + ", 임원인사는 " + effective.personnel + "에 적용됩니다." },
  { question: "어느 법인의 대표이사 인사가 발표됐나요?", answer: "LG전자 발표에는 류재철 대표이사가 재임 중인 것으로 기재됐습니다. LG경영개발원 하범종 대표이사는 내정 단계이며 LG화학은 팜한농 최학용 CEO 선임을 발표했습니다." },
];

export function validateLgAppointments() {
  const ids = [...companies.map(({ id }) => id), ...roles.map(({ id }) => id)];
  if (new Set(ids).size !== ids.length) throw new Error("Duplicate LG appointment data ID");
  for (const company of companies) {
    if (!sources[company.source] || company.counts.some(({ value }) => !Number.isInteger(value) || value < 0)) throw new Error("Invalid LG counts: " + company.id);
    const total = company.total;
    if (total && (new Set(total.includes).size !== total.includes.length ||
      total.includes.reduce((sum, index) => sum + (company.counts[index]?.value ?? NaN), 0) !== total.value)) {
      throw new Error("Inconsistent LG published total: " + company.id);
    }
  }
  for (const role of roles) {
    if (!sources[role.source] || !entityNames.has(role.entityId)) throw new Error("Invalid LG role reference: " + role.id);
  }
}
