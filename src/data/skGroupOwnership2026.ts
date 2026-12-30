import type { GroupCompany, GroupOwnershipMeta, GroupOwnershipFaqItem } from "./groupOwnershipTypes";

/**
 * SK㈜ 지분율은 2026년 3분기보고서(9월 30일 기준, 11월 16일 제출)의 보통주 기준 값이다.
 * 지분율은 주식 수에서 계산하고, 같은 숫자를 문장에 직접 적지 않는다.
 * scripts/check-sk-ownership.mjs 가 화면·비교 허브·간접 지분율 계산기와 맞는지 확인한다.
 */
export const pct = (rate: number) => `${rate.toFixed(2)}%`;
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const share = (own: number, total: number) => round2((own / total) * 100);

export const SK_SOURCES = {
  q3: { label: "SK㈜ 3분기보고서", url: "https://www.sk-inc.com/kr/ir/irArchive.aspx" },
  holders: { label: "SK㈜ 주주 현황", url: "https://www.sk-inc.com/kr/ir/stockInformation.aspx" },
  chey: { label: "뉴스로드", url: "http://www.newsroad.co.kr/news/articleView.html?idxno=69756" },
  court: { label: "서울신문", url: "https://seoul.co.kr/news/society/law/2026/12/24/20261224500260" },
  cancel: { label: "데일리안", url: "https://www.dailian.co.kr/news/view/1727939/SK%E3%88%9C-4231%EC%96%B5-%EC%9E%90%EC%82%AC%EC%A3%BC-%EB%8D%94-%ED%83%9C%EC%9A%B4%EB%8B%A4%EC%86%8C-2026" },
  hynixAdr: { label: "한국신용신문", url: "https://www.creditnews.kr/news/articleView.html?idxno=32581" },
  hynixCancel: { label: "한스경제", url: "https://www.hansbiz.co.kr/news/articleView.html?idxno=876532" },
  iet: { label: "비즈워치", url: "https://news.bizwatch.co.kr/article/industry/2026/12/23/0009" },
  eternix: { label: "디지털투데이", url: "https://www.digitaltoday.co.kr/news/articleView.html?idxno=692180" },
  ocean: { label: "EBN", url: "https://www.ebn.co.kr/news/articleView.html?idxno=1722388" },
  siltron: { label: "머니투데이", url: "https://www.mt.co.kr/industry/2026/07/31/2026073117394920605" },
  affiliates: { label: "뉴스투데이", url: "https://www.news2day.co.kr/article/20260506500131" },
  reit: { label: "SK리츠", url: "https://www.skreit.co.kr/investment/stock.php" },
  isc: { label: "딜사이트", url: "https://dealsite.co.kr/articles/157334" },
  discovery: { label: "에너지경제", url: "https://www.ekn.kr/web/view.php?key=20260227022312094" },
  discoveryOwner: { label: "더 이코노미", url: "https://www.the-economy.co.kr/news/articleView.html?idxno=6582" },
  dnd: { label: "아시아경제", url: "https://view.asiae.co.kr/article/2026073116372547410" },
  dreamus: { label: "와우테일", url: "https://wowtale.net/2025/11/28/251187/" },
} as const;
export type SkSourceKey = keyof typeof SK_SOURCES;

/** 주식 수 (보통주) */
export const SK_SHARES = {
  total: 72_502_703,
  cheyBefore: 12_975_472,
  cheySold: 1_653_924,
  familyBefore: 18_418_969,
  /** 11월 16일 공시: 최태원 매각과 임원 1명의 특수관계 해소 반영 */
  familyNow: 16_751_855,
  treasury: 17_980_699,
  cancel: 15_423_289,
  hynixHeldBySquare: 146_100_000,
  hynixTotal: 730_492_365,
  hynixCancel: 23_693_272,
};
const S = SK_SHARES;
const totalAfter = S.total - S.cancel;
const cheyNow = S.cheyBefore - S.cheySold;

