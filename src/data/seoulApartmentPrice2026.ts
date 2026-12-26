// 숫자는 전부 seoulApartmentTrades.json 에서 온다. (scripts/update-seoul-apartment-trades.mjs 로 새로 받는다)
import trades from "./seoulApartmentTrades.json";

/** 단위: 만원 */
export type SeoulAptDistrict = (typeof trades.districts)[number];

const MIN_COUNT = 20;
const rate = (now: number | null, before: number | null) => (now && before ? (now / before - 1) * 100 : null);

export const SAP_PERIOD = {
  asOf: trades.asOf,
  label: `${trades.year}년 1~${trades.lastMonth}월`,
  prevLabel: `${trades.year - 1}년 1~${trades.lastMonth}월`,
  newerFrom: trades.year - 9,
  olderTo: trades.year - 25,
};

export const SAP_CITY = { ...trades.city84, change: rate(trades.city84.median, trades.city84.prevMedian) };

/** 작년 같은 기간 자료가 25개 구 모두 있을 때만 작년 비교를 보여준다 */
export const SAP_HAS_PREV = trades.districts.every((item) => item.m84.prevCount > 0);

export const DISTRICT_IDS: Record<string, string> = {
  강남구: "gangnam", 서초구: "seocho", 송파구: "songpa", 용산구: "yongsan", 성동구: "seongdong",
  마포구: "mapo", 양천구: "yangcheon", 광진구: "gwangjin", 동작구: "dongjak", 종로구: "jongno",
  중구: "jung", 영등포구: "yeongdeungpo", 강동구: "gangdong", 서대문구: "seodaemun", 동대문구: "dongdaemun",
  성북구: "seongbuk", 강서구: "gangseo", 은평구: "eunpyeong", 관악구: "gwanak", 구로구: "guro",
  중랑구: "jungnang", 노원구: "nowon", 금천구: "geumcheon", 강북구: "gangbuk", 도봉구: "dobong",
};

const areas: Record<string, { name: string; text: string }[]> = {
  강남구: [
    { name: "압구정·청담", text: "한강변과 재건축 기대가 겹칩니다. 거래가 적어 한 건만으로도 시세가 달라 보일 수 있습니다." },
    { name: "대치·도곡", text: "학원가와 학교 때문에 찾는 사람이 많습니다. 같은 동에서도 준공연도에 따라 가격 차이가 큽니다." },
    { name: "개포·일원", text: "재건축을 마친 새 대단지가 모여 있어 강남구 안에서 84㎡ 거래를 비교하기 쉬운 곳입니다." },
    { name: "삼성·역삼", text: "회사와 가까운 곳을 찾는 수요가 많고, 단지 규모가 작은 곳도 섞여 있습니다." },
  ],
  송파구: [
    { name: "잠실·신천", text: "엘스·리센츠·트리지움처럼 큰 단지가 붙어 있어 거래가 많고 비교하기 쉽습니다." },
    { name: "가락", text: "헬리오시티는 세대 수가 많아 같은 84㎡라도 동과 층에 따라 가격 폭이 넓습니다." },
    { name: "방이·오륜", text: "올림픽공원 옆 오래된 대단지는 재건축 기대가 가격에 섞여 있습니다." },
    { name: "문정·장지", text: "업무지구와 가깝고, 잠실보다 낮은 가격대에서 찾을 수 있습니다." },
  ],
  마포구: [
    { name: "아현·공덕", text: "공덕역에서 5·6호선과 공항철도, 경의중앙선을 탈 수 있고 큰 단지가 많습니다." },
    { name: "대흥·염리", text: "재개발로 들어선 새 단지가 모여 있습니다." },
    { name: "상암", text: "월드컵파크 단지가 이어져 있고 방송·업무지구가 가깝습니다. 공덕 쪽과는 가격대가 다릅니다." },
    { name: "용강·도화", text: "한강과 여의도가 가깝습니다. 한강이 보이는지는 동과 층마다 다릅니다." },
  ],
  성동구: [
    { name: "성수·서울숲", text: "초고가 주상복합은 대부분 큰 면적이라 84㎡ 표에는 잘 나타나지 않습니다." },
    { name: "옥수·금호", text: "3호선으로 강남과 도심을 오가기 좋습니다. 언덕이 많아 역까지 직접 걸어 보는 편이 좋습니다." },
    { name: "왕십리·행당", text: "왕십리역에서 여러 노선을 갈아탈 수 있고 뉴타운 대단지가 있습니다." },
    { name: "응봉·마장", text: "성동구 안에서는 상대적으로 가격이 낮은 곳이 많습니다." },
  ],
  용산구: [
    { name: "한남·보광", text: "한남더힐·나인원한남은 큰 면적이 중심이라 84㎡ 가격과 나란히 비교하면 안 됩니다." },
    { name: "이촌·서빙고", text: "한강변의 오래된 단지가 많아 재건축·리모델링 기대가 가격에 섞여 있습니다." },
    { name: "한강로", text: "용산역 주변 개발 계획이 있지만 일정은 바뀔 수 있습니다." },
    { name: "도원·효창", text: "용산구 안에서 84㎡ 거래를 비교할 수 있는 일반 단지가 모여 있습니다." },
  ],
  강동구: [
    { name: "고덕·상일", text: "고덕그라시움·고덕아르테온처럼 2019년 이후 입주한 큰 단지가 이어져 있습니다." },
    { name: "둔촌·성내", text: "올림픽파크포레온은 단지가 매우 커서 매매와 전세 시세에 함께 영향을 줍니다." },
    { name: "명일·암사", text: "오래된 단지와 새 단지가 섞여 있어 준공연도를 맞춰 비교해야 합니다." },
    { name: "천호", text: "지하철역과 상가가 가깝고, 단지마다 주거 환경 차이가 큽니다." },
  ],
  강서구: [
    { name: "마곡", text: "업무지구 옆에 비교적 새 단지인 마곡엠밸리가 모여 있어 강서구에서 가격이 높은 편입니다." },
    { name: "화곡·우장산", text: "큰 단지가 많고 마곡보다 낮은 가격대에서 찾을 수 있습니다." },
    { name: "가양·등촌·염창", text: "9호선을 타기 좋고, 1990년대에 지은 단지가 많습니다." },
    { name: "방화", text: "김포공항과 5·9호선이 가깝습니다." },
  ],
};

