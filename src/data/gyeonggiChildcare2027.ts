// 2027년 경기 아이키움지원금(가족돌봄수당) 공고 값. 계산기와 경기도 리포트가 함께 쓴다.
// 출처: 경기민원24 공고 (2027-01-01 확인)
export const GYEONGGI_CHILDCARE_2027 = {
  name: "경기 아이키움지원금",
  url: "https://gg24.gg.go.kr/svcreqst/selectSvcReqst.do?svc_seq=931",
  checkedAt: "2027-01-01",
  minAge: 24,
  maxAge: 47,
  minHours: 30,
  amounts: { 1: 200_000, 2: 300_000, 3: 400_000 } as Record<number, number>,
  /** 접수를 시작한 달별 참여 시·군. 매월 1~15일에 접수한다 */
  openGroups: [
    { month: "2026-12", label: "2026년 12월", cities: ["안산", "파주", "광주", "하남", "광명", "군포", "이천", "여주", "가평"] },
    { month: "2027-01", label: "2027년 1월", cities: ["오산", "동두천", "연천"] },
    { month: "2027-02", label: "2027년 2월", cities: ["수원", "화성", "남양주", "김포", "구리", "양평"] },
    { month: "2027-06", label: "2027년 6월", cities: ["부천"] },
  ],
  excluded: ["용인", "고양", "성남", "평택", "안양", "시흥", "의정부", "양주", "안성", "포천", "의왕", "과천"],
};

/** 시·군 이름 → 접수 시작 달. 미참여 시·군은 null */
export const GYEONGGI_CITY_OPEN: Record<string, string | null> = Object.fromEntries([
  ...GYEONGGI_CHILDCARE_2027.openGroups.flatMap((group) => group.cities.map((city) => [city, group.month] as const)),
  ...GYEONGGI_CHILDCARE_2027.excluded.map((city) => [city, null] as const),
]);