export const SK_RATES = {
  cheyBefore: share(S.cheyBefore, S.total),
  chey: share(cheyNow, S.total),
  familyBefore: share(S.familyBefore, S.total),
  family: share(S.familyNow, S.total),
  treasury: share(S.treasury, S.total),
  cheyAfterCancel: share(cheyNow, totalAfter),
  familyAfterCancel: share(S.familyNow, totalAfter),
  treasuryAfterCancel: share(S.treasury - S.cancel, totalAfter),
  square: 32.17,
  innovation: 52.09,
  telecom: 30.57,
  skc: 42.07,
  networks: 48.43,
  biopharm: 50.08,
  ecoplant: 73.25,
  hynix: share(S.hynixHeldBySquare, S.hynixTotal),
  hynixAfterCancel: share(S.hynixHeldBySquare, S.hynixTotal - S.hynixCancel),
};
const R = SK_RATES;

export const SK_INDIRECT = {
  holding: round2((R.square * R.hynix) / 100),
  holdingAfterCancel: round2((R.square * R.hynixAfterCancel) / 100),
  chey: round2((R.chey * R.square * R.hynix) / 10_000),
  family: round2((R.family * R.square * R.hynix) / 10_000),
};

export interface SkListedCompany {
  name: string;
  stockCode: string;
  market: "KOSPI" | "KOSDAQ";
  topHolder: string;
  topRate: number | null;
  /** 지분율이 언제 기준인지 */
  basis: string;
  source: SkSourceKey;
  /** 최대주주가 SK 밖으로 바뀌었으면 false */
  inGroup: boolean;
  note?: string;
}

const Q3 = "9월 말";

/** 2025년 말 SK㈜ 사업보고서에 적힌 상장 계열사 20곳. 이후 주인이 바뀐 곳은 inGroup: false */
export const SK_LISTED: SkListedCompany[] = [
  { name: "SK㈜", stockCode: "034730", market: "KOSPI", topHolder: "최태원", topRate: R.chey, basis: "11월 매각 뒤", source: "q3", inGroup: true },
  { name: "SK스퀘어", stockCode: "402340", market: "KOSPI", topHolder: "SK㈜", topRate: R.square, basis: Q3, source: "q3", inGroup: true },
  { name: "SK하이닉스", stockCode: "000660", market: "KOSPI", topHolder: "SK스퀘어", topRate: R.hynix, basis: Q3, source: "hynixAdr", inGroup: true },
  { name: "SK이노베이션", stockCode: "096770", market: "KOSPI", topHolder: "SK㈜", topRate: R.innovation, basis: Q3, source: "q3", inGroup: true },
  { name: "SK아이이테크놀로지", stockCode: "361610", market: "KOSPI", topHolder: "SK이노베이션", topRate: 53.35, basis: "12월", source: "iet", inGroup: true, note: "2027년 2월 1일 SK이노베이션에 합병 예정" },
  { name: "SK텔레콤", stockCode: "017670", market: "KOSPI", topHolder: "SK㈜", topRate: R.telecom, basis: Q3, source: "q3", inGroup: true },
  { name: "SKC", stockCode: "011790", market: "KOSPI", topHolder: "SK㈜", topRate: R.skc, basis: Q3, source: "q3", inGroup: true },
  { name: "ISC", stockCode: "095340", market: "KOSDAQ", topHolder: "SKC", topRate: 48.49, basis: "2월", source: "isc", inGroup: true },
  { name: "SK네트웍스", stockCode: "001740", market: "KOSPI", topHolder: "SK㈜", topRate: R.networks, basis: Q3, source: "q3", inGroup: true },
  { name: "인크로스", stockCode: "216050", market: "KOSDAQ", topHolder: "SK네트웍스", topRate: 36.06, basis: "1월", source: "q3", inGroup: true },
  { name: "SK바이오팜", stockCode: "326030", market: "KOSPI", topHolder: "SK㈜", topRate: R.biopharm, basis: Q3, source: "q3", inGroup: true },
  { name: "SK리츠", stockCode: "395400", market: "KOSPI", topHolder: "SK㈜", topRate: 29.09, basis: "6월 말", source: "reit", inGroup: true },
  { name: "SK오션플랜트", stockCode: "100090", market: "KOSPI", topHolder: "SK에코플랜트", topRate: 35.62, basis: "8월", source: "ocean", inGroup: true, note: "디오션자산운용에 파는 계약을 8월에 맺음" },
  { name: "SK디스커버리", stockCode: "006120", market: "KOSPI", topHolder: "최창원", topRate: 43.93, basis: "2026년 보도", source: "discoveryOwner", inGroup: true },
  { name: "SK케미칼", stockCode: "285130", market: "KOSPI", topHolder: "SK디스커버리", topRate: 40.79, basis: "2월 보도", source: "discovery", inGroup: true },
  { name: "SK가스", stockCode: "018670", market: "KOSPI", topHolder: "SK디스커버리", topRate: 72.08, basis: "2월 보도", source: "discovery", inGroup: true },
  { name: "SK바이오사이언스", stockCode: "302440", market: "KOSPI", topHolder: "SK케미칼", topRate: 66.37, basis: "2월 보도", source: "discovery", inGroup: true },
  { name: "SK이터닉스", stockCode: "475150", market: "KOSPI", topHolder: "이클립스", topRate: 43.1, basis: "8월", source: "eternix", inGroup: false, note: "8월 11일 SK디스커버리가 지분을 넘김" },
  { name: "SK디앤디", stockCode: "210980", market: "KOSPI", topHolder: "한앤컴퍼니", topRate: null, basis: "", source: "dnd", inGroup: false, note: "SK디스커버리가 지분을 넘김" },
  { name: "드림어스컴퍼니", stockCode: "060570", market: "KOSDAQ", topHolder: "비마이프렌즈", topRate: null, basis: "", source: "dreamus", inGroup: false, note: "2025년 11월 SK스퀘어가 경영권을 넘김" },
];
export const SK_LISTED_NOW = SK_LISTED.filter((c) => c.inGroup);
export const SK_LISTED_LEFT = SK_LISTED.filter((c) => !c.inGroup);

