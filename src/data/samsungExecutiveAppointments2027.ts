export const samsungAppointmentsMeta = {
  slug: "samsung-executive-appointments-2027",
  title: "삼성 임원인사 2027 | 삼성전자 사장단·131명 승진",
  description: "삼성전자 2027년 사장단 인사와 131명 승진을 비교합니다. 전년 대비 30명 감소, DX·DS 승진자 명단과 HBM·AI·로봇·파운드리 발탁 사례를 확인하세요.",
  ogImage: "/og/reports/samsung-executive-appointments-2027.png",
  asOf: "2026-11-26",
};

export const entity = "삼성전자";
export const hubPath = "/reports/major-groups-executive-appointments-2027/";
export const sources = {
  leadership: { title: "삼성전자 사장단 인사", publishedAt: "2026-11-20", url: "https://news.samsung.com/kr/삼성전자-사장단-인사-2" },
  current: { title: "삼성전자 2027년 정기 임원 인사", publishedAt: "2026-11-24", url: "https://news.samsung.com/kr/삼성전자-2027년-정기-임원-인사" },
  previous: { title: "삼성전자 2026년 정기 임원 인사", publishedAt: "2025-11-25", url: "https://news.samsung.com/kr/삼성전자-2026년-정기-임원-인사" },
};

export const ranks = ["부사장", "상무", "펠로우", "마스터"] as const;
type Rank = typeof ranks[number];
type Division = "DX" | "DS";
type Season = { year: 2026 | 2027; counts: Record<Rank, number>; officialTotal: number; source: "current" | "previous" };

export const current = {
  year: 2027, counts: { 부사장: 39, 상무: 78, 펠로우: 2, 마스터: 12 }, officialTotal: 131, source: "current",
} satisfies Season;
export const previous = {
  year: 2026, counts: { 부사장: 51, 상무: 93, 펠로우: 1, 마스터: 16 }, officialTotal: 161, source: "previous",
} satisfies Season;

export const roster = {
  DX: {
    부사장: [
      "권기덕", "김민성", "김용훈", "박장용", "박충신", "송상철", "안재용", "양희철", "이상엽", "이용훈",
      "이윤경", "이종석", "이지훈", "이현우", "전진규", "정성엽", "조익현", "최병철", "최재혁", "Mathieu Apotheker(마띠유아포테커)",
    ],
    상무: [
      "구동한", "김봉수", "김지훈", "김태섭", "김태영", "김홍규", "박대우", "방은숙", "배일택", "부좌영",
      "송준용", "송형철", "양효순", "오승재", "오하나", "우용하", "윤난경", "이경훈", "이동우", "이상원",
      "이윤수", "이재훈", "이정우", "이철목", "임봉근", "정민용", "정창규", "조용선", "최선영", "최수민",
      "최제민", "최주원", "최준헌", "한재필", "허노익", "허련", "형승용", "황승훈",
    ],
    펠로우: ["김윤선"],
    마스터: ["이인철", "정석영"],
  },
  DS: {
    부사장: [
      "강동우", "김경태", "김명오", "김시우", "노승남", "류효겸", "박진표", "박태훈", "박현근", "서성기",
      "송윤종", "송태중", "윤석호", "이병진", "이호", "장세정", "최경수", "최진필", "하경수",
    ],
    상무: [
      "강동원", "길민선", "김성은", "김재섭", "김효중", "문종근", "문창성", "문혜경", "박상수", "박승현",
      "박현아", "박희철", "송주영", "이기조", "이길성", "이동복", "이상희", "이성주", "이응규", "이인영",
      "이충선", "이현수", "임미정", "임호철", "임흥순", "장근호", "장종각", "장채명", "정주연", "조태훈",
      "최명환", "최정현", "최진걸", "최하영", "하찬효", "한상욱", "한상호", "한정훈", "한희구", "황이태",
    ],
    펠로우: ["박종철"],
    마스터: ["구길호", "김희중", "배기호", "백상엽", "변경은", "신동민", "오진호", "이남현", "장동민", "정일우"],
  },
} satisfies Record<Division, Record<Rank, string[]>>;

