import {
  current as samsungCurrent, entity as samsungEntity, previous as samsungPrevious,
  ranks as samsungRanks, samsungAppointmentsMeta, sources as samsungSources,
} from "./samsungExecutiveAppointments2027";

import { buildLeadershipRows as buildSkLeadershipRows, skAppointmentsMeta, sources as skSources } from "./skExecutiveAppointments2027";

import { announcement as lotteAnnouncement, meta as lotteMeta } from "./lotteExecutiveAppointments2027";
import { date as hanwhaDate, meta as hanwhaMeta, sources as hanwhaSources } from "./hanwhaExecutiveAppointments2027";

import { meta as hdMeta, sources as hdSources, promotionScope as hdEntities, summarizeOfficers as summarizeHdOfficers } from "./hdHyundaiExecutiveAppointments2027";

import { announcementDate as gsDate, meta as gsMeta, sources as gsSources } from "./gsExecutiveAppointments2027";

export const meta = {
  slug: "major-groups-executive-appointments-2027",
  title: "2027 대기업 임원인사 | 주요 12개 그룹 승진·CEO 교체",
  description: "삼성·SK·현대차·LG 등 주요 12개 그룹의 2027 임원인사 발표 현황, 승진 규모, CEO 교체와 조직개편을 비교합니다.",
  asOf: "2026-11-26",
  ogImage: "/og/reports/major-groups-executive-appointments-2027.png",
};

export const announcementKinds = {
  leadership: "사장단",
  officers: "임원인사",
  organization: "조직개편",
} as const;
type Kind = keyof typeof announcementKinds;
type Source = { title: string; url: string; official: boolean };
type Announcement = {
  id: string;
  scope: string;
  kinds: Kind[];
  date: string;
  source: Source;
  summary: string;
  effective?: string;
};
type Coverage = {
  scope: string;
  kind: Kind;
} & (
  | { state: "announced"; announcementId: string }
  | { state: "notApplicable"; source: Source }
  | { state: "scheduled"; date: string; source: Source }
  | { state: "unverified" }
);
type PromotionScope = {
  label: string;
  entities: string[];
  ranks: string[];
  events: string[];
  basis: string;
};
type Count = number | "미공개" | "확인 중";
type Promotion = {
  season: 2026 | 2027;
  total: Count;
  scope: PromotionScope;
  byRank?: [string, number][];
  source: Source;
};
type Ceo = {
  entity: string;
  name: string;
  result: "교체" | "유임" | "내정";
  note?: string;
  source: Source;
};
type Group = {
  id: string;
  name: string;
  scope: string;
  announcements: Announcement[];
  coverage: Coverage[];
  promotion?: Promotion;
  previous?: Promotion;
  comparisonPending?: boolean;
  ceos?: Ceo[];
  keywords?: string[];
  talent?: string[];
  detailPath?: string;
};

const official = (title: string, url: string): Source => ({ title, url, official: true });
const reference = (title: string, url: string): Source => ({ title, url, official: false });
const samsungLeadership = official(samsungSources.leadership.title, samsungSources.leadership.url);
const samsungOfficers = official(samsungSources.current.title, samsungSources.current.url);
const lgOfficers = official("LG전자 2027년 임원인사 및 조직개편", "https://www.lge.co.kr/story/newsroom/236247");
const hyundaiLeadership = official("현대자동차그룹 경영진 인사", "https://www.hyundai.com/worldwide/en/newsroom/detail/0000001310");