export const SK_META: GroupOwnershipMeta & { publishedAt: string } = {
  groupId: "sk",
  groupName: "SK",
  isLegalHoldingCompany: true,
  holdingCompanyNote:
    "네. 공정거래법상 지주회사인 SK㈜가 맨 위에 있습니다. SK㈜가 SK스퀘어·SK이노베이션·SK텔레콤 같은 회사를 거느리고, 이 회사들이 다시 자기 자회사를 둡니다. SK하이닉스는 SK스퀘어 아래에 있습니다.",
  affiliateCount: 151,
  affiliateCountBaseDate: "2026-05-01",
  affiliateCountConfidence: "HIGH",
  listedAffiliateCount: SK_LISTED_NOW.length,
  fairTradeRank: 2,
  publishedAt: "2026-07-16",
  updatedAt: "2026-12-30",
  dataSourceNotice:
    "SK㈜가 가진 지분은 2026년 9월 30일 기준 3분기보고서, 최태원 회장 지분은 11월 매각까지 반영한 보통주 기준 값입니다. 우선주까지 넣어 계산한 기사와는 숫자가 조금 다를 수 있습니다.",
};

const node = (id: string, name: string, stockCode: string, parent: string, rate: number, role: GroupCompany["role"] = "AFFILIATE"): GroupCompany => ({
  id, name, stockCode, listed: true, market: "KOSPI", sector: "NON_FINANCIAL", role, primaryParentId: parent, primaryRatePercent: rate,
});
export const SK_TREE_NODES: GroupCompany[] = [
  { id: "owner", name: "최태원 외 특수관계인", listed: false, sector: "NON_FINANCIAL", role: "OWNER_FAMILY", primaryParentId: null, primaryRatePercent: null },
  node("sk-holdings", "SK㈜", "034730", "owner", R.family, "CORE_COMPANY"),
  node("sk-square", "SK스퀘어", "402340", "sk-holdings", R.square),
  node("sk-hynix", "SK하이닉스", "000660", "sk-square", R.hynix),
  node("sk-innovation", "SK이노베이션", "096770", "sk-holdings", R.innovation),
  node("sk-telecom", "SK텔레콤", "017670", "sk-holdings", R.telecom),
  node("skc", "SKC", "011790", "sk-holdings", R.skc),
];

