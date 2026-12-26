// 한국 부자 TOP 10 리포트 데이터.
// 연간 순위: 포브스코리아 「2026 대한민국 50대 부자」(2026-03-27 종가·환율 평가, 4월 13일 발표)
//   https://www.forbeskorea.co.kr/news/articleView.html?idxno=401816
// 12월 주식 평가액: CEO스코어(2026-12-18 기준, 12월 23일 발표)
//   https://ceoscoredaily.com/page/view/2026121814502782366 · https://www.kmib.co.kr/article/20261223500085
// 화면 문구 속 숫자는 아래 값에서 계산한다. (scripts/check-korea-rich-top10.mjs 가 검사)

/** 포브스코리아는 창업 부호에만 표시를 단다. 표시가 없으면 상속·가족 기반으로 묶는다. */
export type WealthType = "inherited" | "self-made";
export type RankStatus = "up" | "down" | "same" | "new";

export type KoreaRichCurrentEntry = {
  rank: number;
  /** null 이면 2025년 50위 안에 없던 사람 */
  prevRank: number | null;
  name: string;
  nameEn: string;
  slug: string;
  netWorthUsdB: number;
  prevNetWorthUsdB: number | null;
  sector: string;
  sourceOfWealth: string;
  wealthType: WealthType;
  summary: string;
  tags: string[];
};

export type StockRankEntry = {
  rank: number;
  name: string;
  role: string;
  /** 2026-12-18 주식 평가액(억원) */
  valueEok: number;
  /** 2025년 말 평가액(억원). 기사에 없으면 null */
  prevEok: number | null;
};

export const WEALTH_TYPE_LABEL: Record<WealthType, string> = {
  inherited: "상속·가족 기반",
  "self-made": "자수성가"
};

const entries: KoreaRichCurrentEntry[] = [
  {
    rank: 1, prevRank: 2, name: "이재용", nameEn: "Jay Y. Lee", slug: "jay-y-lee",
    netWorthUsdB: 21.6, prevNetWorthUsdB: 7.8,
    sector: "전자", sourceOfWealth: "삼성전자", wealthType: "inherited",
    summary: "삼성전자 회장. AI 반도체 수요로 삼성전자 주가가 크게 오르면서 1년 만에 1위로 돌아왔습니다.",
    tags: ["삼성", "반도체"]
  },
  {
    rank: 2, prevRank: 1, name: "김병주", nameEn: "Michael Kim", slug: "michael-kim",
    netWorthUsdB: 9.9, prevNetWorthUsdB: 9.5,
    sector: "금융", sourceOfWealth: "MBK파트너스", wealthType: "self-made",
    summary: "사모펀드 MBK파트너스를 세운 창업자. 자산은 조금 늘었지만 2025년 1위에서 2위로 내려왔습니다.",
    tags: ["사모펀드", "창업"]
  },
  {
    rank: 3, prevRank: 4, name: "서정진", nameEn: "Seo Jung-jin", slug: "seo-jung-jin",
    netWorthUsdB: 8.1, prevNetWorthUsdB: 6.3,
    sector: "바이오", sourceOfWealth: "셀트리온", wealthType: "self-made",
    summary: "셀트리온을 세운 창업자. TOP 10에서 자수성가로 표시된 두 명 중 한 명입니다.",
    tags: ["셀트리온", "창업"]
  },
  {
    rank: 4, prevRank: 3, name: "조정호", nameEn: "Cho Jung-ho", slug: "cho-jung-ho",
    netWorthUsdB: 8.0, prevNetWorthUsdB: 7.7,
    sector: "금융", sourceOfWealth: "메리츠금융그룹", wealthType: "inherited",
    summary: "메리츠금융그룹 회장. 한진그룹 창업주 조중훈의 막내아들로, 전문경영인에게 경영을 맡기며 메리츠를 키웠습니다.",
    tags: ["메리츠", "한진가"]
  },
  {
    rank: 5, prevRank: 9, name: "이부진", nameEn: "Lee Boo-jin", slug: "lee-boo-jin",
    netWorthUsdB: 7.9, prevNetWorthUsdB: 3.1,
    sector: "서비스", sourceOfWealth: "호텔신라·삼성 계열사 지분", wealthType: "inherited",
    summary: "호텔신라 사장. 자산 대부분은 물려받은 삼성 계열사 지분이라 삼성 주가와 함께 늘었습니다.",
    tags: ["삼성", "호텔신라"]
  },
  {
    rank: 6, prevRank: 11, name: "이서현", nameEn: "Lee Seo-hyun", slug: "lee-seo-hyun",
    netWorthUsdB: 7.5, prevNetWorthUsdB: 2.9,
    sector: "서비스", sourceOfWealth: "삼성 계열사 지분", wealthType: "inherited",
    summary: "삼성물산 전략기획담당 사장. 2025년 11위에서 6위로 올라 TOP 10에 들었습니다.",
    tags: ["삼성", "삼성물산"]
  },
  {
    rank: 7, prevRank: 5, name: "정몽구", nameEn: "Chung Mong-koo", slug: "chung-mong-koo",
    netWorthUsdB: 7.3, prevNetWorthUsdB: 3.9,
    sector: "자동차", sourceOfWealth: "현대자동차그룹", wealthType: "inherited",
    summary: "현대자동차그룹 명예회장. 자산은 크게 늘었지만 삼성가의 증가폭이 더 커 순위는 내려갔습니다.",
    tags: ["현대차", "자동차"]
  },
  {
    rank: 8, prevRank: 8, name: "홍라희", nameEn: "Hong Ra-hee", slug: "hong-ra-hee",
    netWorthUsdB: 7.1, prevNetWorthUsdB: 3.2,
    sector: "전자", sourceOfWealth: "삼성전자", wealthType: "inherited",
    summary: "리움미술관 명예관장. 고 이건희 회장의 배우자로 삼성전자 지분을 갖고 있습니다. 2026년에는 이재용 회장에게 삼성물산·삼성전자 주식을 넘겼습니다.",
    tags: ["삼성", "증여"]
  },
  {
    rank: 9, prevRank: 10, name: "정의선", nameEn: "Chung Eui-sun", slug: "chung-eui-sun",
    netWorthUsdB: 6.3, prevNetWorthUsdB: 3.0,
    sector: "자동차", sourceOfWealth: "현대자동차그룹", wealthType: "inherited",
    summary: "현대자동차그룹 회장. 아버지 정몽구 명예회장과 나란히 TOP 10에 올랐습니다.",
    tags: ["현대차", "자동차"]
  },
  {
    rank: 10, prevRank: null, name: "윤대인", nameEn: "Yoon Dae-in", slug: "yoon-dae-in",
    netWorthUsdB: 5.9, prevNetWorthUsdB: null,
    sector: "제약", sourceOfWealth: "삼천당제약", wealthType: "inherited",
    summary: "삼천당제약 회장. 1986년 가족 자금으로 회사를 인수했습니다. 평가 기준일 주가가 111만원이었는데 그 뒤 크게 떨어져, 지금 자산은 이 순위보다 적을 가능성이 큽니다.",
    tags: ["삼천당제약", "주가 급락"]
  }
];

