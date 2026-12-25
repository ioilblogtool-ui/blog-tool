// 서울부동산정보광장 "아파트 동향"의 계약일 기준 거래량과 평균 거래금액.
// https://land.seoul.go.kr/land/rtms/aptTrend.do (2026-12-25 조회)
// 해마다 같은 기간을 비교하려고 모두 1~10월 계약만 더했다. 늦게 신고된 계약이 더해지면 값이 조금 바뀐다.
// 월세에는 보증부 월세와 반전세가 들어간다. 서울 아파트 전세·월세 리포트 세 개가 이 파일을 함께 쓴다.

export const seoulAptDealsMeta = {
  asOf: "2026-12-25",
  periodLabel: "1~10월",
  source: { label: "서울부동산정보광장 아파트 동향", href: "https://land.seoul.go.kr/land/rtms/aptTrend.do" },
};

export interface LeaseCount {
  jeonse: number;
  rent: number;
}

/** 전월세 거래 중 월세 비중(%), 소수 첫째 자리까지 */
export function rentShareOf({ jeonse, rent }: LeaseCount): number {
  return Math.round((rent / (jeonse + rent)) * 1000) / 10;
}

export const seoulLeaseByYear: ({ year: number } & LeaseCount)[] = [
  { year: 2016, jeonse: 83747, rent: 44600 },
  { year: 2017, jeonse: 87785, rent: 42175 },
  { year: 2018, jeonse: 99141, rent: 39422 },
  { year: 2019, jeonse: 103537, rent: 40643 },
  { year: 2020, jeonse: 113980, rent: 48782 },
  { year: 2021, jeonse: 112432, rent: 71493 },
  { year: 2022, jeonse: 123205, rent: 92382 },
  { year: 2023, jeonse: 138819, rent: 98527 },
  { year: 2024, jeonse: 122149, rent: 87793 },
  { year: 2025, jeonse: 128851, rent: 100952 },
  { year: 2026, jeonse: 98683, rent: 105627 },
];

export interface DistrictDeals {
  name: string;
  /** 전세·월세 거래 건수 */
  lease: { y2016: LeaseCount; y2021: LeaseCount; y2026: LeaseCount };
  /** 아파트 평균 거래금액(만 원). 월평균을 거래 건수로 가중 */
  sale: { y2016: number; y2026: number };
}