const definitions: {
  id: string;
  name: string;
  scope: string;
  announcements?: Announcement[];
  detailPath?: Group["detailPath"];
}[] = [
  { id: "samsung", name: "삼성", scope: "삼성전자·주요 계열사", announcements: [
    { id: "samsung-leadership", scope: "삼성전자", kinds: ["leadership"], date: samsungSources.leadership.publishedAt, source: samsungLeadership, summary: "사장 승진 3명, 위촉업무 변경 3명. 메모리·시스템LSI·반도체연구소에 새 책임자를 배치했습니다." },
    { id: "samsung-officers", scope: "삼성전자", kinds: ["officers"], date: samsungSources.current.publishedAt, source: samsungOfficers, summary: "부사장·상무·펠로우·마스터 승진이 발표됐습니다." },
  ] },
  { id: "sk", name: "SK", scope: "SK 및 주요 멤버사", announcements: [
    { id: "sk-leadership", scope: "SK그룹 사장단", kinds: ["leadership"], date: skSources.group.publishedAt, source: official(skSources.group.title, skSources.group.url), summary: "주요 멤버사 CEO의 유임과 글로벌 사업·포트폴리오 조정에 초점을 맞춘 사장단 인사를 발표했습니다." },
  ] },
  { id: "hyundai-motor", name: "현대자동차그룹", detailPath: "/reports/hyundai-motor-executive-appointments-2027/", scope: "현대자동차·주요 계열사", announcements: [
    { id: "hyundai-leadership", scope: "현대자동차그룹 대표이사·사장단", kinds: ["leadership"], date: "2026-11-26", source: hyundaiLeadership, summary: "2026년 11월 발표된 대표이사·사장단 인사입니다. 현대모비스 등 주요 계열사의 경영진 인사가 포함됐습니다." },
  ] },
  { id: "lg", name: "LG", detailPath: "/reports/lg-executive-appointments-2027/", scope: "㈜LG·LG전자·주요 계열사", announcements: [
    { id: "lge-officers", scope: "LG전자", kinds: ["leadership", "officers"], date: "2026-11-19", effective: "2027-01-01", source: lgOfficers, summary: "사장 2명을 포함한 44명의 승진 인사를 발표했습니다." },
    { id: "lge-organization", scope: "LG전자", kinds: ["organization"], date: "2026-11-19", effective: "2026-12-01", source: lgOfficers, summary: "로보틱스·AI 데이터센터 등 성장 사업을 강화하는 조직개편을 발표했습니다." },
    { id: "lg-officers", scope: "㈜LG·LG경영개발원·LG스포츠·D&O·HSAD", kinds: ["officers"], date: "2026-11-19", source: official("㈜LG 등 2027년도 임원인사", "https://www.lg.co.kr/media/release/30803"), summary: "지주와 일부 계열사의 임원인사가 발표됐습니다." },
  ] },
  { id: "lotte", name: "롯데", scope: "롯데지주·주요 계열사", announcements: [
    { id: "lotte-reference", scope: lotteAnnouncement.scope, kinds: ["leadership", "officers"], date: lotteAnnouncement.date, source: reference(lotteAnnouncement.source.title, lotteAnnouncement.source.url), summary: "정기 임원인사가 보도됐습니다. 그룹 원문과 선임 효력을 확인 중입니다." },
  ] },
  { id: "hanwha", name: "한화", scope: "㈜한화·주요 계열사", announcements: [
    { id: "hanwha-reference", scope: "한화 주요 계열사", kinds: ["officers"], date: hanwhaDate, source: reference(hanwhaSources.group.label, hanwhaSources.group.url), summary: "주요 계열사의 정기 임원인사가 보도됐습니다. 부문별 원문을 확인 중입니다." },
  ] },
  { id: "posco", name: "포스코", scope: "포스코홀딩스·주요 계열사" },
  { id: "hd-hyundai", name: "HD현대", scope: "HD현대·주요 계열사", announcements: [
{ id: "hd-leadership", scope: "HD현대 사장단", kinds: ["leadership"], date: hdSources.leadership.date, source: official(hdSources.leadership.title, hdSources.leadership.url), summary: "이상균 조선사업 총괄 보임과 사장 3명 승진을 발표했습니다." },
    { id: "hd-officers", scope: "HD현대 발표 대상 14개 법인", kinds: ["officers"], date: hdSources.officers.date, source: official(hdSources.officers.title, hdSources.officers.url), summary: "부사장·전무 30명 승진과 상무 47명 신규 선임이 발표됐습니다." },
  ] },
  { id: "cj", name: "CJ", scope: "CJ㈜·주요 계열사" },
  { id: "hanjin", name: "한진", scope: "한진칼·대한항공 등 주요 계열사" },
  { id: "gs", name: "GS", scope: "㈜GS·주요 계열사", announcements: [
    { id: "gs-reference", scope: "GS 주요 계열사", kinds: ["leadership", "officers"], date: gsDate, source: reference(gsSources.summary.title, gsSources.summary.url), summary: "정기 임원인사가 보도됐습니다. 그룹 원문과 신규 선임 포함 범위를 확인 중입니다." },
  ] },
  { id: "doosan", name: "두산", scope: "㈜두산·주요 계열사" },
];

const samsungScope: PromotionScope = {
  label: samsungEntity, entities: [samsungEntity], ranks: [...samsungRanks], events: ["승진"], basis: "정기 임원인사 공식 발표 합계",
};
const lgScope: PromotionScope = {
  label: "LG전자", entities: ["LG전자"], ranks: ["사장", "부사장", "전무", "상무"], events: ["승진"], basis: "임원인사 공식 발표 합계",
};