export const STOCK_RANK_2026_12: StockRankEntry[] = [
  { rank: 1, name: "이재용", role: "삼성전자 회장", valueEok: 390594, prevEok: 244126 },
  { rank: 2, name: "이부진", role: "호텔신라 사장", valueEok: 136044, prevEok: 93381 },
  { rank: 3, name: "조정호", role: "메리츠금융그룹 회장", valueEok: 123650, prevEok: null },
  { rank: 4, name: "이서현", role: "삼성물산 사장", valueEok: 121939, prevEok: 86331 },
  // 기사에 개인 값이 없어 삼성가 4명 합계에서 나머지 3명을 뺀 값 (SAMSUNG_FAMILY_STOCK)
  { rank: 5, name: "홍라희", role: "리움미술관 명예관장", valueEok: 96447, prevEok: 110009 },
  { rank: 6, name: "정의선", role: "현대차그룹 회장", valueEok: 65460, prevEok: null },
  { rank: 7, name: "정몽구", role: "현대차그룹 명예회장", valueEok: 63664, prevEok: null },
  { rank: 8, name: "최태원", role: "SK그룹 회장", valueEok: 60214, prevEok: 33331 },
  { rank: 9, name: "곽동신", role: "한미반도체 회장", valueEok: 57084, prevEok: null },
  { rank: 10, name: "조현준", role: "효성 회장", valueEok: 34326, prevEok: 28444 }
];

/** CEO스코어가 발표한 삼성가 4명 합계(억원) */
export const SAMSUNG_FAMILY_STOCK = {
  names: ["이재용", "이부진", "이서현", "홍라희"],
  totalEok: 745024,
  prevTotalEok: 533847
};
export const TOP100_STOCK_TOTAL_EOK = 1995148;

