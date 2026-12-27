// 삼성전자·SK하이닉스 셔틀 아파트 리포트 두 개가 함께 쓰는 자료.
// 가격은 국토교통부 실거래가 공개시스템에서 단지별로 조회한 2026년 계약이다. 해제된 계약과 직거래는 뺐다. (단위: 만원)
// 셔틀은 회사가 노선을 공개하지 않으므로 언론에 나온 단지만 적는다. 정류장 이름이나 걸리는 시간은 추정해서 넣지 않는다.
// 확인: scripts/check-shuttle-apartments.mjs

export const SH_PERIOD = { asOf: "2026-12-27", label: "2026년 1월 1일~12월 23일", early: "1~3월", late: "9~12월" };

export const SH_SOURCES = {
  molit: { label: "국토교통부 실거래가 공개시스템", date: "2026-12-27 조회", href: "https://rt.molit.go.kr/", text: "단지별 매매와 전세 계약" },
  sedaily: { label: "서울경제", date: "2026-05-01", href: "https://www.sedaily.com/article/20039229", text: "성복역롯데캐슬골드타운, 동탄역 반도유보라 아이비파크5.0, 동탄역센트럴푸르지오 셔틀" },
  sedailyApril: { label: "서울경제", date: "2026-04-16", href: "https://www.sedaily.com/article/20033519", text: "미사강변센트럴자이 셔틀" },
  womennews: { label: "여성신문", date: "2026-04-21", href: "https://www.womennews.co.kr/news/articleView.html?idxno=276545", text: "두 회사의 통근버스 규모, e편한세상수지 셔틀" },
  mt: { label: "머니투데이", date: "2026-05-07", href: "https://www.mt.co.kr/estate/2026/05/07/2026050619372373245", text: "광교 자연앤힐스테이트 통근버스" },
  hankook: { label: "한국일보", date: "2026-05-21", href: "https://www.hankookilbo.com/news/article/A2026052013560004904", text: "동탄구 셔틀 규모, 하남·강동 수요" },
  asiatoday: { label: "아시아투데이", date: "2022-04-24", href: "https://www.asiatoday.co.kr/kn/view.php?key=20220424010014011", text: "삼성전자 화성사업장 통근버스 지역" },
  skcareers: { label: "SK 채용 공식 블로그", date: "2015-07-21", href: "https://www.skcareersjournal.com/126", text: "SK하이닉스 이천 통근버스 지역과 걸리는 시간" },
} as const;
export type ShSource = keyof typeof SH_SOURCES;

/** 캠퍼스 위치 (OpenStreetMap). 단지까지 직선거리를 구할 때만 쓴다 */
export const SH_CAMPUSES = {
  suwon: { name: "수원", lat: 37.2573, lng: 127.0521 },
  giheung: { name: "기흥", lat: 37.2288, lng: 127.0842 },
  hwaseong: { name: "화성", lat: 37.2185, lng: 127.066 },
  pyeongtaek: { name: "평택", lat: 37.0356, lng: 127.0602 },
  icheon: { name: "이천", lat: 37.2501, lng: 127.4821 },
} as const;
export type ShCampus = keyof typeof SH_CAMPUSES;

interface Shuttle { samsung: boolean; hynix: boolean; label: string; source: ShSource }

type Row = [
  name: string, dong: string, size: number, count: number, median: number, min: number, max: number,
  early: [count: number, median: number | null], late: [count: number, median: number | null],
  /** 새로 맺은 전세 계약만 (갱신 제외) */
  jeonse: [count: number, median: number], lat: number, lng: number,
];