type Leadership = {
  name: string;
  division: Division;
  kind: "사장 승진" | "위촉업무 변경";
  previousRole: string;
  announcedRole: string;
  retainedCeo?: true;
  focus?: string;
};
export const leadership: Leadership[] = [
  { name: "황상준", division: "DS", kind: "사장 승진", previousRole: "메모리개발담당 겸 DRAM개발실장", announcedRole: "메모리사업부장 겸 DRAM개발실장", focus: "DRAM·HBM 개발과 사업화" },
  { name: "조상연", division: "DS", kind: "사장 승진", previousRole: "DSA총괄(반도체 미주법인)", announcedRole: "System LSI사업부장", focus: "시스템 반도체와 글로벌 고객 대응" },
  { name: "이종명", division: "DS", kind: "사장 승진", previousRole: "반도체연구소 공정개발실장", announcedRole: "DS CTO 겸 반도체연구소장", focus: "DRAM·낸드·파운드리 공정 개발" },
  { name: "전영현", division: "DS", kind: "위촉업무 변경", previousRole: "대표이사·DS부문장·메모리사업부장", announcedRole: "대표이사 겸 DS부문장", retainedCeo: true },
  { name: "노태문", division: "DX", kind: "위촉업무 변경", previousRole: "대표이사·DX부문장·MX사업부장·RX사업추진실장", announcedRole: "대표이사·DX부문장·RX사업추진실장", retainedCeo: true },
  { name: "최원준", division: "DX", kind: "위촉업무 변경", previousRole: "MX사업부 COO 겸 개발실장", announcedRole: "MX사업부장" },
];

type Example = [name: string, division: Division, rank: Rank, team: string, contribution: string];
export const talentSections: { title: string; examples: Example[] }[] = [
  { title: "HBM·DRAM·AI 저장장치", examples: [
    ["하경수", "DS", "부사장", "메모리사업부 DRAM설계2그룹", "HBM4 회로 설계와 제품 개발을 이끌었습니다."],
    ["김명오", "DS", "부사장", "메모리사업부 DRAM설계1그룹", "고성능 DRAM 회로와 신제품 개발에 기여했습니다."],
    ["박태훈", "DS", "부사장", "글로벌 제조·인프라총괄 DRAM YE팀", "DRAM 수율을 개선하고 HBM4 양산을 뒷받침했습니다."],
    ["박진표", "DS", "부사장", "메모리사업부 DRAM설계2그룹", "회로 설계 경험을 바탕으로 차세대 맞춤형 HBM 개발을 이끌었습니다."],
    ["장세정", "DS", "부사장", "메모리사업부 Solution PE팀", "AI 서버용 SSD와 기기에서 AI를 구동하는 데 필요한 모바일 저장장치 개발에 기여했습니다."],
  ] },
  { title: "AI·로봇·제조 AX", examples: [
    ["형승용", "DX", "상무", "RX사업추진실 Robotics System그룹", "제조 로봇과 휴머노이드의 구동부 설계와 제어를 개선했습니다."],
    ["구동한", "DX", "상무", "RX사업추진실 Physical AI Lab", "강화학습을 활용한 휴머노이드 보행과 전신 제어 개발을 이끌었습니다."],
    ["이재훈", "DX", "상무", "Samsung Research Data Service Lab", "AI 모델 학습용 데이터를 구축하고 사내 지식 플랫폼 개발을 지원했습니다."],
    ["최진필", "DS", "부사장", "글로벌 제조·인프라총괄 MTC AX/PI팀", "반도체 수율과 제조 생산성을 높이기 위한 AI 전환을 추진했습니다."],
  ] },
  { title: "파운드리", examples: [
    ["송태중", "DS", "부사장", "파운드리사업부 Technology Planning2팀", "고객 개발과 파운드리 수주 확대에 기여했습니다."],
    ["이기조", "DS", "상무", "파운드리사업부 Technology Planning2그룹", "글로벌 AI 기업 과제를 수주하고 선단 공정의 제품 범위를 넓히는 데 기여했습니다."],
    ["이호", "DS", "부사장", "파운드리사업부 PA2팀", "4·5나노 제품의 수율과 성능을 개선했습니다."],
    ["류효겸", "DS", "부사장", "파운드리사업부 IP개발팀", "첨단 공정에 필요한 인터페이스 설계 자산을 개발했습니다."],
    ["송주영", "DS", "상무", "파운드리사업부 PDK개발팀", "설계 시뮬레이션과 실제 제품 성능 간 차이를 줄였습니다."],
    ["문창성", "DS", "상무", "글로벌 제조·인프라총괄 Foundry Etch기술팀", "선단 공정에 필요한 식각 기술을 개선했습니다."],
    ["임호철", "DS", "상무", "글로벌 제조·인프라총괄 Foundry YE팀", "공정 단순화와 불량 개선으로 양산 수율을 높이는 데 기여했습니다."],
  ] },
  { title: "여성·차세대 리더와 기술전문가", examples: [
    ["이윤경", "DX", "부사장", "Big Data센터", "사내 데이터를 AI에 활용하는 통합 플랫폼 개발을 이끌었습니다."],
    ["방은숙", "DX", "상무", "DA사업부 세탁기Platform Lab", "의류관리 제품의 개발과 AI 가전 성능 개선에 기여했습니다."],
    ["조익현", "DX", "부사장", "MX사업부 ME개발팀", "웨어러블 기기의 소형·저전력 설계에 기여했습니다."],
    ["Mathieu Apotheker(마띠유아포테커)", "DX", "부사장", "경영지원담당 Corporate Development그룹", "AI·로봇 사업의 파트너 협상과 투자 검토를 이끌었습니다."],
    ["김윤선", "DX", "펠로우", "Samsung Research 기술표준연구팀", "차세대 통신 표준과 표준특허 확보에 기여했습니다."],
    ["백상엽", "DS", "마스터", "파운드리사업부 Library개발팀", "고객 요구에 맞춰 선단 공정용 로직의 성능을 개선했습니다."],
  ] },
];