/** 2025년 TOP 10이었다가 빠진 사람 (포브스코리아 2026 순위) */
export const DROPPED_FROM_TOP10 = [
  { name: "김범석", company: "쿠팡", prevRank: 6, rank: 14 },
  { name: "김범수", company: "카카오", prevRank: 7, rank: 13 }
];

/** 2026년 5월 13일 포브스 실시간 순위 1~4위 (억 달러) */
export const FORBES_REALTIME_2026_05 = [
  { name: "이재용", usdB: 34 },
  { name: "이부진", usdB: 12.4 },
  { name: "이서현", usdB: 12 },
  { name: "홍라희", usdB: 11.2 }
];

export const conversionDefaults = {
  /** 포브스코리아가 쓴 환산값(10억 달러 = 1조 4,736억원)에 맞춘 환율 */
  usdKrwRate: 1474,
  /** 서울 전용 84㎡ 2026년 3분기 평균 매매가 (다방, 국토교통부 실거래가 분석) */
  seoul84PriceKrw: 1_279_490_000,
  /** 그랜저 가솔린 2.5 프리미엄 (현대자동차 2026-12-01 가격표) */
  grandeurPriceKrw: 42_450_000
};
/** 2026-12-24 서울 외환시장 마감 환율 */
export const RECENT_USD_KRW = { date: "12월 24일", rate: 1335.4 };

export function usdBillionToKrw(netWorthUsdB: number, usdKrwRate: number): number {
  return netWorthUsdB * 1_000_000_000 * usdKrwRate;
}

export function formatKrwLarge(value: number): string {
  const totalEok = Math.round(value / 100_000_000);
  const jo = Math.floor(totalEok / 10000);
  const eok = totalEok % 10000;
  if (jo === 0) return `${eok.toLocaleString("ko-KR")}억원`;
  return eok === 0 ? `${jo.toLocaleString("ko-KR")}조원` : `${jo.toLocaleString("ko-KR")}조 ${eok.toLocaleString("ko-KR")}억원`;
}

/** 표에 쓰는 짧은 값: 31.8조원 */
export function formatJo(krw: number): string {
  return `${(krw / 1_000_000_000_000).toFixed(1)}조원`;
}

export function formatUsdB(value: number): string {
  return `${(Math.round(value * 100) / 10).toLocaleString("ko-KR")}억 달러`;
}

export function rankStatusOf(entry: KoreaRichCurrentEntry): RankStatus {
  if (entry.prevRank == null) return "new";
  if (entry.prevRank === entry.rank) return "same";
  return entry.prevRank > entry.rank ? "up" : "down";
}

const krwOf = (entry: KoreaRichCurrentEntry) => usdBillionToKrw(entry.netWorthUsdB, conversionDefaults.usdKrwRate);
const eokToKrw = (eok: number) => eok * 100_000_000;
const [first, second] = entries;
const lastEntry = entries[entries.length - 1];
const selfMade = entries.filter((entry) => entry.wealthType === "self-made");
const inherited = entries.filter((entry) => entry.wealthType === "inherited");
const newToTop10 = entries.filter((entry) => entry.prevRank == null || entry.prevRank > 10);
const samsungFamily = entries.filter((entry) => SAMSUNG_FAMILY_STOCK.names.includes(entry.name));
const samsungFamilyUsdB = samsungFamily.reduce((sum, entry) => sum + entry.netWorthUsdB, 0);
const top10UsdB = entries.reduce((sum, entry) => sum + entry.netWorthUsdB, 0);
const names = (list: { name: string }[]) => list.map((item) => item.name).join("·");
const pct = (now: number, before: number) => Math.round((now / before - 1) * 100);
const [stockFirst, stockSecond] = STOCK_RANK_2026_12;
const hongStock = STOCK_RANK_2026_12.find((item) => item.name === "홍라희")!;
const stockNewcomers = STOCK_RANK_2026_12.filter((item) => !entries.some((entry) => entry.name === item.name));

export const KRT_STATS = {
  top10UsdB,
  topThreeShare: Math.round((entries.slice(0, 3).reduce((sum, entry) => sum + entry.netWorthUsdB, 0) / top10UsdB) * 100),
  selfMadeCount: selfMade.length,
  inheritedCount: inherited.length,
  selfMadeNames: names(selfMade),
  newToTop10Names: names(newToTop10),
  newToTop10Count: newToTop10.length,
  samsungFamilyUsdB,
  samsungFamilyShare: Math.round((samsungFamilyUsdB / top10UsdB) * 100),
  top50UsdB: 175,
  top50PrevUsdB: 99,
  top50ChangePercent: 77,
  minEntryUsdB: 1
};

