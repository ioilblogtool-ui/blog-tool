export const skAppointmentsMeta = {
  slug: "sk-executive-appointments-2027",
  title: "SK 임원인사 2027 | CEO·사장단·AI·에너지 조직 변화",
  description: "SK㈜ 대표이사 유임, SK이노베이션·SK에너지 대표이사 내정, 동남아 총괄 신설과 SK하이닉스·SK텔레콤의 후속 인사 확인 현황을 정리합니다.",
  asOf: "2026-11-26",
  ogImage: "/og/reports/sk-executive-appointments-2027.png",
};

export const hubPath = "/reports/major-groups-executive-appointments-2027/";
export const sources = {
  group: { title: "SK그룹 2027년 사장단 인사", url: "https://sk.com/ko/media/news_view.jsp?idx=1779&pageNo=1", publishedAt: "2026-10-30" },
  innovation: { title: "SK이노베이션 CEO 및 CIC 사장단 인사", url: "https://askinno.com/archives/172520", publishedAt: "2026-10-30" },
  hynixPrior: { title: "SK하이닉스 2026년도 조직개편·임원인사", url: "https://news.skhynix.co.kr/executive-personnel-and-organizational-reorganization-2026/" },
  hynixAgm: { title: "SK하이닉스 제78기 정기주주총회", url: "https://news.skhynix.co.kr/78th-annual-general-meeting/" },
  telecomPrior: { title: "SK텔레콤 2026년도 조직개편", url: "https://news.sktelecom.com/216688" },
};

const people = {
  jang: "장용호", kimSun: "김선혁", chung: "정승일", kang: "강동수", kimWon: "김원기",
  yoon: "윤병석", song: "송경열", kwon: "권영수", choo: "추형욱",
};

const entities = {
  sk: "SK㈜", innovation: "SK이노베이션", energy: "SK에너지", geocentric: "SK지오센트릭",
  discovery: "SK디스커버리", gas: "SK가스", supex: "수펙스추구협의회", southeastAsia: "동남아 총괄",
  hynix: "SK하이닉스", telecom: "SK텔레콤",
};

type EntityId = keyof typeof entities;
type PersonId = keyof typeof people;
type SourceId = keyof typeof sources;
type Representative = {
  status: "유임" | "내정" | "확정";
  title: string;
  effectiveAt?: string;
  source: SourceId;
};
type Leadership = {
  entity: EntityId;
  person: PersonId;
  previousRole?: string;
  role?: { status: "승진" | "보임" | "겸직"; title: string; effectiveAt?: string; source: SourceId };
  representative?: Representative;
};

const appointments: Leadership[] = [
  { entity: "sk", person: "jang", representative: { status: "유임", title: "대표이사", source: "group" } },
  { entity: "sk", person: "kimSun", previousRole: "SKC 전략부문장", role: { status: "승진", title: "SK㈜ 담당 사장", source: "group" } },
  { entity: "innovation", person: "chung", previousRole: "SK㈜ 미래성장 담당 사장", role: { status: "보임", title: "총괄사장", effectiveAt: "2026-11-01", source: "innovation" }, representative: { status: "내정", title: "CEO", source: "group" } },
  { entity: "innovation", person: "kang", previousRole: "SK㈜ 담당 사장 겸 PM부문장", role: { status: "보임", title: "SK이노베이션 사장", effectiveAt: "2026-11-01", source: "innovation" }, representative: { status: "내정", title: "각자대표이사", source: "group" } },
  { entity: "energy", person: "kang", previousRole: "SK㈜ 담당 사장 겸 PM부문장", role: { status: "겸직", title: "SK에너지 사장", effectiveAt: "2026-11-01", source: "innovation" }, representative: { status: "내정", title: "대표이사", source: "group" } },
  { entity: "geocentric", person: "kimWon", previousRole: "SK엔무브 CIC 사장", role: { status: "겸직", title: "SK지오센트릭 사장", source: "innovation" } },
  { entity: "discovery", person: "yoon", previousRole: "SK가스 사장", representative: { status: "내정", title: "대표이사", source: "group" } },
  { entity: "gas", person: "song", previousRole: "SK가스 전략본부장", role: { status: "승진", title: "SK가스 사장", source: "group" }, representative: { status: "내정", title: "대표이사", source: "group" } },
  { entity: "supex", person: "kwon", previousRole: "SK이노베이션 전략본부장", role: { status: "승진", title: "수펙스추구협의회 담당 사장", source: "group" } },
  { entity: "southeastAsia", person: "choo", role: { status: "보임", title: "신설 동남아 총괄", source: "group" } },
];

type FollowUp =
  | { state: "checking" }
  | { state: "confirmed"; season: 2027; source: SourceId; summary: string };

