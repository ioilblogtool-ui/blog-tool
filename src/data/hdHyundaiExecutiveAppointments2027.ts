export const meta = {
  slug: "hd-hyundai-executive-appointments-2027",
  title: "HD현대 임원인사 2027 | 77명 승진·신규 선임과 조선·AX 변화",
  description: "HD현대 10월 7일 사장단 인사와 11월 2일 후속 임원인사를 정리합니다. 부사장 7명·전무 23명 승진, 상무 47명 신규 선임을 14개 법인별로 비교합니다.",
  asOf: "2026-11-29",
  ogImage: "/og/reports/hd-hyundai-executive-appointments-2027.png",
};

export const hubPath = "/reports/major-groups-executive-appointments-2027/#group-hd-hyundai";
export const sources = {
  leadership: { title: "HD현대 2026년도 사장단 인사 · 회사 보도자료", url: "https://www.newswire.co.kr/newsRead.php?no=1044134&picno=607731", date: "2026-10-07" },
  officers: { title: "HD현대 2026년도 임원 인사 · 회사 배포자료 재게시", url: "https://ebs.publicnow.com/view/E00ECDCDE643A5D67219C6F93E376D173CF93CEE", date: "2026-11-02" },
  roster: { title: "연합뉴스 · 후속 임원인사와 공개 명단", url: "https://www.yna.co.kr/view/AKR20261102055900003", date: "2026-11-02" },
  filingCopy: { title: "HD현대중공업 대표이사 변경 · 공시 재현본", url: "https://dartbrief.com/disclosures/20261123800342", date: "2026-11-23" },
};
export const filingUrl = "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261123800342";
export const leadership = [
  { name: "이상균", position: "그룹 조선사업 총괄 부회장", action: "보임", detail: "조선 계열사의 사업 과제와 실행 계획을 조정합니다." },
  { name: "조민수", position: "HD현대중공업 사장", action: "승진", detail: "10월 발표에서 안전총괄 대표이사로 내정됐습니다." },
  { name: "한주석", position: "HD현대중공업 엔진기계사업부 사장", action: "승진", detail: "엔진기계사업부 부사장에서 승진했습니다." },
  { name: "박찬혁", position: "HD현대사이트솔루션 사장", action: "승진", detail: "HD현대사이트솔루션 부사장에서 승진했습니다." },
];
export const ranks = ["부사장 승진", "전무 승진", "상무 신규 선임"] as const;
type Officers = [vicePresidents: string[], seniorExecutives: string[], executives: string[]];
const roster: [entity: string, officers: Officers][] = [
  ["HD현대중공업", [["설귀훈","이철헌"],["박종원","이원섭","정우만","최정진","하점수"],["강창민","권민재","김준호","박임배","박필용","손동식","손은종","오훈규","우동현","이동환","이임훈","최주열","표정호","유정택","윤욱현"]]],
  ["HD현대오일뱅크", [["조진현"],["박상조","박진혁","서석현","이경직","최찬호"],["김준형","김태영","신주성","이경원","이윤경","이현도","전평배","조우태","허성대"]]],
  ["HD한국조선해양", [["이상혁","임대준"],["김경두","이동주","한범우"],["곽상윤","곽상혁","권오석","신원근","최범호"]]],
  ["HD건설기계", [["임형택"],["김무승","문형철","심성우"],["김도윤","송상학","안정환","전성관"]]],
  ["HD현대일렉트릭", [["양재철"],["김주석","정계환"],["강종성","강화구","김선길","김지홍"]]],
  ["HD현대삼호", [[],["박서린"],["기학연","박종호","홍석한"]]],
  ["HD현대마린솔루션", [[],["정창인"],["윤종근"]]],
  ["HD현대로보틱스", [[],[],["최재환","황재화"]]],
  ["HD현대", [[],[],["김은진","최상현"]]],
  ["HD현대마린엔진", [[],["여인표"],[]]],
  ["HD현대사이트솔루션", [[],[],["김윤기"]]],
  ["HD현대에너지솔루션", [[],[],["김면수"]]],
  ["AMC사이언스", [[],["부지홍"],[]]],
  ["씨마크서비스", [[],["이성호"],[]]],
];

const specialistKeys = new Set(["HD현대중공업/유정택", "HD현대중공업/윤욱현", "HD현대삼호/홍석한"]);
export const promotionScope = roster.map(([entity]) => entity);
export function summarizeOfficers() {
  const totals = ranks.map((_, index) => roster.reduce((sum, [, officers]) => sum + officers[index].length, 0));
  const people = roster.flatMap(([entity, officers]) => officers.flatMap((names, rank) =>
    names.map((name) => ({ key: `${entity}/${name}`, rank }))));
  if (new Set(promotionScope).size !== 14 || roster.length !== 14 ||
      new Set(people.map(({ key }) => key)).size !== people.length ||
      totals.join(",") !== "7,23,47" ||
      people.filter(({ key, rank }) => rank === 2 && specialistKeys.has(key)).length !== specialistKeys.size) {
    throw new Error("HD현대 법인·직급 집계 또는 전문위원 명단을 확인하세요.");
  }
  const companies = roster.map(([entity, officers]) => ({
    entity,
    counts: officers.map((names) => names.length),
    total: officers.reduce((sum, names) => sum + names.length, 0),
  }));
  const total = people.length;
  return {
    companies, total, promotions: totals[0] + totals[1], newExecutives: totals[2],
    rankRows: ranks.map((label, index) => ({ label, count: totals[index], share: (totals[index] / total * 100).toFixed(1) })),
  };
}
