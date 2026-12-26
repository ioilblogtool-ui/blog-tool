import type { GroupCompany, GroupOwnershipMeta, GroupOwnershipFaqItem } from "./groupOwnershipTypes";

/**
 * 지분율은 모두 전자공시시스템(DART) 원문에서 확인한 보통주 기준 값이다.
 * 값을 바꿀 때는 rcpNo(접수번호)와 baseDate(기준일)를 함께 바꾼다.
 * scripts/check-samsung-ownership.mjs 가 주식 수와 지분율이 맞는지 다시 계산한다.
 */
export const dartUrl = (rcpNo: string) => `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${rcpNo}`;
export const pct = (rate: number) => `${rate.toFixed(2)}%`;

export const SAMSUNG_META: GroupOwnershipMeta & { publishedAt: string } = {
  groupId: "samsung",
  groupName: "삼성",
  isLegalHoldingCompany: false,
  holdingCompanyNote:
    "아닙니다. 공정거래법상 지주회사는 없습니다. 이재용 회장이 최대주주인 삼성물산이 삼성생명의 최대주주이고, 삼성생명이 다시 삼성전자의 최대주주라서 삼성물산이 사실상 맨 위에 있습니다.",
  affiliateCount: 67,
  affiliateCountBaseDate: "2026-05-01",
  affiliateCountConfidence: "HIGH",
  listedAffiliateCount: 18,
  fairTradeRank: 1,
  publishedAt: "2026-07-16",
  updatedAt: "2026-12-26",
  dataSourceNotice:
    "지분율은 전자공시시스템(DART)에 올라온 각 회사 보고서에서 직접 확인한 보통주 기준 값입니다. 우선주까지 넣어 계산한 기사와는 숫자가 다를 수 있습니다.",
};

export interface SamsungListedCompany {
  name: string;
  stockCode: string;
  market: "KOSPI" | "KOSDAQ";
  financial: boolean;
  topHolder: string;
  topRate: number;
  /** 최대주주와 특수관계인을 합친 지분율(보통주) */
  totalRate: number;
  /** 눈여겨볼 다른 주주 */
  others: string;
  baseDate: string;
  rcpNo: string;
}

const Q3 = "2026-09-30";