const ROWS: Record<string, Row> = {
  gwanggyoHill: ["광교 자연앤힐스테이트", "수원 영통구 이의동", 84, 53, 188_500, 160_000, 218_000, [10, 172_500], [16, 210_000], [54, 96_000], 37.2876, 127.051],
  gwanggyoJungheung: ["광교중흥에스클래스", "수원 영통구 원천동", 84, 38, 178_750, 165_000, 224_500, [6, 169_500], [12, 203_500], [27, 95_000], 37.2825, 127.0582],
  seongbok: ["성복역롯데캐슬골드타운", "용인 수지구 성복동", 84, 68, 169_500, 142_000, 199_000, [17, 155_000], [14, 185_250], [74, 90_000], 37.3125, 127.0828],
  sujiEpyeon: ["e편한세상수지", "용인 수지구 풍덕천동", 84, 49, 163_000, 142_000, 183_000, [14, 150_000], [11, 173_000], [33, 85_000], 37.3157, 127.0853],
  baekhyeon7: ["백현마을7단지", "성남 분당구 백현동", 84, 9, 250_000, 237_000, 264_500, [2, 251_500], [3, 252_000], [18, 106_000], 37.3889, 127.1098],
  yangji: ["양지마을 금호1단지", "성남 분당구 수내동", 84, 12, 238_250, 213_000, 253_000, [2, 238_750], [2, 248_750], [7, 86_000], 37.378, 127.1182],
  parkview: ["파크뷰", "성남 분당구 정자동", 84, 7, 249_900, 244_000, 265_000, [2, 256_450], [0, null], [8, 125_000], 37.3751, 127.107],
  dongtanLotte: ["동탄역롯데캐슬", "화성 동탄구 여울동", 84, 13, 189_500, 160_000, 222_500, [4, 183_500], [0, null], [12, 85_000], 37.2, 127.0974],
  dongtanHanwha: ["동탄역 시범한화 꿈에그린 프레스티지", "화성 동탄구 청계동", 84, 50, 144_750, 113_000, 184_800, [29, 140_000], [4, 181_750], [34, 65_000], 37.1969, 127.1022],
  dongtanCentral84: ["동탄역센트럴푸르지오", "화성 동탄구 청계동", 84, 15, 104_800, 89_700, 131_000, [6, 92_750], [1, 131_000], [12, 47_000], 37.1972, 127.1157],
  dongtanCentral59: ["동탄역센트럴푸르지오", "화성 동탄구 청계동", 59, 101, 86_000, 59_500, 109_000, [33, 77_000], [21, 106_300], [54, 41_500], 37.1972, 127.1157],
  dongtanBando59: ["동탄역 반도유보라 아이비파크5.0", "화성 동탄구 여울동", 59, 16, 97_350, 89_800, 134_000, [9, 95_000], [2, 129_500], [7, 41_700], 37.1951, 127.0911],
  yeongtongHill: ["힐스테이트영통", "수원 영통구 망포동", 84, 51, 129_700, 95_600, 154_000, [9, 122_000], [12, 152_250], [20, 78_500], 37.2432, 127.049],
  yeongtongIpark: ["영통아이파크캐슬1단지", "수원 영통구 망포동", 84, 26, 118_250, 105_000, 142_500, [7, 112_000], [4, 140_100], [15, 73_000], 37.2432, 127.0451],
  maetan: ["매탄위브하늘채", "수원 영통구 매탄동", 84, 97, 77_500, 49_000, 102_700, [25, 75_000], [20, 86_850], [32, 58_000], 37.262, 127.0405],
  jije: ["평택지제역자이", "평택 동삭동", 84, 39, 72_500, 64_500, 80_000, [6, 69_750], [5, 78_700], [8, 34_500], 37.0178, 127.081],
  godeokJeil: ["고덕국제신도시 제일풍경채2차에듀", "평택 고덕동", 84, 53, 70_000, 60_000, 79_000, [12, 68_500], [26, 73_000], [19, 35_000], 37.0404, 127.0269],
  godeokParagon: ["고덕국제신도시파라곤", "평택 고덕동", 84, 21, 61_900, 59_000, 66_800, [4, 63_250], [7, 62_900], [21, 35_000], 37.0524, 127.0446],
  misaXi: ["미사강변센트럴자이", "하남 풍산동", 96, 22, 163_750, 152_500, 171_000, [4, 159_250], [3, 169_000], [22, 91_000], 37.5579, 127.1861],
  misaPrugio: ["미사강변푸르지오", "하남 망월동", 84, 33, 144_700, 119_900, 168_000, [8, 134_500], [8, 150_500], [25, 80_000], 37.5661, 127.183],
  gonjiam: ["현진에버빌", "경기 광주 곤지암읍", 84, 17, 30_500, 27_000, 34_000, [5, 32_000], [4, 29_400], [7, 23_000], 37.3557, 127.3281],
  icheonCentral: ["이천센트럴푸르지오", "이천 증포동", 84, 8, 44_500, 39_000, 49_500, [3, 44_000], [0, null], [5, 30_000], 37.2879, 127.4594],
  bubalOsta: ["현대성우오스타2단지", "이천 부발읍", 84, 9, 42_500, 36_700, 44_000, [2, 43_000], [5, 40_000], [8, 33_000], 37.2543, 127.4925],
  icheonHanyang: ["이천증포새도시 한양수자인3블럭", "이천 증포동", 84, 5, 35_000, 34_500, 37_800, [0, null], [1, 34_500], [13, 29_000], 37.2896, 127.4462],
  gagyeong: ["청주가경아이파크3단지", "청주 흥덕구 가경동", 84, 28, 75_600, 66_000, 83_500, [7, 71_000], [8, 82_500], [22, 47_000], 36.616, 127.4289],
  ochang: ["한신더휴센트럴파크", "청주 청원구 오창읍", 84, 65, 48_720, 42_000, 65_000, [17, 48_000], [17, 48_000], [35, 37_000], 36.7132, 127.4227],
};
export type ShId = keyof typeof ROWS;