export const followUpLabels = { officers: "정기 임원인사", organization: "조직개편" } as const;
type FollowUpKind = keyof typeof followUpLabels;
const affiliates: {
  entity: "hynix" | "telecom";
  current: Record<FollowUpKind, FollowUp>;
  background: string;
  backgroundSources: SourceId[];
}[] = [
  {
    entity: "hynix",
    current: { officers: { state: "checking" }, organization: { state: "checking" } },
    background: "2026년 정기주주총회 자료에 곽노정 대표이사가 확인됩니다. 2026년도 조직개편에서는 HBM 전담 조직과 글로벌 AI 연구·인프라 역량을 강화했습니다.",
    backgroundSources: ["hynixAgm", "hynixPrior"],
  },
  {
    entity: "telecom",
    current: { officers: { state: "checking" }, organization: { state: "checking" } },
    background: "2026년도 조직개편에서 정재헌 CEO와 이동통신(MNO)·AI 양대 사내독립기업(CIC) 체계가 발표됐습니다.",
    backgroundSources: ["telecomPrior"],
  },
];

export function buildLeadershipRows() {
  return appointments.map((entry) => ({
    ...entry, entityName: entities[entry.entity], name: people[entry.person],
  }));
}

export function buildFollowUpCards() {
  return affiliates.map((affiliate) => ({
    name: entities[affiliate.entity],
    current: Object.entries(affiliate.current).map(([kind, status]) => ({
      label: followUpLabels[kind as FollowUpKind], status,
    })),
    background: affiliate.background,
    backgroundSources: affiliate.backgroundSources.map((id) => sources[id]),
  }));
}

export function validateSkData() {
  const keys = appointments.map(({ entity, person }) => `${entity}/${person}`);
  if (new Set(keys).size !== keys.length || new Set(affiliates.map(({ entity }) => entity)).size !== affiliates.length) {
    throw new Error("SK 인사 데이터에 중복된 법인·인물 또는 멤버사가 있습니다.");
  }
  for (const { entity, person, role, representative } of appointments) {
    if (!entities[entity] || !people[person] || (!role && !representative) ||
        (role && !sources[role.source]) || (representative && !sources[representative.source])) {
      throw new Error("SK 인사 발표의 법인, 인물 또는 출처를 확인하세요.");
    }
  }
  for (const { current, backgroundSources } of affiliates) {
    if (backgroundSources.some((source) => !sources[source]) ||
        Object.values(current).some((item) => item.state === "confirmed" && (item.season !== 2027 || !sources[item.source]))) {
      throw new Error("SK 멤버사 후속 인사의 시즌 또는 출처를 확인하세요.");
    }
  }
}

export const related = [
  { href: "/reports/sk-group-ownership-2026/", label: "SK그룹 지분구조" },
  { href: "/reports/sk-hynix-bonus-2027/", label: "SK하이닉스 성과급 2027" },
  { href: "/reports/samsung-vs-skhynix-earnings-bonus-2026/", label: "삼성전자·SK하이닉스 실적과 성과급" },
  { href: "/reports/ai-capex-slowdown-korea-semiconductor-2026/", label: "AI 설비투자와 한국 반도체" },
  { href: "/tools/ai-automation-hourly-roi/", label: "AI 자동화 절감 시간 계산기" },
];

export const faq = [
  { question: "SK 2027 사장단 인사는 언제 발표됐나요?", answer: "2026년 10월 30일입니다. 멤버사별 정기 임원인사와 조직개편은 각 회사의 공식 자료가 확인되면 갱신합니다." },
  { question: "SK㈜ 대표이사는 바뀌었나요?", answer: "장용호 대표이사는 유임됐고 김선혁 SKC 전략부문장은 SK㈜ 담당 사장으로 승진했습니다." },
  { question: "SK이노베이션 신임 CEO는 누구인가요?", answer: "그룹은 정승일을 CEO로, 강동수를 각자대표이사로 내정했습니다. 강동수는 SK에너지 대표이사에도 내정됐습니다. 11월 1일은 사장 보직 적용일이며 대표이사 효력일은 확인 중입니다." },
  { question: "SK하이닉스 CEO가 바뀌었나요?", answer: "2026년 정기주주총회 자료에서 곽노정 대표이사를 확인할 수 있습니다. 2027년도 별도 임원인사와 조직개편 공식 자료는 확인 중입니다." },
  { question: "SK텔레콤 조직은 어떻게 달라지나요?", answer: "2026년도 발표에서는 통신과 AI 양대 CIC가 공개됐습니다. 2027년도 조직개편 공식 자료는 확인 중입니다." },
  { question: "동남아 총괄을 왜 신설했나요?", answer: "SK는 동남아에서 AI·친환경·첨단소재의 현지 연구개발과 사업화를 확대하는 방향을 제시하고 추형욱 사장을 보임했습니다." },
  { question: "포트폴리오 리밸런싱과 인사는 어떤 관계인가요?", answer: "그룹은 사업 구성 조정을 마무리하고 재무 건전성을 높이겠다고 밝혔습니다. SK㈜ 인사와 에너지 계열 보직에는 사업 성과와 투자 실행을 맡길 인력이 배치됐습니다." },
];