export const SK_FACTS: { label: string; rate: number; basis: string; source: SkSourceKey }[] = [
  { label: "최태원 → SK㈜", rate: R.chey, basis: "11월 매각 뒤", source: "q3" },
  { label: "최태원과 특수관계인 → SK㈜", rate: R.family, basis: "11월 16일", source: "q3" },
  { label: "SK㈜ 자사주", rate: R.treasury, basis: "2025년 말", source: "holders" },
  { label: "SK㈜ → SK스퀘어", rate: R.square, basis: Q3, source: "q3" },
  { label: "SK㈜ → SK이노베이션", rate: R.innovation, basis: Q3, source: "q3" },
  { label: "SK㈜ → SK텔레콤", rate: R.telecom, basis: Q3, source: "q3" },
  { label: "SK㈜ → SKC", rate: R.skc, basis: Q3, source: "q3" },
  { label: "SK㈜ → SK네트웍스", rate: R.networks, basis: Q3, source: "q3" },
  { label: "SK㈜ → SK바이오팜", rate: R.biopharm, basis: Q3, source: "q3" },
  { label: "SK㈜ → SK에코플랜트 (비상장)", rate: R.ecoplant, basis: Q3, source: "q3" },
  { label: "SK스퀘어 → SK하이닉스", rate: R.hynix, basis: Q3, source: "hynixAdr" },
];

export const SK_KPI_CARDS = [
  { label: "최태원 회장 SK㈜ 지분", value: pct(R.chey), note: `11월 매각 전 ${pct(R.cheyBefore)}` },
  { label: "특수관계인까지 합치면", value: pct(R.family), note: "2026년 11월 16일 기준" },
  { label: "SK하이닉스 최대주주", value: "SK스퀘어", note: `지분 ${pct(R.hynix)}, 9월 말 기준` },
  { label: "SK스퀘어 최대주주", value: "SK㈜", note: `지분 ${pct(R.square)}, 9월 말 기준` },
  { label: "상장 계열사", value: `${SK_LISTED_NOW.length}곳`, note: `2025년 말 ${SK_LISTED.length}곳 중 ${SK_LISTED_LEFT.length}곳은 주인 바뀜` },
  { label: "국내 계열사", value: `${SK_META.affiliateCount}개`, note: "공정위 2026년 5월 기준" },
];

export const SK_CHANGES_2026: { date: string; title: string; body: string; sources: SkSourceKey[] }[] = [
  { date: "2026-07-10", title: "SK하이닉스, 나스닥 상장", body: `새 주식을 발행하면서 SK스퀘어 지분이 20.50%에서 ${pct(R.hynix)}로 내려갔습니다.`, sources: ["hynixAdr"] },
  { date: "2026-07-31", title: "SK실트론, 두산에 매각 계약", body: "반도체 웨이퍼를 만드는 비상장사입니다. SK㈜가 가진 51%를 포함한 지분 70.6%를 두산에 팔기로 했습니다.", sources: ["siltron"] },
  { date: "2026-08-11", title: "SK이터닉스 최대주주 변경", body: "SK디스커버리가 지분을 팔아 이클립스가 43.10%를 가진 최대주주가 됐습니다.", sources: ["eternix"] },
  { date: "2026-08-31", title: "SK오션플랜트 매각 계약", body: "SK에코플랜트가 지분 35.62%를 디오션자산운용에 4,100억원에 팔기로 했습니다.", sources: ["ocean"] },
  { date: "2026-11-02", title: `최태원 회장 SK㈜ 지분 ${pct(R.cheyBefore)} → ${pct(R.chey)}`, body: `이혼 재산분할금을 마련하려고 ${S.cheySold.toLocaleString("ko-KR")}주를 약 9,440억원에 팔았습니다. 12월 24일 대법원에서 분할 금액이 확정됐습니다.`, sources: ["chey", "court"] },
  { date: "2026-12-22", title: "SK아이이테크놀로지 합병 승인", body: `2027년 2월 1일 SK이노베이션에 합쳐질 예정입니다. 합병하면 SK㈜의 SK이노베이션 지분은 ${pct(R.innovation)}에서 50.74%로 내려갈 전망입니다.`, sources: ["iet"] },
];