const both = (source: ShSource): Shuttle => ({ samsung: true, hynix: true, label: "삼성·SK 모두", source });
const SHUTTLES: Record<string, Shuttle> = {
  seongbok: both("sedaily"),
  sujiEpyeon: both("womennews"),
  dongtanBando59: both("sedaily"),
  dongtanCentral84: { samsung: false, hynix: true, label: "SK 이천행", source: "sedaily" },
  dongtanCentral59: { samsung: false, hynix: true, label: "SK 이천행", source: "sedaily" },
  misaXi: { samsung: false, hynix: true, label: "SK 이천행", source: "sedailyApril" },
  gwanggyoHill: { samsung: false, hynix: false, label: "회사 이름은 없음", source: "mt" },
};

const MIN_COUNT = 3;
export const formatPrice = (man: number) => {
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  if (!eok) return `${rest.toLocaleString("ko-KR")}만`;
  return rest ? `${eok}억 ${rest.toLocaleString("ko-KR")}만` : `${eok}억`;
};
export const distanceKm = (lat: number, lng: number, campus: ShCampus) => {
  const { lat: y, lng: x } = SH_CAMPUSES[campus];
  const rad = Math.PI / 180;
  const h = Math.sin(((lat - y) * rad) / 2) ** 2 + Math.cos(lat * rad) * Math.cos(y * rad) * Math.sin(((lng - x) * rad) / 2) ** 2;
  return Math.round(12_742 * Math.asin(Math.sqrt(h)));
};

export const shApartments = Object.fromEntries(Object.entries(ROWS).map(([id, r]) => {
  const [name, dong, size, count, median, min, max, early, late, jeonse, lat, lng] = r;
  // 1~3월과 9~12월에 모두 3건 넘게 거래된 단지만 변화를 보여준다
  const change = early[0] >= MIN_COUNT && late[0] >= MIN_COUNT ? { from: early[1]!, to: late[1]!, rate: (late[1]! / early[1]! - 1) * 100 } : null;
  return [id, { id, name, dong, size, count, median, min, max, change, jeonse: { count: jeonse[0], median: jeonse[1] }, lat, lng, shuttle: SHUTTLES[id] ?? null }];
}));
export type ShApartment = (typeof shApartments)[string];

export interface ShArea { name: string; text: string; ids: string[]; campuses: ShCampus[] }
export const nearest = (item: ShApartment, campuses: readonly ShCampus[]) =>
  campuses.map((id) => ({ name: SH_CAMPUSES[id].name, km: distanceKm(item.lat, item.lng, id) })).sort((a, b) => a.km - b.km)[0] ?? null;

export const areaRange = (area: ShArea, size = 84) => {
  const prices = area.ids.map((id) => shApartments[id]).filter((item) => item.size === size).map((item) => item.median);
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null;
};
export const formatRange = (range: { min: number; max: number } | null) =>
  !range ? "-" : range.min === range.max ? formatPrice(range.min) : `${formatPrice(range.min)}~${formatPrice(range.max)}`;