export const seoulDistrictDeals: DistrictDeals[] = [
  { name: "강남구", lease: { y2016: { jeonse: 7729, rent: 4957 }, y2021: { jeonse: 8843, rent: 6681 }, y2026: { jeonse: 8334, rent: 10077 } }, sale: { y2016: 106603, y2026: 289992 } },
  { name: "강동구", lease: { y2016: { jeonse: 4261, rent: 1831 }, y2021: { jeonse: 7376, rent: 5436 }, y2026: { jeonse: 6494, rent: 6243 } }, sale: { y2016: 50426, y2026: 133420 } },
  { name: "강북구", lease: { y2016: { jeonse: 1246, rent: 587 }, y2021: { jeonse: 1474, rent: 784 }, y2026: { jeonse: 1185, rent: 1329 } }, sale: { y2016: 35579, y2026: 71724 } },
  { name: "강서구", lease: { y2016: { jeonse: 6846, rent: 2524 }, y2021: { jeonse: 7546, rent: 4596 }, y2026: { jeonse: 6486, rent: 5403 } }, sale: { y2016: 42240, y2026: 92680 } },
  { name: "관악구", lease: { y2016: { jeonse: 1947, rent: 1376 }, y2021: { jeonse: 2813, rent: 1880 }, y2026: { jeonse: 2107, rent: 3055 } }, sale: { y2016: 38212, y2026: 86604 } },
  { name: "광진구", lease: { y2016: { jeonse: 1476, rent: 845 }, y2021: { jeonse: 2085, rent: 986 }, y2026: { jeonse: 1820, rent: 2024 } }, sale: { y2016: 58455, y2026: 140139 } },
  { name: "구로구", lease: { y2016: { jeonse: 3541, rent: 1750 }, y2021: { jeonse: 4293, rent: 3893 }, y2026: { jeonse: 3422, rent: 6147 } }, sale: { y2016: 35736, y2026: 73658 } },
  { name: "금천구", lease: { y2016: { jeonse: 983, rent: 399 }, y2021: { jeonse: 1570, rent: 2207 }, y2026: { jeonse: 1082, rent: 1559 } }, sale: { y2016: 31519, y2026: 67229 } },
  { name: "노원구", lease: { y2016: { jeonse: 8321, rent: 4306 }, y2021: { jeonse: 9290, rent: 4620 }, y2026: { jeonse: 7926, rent: 6963 } }, sale: { y2016: 30727, y2026: 66820 } },
  { name: "도봉구", lease: { y2016: { jeonse: 2757, rent: 1361 }, y2021: { jeonse: 3343, rent: 1394 }, y2026: { jeonse: 2504, rent: 2142 } }, sale: { y2016: 29641, y2026: 57278 } },
  { name: "동대문구", lease: { y2016: { jeonse: 1883, rent: 1240 }, y2021: { jeonse: 3580, rent: 2255 }, y2026: { jeonse: 3157, rent: 4202 } }, sale: { y2016: 41777, y2026: 92450 } },
  { name: "동작구", lease: { y2016: { jeonse: 2889, rent: 1716 }, y2021: { jeonse: 4253, rent: 2257 }, y2026: { jeonse: 4011, rent: 3433 } }, sale: { y2016: 55804, y2026: 139637 } },
  { name: "마포구", lease: { y2016: { jeonse: 2945, rent: 2050 }, y2021: { jeonse: 4851, rent: 3560 }, y2026: { jeonse: 4402, rent: 5423 } }, sale: { y2016: 58951, y2026: 147950 } },
  { name: "서대문구", lease: { y2016: { jeonse: 1754, rent: 1073 }, y2021: { jeonse: 3006, rent: 1675 }, y2026: { jeonse: 2904, rent: 3101 } }, sale: { y2016: 44903, y2026: 106200 } },
  { name: "서초구", lease: { y2016: { jeonse: 5294, rent: 3062 }, y2021: { jeonse: 6779, rent: 5058 }, y2026: { jeonse: 6038, rent: 5498 } }, sale: { y2016: 107706, y2026: 269141 } },
  { name: "성동구", lease: { y2016: { jeonse: 3051, rent: 1923 }, y2021: { jeonse: 4537, rent: 2655 }, y2026: { jeonse: 4185, rent: 4004 } }, sale: { y2016: 57562, y2026: 181926 } },
  { name: "성북구", lease: { y2016: { jeonse: 2969, rent: 1536 }, y2021: { jeonse: 4855, rent: 2353 }, y2026: { jeonse: 3559, rent: 3153 } }, sale: { y2016: 42597, y2026: 95816 } },
  { name: "송파구", lease: { y2016: { jeonse: 7859, rent: 3994 }, y2021: { jeonse: 9438, rent: 6063 }, y2026: { jeonse: 8394, rent: 8027 } }, sale: { y2016: 74612, y2026: 197955 } },
  { name: "양천구", lease: { y2016: { jeonse: 4850, rent: 2028 }, y2021: { jeonse: 6041, rent: 3160 }, y2026: { jeonse: 4983, rent: 3781 } }, sale: { y2016: 53672, y2026: 126183 } },
  { name: "영등포구", lease: { y2016: { jeonse: 3338, rent: 1938 }, y2021: { jeonse: 4770, rent: 2470 }, y2026: { jeonse: 4742, rent: 4837 } }, sale: { y2016: 49950, y2026: 131359 } },
  { name: "용산구", lease: { y2016: { jeonse: 1676, rent: 1020 }, y2021: { jeonse: 2716, rent: 1594 }, y2026: { jeonse: 2407, rent: 3120 } }, sale: { y2016: 96988, y2026: 244683 } },
  { name: "은평구", lease: { y2016: { jeonse: 2471, rent: 975 }, y2021: { jeonse: 3988, rent: 2477 }, y2026: { jeonse: 4142, rent: 3848 } }, sale: { y2016: 40380, y2026: 86624 } },
  { name: "종로구", lease: { y2016: { jeonse: 444, rent: 383 }, y2021: { jeonse: 871, rent: 737 }, y2026: { jeonse: 625, rent: 1205 } }, sale: { y2016: 54259, y2026: 112570 } },
  { name: "중구", lease: { y2016: { jeonse: 827, rent: 709 }, y2021: { jeonse: 1422, rent: 1153 }, y2026: { jeonse: 1287, rent: 1946 } }, sale: { y2016: 60804, y2026: 123147 } },
  { name: "중랑구", lease: { y2016: { jeonse: 2390, rent: 1017 }, y2021: { jeonse: 2692, rent: 1549 }, y2026: { jeonse: 2487, rent: 5107 } }, sale: { y2016: 32221, y2026: 64798 } },
];
