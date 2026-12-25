import { rentShareOf, seoulAptDealsMeta, seoulDistrictDeals, seoulLeaseByYear, type LeaseCount } from "./seoulApartmentDeals.ts";

export interface DistrictRatioRow {
  name: string;
  /** 전월세 거래 중 월세 비중(%) */
  y2016: number;
  y2021: number;
  y2026: number;
  /** 2021년 → 2026년 월세 비중 변화(%p) */
  change: number;
  count: LeaseCount;
}

const round1 = (value: number) => Math.round(value * 10) / 10;

/** 25개 구, 2026년 월세 비중이 높은 순 */
export const districtRows: DistrictRatioRow[] = seoulDistrictDeals
  .map(({ name, lease }) => {
    const y2021 = rentShareOf(lease.y2021);
    const y2026 = rentShareOf(lease.y2026);
    return { name, y2016: rentShareOf(lease.y2016), y2021, y2026, change: round1(y2026 - y2021), count: lease.y2026 };
  })
  .sort((a, b) => b.y2026 - a.y2026);

export const cityRows = seoulLeaseByYear.map((item) => ({ ...item, rentShare: rentShareOf(item) }));

function groupShare(names: string[]) {
  const sum = (key: "y2016" | "y2021" | "y2026") =>
    rentShareOf(
      seoulDistrictDeals
        .filter((item) => names.includes(item.name))
        .reduce((total, { lease }) => ({ jeonse: total.jeonse + lease[key].jeonse, rent: total.rent + lease[key].rent }), { jeonse: 0, rent: 0 }),
    );
  return { y2016: sum("y2016"), y2021: sum("y2021"), y2026: sum("y2026") };
}

export const groupRows = [
  { name: "강남 3구", members: "강남·서초·송파", ...groupShare(["강남구", "서초구", "송파구"]) },
  { name: "노도강", members: "노원·도봉·강북", ...groupShare(["노원구", "도봉구", "강북구"]) },
];

export const seoulJeonwolseRatio2026 = {
  meta: {
    slug: "seoul-jeonwolse-ratio-2026",
    title: "서울 전월세 비중 2026 | 25개 구 아파트 월세·전세 비교",
    description:
      "서울 아파트 전월세 거래 가운데 월세가 51.7%로 전세보다 많아졌습니다. 25개 구의 월세 비중을 2016년, 2021년과 비교하고 우리 구의 순위와 거래 건수를 바로 확인하세요.",
    updatedAt: seoulAptDealsMeta.asOf,
    methodology: `서울부동산정보광장에 ${seoulAptDealsMeta.asOf}까지 올라온 아파트 계약을 셌습니다. 해마다 같은 기간을 비교하려고 모두 1~10월 계약만 더했습니다.`,
    caution:
      "보증금을 내고 매달 조금이라도 월세를 내는 계약은 모두 월세입니다. 보증금이 큰 반전세도 들어갑니다. 늦게 신고된 계약이 더해지면 값이 조금 바뀔 수 있습니다.",
  },
  // 한국부동산원, 2026년 10월 서울 주택종합
  conversion: { rate: 5.6, label: "2026년 10월", loweredDepositsManwon: [5_000, 10_000, 20_000, 30_000] },
  sources: [
    { ...seoulAptDealsMeta.source, description: "연도별·구별 아파트 전세와 월세 거래량" },
    { label: "한국부동산원 10월 전월세전환율(메트로신문)", href: "https://www.metroseoul.co.kr/article/20261215500499", description: "서울 주택종합 5.6%" },
  ],
  relatedLinks: [
    { label: "전월세 전환율 계산기", href: "/tools/jeonwolse-conversion/", description: "보증금을 월세로 돌릴 때 법정 상한을 확인합니다." },
    { label: "전세 vs 월세 계산기", href: "/tools/jeonse-vs-wolse-calculator/", description: "내 조건에서 어느 쪽이 유리한지 비교합니다." },
    { label: "서울 아파트 전세 2026", href: "/reports/seoul-apartment-jeonse-report/", description: "평균 전셋값과 전세대출 이자를 확인합니다." },
    { label: "서울 집값 2016 vs 2026", href: "/reports/seoul-housing-2016-vs-2026/", description: "매매가와 전셋값의 10년 변화를 비교합니다." },
  ],
  faq: [
    {
      q: "서울에서 월세가 전세보다 많은가요?",
      a: "아파트는 그렇습니다. 2026년 1~10월 전월세 거래 가운데 월세가 51.7%였습니다. 같은 기간을 비교한 2016년 이후 월세가 절반을 넘은 해는 2026년이 처음입니다.",
    },
    {
      q: "월세 비중이 가장 높은 구는 어디인가요?",
      a: "중랑구가 67.3%로 가장 높고 종로구 65.8%, 구로구 64.2%가 뒤를 잇습니다. 월세가 절반을 넘는 구는 2021년 금천구 1곳에서 2026년 14곳으로 늘었습니다.",
    },
    {
      q: "전세가 가장 많이 남은 구는 어디인가요?",
      a: "양천구입니다. 전월세 거래의 56.9%가 전세였습니다. 강서구 54.6%, 동작구와 도봉구가 각각 53.9%로 뒤를 잇습니다.",
    },
    {
      q: "반전세는 전세인가요, 월세인가요?",
      a: "이 통계에서는 월세입니다. 매달 내는 돈이 있으면 보증금이 아무리 커도 월세로 셉니다. 그래서 월세 비중에는 보증금이 수억 원인 계약도 들어 있습니다.",
    },
    {
      q: "월세 비중은 왜 이렇게 늘었나요?",
      a: "전세 거래가 크게 줄었기 때문입니다. 2026년 1~10월 전세는 98,683건으로 1년 전보다 23.4% 줄었고, 월세는 105,627건으로 4.6% 늘었습니다.",
    },
  ],
};