const firstJo = Math.round(krwOf(first) / 1_000_000_000_000);
const firstRecentKrw = usdBillionToKrw(first.netWorthUsdB, RECENT_USD_KRW.rate);

export const koreaRichTop10Seed = {
  meta: {
    title: `한국 부자 순위 2026 TOP 10 | 1위 이재용 재산 ${firstJo}조원`,
    description: `2026년 한국 부자 순위 1위는 이재용 ${firstJo}조원, 2위는 ${second.name} ${Math.round(krwOf(second) / 1e12)}조원입니다. 10명의 재산과 작년 순위, 12월 18일 기준 주식 부자 순위까지 한눈에 비교하세요.`,
    h1: "2026 한국 부자 순위 TOP 10",
    heroDescription: `포브스 2026년 순위 1위는 이재용 삼성전자 회장으로 재산은 약 ${firstJo}조원입니다. 10명의 재산을 작년과 비교하고, 12월 주식 평가액 순위도 함께 보여드립니다.`,
    methodology:
      "연간 순위는 포브스코리아 「2026 대한민국 50대 부자」의 추정치입니다. 2026년 3월 27일 주가와 환율로 평가해 4월에 발표했습니다. 포브스 실시간 순위와는 값이 다릅니다.",
    caution:
      "재산은 통장에 든 현금이 아니라 주식과 비상장회사 지분의 가치를 추정한 값입니다. 아파트·자동차 환산은 크기를 가늠하기 위한 참고값입니다."
  },
  conversionDefaults,
  wealthTypeLabels: WEALTH_TYPE_LABEL,
  entries,
  interpretationPoints: [
    {
      title: `삼성가 ${samsungFamily.length}명이 TOP 10 재산의 ${KRT_STATS.samsungFamilyShare}%`,
      body: `${names(samsungFamily)} ${samsungFamily.length}명의 재산을 더하면 ${formatUsdB(samsungFamilyUsdB)}입니다. 5월 13일 포브스 실시간 순위에서는 이 네 명이 1~4위를 모두 차지했습니다.`
    },
    {
      title: `자수성가는 ${selfMade.length}명뿐`,
      body: `포브스코리아가 TOP 10에서 자수성가로 표시한 사람은 ${names(selfMade)}입니다. 50명 전체로 넓히면 창업 부호 23명, 상속 부호 27명으로 비슷합니다.`
    },
    {
      title: "쿠팡·카카오 창업자는 TOP 10 밖으로",
      body: `${DROPPED_FROM_TOP10.map((item) => `${item.company} ${item.name}은 ${item.prevRank}위에서 ${item.rank}위`).join(", ")}로 내려갔습니다. 반도체와 삼성·현대차 주가가 더 크게 올랐기 때문입니다.`
    }
  ],
  intro: [
    `포브스가 뽑은 2026년 한국 부자 1위는 이재용 삼성전자 회장입니다. 재산은 ${formatUsdB(first.netWorthUsdB)}로, 발표 무렵 환율로 약 ${firstJo}조원입니다. 2025년 ${formatUsdB(first.prevNetWorthUsdB!)}에서 ${formatUsdB(first.netWorthUsdB - first.prevNetWorthUsdB!)}가 늘어 ${second.name} MBK파트너스 회장을 제치고 1년 만에 1위로 돌아왔습니다. 50명의 재산을 모두 더하면 ${formatUsdB(KRT_STATS.top50UsdB)}로, 1년 전보다 ${KRT_STATS.top50ChangePercent}% 늘었습니다.`,
    `이 순위는 3월 27일 주가로 매긴 것이라 연말 상황과는 차이가 있습니다. CEO스코어가 12월 18일 주가로 다시 계산한 주식 평가액은 ${stockFirst.name} ${formatKrwLarge(eokToKrw(stockFirst.valueEok))}, ${stockSecond.name} ${formatKrwLarge(eokToKrw(stockSecond.valueEok))} 순입니다. ${names(stockNewcomers)}은 포브스 TOP 10에는 없지만 12월 주식 부자 10위 안에 들었습니다.`,
    `두 순위는 세는 대상이 다릅니다. 포브스는 비상장회사 지분까지 넣어 전체 재산을 추정하고, CEO스코어는 상장회사 주식만 셉니다. 그래서 사모펀드 회사 지분이 재산의 대부분인 ${second.name} 회장은 포브스 2위인데도 주식 부자 순위에는 보이지 않습니다. 두 표의 금액을 그대로 빼거나 더해 비교하지 않는 것이 좋습니다.`,
    `원화 금액은 환율에 따라 달라집니다. 같은 ${formatUsdB(first.netWorthUsdB)}도 발표 무렵 환율 ${conversionDefaults.usdKrwRate.toLocaleString("ko-KR")}원으로는 ${formatJo(krwOf(first))}이지만, ${RECENT_USD_KRW.date} 마감 환율 ${RECENT_USD_KRW.rate.toLocaleString("ko-KR")}원으로는 ${formatJo(firstRecentKrw)}입니다. 아래 입력칸에서 환율과 아파트·그랜저 가격을 바꾸면 환산값이 바로 다시 계산되니, 오늘 환율로 바꿔 확인해 보세요.`
  ],
  faq: [
    {
      q: "2026년 한국 부자 1위는 누구인가요?",
      a: `이재용 삼성전자 회장입니다. 포브스가 3월 27일 기준으로 추정한 재산은 ${formatUsdB(first.netWorthUsdB)}(약 ${firstJo}조원)입니다. 12월 18일 주식 평가액으로도 ${formatKrwLarge(eokToKrw(stockFirst.valueEok))}으로 1위입니다.`
    },
    {
      q: "포브스 순위와 주식 부자 순위는 왜 다른가요?",
      a: "포브스는 비상장회사 지분을 포함한 전체 재산을 추정하고, CEO스코어는 상장회사 주식 가치만 계산합니다. 기준일도 3월 27일과 12월 18일로 다릅니다."
    },
    {
      q: `홍라희 명예관장의 주식 평가액은 왜 줄었나요?`,
      a: `이재용 회장에게 주식을 넘긴 영향이 큽니다. 1월에 삼성물산 주식을 증여했고, 10월과 11월에 삼성전자 주식을 각각 매도하고 증여했습니다. 평가액은 1년 사이 ${formatKrwLarge(eokToKrw(hongStock.prevEok!))}에서 ${formatKrwLarge(eokToKrw(hongStock.valueEok))}으로 줄었습니다. 발표된 삼성가 합계에서 나머지 3명을 빼서 구한 값입니다.`
    },
    {
      q: "윤대인 회장은 지금도 10위인가요?",
      a: `${formatUsdB(lastEntry.netWorthUsdB)}는 삼천당제약 주가가 111만원이던 3월 27일 기준입니다. 그 직후 주가가 50만원대까지 떨어져, 현재 재산은 이보다 적을 가능성이 큽니다.`
    },
    {
      q: "순위에 나온 재산은 현금인가요?",
      a: "아닙니다. 대부분 회사 주식과 지분의 가치입니다. 한꺼번에 팔면 주가가 떨어지고 세금도 내야 해서 그 금액을 그대로 손에 쥘 수는 없습니다."
    },
    {
      q: "자수성가와 상속은 어떻게 나눴나요?",
      a: "포브스코리아가 자수성가로 표시한 사람만 자수성가로 분류하고, 표시가 없는 사람은 상속·가족 기반으로 묶었습니다. 물려받은 회사를 크게 키운 경우도 상속·가족 기반에 들어갑니다."
    }
  ]
};