export const SK_CANCEL_ROWS = [
  { label: "최태원 회장", now: R.chey, after: R.cheyAfterCancel },
  { label: "특수관계인 합산", now: R.family, after: R.familyAfterCancel },
  { label: "자사주", now: R.treasury, after: R.treasuryAfterCancel },
];

export const SK_HOLDING_VS_SQUARE = [
  { metric: "역할", skHoldings: "그룹 맨 위 지주회사", skSquare: "반도체·ICT 투자회사" },
  { metric: "최대주주", skHoldings: `최태원 ${pct(R.chey)}`, skSquare: `SK㈜ ${pct(R.square)}` },
  { metric: "주요 보유 회사", skHoldings: "SK스퀘어, SK이노베이션, SK텔레콤, SKC", skSquare: "SK하이닉스" },
  { metric: "SK하이닉스 직접 보유", skHoldings: "없음", skSquare: `있음 (${pct(R.hynix)})` },
  { metric: "주가에 영향을 주는 것", skHoldings: "여러 자회사 가치와 자사주 소각", skSquare: "SK하이닉스 주가의 비중이 큼" },
];

export const SK_STRUCTURE_TIMELINE = [
  { year: "2007", event: "SK㈜ 지주회사 전환", impact: "투자회사와 사업회사를 나눠 지주회사 체제를 만들었습니다." },
  { year: "2021", event: "SK텔레콤에서 SK스퀘어 분할", impact: "SK하이닉스 지분이 SK텔레콤에서 SK스퀘어로 옮겨 갔습니다." },
  { year: "2021", event: "SK이노베이션에서 SK온 분할", impact: "배터리 사업이 비상장 자회사로 나뉘었습니다." },
  { year: "2024~2026", event: "계열사 219개 → 151개", impact: "공정위 기준 2024년 219개, 2025년 198개, 2026년 151개로 줄었습니다." },
];

export const SK_GROUP_COMPARISON = [
  { group: "SK", holding: "SK㈜", feature: "SK㈜ → SK스퀘어 → SK하이닉스" },
  { group: "삼성", holding: "없음", feature: "삼성물산 → 삼성생명 → 삼성전자" },
  { group: "LG", holding: "㈜LG", feature: "㈜LG → LG화학 → LG에너지솔루션" },
  { group: "현대차", holding: "없음", feature: "현대모비스·현대차·기아가 서로 이어진 순환출자" },
];