export const organization = { label: "공식 후속 발표 확인 중", source: sources.current };

export function summarizePromotions() {
  const rows = ranks.map((rank) => ({
    rank, current: current.counts[rank], previous: previous.counts[rank],
    change: current.counts[rank] - previous.counts[rank],
  }));
  const currentTotal = rows.reduce((sum, row) => sum + row.current, 0);
  const previousTotal = rows.reduce((sum, row) => sum + row.previous, 0);
  if (currentTotal !== current.officialTotal || previousTotal !== previous.officialTotal) {
    throw new Error("삼성전자 공식 승진 합계가 직급별 집계와 일치하지 않습니다.");
  }

  const names = Object.values(roster).flatMap((division) => ranks.flatMap((rank) => division[rank]));
  if (names.length !== currentTotal || new Set(names).size !== names.length ||
      rows.some(({ rank, current: count }) => roster.DX[rank].length + roster.DS[rank].length !== count) ||
      talentSections.some(({ examples }) => examples.some(([name, division, rank]) => !roster[division][rank].includes(name)))) {
    throw new Error("삼성전자 공식 명단의 인원, 직급 또는 공개 사례를 확인하세요.");
  }

  const change = currentTotal - previousTotal;
  return { rows, currentTotal, previousTotal, change, rate: previousTotal ? change / previousTotal * 100 : null };
}

export const related = [
  { href: "/reports/samsung-group-ownership-2026/", label: "삼성그룹 지분구조" },
  { href: "/reports/samsung-micron-earnings-2026/", label: "삼성전자·마이크론 실적 비교" },
  { href: "/reports/samsung-ds-bonus-calculation-guide/", label: "삼성전자 DS 성과급 가이드" },
  { href: "/tools/samsung-bonus/", label: "삼성전자 성과급 계산기" },
];