const hdCounts = summarizeHdOfficers();
const groupDetails: Record<string, Partial<Group>> = {
  gs: { detailPath: `/reports/${gsMeta.slug}/` },
  "hd-hyundai": {
    detailPath: `/reports/${hdMeta.slug}/`,
    promotion: {
      season: 2027, total: hdCounts.promotions,
      scope: {
        label: "HD현대 발표 대상 14개 법인", entities: hdEntities, ranks: ["부사장", "전무"],
        events: ["승진"], basis: "11월 2일 후속 임원인사 발표",
      },
      byRank: [["부사장", hdCounts.rankRows[0].count], ["전무", hdCounts.rankRows[1].count]],
      source: official(hdSources.officers.title, hdSources.officers.url),
    },
    keywords: ["조선", "해외사업", "AX·DX"],
  },
  hanwha: { detailPath: `/reports/${hanwhaMeta.slug}/` },
  lotte: { detailPath: `/reports/${lotteMeta.slug}/` },
  samsung: {
    detailPath: `/reports/${samsungAppointmentsMeta.slug}/`,
    promotion: {
      season: samsungCurrent.year,
      total: samsungCurrent.officialTotal,
      scope: samsungScope,
      byRank: samsungRanks.map((rank): [string, number] => [rank, samsungCurrent.counts[rank]]),
      source: samsungOfficers,
    },
    previous: {
      season: samsungPrevious.year,
      total: samsungPrevious.officialTotal,
      scope: samsungScope,
      source: official(samsungSources.previous.title, samsungSources.previous.url),
    },
    ceos: [
      { entity: "삼성전자", name: "전영현", result: "유임", note: "대표이사·DS부문장 유지", source: samsungLeadership },
      { entity: "삼성전자", name: "노태문", result: "유임", note: "대표이사·DX부문장 유지", source: samsungLeadership },
    ],
    keywords: ["반도체", "AI", "파운드리"],
    talent: ["삼성전자는 파운드리 선단 제품과 설계자산 개발에 기여한 기술 인력을 승진 사례로 소개했습니다."],
  },
  "hyundai-motor": {
    ceos: [
      { entity: "현대모비스", name: "백철승", result: "교체", source: hyundaiLeadership },
      { entity: "현대트랜시스", name: "박찬영", result: "교체", source: hyundaiLeadership },
      { entity: "현대엔지니어링", name: "나태준", result: "교체", source: hyundaiLeadership },
      { entity: "현대케피코", name: "유지한", result: "교체", source: hyundaiLeadership },
    ],
    keywords: ["전동화", "소프트웨어 중심 차량", "제조 혁신"],
  },
  sk: {
    detailPath: `/reports/${skAppointmentsMeta.slug}/`,
    ceos: buildSkLeadershipRows().flatMap(({ entityName, name, representative }): Ceo[] => {
      if (!representative) return [];
      const source = skSources[representative.source];
      return [{
        entity: entityName,
        name,
        result: representative.status === "확정" ? "교체" : representative.status,
        note: representative.title,
        source: official(source.title, source.url),
      }];
    }),
    keywords: ["글로벌 사업", "포트폴리오 조정", "전력 사업"],
  },
  lg: {
    promotion: { season: 2027, total: 44, scope: lgScope, byRank: [["사장", 2], ["부사장", 3], ["전무", 10], ["상무", 29]], source: lgOfficers },
    previous: { season: 2026, total: 34, scope: { ...lgScope, label: "LG전자·인도LG전자", entities: ["LG전자", "인도LG전자"] }, source: official("LG전자 2026년 임원인사 및 조직개편", "https://www.lge.co.kr/story/newsroom/234451") },
    comparisonPending: true,
    keywords: ["로보틱스", "AI 데이터센터", "모빌리티"],
  },
};

export const kinds = Object.keys(announcementKinds) as Kind[];
export const groups: Group[] = definitions.map(({ announcements = [], ...group }) => ({
  ...group,
  announcements,
  coverage: kinds.flatMap((kind): Coverage[] => {
    const matches = announcements.filter((item) => item.source.official && item.kinds.includes(kind));
    return [
      ...matches.map((item): Coverage => ({ scope: item.scope, kind, state: "announced", announcementId: item.id })),
      { scope: matches.length ? "그룹 내 나머지 주요 법인" : group.scope, kind, state: "unverified" },
    ];
  }),
  ...groupDetails[group.id],
}));

export const labels = {
  complete: "발표 완료",
  partial: "일부 발표",
  scheduled: "발표 예정",
  unverified: "공식 발표 확인 필요",
  notApplicable: "해당 없음",
} as const;

export function statusFor(coverage: Coverage[]): keyof typeof labels {
  if (coverage.length && coverage.every((entry) => entry.state === "notApplicable")) return "notApplicable";
  if (coverage.length && coverage.every((entry) => entry.state === "announced" || entry.state === "notApplicable")) return "complete";
  if (coverage.some((entry) => entry.state === "announced")) return "partial";
  if (coverage.some((entry) => entry.state === "scheduled" && entry.date >= meta.asOf)) return "scheduled";
  return "unverified";
}

