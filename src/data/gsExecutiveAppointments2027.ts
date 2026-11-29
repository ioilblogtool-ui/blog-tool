export const meta = {
  slug: "gs-executive-appointments-2027",
  title: "GS 임원인사 2027 | 40명 규모·사장 승진·발전사 대표 내정",
  description: "허서홍·이태형 사장 승진, 발전사 4곳 대표 내정과 신규 상무 24명을 정리합니다. 계열사별 공개 명단과 전년 신규 상무 규모를 비교합니다.",
  asOf: "2026-11-29",
  ogImage: "/og/reports/gs-executive-appointments-2027.png",
};
export const hubPath = "/reports/major-groups-executive-appointments-2027/#group-gs";
export const announcementDate = "2026-11-25";
export const sources = {
  summary: { title: "연합뉴스 · GS 정기 임원인사 발표 인용", url: "https://www.yna.co.kr/view/AKR20261125096600003", kind: "참고" },
  roster: { title: "대한경제 · GS 인사 집계와 공개 명단", url: "https://www.dnews.co.kr/uhtml/view.jsp?idxno=202611251409254170595", kind: "참고" },
  infrastructure: { title: "GS · 포스코와 AI 데이터센터 협약", url: "https://www.gs.co.kr/ko/news/view?bbsSq=930", kind: "공식 사업 발표" },
};
export const metrics = { total: 40, presidents: 2, ceoAppointments: 4, vicePresidents: 6, executiveDirectors: 4, newManagingDirectors: 24, previousManagingDirectors: 18, forties: 8 };
export const breakdown = [
  { label: "사장 승진", count: metrics.presidents },
  { label: "대표이사 인사 · 내정", count: metrics.ceoAppointments },
  { label: "부사장 승진", count: metrics.vicePresidents },
  { label: "전무 승진", count: metrics.executiveDirectors },
  { label: "신규 상무", count: metrics.newManagingDirectors },
];
export const presidents = [
  { entity: "GS리테일", name: "허서홍", previous: "대표이사 부사장", detail: "유통 주력 사업의 경쟁력과 수익성을 높이고 업무에 AI를 적용하는 과제를 맡습니다." },
  { entity: "㈜GS", name: "이태형", previous: "부사장·재무팀장(CFO) 겸 PM팀장", detail: "그룹 재무 건전성과 사업 포트폴리오를 관리하고 신사업 발굴을 지원합니다." },
];
type Representative = { id: string; entity: string; person: string; previous: string; status: "내정" | "선임 확정"; effectiveAt?: string };
export const representatives: Representative[] = [
  { id: "incheon", entity: "인천종합에너지", person: "김진학", previous: "GS에너지 사업전략·해외투자실장", status: "내정" },
  { id: "donghae", entity: "GS동해전력", person: "허창익", previous: "경영관리부문장", status: "내정" },
  { id: "banwol", entity: "GS반월열병합발전", person: "여승섭", previous: "발전부문장", status: "내정" },
  { id: "gumi", entity: "GS구미열병합발전", person: "이종진", previous: "GS E&R 구매실장", status: "내정" },
];
export const companies = [
  { entity: "GS리테일", names: ["김명석", "양성진", "신상욱", "박성호"], promotions: "허서홍 사장, 강윤석·허치홍 부사장, 박우현 전무 승진", external: "임정환 상무 외부 영입" },
  { entity: "GS칼텍스", names: ["김수은", "양준용", "손정현", "손영길", "안영모"], promotions: "허주홍·김영주 부사장 승진. 허주홍 부사장은 석유화학·윤활유(C&L) 본부 담당" },
  { entity: "GS건설", names: ["이정일", "하성호", "김종대", "김달영", "한상욱", "정진우", "제원태", "서원석", "이상욱", "조동활"], promotions: "성낙현 부사장 승진" },
  { entity: "㈜GS", names: ["허욱"] },
  { entity: "파르나스호텔", names: ["서태중"] },
  { entity: "GS EPS", names: ["이정남"] },
  { entity: "GS글로벌", names: ["정구현"] },
];
export const rosterTotal = companies.reduce((sum, company) => sum + company.names.length, 0);
export const increase = metrics.newManagingDirectors - metrics.previousManagingDirectors;
export const increaseRate = (increase / metrics.previousManagingDirectors * 100).toFixed(1);
export const fortiesRate = (metrics.forties / metrics.newManagingDirectors * 100).toFixed(1);
export function validateGsData() {
  const roster = companies.flatMap(({ entity, names }) => names.map((name) => `${entity}/${name}`));
  if (Object.values(metrics).some((value) => !Number.isInteger(value) || value < 0) ||
      breakdown.reduce((sum, row) => sum + row.count, 0) !== metrics.total ||
      metrics.forties > metrics.newManagingDirectors || metrics.previousManagingDirectors === 0 ||
      presidents.length !== metrics.presidents || representatives.length !== metrics.ceoAppointments ||
      new Set(representatives.map(({ id }) => id)).size !== representatives.length ||
      new Set(companies.map(({ entity }) => entity)).size !== companies.length ||
      new Set(roster).size !== rosterTotal || rosterTotal !== 23 || rosterTotal >= metrics.newManagingDirectors) {
    throw new Error("GS 인사 구성과 공개 명단의 집계를 확인하세요.");
  }
}
export const faq = [
  { question: "GS 2027 임원인사는 언제 발표됐나요?", answer: "2026년 11월 25일 발표됐습니다." },
  { question: "GS 임원인사 40명은 모두 승진인가요?", answer: "사장·부사장·전무 승진과 대표이사 인사, 신규 상무를 합친 발표 규모입니다." },
  { question: "사장 승진자는 누구인가요?", answer: "GS리테일 허서홍 대표이사와 ㈜GS 이태형 재무팀장입니다." },
  { question: "어느 발전사에 새 대표가 내정됐나요?", answer: representatives.map(({ entity }) => entity).join("·") + "입니다. 효력일은 법인별 공식 자료를 확인 중입니다." },
  { question: "신규 상무는 직전보다 얼마나 늘었나요?", answer: `발표를 인용한 보도 기준 ${metrics.previousManagingDirectors}명에서 ${metrics.newManagingDirectors}명으로 ${increase}명(${increaseRate}%) 늘었습니다.` },
  { question: "신규 상무 중 40대는 몇 명인가요?", answer: `${metrics.newManagingDirectors}명 중 ${metrics.forties}명으로, 공개 자료 기반 계산 시 ${fortiesRate}%입니다.` },
  { question: "공개 명단의 신규 상무가 23명인 이유는 무엇인가요?", answer: `공개 명단의 신규 선임 구획을 합산하면 ${rosterTotal}명입니다. 별도로 적힌 GS리테일 외부 영입 인사가 발표 집계에 포함되는지는 확인 중입니다.` },
];
