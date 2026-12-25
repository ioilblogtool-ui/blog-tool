import { rentShareOf, seoulLeaseByYear } from "./seoulApartmentDeals.ts";

export interface HousingPricePoint {
  year: number;
  saleManwon: number;
  jeonseManwon: number;
}

export interface HousingPirPoint {
  year: number;
  pir: number;
  priceManwon: number;
  incomeManwon: number;
}

const lease2016 = seoulLeaseByYear[0];
const lease2026 = seoulLeaseByYear[seoulLeaseByYear.length - 1];

export const seoulHousing2016Vs2026 = {
  meta: {
    slug: "seoul-housing-2016-vs-2026",
    title: "서울 집값 2016 vs 2026 | 아파트 매매·전세·월세 10년 비교",
    description:
      "서울 아파트 평균 매매가는 2016년 5억 9,511만 원에서 2026년 16억 4,198만 원으로 2.76배가 됐습니다. 전세·월세·25개 구 변화를 비교하고 내 연봉의 몇 배인지 바로 계산하세요.",
    updatedAt: "2026-12-25",
    methodology:
      "매매가와 전셋값은 KB부동산의 매년 11월 서울 아파트 평균, 월세는 한국부동산원 평균, 구별 가격과 월세 비중은 서울부동산정보광장의 1~10월 계약입니다.",
    caution:
      "모두 아파트만 다룹니다. 기관마다 조사 방식이 달라 금액을 섞어 비교하지 마세요. 평균은 비싼 아파트가 끌어올리므로 내가 찾는 집의 가격과 다를 수 있습니다.",
  },
  // KB부동산 월간 평균가격(서울 아파트), 매년 11월
  prices: [
    { year: 2016, saleManwon: 59_511, jeonseManwon: 41_947 },
    { year: 2017, saleManwon: 65_193, jeonseManwon: 43_943 },
    { year: 2018, saleManwon: 81_343, jeonseManwon: 46_289 },
    { year: 2019, saleManwon: 84_777, jeonseManwon: 47_003 },
    { year: 2020, saleManwon: 102_767, jeonseManwon: 56_068 },
    { year: 2021, saleManwon: 123_729, jeonseManwon: 66_244 },
    { year: 2022, saleManwon: 128_220, jeonseManwon: 65_980 },
    { year: 2023, saleManwon: 120_039, jeonseManwon: 58_421 },
    { year: 2024, saleManwon: 126_233, jeonseManwon: 62_757 },
    { year: 2025, saleManwon: 148_890, jeonseManwon: 66_146 },
    { year: 2026, saleManwon: 164_198, jeonseManwon: 73_607 },
  ] satisfies HousingPricePoint[],
  // 한국부동산원 서울 아파트 평균 월세
  rent: {
    before: { label: "2016년 1월", manwon: 90.5 },
    now: { label: "2026년 11월", manwon: 170.3 },
  },
  rentShare: { y2016: rentShareOf(lease2016), y2026: rentShareOf(lease2026) },
  // KB아파트담보대출 PIR(서울), 매년 3분기. 국민은행에서 대출받아 집을 산 가구의 중위 집값과 중위 소득
  pir: [
    { year: 2016, pir: 9.0, priceManwon: 44_900, incomeManwon: 5_000 },
    { year: 2017, pir: 8.8, priceManwon: 47_000, incomeManwon: 5_395 },
    { year: 2018, pir: 10.1, priceManwon: 47_500, incomeManwon: 4_684 },
    { year: 2019, pir: 10.9, priceManwon: 62_250, incomeManwon: 5_726 },
    { year: 2020, pir: 12.2, priceManwon: 66_000, incomeManwon: 5_397 },
    { year: 2021, pir: 13.6, priceManwon: 77_000, incomeManwon: 5_652 },
    { year: 2022, pir: 14.5, priceManwon: 82_875, incomeManwon: 5_701 },
    { year: 2023, pir: 12.8, priceManwon: 84_500, incomeManwon: 6_593 },
    { year: 2024, pir: 11.2, priceManwon: 92_500, incomeManwon: 8_236 },
    { year: 2025, pir: 10.6, priceManwon: 92_500, incomeManwon: 8_689 },
    { year: 2026, pir: 10.7, priceManwon: 89_000, incomeManwon: 8_304 },
  ] satisfies HousingPirPoint[],
  defaultIncomeManwon: 5_000,
  sources: [
    { label: "KB부동산 데이터허브", href: "https://data.kbland.kr/", description: "서울 아파트 평균 매매가와 전셋값, 매년 11월" },
    { label: "KB부동산 소득 대비 주택가격(PIR)", href: "https://data.kbland.kr/kbstats/pir", description: "서울 KB아파트담보대출 PIR, 매년 3분기" },
    { label: "서울부동산정보광장 아파트 동향", href: "https://land.seoul.go.kr/land/rtms/aptTrend.do", description: "구별 평균 거래금액, 전세·월세 거래량" },
    { label: "한국부동산원 2016년 1월 월세(문화일보)", href: "https://www.munhwa.com/article/11555595", description: "2016년 1월 서울 아파트 평균 월세" },
    { label: "한국부동산원 2026년 11월 월세(메트로신문)", href: "https://www.metroseoul.co.kr/article/20261215500499", description: "2026년 11월 서울 아파트 평균 월세" },
  ],
  relatedLinks: [
    { label: "주택 구매 자금 계산기", href: "/tools/home-purchase-fund/", description: "집을 살 때 필요한 현금과 대출을 확인합니다." },
    { label: "서울 아파트 전세 2026", href: "/reports/seoul-apartment-jeonse-report/", description: "평균 전셋값과 전세대출 이자를 확인합니다." },
    { label: "서울 전월세 비중 2026", href: "/reports/seoul-jeonwolse-ratio-2026/", description: "25개 구의 전세와 월세 비율을 비교합니다." },
    { label: "서울 국평 아파트 가격 비교", href: "/reports/seoul-84-apartment-prices/", description: "전용 84㎡ 가격을 구별로 비교합니다." },
  ],
  faq: [
    {
      q: "서울 아파트값은 10년 동안 얼마나 올랐나요?",
      a: "KB부동산 기준 평균 매매가는 2016년 11월 5억 9,511만 원에서 2026년 11월 16억 4,198만 원으로 2.76배가 됐습니다. 같은 기간 평균 전셋값은 4억 1,947만 원에서 7억 3,607만 원으로 1.75배가 됐습니다.",
    },
    {
      q: "계속 오르기만 했나요?",
      a: "아닙니다. 매년 11월 기준 평균 매매가는 2022년 12억 8,220만 원에서 2023년 12억 39만 원으로 6.4% 내렸습니다. 전셋값은 2021년 6억 6,244만 원에서 2023년 5억 8,421만 원까지 내렸다가 다시 올랐습니다.",
    },
    {
      q: "전세를 끼고 살 때 필요한 돈은 얼마나 늘었나요?",
      a: "평균 매매가에서 평균 전셋값을 뺀 차이는 2016년 1억 7,564만 원에서 2026년 9억 591만 원으로 커졌습니다. 전셋값이 매매가의 70.5%에서 44.8%로 낮아졌기 때문입니다. 세금과 중개보수는 뺀 단순 계산이고, 지금은 토지거래허가구역의 실거주 의무 때문에 서울에서 전세를 끼고 사기 어렵습니다.",
    },
    {
      q: "PIR은 무엇인가요?",
      a: "집값이 가구의 1년 소득의 몇 배인지 나타내는 숫자입니다. KB아파트담보대출 PIR은 국민은행에서 대출받아 아파트를 산 가구만 봅니다. 서울은 2016년 3분기 9.0배에서 2022년 3분기 14.5배까지 올랐다가 2026년 3분기 10.7배로 내려왔습니다.",
    },
    {
      q: "가장 많이 오른 구는 어디인가요?",
      a: "실제 거래된 아파트의 평균 금액으로 보면 성동구가 5억 7,562만 원에서 18억 1,926만 원으로 3.16배가 돼 가장 많이 올랐습니다. 도봉구는 1.93배로 가장 적게 올랐습니다. 그해에 어떤 집이 많이 팔렸는지에 따라 달라지는 값입니다.",
    },
  ],
};

/** 만 원 단위 금액을 "5억 9,511만 원"으로 바꾼다. */
export function formatManwon(value: number): string {
  const rounded = Math.round(value);
  const eok = Math.floor(rounded / 10_000);
  const man = rounded % 10_000;
  if (eok === 0) return `${man.toLocaleString("ko-KR")}만 원`;
  return man === 0 ? `${eok}억 원` : `${eok}억 ${man.toLocaleString("ko-KR")}만 원`;
}