export const SAMSUNG_LISTED: SamsungListedCompany[] = [
  { name: "삼성물산", stockCode: "028260", market: "KOSPI", financial: false, topHolder: "이재용", topRate: 22.01, totalRate: 38.06, others: "이서현 7.19%, 이부진 6.45%", baseDate: "2026-11-23", rcpNo: "20261123800686" },
  { name: "삼성생명", stockCode: "032830", market: "KOSPI", financial: true, topHolder: "삼성물산", topRate: 19.34, totalRate: 43.56, others: "이재용 10.44%, 이부진 5.76%", baseDate: Q3, rcpNo: "20261116001950" },
  { name: "삼성전자", stockCode: "005930", market: "KOSPI", financial: false, topHolder: "삼성생명", topRate: 8.51, totalRate: 19.69, others: "삼성물산 5.11%, 이재용 1.99%", baseDate: "2026-12-09", rcpNo: "20261209800598" },
  { name: "삼성바이오로직스", stockCode: "207940", market: "KOSPI", financial: false, topHolder: "삼성물산", topRate: 43.06, totalRate: 74.3, others: "삼성전자 31.22%", baseDate: Q3, rcpNo: "20261116001659" },
  { name: "삼성에피스홀딩스", stockCode: "0126Z0", market: "KOSPI", financial: false, topHolder: "삼성물산", topRate: 43.06, totalRate: 74.3, others: "삼성전자 31.22%", baseDate: Q3, rcpNo: "20261113001271" },
  { name: "삼성SDS", stockCode: "018260", market: "KOSPI", financial: false, topHolder: "삼성전자", topRate: 22.58, totalRate: 48.91, others: "삼성물산 17.08%, 이재용 9.20%", baseDate: Q3, rcpNo: "20261116001778" },
  { name: "삼성SDI", stockCode: "006400", market: "KOSPI", financial: false, topHolder: "삼성전자", topRate: 19.44, totalRate: 20.22, others: "삼성문화재단 0.50%", baseDate: Q3, rcpNo: "20261116002248" },
  { name: "삼성전기", stockCode: "009150", market: "KOSPI", financial: false, topHolder: "삼성전자", topRate: 23.69, totalRate: 23.77, others: "", baseDate: Q3, rcpNo: "20261116001915" },
  { name: "삼성중공업", stockCode: "010140", market: "KOSPI", financial: false, topHolder: "삼성전자", topRate: 15.23, totalRate: 20.83, others: "삼성생명 2.92%, 삼성전기 2.06%", baseDate: Q3, rcpNo: "20261116001822" },
  { name: "제일기획", stockCode: "030000", market: "KOSPI", financial: false, topHolder: "삼성전자", topRate: 25.24, totalRate: 28.31, others: "삼성카드 3.04%", baseDate: Q3, rcpNo: "20261116001563" },
  { name: "삼성E&A", stockCode: "028050", market: "KOSPI", financial: false, topHolder: "삼성SDI", topRate: 11.69, totalRate: 20.56, others: "삼성물산 6.97%, 이재용 1.54%", baseDate: Q3, rcpNo: "20261116001232" },
  { name: "멀티캠퍼스", stockCode: "067280", market: "KOSDAQ", financial: false, topHolder: "삼성SDS", topRate: 62.4, totalRate: 62.47, others: "", baseDate: Q3, rcpNo: "20261116001017" },
  { name: "삼성화재", stockCode: "000810", market: "KOSPI", financial: true, topHolder: "삼성생명", topRate: 15.9, totalRate: 19.63, others: "삼성문화재단 3.25%", baseDate: Q3, rcpNo: "20261116001792" },
  { name: "삼성카드", stockCode: "029780", market: "KOSPI", financial: true, topHolder: "삼성생명", topRate: 71.86, totalRate: 71.87, others: "", baseDate: Q3, rcpNo: "20261116001786" },
  { name: "삼성증권", stockCode: "016360", market: "KOSPI", financial: true, topHolder: "삼성생명", topRate: 29.39, totalRate: 29.62, others: "삼성문화재단 0.22%", baseDate: Q3, rcpNo: "20261116001244" },
  { name: "호텔신라", stockCode: "008770", market: "KOSPI", financial: false, topHolder: "삼성생명", topRate: 7.3, totalRate: 16.9, others: "삼성전자 5.1%, 삼성증권 3.1%", baseDate: Q3, rcpNo: "20261116000981" },
  { name: "삼성FN리츠", stockCode: "448730", market: "KOSPI", financial: false, topHolder: "삼성생명", topRate: 19.51, totalRate: 38.9, others: "삼성화재 18.73%", baseDate: "2026-07-31", rcpNo: "20261007000407" },
  { name: "에스원", stockCode: "012750", market: "KOSPI", financial: false, topHolder: "일본 세콤", topRate: 25.65, totalRate: 25.65, others: "삼성SDI 11.03%, 삼성생명 5.34%", baseDate: Q3, rcpNo: "20261116001584" },
];

export const listedBy = (name: string): SamsungListedCompany => {
  const found = SAMSUNG_LISTED.find((c) => c.name === name);
  if (!found) throw new Error(`삼성 상장사 목록에 없음: ${name}`);
  return found;
};

const cnt = listedBy("삼성물산");
const life = listedBy("삼성생명");
const elec = listedBy("삼성전자");
const bio = listedBy("삼성바이오로직스");
const sds = listedBy("삼성SDS");
const sdi = listedBy("삼성SDI");
const ena = listedBy("삼성E&A");

/** 보통주 발행주식 총수. 지분율 검산용 */
export const COMMON_SHARES = { cnt: 162_167_581, life: 200_000_000, elec: 5_846_278_608, sds: 77_377_800 };

