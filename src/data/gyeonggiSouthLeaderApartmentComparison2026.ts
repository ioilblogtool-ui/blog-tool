// 숫자는 전부 gyeonggiApartmentTrades.json 에서 온다. (scripts/update-gyeonggi-apartment-trades.mjs 로 새로 받는다)
import trades from "./gyeonggiApartmentTrades.json";

const sum = (list: { count: number }[]) => list.reduce((total, item) => total + item.count, 0);

export const GSA_PERIOD = {
  asOf: trades.asOf,
  label: `${trades.year}년 1~${trades.lastMonth}월`,
  prevLabel: `${trades.year - 1}년 1~${trades.lastMonth}월`,
  lastMonth: trades.lastMonth,
  newerFrom: trades.year - 9,
  olderTo: trades.year - 25,
};

const notes: Record<string, { name: string; text: string }[]> = {
  bundang: [
    { name: "서현·수내·이매·정자", text: "1990년대 초에 입주한 1기 신도시입니다. 재건축 기대가 가격에 섞여 있어 새 아파트보다 비싼 단지도 있습니다." },
    { name: "백현·삼평·판교", text: "판교 업무지구와 신분당선에 가깝습니다. 거래가 적어 몇 건만으로 중간값이 움직입니다." },
    { name: "대장동", text: "2021년 무렵 입주한 새 단지가 모여 있고, 분당에서는 가격이 낮은 편입니다." },
  ],
  suji: [
    { name: "성복·풍덕천", text: "신분당선 성복역과 수지구청역 주변입니다. 새 단지와 1990년대 단지의 가격 차이가 큽니다." },
    { name: "상현", text: "광교와 붙어 있어 이름에 광교가 들어간 단지도 있습니다. 행정구역이 수지구라 여기에 넣었습니다." },
    { name: "죽전", text: "수인분당선 죽전역을 쓰는 단지가 많고, 신분당선 쪽보다 가격이 낮습니다." },
  ],
  gwanggyo: [
    { name: "이의·원천·하동", text: "수원 영통구에 있는 광교신도시입니다. 호수공원과 신분당선 광교중앙역에 가까운 단지가 비쌉니다." },
    { name: "원천동 바깥쪽", text: "신도시 밖의 단지도 같은 동에 있어 지역 중간값이 낮아집니다. 아래 단지별 가격을 함께 보세요." },
  ],
  yeongtong: [
    { name: "망포", text: "2016년 이후 지은 단지가 많고, 영통에서 비싼 단지가 모여 있습니다. 광교는 따로 나눴습니다." },
    { name: "영통·매탄", text: "삼성전자 수원사업장과 가깝고 1990~2000년대 단지가 많습니다." },
  ],
  hanam: [
    { name: "망월·풍산·선동", text: "미사강변도시입니다. 5호선 미사역과 한강에 가까운 단지가 비쌉니다." },
    { name: "감이·학암", text: "감일지구와 위례신도시입니다. 서울 송파구와 붙어 있어 하남에서 가격이 높습니다." },
    { name: "신장·덕풍·창우", text: "하남 원도심입니다. 5호선이 지나고 오래된 단지가 많습니다." },
  ],
  dongtan: [
    { name: "여울·청계·영천", text: "SRT와 GTX-A가 서는 동탄역 주변입니다. 같은 동에서도 단지에 따라 가격이 크게 갈립니다." },
    { name: "산척·송동·장지", text: "호수공원 주변의 새 단지가 많습니다. 역과는 거리가 있지만, 산척동과 송동 중간값은 여울동보다 높습니다." },
    { name: "반송·능동·석우", text: "2007년 무렵부터 입주한 동탄1신도시입니다. 화성 삼성전자 사업장과 가깝습니다." },
  ],
};

/** 84㎡ 중간값이 비싼 순서. 단위: 만원 */
export const gsaRegions = [...trades.regions]
  .sort((a, b) => (b.m84.median ?? 0) - (a.m84.median ?? 0))
  .map((item, index) => {
    const before = sum(item.months.slice(0, 6)) / 6;
    const after = sum(item.months.slice(6)) / (item.months.length - 6);
    return { ...item, rank: index + 1, notes: notes[item.id], before: Math.round(before), after: Math.round(after), drop: (after / before - 1) * 100 };
  });
export type GsaRegion = (typeof gsaRegions)[number];

/** 만원 → "12억 3,400만" */
export const formatPrice = (manwon: number | null) => {
  if (!manwon) return "거래 적음";
  const eok = Math.floor(manwon / 10000);
  const rest = manwon % 10000;
  return [eok && `${eok}억`, rest && `${rest.toLocaleString("ko-KR")}만`].filter(Boolean).join(" ");
};
export const formatChange = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

export const GSA_SOURCES = [
  { label: "국토교통부 아파트 매매 실거래가", href: "https://www.data.go.kr/data/15126468/openapi.do", text: "이 페이지의 모든 가격과 거래 건수" },
  { label: "금융위원회 2025년 10월 15일 발표", href: "https://www.fsc.go.kr/no010101/85432", text: "집값에 따른 대출 한도와 규제지역 LTV 40%" },
  { label: "금융위원회 2026년 6월 30일 발표", href: "https://www.fsc.go.kr/no010101/87222", text: "동탄구 규제지역 추가 지정" },
  { label: "국토교통부 실거래가 공개시스템", href: "https://rt.molit.go.kr/", text: "계약 해제 여부와 최신 거래를 다시 확인할 때" },
];
