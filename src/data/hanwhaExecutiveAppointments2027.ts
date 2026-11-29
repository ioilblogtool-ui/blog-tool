export const meta = { slug: "hanwha-executive-appointments-2027", title: "한화 임원인사 2027 | 방산·조선·에너지·금융 승진 비교", description: "2026년 10월 1일 한화 주요 계열사의 2027년도 신규 임원 인사를 비교합니다. 한화오션 제조 AX와 한화솔루션·한화첨단소재의 1980년대생 발탁도 정리했습니다.", ogImage: "/og/reports/hanwha-executive-appointments-2027.png", asOf: "2026-11-29" };
export const hubPath = "/reports/major-groups-executive-appointments-2027/#group-hanwha";
export const date = "2026-10-01";
export const sources = {
  group: { label: "연합뉴스 · 한화 주요 계열사 정기 인사", url: "https://www.yna.co.kr/view/AKR20261001145651003" },
  industry: { label: "연합뉴스 · 방산·에너지 발표 인용", url: "https://www.yna.co.kr/view/AKR20261001145600003" },
  ocean: { label: "전자신문 · 한화오션 발표 인용", url: "https://www.etnews.com/20261001000465" },
  materials: { label: "연합인포맥스 · 소재 계열 인사", url: "https://news.einfomax.co.kr/news/articleView.html?idxno=4437426" },
  reprint: { label: "한화토탈에너지스 회사 배포자료 · 한국경제 재게시", url: "https://www.hankyung.com/article/202610017937P" },
  life: { label: "서울신문 · 금융 인사 명단", url: "https://www.seoul.co.kr/news/peoples/movement/2026/10/02/20261002023004" },
  investment: { label: "전자신문 · 금융 인사 명단", url: "https://www.etnews.com/20261001000473" },
  lifeService: { label: "EBN · 한화생명금융서비스 인사", url: "https://www.ebn.co.kr/news/articleView.html?idxno=1726488" },
  savings: { label: "비즈니스포스트 · 한화저축은행 인사", url: "https://m.businesspost.co.kr/BP?command=article_view&num=448520" },
};
type Row = [name: string, sector: string, count: number, action: string, source: keyof typeof sources];
export const rows: Row[] = [
  ["한화에어로스페이스", "방산·우주", 16, "선임", "industry"],
  ["한화시스템", "방산·ICT", 5, "승진", "industry"],
  ["한화오션", "조선", 15, "승진", "ocean"],
  ["㈜한화", "별도 법인", 10, "승진", "group"],
  ["한화솔루션", "에너지·소재", 9, "선임", "materials"],
  ["한화첨단소재", "에너지·소재", 1, "선임", "materials"],
  ["한화에너지", "에너지", 3, "위촉", "reprint"],
  ["한화토탈에너지스", "에너지·소재", 1, "위촉", "reprint"],
  ["한화파워", "에너지", 2, "위촉", "reprint"],
  ["한화엔진", "조선 기자재", 1, "위촉", "reprint"],
  ["한화생명", "금융", 12, "승진", "life"],
  ["한화손해보험", "금융", 7, "승진", "life"],
  ["한화투자증권", "금융", 3, "승진", "investment"],
  ["한화자산운용", "금융", 7, "승진", "investment"],
  ["한화생명금융서비스", "금융", 1, "승진", "lifeService"],
  ["한화저축은행", "금융", 1, "신규 임원 인사", "savings"],
];
export const services: [string, number][] = [
  ["한화M&S", 3], ["한화비전", 2], ["한화세미텍", 1], ["한화호텔앤드리조트", 1],
  ["한화푸드테크", 1], ["한화갤러리아", 3], ["아워홈", 1],
];
export const oceanBreakdown = { production: 6, support: 9 };
const count = (name: string) => rows.find(([entity]) => entity === name)?.[2] ?? 0;
export const finance = rows.filter(([, sector]) => sector === "금융");
export const financeTotal = finance.reduce((sum, row) => sum + row[2], 0);
export const age = { count: 6, total: count("한화솔루션") + count("한화첨단소재") };
export const ageShare = Math.round(age.count / age.total * 100);
export const chart = rows.filter((row) => row[4] === "reprint").sort((a, b) => b[2] - a[2]);
export function validateHanwhaData() {
  const names = [...rows.map(([name]) => name), ...services.map(([name]) => name)];
  if (new Set(names).size !== names.length || rows.some(([, , value, , source]) => !Number.isInteger(value) || value < 0 || !sources[source])
      || services.some(([, value]) => !Number.isInteger(value) || value < 0) || age.total <= 0 || age.count > age.total
      || oceanBreakdown.production + oceanBreakdown.support !== count("한화오션")) {
    throw new Error("한화 임원인사 데이터의 집계와 출처를 확인하세요.");
  }
}
export const faq = [
  { question: "한화 2027 임원인사는 언제 발표됐나요?", answer: "주요 법인은 2026년 10월 1일 정기 임원인사를 발표했습니다. 8월 경영진 인사는 별도입니다." },
  { question: "한화에어로스페이스와 한화시스템 신규 임원은 몇 명인가요?", answer: `회사 발표를 인용한 보도 기준 각각 ${count("한화에어로스페이스")}명과 ${count("한화시스템")}명입니다.` },
  { question: "한화오션 신규 임원은 몇 명인가요?", answer: `${count("한화오션")}명으로, 연구·설계·생산 ${oceanBreakdown.production}명과 사업관리·지원 ${oceanBreakdown.support}명입니다.` },
  { question: "1980년대생 6명은 어느 회사 기준인가요?", answer: `한화솔루션과 한화첨단소재 신규 임원 ${age.total}명 중 ${age.count}명입니다.` },
  { question: "금융 계열 인사 규모는 얼마인가요?", answer: `한화생명 ${count("한화생명")}명을 포함한 금융 6개 법인 공개 명단 합산은 ${financeTotal}명입니다.` },
  { question: "한화그룹 전체 신규 임원은 몇 명인가요?", answer: "현재는 공개 자료를 확인한 법인별 수치를 제공합니다. 그룹 전체 집계는 공식 발표로 범위가 확인되면 갱신합니다." },
  { question: "이번 인사에서 AX는 무엇인가요?", answer: "인공지능 전환을 뜻합니다. 한화오션은 제조 현장 적용을, 한화시스템은 AX 사업 확대를 각각 인사 방향으로 제시했습니다." },
];