/** 총수 일가 개인 지분. 삼성물산 11/23, 삼성전자 12/9, 삼성생명·삼성SDS 9/30 기준 */
export const SAMSUNG_FAMILY = [
  {
    name: "이재용",
    shares: { cnt: 35_688_797, life: 20_879_591, elec: 116_239_296, sds: 7_118_713 },
    rate: { cnt: 22.01, life: 10.44, elec: 1.99, sds: 9.2 },
  },
  {
    name: "이서현",
    shares: { cnt: 11_662_168, life: 2_305_923, elec: 45_574_190, sds: 0 },
    rate: { cnt: 7.19, life: 1.15, elec: 0.78, sds: 0 },
  },
  {
    name: "이부진",
    shares: { cnt: 10_456_450, life: 11_524_174, elec: 41_745_681, sds: 0 },
    rate: { cnt: 6.45, life: 5.76, elec: 0.71, sds: 0 },
  },
  {
    name: "홍라희",
    shares: { cnt: 0, life: 0, elec: 54_153_600, sds: 3_233 },
    rate: { cnt: 0, life: 0, elec: 0.93, sds: 0 },
  },
];

const lee = SAMSUNG_FAMILY[0];

/** 삼성물산이 가진 삼성전자 지분 */
export const CNT_TO_ELEC = 5.11;
const BIO_BY_ELEC = 31.22;
const SDS_BY_CNT = 17.08;

export const SAMSUNG_KPI_CARDS = [
  { label: "이재용 → 삼성물산", value: pct(lee.rate.cnt), note: "최대주주" },
  { label: "이재용 → 삼성생명", value: pct(lee.rate.life), note: "개인 1위" },
  { label: "이재용 → 삼성SDS", value: pct(lee.rate.sds), note: "개인 1위" },
  { label: "이재용 → 삼성전자", value: pct(lee.rate.elec), note: "11월 증여 뒤, 9월엔 1.67%" },
  { label: "삼성전자 최대주주", value: `${elec.topHolder} ${pct(elec.topRate)}`, note: `특수관계인 합치면 ${pct(elec.totalRate)}` },
  { label: "삼성물산 가족·재단 합계", value: pct(cnt.totalRate), note: "이재용 회장과 특수관계인" },
];

// 지분 연결도 노드. 가장 비중이 큰 상위 주주만 선으로 잇고 나머지는 secondaryStakes 로 적는다
export const SAMSUNG_TREE_NODES: GroupCompany[] = [
  { id: "owner", name: "이재용 외 특수관계인", listed: false, sector: "NON_FINANCIAL", role: "OWNER_FAMILY", primaryParentId: null, primaryRatePercent: null },
  { id: "samsung-cnt", name: cnt.name, stockCode: cnt.stockCode, listed: true, market: cnt.market, sector: "NON_FINANCIAL", role: "CORE_COMPANY", primaryParentId: "owner", primaryRatePercent: cnt.totalRate },
  // 휴대폰에서 첫 화면에 위쪽 회사가 보이도록 가지가 짧은 회사를 먼저 둔다
  { id: "samsung-bio", name: bio.name, stockCode: bio.stockCode, listed: true, market: bio.market, sector: "NON_FINANCIAL", role: "AFFILIATE", primaryParentId: "samsung-cnt", primaryRatePercent: bio.topRate, secondaryStakes: [{ holderName: "삼성전자", ratePercent: BIO_BY_ELEC }] },
  { id: "samsung-life", name: life.name, stockCode: life.stockCode, listed: true, market: life.market, sector: "FINANCIAL", role: "AFFILIATE", primaryParentId: "samsung-cnt", primaryRatePercent: life.topRate, secondaryStakes: [{ holderName: "이재용", ratePercent: lee.rate.life }] },
  { id: "samsung-elec", name: elec.name, stockCode: elec.stockCode, listed: true, market: elec.market, sector: "NON_FINANCIAL", role: "AFFILIATE", primaryParentId: "samsung-life", primaryRatePercent: elec.topRate, secondaryStakes: [{ holderName: "삼성물산", ratePercent: CNT_TO_ELEC }] },
  { id: "samsung-sds", name: sds.name, stockCode: sds.stockCode, listed: true, market: sds.market, sector: "NON_FINANCIAL", role: "AFFILIATE", primaryParentId: "samsung-elec", primaryRatePercent: sds.topRate, secondaryStakes: [{ holderName: "삼성물산", ratePercent: SDS_BY_CNT }] },
  { id: "samsung-sdi", name: sdi.name, stockCode: sdi.stockCode, listed: true, market: sdi.market, sector: "NON_FINANCIAL", role: "AFFILIATE", primaryParentId: "samsung-elec", primaryRatePercent: sdi.topRate },
];