export const sapDistricts = [...trades.districts]
  .sort((a, b) => (b.m84.median ?? 0) - (a.m84.median ?? 0))
  .map((item, index) => ({
    ...item,
    rank: index + 1,
    id: DISTRICT_IDS[item.name],
    change: rate(item.m84.median, item.m84.prevMedian),
    jeonseRatio: (item.jeonse.average / item.sale.average) * 100,
    areas: areas[item.name] ?? [],
  }));

export const sapByChange = [...sapDistricts].sort((a, b) => (b.change ?? 0) - (a.change ?? 0));

/** 새 아파트와 오래된 아파트 84㎡ 거래가 모두 충분한 구만 */
export const sapAgeGap = sapDistricts
  .filter((item) => item.newer.count >= MIN_COUNT && item.older.count >= MIN_COUNT)
  .map((item) => ({ ...item, gap: (item.newer.median ?? 0) - (item.older.median ?? 0) }))
  .sort((a, b) => b.gap - a.gap);

const bands: [string, number, number][] = [
  ["6억 이하", 0, 60000],
  ["6억~9억", 60000, 90000],
  ["9억~12억", 90000, 120000],
  ["12억~15억", 120000, 150000],
  ["15억~20억", 150000, 200000],
  ["20억 넘음", 200000, Infinity],
];
const inBand = (size: "m59" | "m84", from: number, to: number) =>
  sapDistricts.filter((item) => (item[size].median ?? 0) > from && (item[size].median ?? 0) <= to).map((item) => item.name.replace(/(?<=..)구$/, ""));
export const sapBudgetBands = bands.map(([budget, from, to]) => ({
  budget,
  m59: inBand("m59", from, to),
  m84: inBand("m84", from, to),
}));

/** 만원 → "12억 3,400만" */
export const formatPrice = (manwon: number | null) => {
  if (!manwon) return "거래 적음";
  const eok = Math.floor(manwon / 10000);
  const rest = manwon % 10000;
  return [eok && `${eok}억`, rest && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ");
};
/** 만원 → "12.3억" */
export const formatEok = (manwon: number) => `${(manwon / 10000).toFixed(1).replace(".0", "")}억`;
export const formatChange = (value: number | null) => (value === null ? "-" : `${value > 0 ? "+" : ""}${value.toFixed(1)}%`);

export const SAP_SOURCES = [
  { label: "서울부동산정보광장 실거래가", href: "https://land.seoul.go.kr/land/rtms/rtmsApartment.do", text: "이 페이지의 모든 가격과 거래 건수" },
  { label: "국토교통부 실거래가 공개시스템", href: "https://rt.molit.go.kr/", text: "계약 해제 여부와 최신 거래를 다시 확인할 때" },
];