const cheyText = `${pct(R.chey)}`;
export const SK_FAQ: GroupOwnershipFaqItem[] = [
  { question: "SK하이닉스 최대주주는 누구인가요?", answer: `SK스퀘어입니다. 2026년 9월 말 기준 ${pct(R.hynix)}를 가지고 있습니다. 11월 5일로 예정됐던 자사주 소각을 반영하면 ${pct(R.hynixAfterCancel)}로 계산됩니다. SK㈜는 SK하이닉스 주식을 직접 갖지 않고 SK스퀘어를 통해 이어집니다.` },
  { question: "최태원 회장 지분율은 왜 줄었나요?", answer: `이혼 재산분할금을 마련하려고 2026년 11월 2일 SK㈜ 주식 ${S.cheySold.toLocaleString("ko-KR")}주를 팔았기 때문입니다. 개인 지분율이 ${pct(R.cheyBefore)}에서 ${cheyText}로 내려갔고, 특수관계인까지 합치면 ${pct(R.family)}입니다.` },
  { question: "기사에는 최태원 회장 지분이 15.49%라고 나오는데 왜 다른가요?", answer: `이 페이지의 ${cheyText}는 보통주 ${S.total.toLocaleString("ko-KR")}주로 나눈 값입니다. 우선주까지 넣은 전체 주식 수로 나누면 비율이 조금 낮아집니다.` },
  { question: "SK㈜ 자사주를 소각하면 지분율은 어떻게 되나요?", answer: `발행주식이 줄어 남은 주주의 비율이 올라갑니다. 2027년 3월 31일 예정대로 보통주 ${S.cancel.toLocaleString("ko-KR")}주를 없애면 최태원 회장은 약 ${pct(R.cheyAfterCancel)}, 특수관계인 합산은 약 ${pct(R.familyAfterCancel)}로 계산됩니다.` },
  { question: "SK증권도 SK그룹 계열사인가요?", answer: "아닙니다. 이름은 그대로지만 2018년 다른 회사에 팔려 SK그룹에서 빠졌습니다." },
  { question: "SK디스커버리와 SK케미칼도 SK㈜ 아래에 있나요?", answer: "아닙니다. 같은 SK그룹이지만 최태원 회장의 사촌인 최창원 부회장이 최대주주인 별도 줄기입니다. SK디스커버리 아래에 SK케미칼과 SK가스가, SK케미칼 아래에 SK바이오사이언스가 있습니다." },
  { question: "SK㈜ 주식을 사면 SK하이닉스에도 투자하는 건가요?", answer: `간접적으로 이어지지만 비중은 작습니다. 지분율을 곱하면 약 ${pct(SK_INDIRECT.holding)}입니다. SK㈜ 주가는 다른 자회사 가치, 빚, 자사주 소각의 영향도 함께 받습니다.` },
];

export const SK_SEO_INTRO = [
  `SK그룹은 지주회사 SK㈜가 맨 위에 있습니다. 최태원 회장은 SK㈜ 지분 ${cheyText}를 가지고 있고, 가족과 재단 등 특수관계인을 합치면 ${pct(R.family)}입니다. 2026년 11월 매각 전에는 개인 ${pct(R.cheyBefore)}, 합산 ${pct(R.familyBefore)}였습니다.`,
  `SK㈜는 SK이노베이션 ${pct(R.innovation)}, SK네트웍스 ${pct(R.networks)}, SKC ${pct(R.skc)}, SK스퀘어 ${pct(R.square)}, SK텔레콤 ${pct(R.telecom)}를 가지고 있습니다. SK하이닉스는 SK㈜가 아니라 SK스퀘어가 최대주주입니다.`,
  `2025년 말 공시된 상장 계열사는 ${SK_LISTED.length}곳입니다. 이 가운데 ${SK_LISTED_LEFT.map((c) => c.name).join("·")}는 최대주주가 SK 밖으로 바뀌어, 지금 SK 쪽이 최대주주인 곳은 ${SK_LISTED_NOW.length}곳입니다.`,
];

export const SK_SEO_CRITERIA = [
  "SK㈜ 지분율은 2026년 3분기보고서, 최태원 회장 지분율은 보고서에 적힌 주식 수로 계산했습니다.",
  "SK디스커버리 계열과 일부 자회사 지분율은 언론 보도 값이라 표에 시점을 따로 적었습니다.",
  "SK하이닉스 자사주 소각은 2026년 11월 5일 예정으로 공시됐습니다. 끝났다는 공시를 확인하지 못해 9월 말 지분율을 기본으로 썼습니다.",
  "간접 지분율은 단계별 지분을 곱한 참고값이며 실제 의결권과 다릅니다.",
];