/** 2026년에 실제로 있었던 지분 변동. rate 는 변동 직후 이재용 회장 지분율 */
export const SAMSUNG_CHANGES_2026 = [
  { date: "2026-01-02", company: "삼성물산", event: "홍라희 관장이 가진 1,808,577주 전부를 증여받음", before: 19.93, after: 21.0, rcpNo: "20261116001950" },
  { date: "2026-03-13", company: "삼성물산", event: "회사가 자사주 7,807,563주를 소각해 전체 주식이 줄어듦", before: 21.0, after: 22.01, rcpNo: "20261116001950" },
  { date: "2026-10-12", company: "삼성전자", event: "홍라희 관장에게서 7,667,100주를 장외에서 사들임", before: 1.67, after: 1.8, rcpNo: "20261013800651" },
  { date: "2026-11-12", company: "삼성전자", event: "홍라희 관장에게서 11,158,000주를 증여받음", before: 1.8, after: 1.99, rcpNo: "20261113801935" },
];

const chain = (...rates: number[]) => rates.reduce((acc, r) => (acc * r) / 100, 100);
export const about = (rate: number) => `약 ${pct(rate)}`;

/** 삼성물산이 삼성생명을 거쳐 가진 삼성전자 지분(단순 곱) */
export const CNT_VIA_LIFE = chain(life.topRate, elec.topRate);

/** 이재용 회장 지분을 삼성전자까지 단순 곱으로 따라간 값 */
export const SAMSUNG_LEE_PATHS = [
  { label: "직접 보유", formula: "보통주 116,239,296주", rate: lee.rate.elec },
  { label: "삼성물산을 거쳐", formula: `${pct(lee.rate.cnt)} × ${pct(CNT_TO_ELEC)}`, rate: chain(lee.rate.cnt, CNT_TO_ELEC) },
  { label: "삼성생명을 거쳐", formula: `${pct(lee.rate.life)} × ${pct(elec.topRate)}`, rate: chain(lee.rate.life, elec.topRate) },
  { label: "삼성물산과 삼성생명을 거쳐", formula: `${pct(lee.rate.cnt)} × ${pct(life.topRate)} × ${pct(elec.topRate)}`, rate: chain(lee.rate.cnt, life.topRate, elec.topRate) },
];
export const SAMSUNG_LEE_TOTAL = SAMSUNG_LEE_PATHS.reduce((sum, p) => sum + p.rate, 0);

/** 상장사 최대주주만 따라간 가장 긴 줄기 */
export const SAMSUNG_LONGEST_CHAIN = [cnt.name, life.name, elec.name, sdi.name, ena.name];

export const SAMSUNG_GROUP_COMPARISON = [
  { group: "삼성", holding: "없음", core: "삼성물산", feature: "보험사가 삼성전자 최대주주" },
  { group: "SK", holding: "SK㈜", core: "SK㈜", feature: "SK스퀘어가 SK하이닉스 보유" },
  { group: "LG", holding: "㈜LG", core: "㈜LG", feature: "전형적인 지주회사" },
  { group: "현대차", holding: "없음", core: "현대모비스", feature: "순환출자가 남아 있음" },
];