/** 기사로 확인한 포브스 연간 순위의 재산(억 달러 단위가 아니라 10억 달러). 확인하지 못한 해는 넣지 않는다. */
const PAST_NET_WORTH: Record<string, [number, number][]> = {
  "jay-y-lee": [[2022, 9.2], [2023, 8.0], [2024, 11.5]],
  "michael-kim": [[2022, 7.7], [2023, 9.7], [2024, 9.7]],
  "seo-jung-jin": [[2022, 6.9], [2023, 5.7], [2024, 7.5]],
  "cho-jung-ho": [[2024, 6.2]],
  "chung-mong-koo": [[2024, 4.6]],
  "chung-eui-sun": [[2024, 3.4]]
};

export const koreaCurrentTop10HistorySeed = entries.map((entry) => ({
  slug: entry.slug,
  history: [
    ...(PAST_NET_WORTH[entry.slug] ?? []),
    ...(entry.prevNetWorthUsdB != null ? [[2025, entry.prevNetWorthUsdB]] : []),
    [2026, entry.netWorthUsdB]
  ].map(([year, netWorthUsdB]) => ({ year, netWorthUsdB }))
}));

export const stockChangePercent = (item: StockRankEntry): number | null =>
  item.prevEok == null ? null : pct(item.valueEok, item.prevEok);