const setKey = (items: string[]) => [...new Set(items)].sort().join("|");
const metricKey = ({ ranks, events, basis }: PromotionScope) => [setKey(ranks), setKey(events), basis].join("::");
export function promotionDelta(group: Group) {
  const { promotion, previous, comparisonPending } = group;
  if (!promotion || !previous || comparisonPending) return "비교 범위 확인 중";
  if (setKey(promotion.scope.entities) !== setKey(previous.scope.entities)
      || metricKey(promotion.scope) !== metricKey(previous.scope)) return "비교 불가";
  if (typeof promotion.total !== "number" || typeof previous.total !== "number") return "비교 불가";
  const change = promotion.total - previous.total;
  if (change === 0) return "전년과 동일";
  return `전년 대비 ${Math.abs(change)}명 ${change > 0 ? "증가" : "감소"}`;
}

export function ceoSummary(group: Group) {
  const changes = new Set(group.ceos?.filter((event) => event.result === "교체").map((event) => event.entity));
  if (changes.size) return `교체 ${changes.size}개 법인`;
  if (group.ceos?.some((event) => event.result === "내정")) return "내정 확인";
  const retained = [...new Set(group.ceos?.filter((event) => event.result === "유임").map((event) => event.entity))];
  return retained.length ? `${retained.join("·")} 유임` : "확인 중";
}

export function validateGroups() {
  const ids = new Set(groups.map(({ id }) => id));
  if (groups.length !== 12 || ids.size !== groups.length) throw new Error("그룹 목록 확인 필요");
  const announcements = groups.flatMap((group) => group.announcements);
  if (new Set(announcements.map(({ id }) => id)).size !== announcements.length) throw new Error("발표 ID 중복");
  for (const group of groups) {
    for (const entry of group.coverage) {
      if (entry.state === "announced" && !group.announcements.some((item) =>
        item.id === entry.announcementId && item.source.official && item.kinds.includes(entry.kind))) {
        throw new Error(`공식 발표 참조 누락: ${group.id}`);
      }
      if ((entry.state === "scheduled" || entry.state === "notApplicable") && !entry.source.official) {
        throw new Error(`확인 범위의 공식 근거 누락: ${group.id}`);
      }
    }
    if (group.promotion && group.promotion.season !== 2027 || group.previous && group.previous.season !== 2026) {
      throw new Error(`승진 시즌 오류: ${group.id}`);
    }
    for (const promotion of [group.promotion, group.previous]) {
      if (!promotion || typeof promotion.total !== "number") continue;
      const ranks = promotion.byRank ?? [];
      if (!promotion.source.official || !Number.isInteger(promotion.total) || promotion.total < 0 ||
        ranks.some(([rank, value]) => !promotion.scope.ranks.includes(rank) || !Number.isInteger(value) || value < 0) ||
        (ranks.length > 0 && ranks.reduce((sum, [, value]) => sum + value, 0) !== promotion.total)) {
        throw new Error(`승진 집계 오류: ${group.id}`);
      }
    }
  }
}

export const changeLog = [{ date: "2026-11-26", summary: "삼성전자·SK·현대자동차그룹·LG·HD현대 발표 및 일부 그룹 보도 확인 범위를 정리했습니다." }];
export const faq = [
  { q: "2027 대기업 임원인사는 언제 발표되나요?", a: "그룹과 계열사마다 사장단·임원·조직개편 일정이 다릅니다. 공식 발표일과 확인 상태는 발표 현황 표에서 볼 수 있습니다." },
  { q: "삼성전자 2027 임원 승진자는 몇 명인가요?", a: "11월 24일 정기 임원인사 기준 131명입니다. 부사장·상무·펠로우·마스터의 같은 범위에서 전년보다 30명 줄었습니다." },
  { q: "CEO 교체 또는 승진 규모 변화는 어떻게 읽어야 하나요?", a: "CEO 인사는 효력일과 선임 절차, 맡는 사업과 조직개편을 함께 확인하세요. 승진 인원은 법인과 직급 범위를 맞춰 비교합니다." },
  { q: "AI 인재나 40대·여성 임원이 늘었나요?", a: "공식 자료에 소개된 발탁 사례와 공개된 인원 통계를 구분합니다. 같은 모집단의 전년 수치가 있을 때 증감을 비교할 수 있습니다." },
  { q: "인사 명단과 원문은 어디서 볼 수 있나요?", a: "그룹별 세부 내역에 연결한 공식 보도자료 또는 공시에서 확인할 수 있습니다." },
];