export const SAMSUNG_INVESTOR_INSIGHTS = [
  {
    title: "보험사가 삼성전자를 가진 구조",
    body: `금융회사가 비금융 계열사 지분을 10% 넘게 가지려면 따로 승인을 받아야 합니다. 삼성생명 ${pct(elec.topRate)}와 삼성화재 1.49%를 더하면 딱 10% 선입니다. 삼성전자가 자사주를 소각하면 지분율이 저절로 올라가서, 2026년에도 두 회사가 삼성전자 주식을 일부 팔아 비율을 맞췄습니다.`,
  },
  {
    title: "자사주 소각의 효과",
    body: "주식을 한 주도 더 사지 않아도 회사가 자사주를 없애면 남은 주주의 지분율이 올라갑니다. 이재용 회장의 삼성물산 지분율이 3월에 21.00%에서 22.01%로 오른 것이 이 경우입니다.",
  },
  {
    title: "삼성물산 주가와 보유 지분",
    body: "삼성물산이 가진 삼성전자·삼성생명·삼성바이오로직스 지분의 값이 올라도 삼성물산 주가가 똑같이 오르지는 않습니다. 쉽게 팔 수 없는 지분이고, 팔 때 세금도 들기 때문에 시장은 보통 할인해서 평가합니다.",
  },
];

export const SAMSUNG_STRUCTURE_TIMELINE = [
  { year: "2014", event: "삼성SDS·제일모직 상장", impact: "제일모직은 이듬해 삼성물산과 합치면서 지금 구조의 뼈대가 됐습니다." },
  { year: "2015", event: "제일모직·삼성물산 합병", impact: "9월에 합병 등기를 마쳤고, 합친 회사 이름을 삼성물산으로 바꿨습니다." },
  { year: "2016", event: "삼성바이오로직스 상장", impact: "삼성물산이 가진 지분 가운데 규모가 큰 상장사가 하나 더 생겼습니다." },
  { year: "2025", event: "삼성에피스홀딩스 분할", impact: "11월에 삼성바이오로직스에서 나뉘어 상장사가 됐습니다. 두 회사의 주주 구성은 같습니다." },
  { year: "2026", event: "홍라희 관장 지분 이전", impact: "삼성물산 주식은 전부, 삼성전자 주식은 일부가 이재용 회장에게 넘어갔습니다." },
];

export const SAMSUNG_FAQ: GroupOwnershipFaqItem[] = [
  {
    question: "이재용 회장의 삼성전자 지분율은 얼마인가요?",
    answer: `보통주 기준 ${pct(lee.rate.elec)}, 116,239,296주입니다(2026년 12월 9일 공시). 9월 말에는 1.67%였지만 10월에 어머니 홍라희 관장의 주식을 사들이고 11월에 증여를 받아 늘었습니다. 우선주까지 넣어 전체 주식 수로 나누면 1.75%입니다.`,
  },
  {
    question: "삼성전자 최대주주는 누구인가요?",
    answer: `${elec.topHolder}입니다. 보통주 ${pct(elec.topRate)}를 가지고 있습니다. 삼성물산이 ${pct(CNT_TO_ELEC)}로 뒤를 잇고, 가족과 재단까지 모두 합치면 ${pct(elec.totalRate)}입니다.`,
  },
  {
    question: "삼성전자 특수관계인 지분이 17.32%라는 자료도 있던데요?",
    answer: `나누는 기준이 다릅니다. 보통주만 놓고 계산하면 ${pct(elec.totalRate)}, 의결권이 없는 우선주까지 전체 주식 수에 넣으면 17.32%입니다. 같은 날 같은 공시에 두 숫자가 함께 나옵니다.`,
  },
  {
    question: "삼성은 지주회사 체제인가요?",
    answer: "아닙니다. SK나 LG와 달리 공정거래법상 지주회사가 없습니다. 이재용 회장이 최대주주인 삼성물산이 삼성생명을, 삼성생명이 삼성전자를 잇는 방식입니다.",
  },
  {
    question: "홍라희 관장은 지분을 모두 넘겼나요?",
    answer: "삼성물산 주식은 2026년 1월에 모두 증여했습니다. 삼성전자 주식은 54,153,600주, 0.93%가 남아 있습니다(2026년 12월 9일 공시).",
  },
  {
    question: "삼성 상장 계열사는 몇 개인가요?",
    answer: `${SAMSUNG_META.listedAffiliateCount}개입니다. 멀티캠퍼스만 코스닥이고 나머지는 모두 코스피입니다. 공정거래위원회가 2026년 5월 1일 기준으로 집계한 삼성 계열사는 상장·비상장을 합쳐 ${SAMSUNG_META.affiliateCount}개입니다.`,
  },
  {
    question: "에스원도 삼성 계열사인가요?",
    answer: "네, 삼성 계열사입니다. 다만 최대주주는 지분 25.65%를 가진 일본 보안회사 세콤입니다. 삼성SDI가 11.03%, 삼성생명이 5.34%를 가지고 있습니다.",
  },
];

export const SAMSUNG_SEO_INTRO = [
  `삼성에는 SK나 LG 같은 지주회사가 없습니다. 이재용 회장이 최대주주인 삼성물산이 삼성생명 ${pct(life.topRate)}를, 삼성생명이 삼성전자 ${pct(elec.topRate)}를 가지는 식으로 이어집니다. 그래서 이재용 회장의 삼성전자 직접 지분은 ${pct(lee.rate.elec)}뿐이지만, 삼성물산과 삼성생명까지 함께 봐야 실제 구조가 보입니다.`,
  `2026년에는 어머니 홍라희 관장의 주식이 이재용 회장에게 많이 넘어갔습니다. 1월에 삼성물산 1,808,577주를 증여했고, 10월과 11월에는 삼성전자 주식 18,825,100주를 매매와 증여로 넘겼습니다. 이 과정에서 이재용 회장의 삼성전자 지분율은 1.67%에서 ${pct(lee.rate.elec)}로 올랐습니다. 예전 자료에는 이 변동이 빠져 있을 수 있습니다.`,
  `삼성생명도 눈여겨볼 회사입니다. 삼성물산이 ${pct(life.topRate)}로 최대주주이고 이재용 회장이 개인으로 ${pct(lee.rate.life)}를 더 가지고 있습니다. 삼성생명은 삼성전자뿐 아니라 삼성화재, 삼성카드, 삼성증권, 호텔신라, 삼성FN리츠의 최대주주이기도 해서 금융 계열사 대부분이 이 회사 아래에 있습니다.`,
  `상장사끼리 최대주주를 따라가면 가장 긴 줄기는 ${SAMSUNG_LONGEST_CHAIN.join(", ")} 순서로 ${SAMSUNG_LONGEST_CHAIN.length}단계입니다. 반대로 에스원은 삼성 계열사인데도 최대주주가 일본 세콤입니다. 상장사 ${SAMSUNG_META.listedAffiliateCount}곳의 최대주주와 지분율, 공시 원문은 위 표에서 회사별로 확인할 수 있습니다.`,
];

export const SAMSUNG_SEO_CRITERIA = [
  "지분율은 의결권이 있는 보통주 기준이며, 보험 고객의 돈으로 산 특별계정 주식은 최대주주 지분율에서 뺐습니다.",
  "삼성전자는 2026년 12월 9일, 삼성물산은 11월 23일 변동신고서 기준입니다. 나머지는 9월 30일 기준 분기보고서이고, 결산 시기가 다른 삼성FN리츠만 7월 31일 기준입니다.",
  `계열사 수는 공정거래위원회가 2026년 5월 1일 기준으로 지정한 공시대상기업집단 자료입니다.`,
  "여러 회사를 거친 지분율은 지분율끼리 곱한 참고 계산이며, 실제 의결권과는 다릅니다.",
];

