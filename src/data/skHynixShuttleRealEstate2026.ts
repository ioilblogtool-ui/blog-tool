// 가격과 셔틀 보도는 shuttleApartments2026.ts 에서 온다. 여기에는 SK하이닉스 페이지의 구성과 문구만 둔다.
import { SH_PERIOD, areaRange, formatPrice, formatRange, shApartments as apt } from "./shuttleApartments2026";
import type { ShArea, ShCampus, ShSource } from "./shuttleApartments2026";
import trades from "./seoulApartmentTrades.json";

const campuses: ShCampus[] = ["icheon"];
const price = (id: string) => `${formatPrice(apt[id].median)}원`;

const areas: ShArea[] = [
  { name: "이천", campuses, ids: ["bubalOsta", "icheonCentral", "icheonHanyang"], text: "이천캠퍼스와 가장 가깝습니다. 부발읍은 회사 바로 옆이고, 증포동은 이천 시내 쪽입니다. 거래가 적으니 최근 계약을 하나씩 확인하세요." },
  { name: "경기 광주 곤지암", campuses, ids: ["gonjiam"], text: "이천과 성남 사이에 있고 가격이 낮습니다. 셔틀이 선다는 보도는 찾지 못했으니 경강선이나 자가용 출근도 함께 따져 보세요." },
  { name: "화성 동탄", campuses, ids: ["dongtanCentral84", "dongtanCentral59", "dongtanBando59"], text: "두 단지 모두 이천으로 가는 셔틀이 다닌다고 보도됐습니다. 삼성전자 캠퍼스와도 가까워 두 회사에 다니는 부부가 함께 살기 좋습니다." },
  { name: "용인 수지", campuses, ids: ["seongbok", "sujiEpyeon"], text: "SK하이닉스와 삼성전자 셔틀이 모두 지난다고 보도됐습니다. 신분당선으로 판교와 강남에도 갈 수 있습니다." },
  { name: "성남 분당", campuses, ids: ["baekhyeon7", "parkview", "yangji"], text: "SK하이닉스가 예전에 직접 소개한 통근버스 지역입니다. 서울과 가깝지만 이 표에서 가장 비쌉니다." },
  { name: "하남 미사", campuses, ids: ["misaXi", "misaPrugio"], text: "이천캠퍼스 직원이 많이 찾는 곳으로 보도됐습니다. 서울 강동구 바로 옆이라 서울 생활권을 지키고 싶은 사람이 봅니다." },
  { name: "청주", campuses: [], ids: ["gagyeong", "ochang"], text: "청주캠퍼스로 출근할 때 볼 지역입니다. 이천캠퍼스로 날마다 오가기에는 멉니다. 가경동과 오창읍은 생활권이 다르니 근무할 공장의 위치부터 확인하세요." },
];
const area = (name: string) => formatRange(areaRange(areas.find((item) => item.name === name)!));

const seoulOf = (name: string) => trades.districts.find((item) => item.name === name)!.m84;
export const HYNIX_SEOUL = {
  asOf: trades.asOf,
  label: `${trades.year}년 1~${trades.lastMonth}월`,
  rows: ["강동구", "송파구", "강남구"].map((name) => ({ name, price: formatPrice(seoulOf(name).median!), count: seoulOf(name).count })),
};

export const HYNIX_SHUTTLE = {
  title: "SK하이닉스 셔틀버스 아파트 2026 | 이천·동탄·분당 실거래가",
  description: "SK하이닉스 셔틀이 선다고 보도된 아파트와 이천·동탄·분당·청주 대표 단지의 2026년 실거래가를 비교합니다. 매매와 전세, 이천캠퍼스까지 거리를 확인하세요.",
  eyebrow: "SK하이닉스 출퇴근 아파트",
  heading: "SK하이닉스 셔틀버스 아파트 실거래가 2026",
  lead: "이천이나 청주로 출근할 때 어디에 살면 좋을지, 셔틀 보도와 올해 실거래가로 비교합니다.",
  cards: [
    { label: "이천 부발읍 84㎡", value: `${formatPrice(apt.bubalOsta.median)}원`, text: "현대성우오스타2단지" },
    { label: "동탄 84㎡", value: `${formatPrice(apt.dongtanCentral84.median)}원`, text: "센트럴푸르지오, 이천행 셔틀 보도" },
    { label: "용인 수지 84㎡", value: `${formatPrice(apt.seongbok.median)}원`, text: "성복역롯데캐슬골드타운, 셔틀 보도" },
    { label: "청주 가경동 84㎡", value: `${formatPrice(apt.gagyeong.median)}원`, text: "청주가경아이파크3단지" },
  ],
  message: `이천에 살면 집값이 가장 낮고, 동탄·수지·하남에서 셔틀을 타면 서울과 가까워지는 대신 집값이 크게 오릅니다. 동탄역센트럴푸르지오 59㎡ 중간값은 ${SH_PERIOD.early} ${formatPrice(apt.dongtanCentral59.change!.from)}원에서 ${SH_PERIOD.late} ${formatPrice(apt.dongtanCentral59.change!.to)}원이 됐습니다.`,
  areas,
  shuttleFacts: [
    { title: "통근버스 500여 대", text: "이천과 청주 사업장 직원 2만여 명의 출퇴근을 맡는다고 보도됐습니다.", source: "womennews" as ShSource },
    { title: "서울·성남·수원·분당·안양", text: "이천까지 40분~1시간, 서울에만 22개 노선이 있다고 소개됐습니다. 2015년 글이라 지금은 다를 수 있습니다.", source: "skcareers" as ShSource },
    { title: "하남과 서울 강동", text: "이천캠퍼스 직원이 많이 옮겨 오는 지역으로 꼽혔습니다.", source: "hankook" as ShSource },
  ],
  sources: ["molit", "sedaily", "sedailyApril", "womennews", "hankook", "skcareers"] as ShSource[],
  actions: [
    { href: "/tools/home-purchase-fund/", label: "집 살 때 필요한 돈 계산" },
    { href: "/tools/sk-hynix-bonus/", label: "SK하이닉스 성과급 계산" },
  ],
  introTitle: "SK하이닉스 셔틀 아파트, 이렇게 고르세요",
  intro: [
    `이천캠퍼스로 출근한다면 가까운 집과 셔틀을 타는 집 중에서 고르게 됩니다. 대표 단지의 84㎡ 매매 중간값은 이천 ${area("이천")}원, 용인 수지 ${area("용인 수지")}원, 분당 ${area("성남 분당")}원입니다. 이천과 분당의 차이는 20억 원 안팎이라, 출퇴근 시간을 줄이는 값과 서울 가까이 사는 값을 함께 따져야 합니다.`,
    `이천행 셔틀이 다닌다고 보도된 곳은 동탄역센트럴푸르지오, 동탄역 반도유보라 아이비파크5.0, 성복역롯데캐슬골드타운, e편한세상수지, 미사강변센트럴자이입니다. 기사에는 정류장 위치와 시간표가 나오지 않습니다. 노선은 회사 사정에 따라 바뀌므로 계약하기 전에 직원용 안내에서 다시 확인하세요.`,
    `걸리는 시간은 넉넉하게 잡는 편이 좋습니다. SK 채용 공식 블로그는 2015년에 서울과 성남, 수원, 분당, 안양에서 이천까지 40분에서 1시간이 걸린다고 소개했습니다. 오래된 글이고 도로 사정도 달라졌으니, 실제 출근 시간에 한 번 다녀 본 뒤 매일 할 수 있을지 판단하세요.`,
    `이천은 집값이 낮은 대신 거래가 적습니다. 올해 이천증포새도시 한양수자인3블럭 84㎡는 ${apt.icheonHanyang.count}건, 이천센트럴푸르지오 84㎡는 ${apt.icheonCentral.count}건 거래됐습니다. 나중에 팔 때 시간이 걸릴 수 있으니, 근무 기간이 확실하지 않다면 전세부터 알아보는 방법도 있습니다. 현대성우오스타2단지 84㎡의 새 전세 계약 중간값은 ${formatPrice(apt.bubalOsta.jeonse.median)}원입니다.`,
  ],
  faq: [
    { question: "SK하이닉스 셔틀버스 노선은 어디서 확인하나요?", answer: "회사가 외부에 노선표를 공개하지 않습니다. 직원은 사내 안내에서 확인할 수 있고, 입사 예정자는 채용 담당자에게 물어보는 것이 정확합니다. 인터넷에 떠도는 노선도와 시간표는 언제 만든 것인지 알기 어렵습니다." },
    { question: "이천캠퍼스 셔틀이 다니는 아파트는 어디인가요?", answer: "2026년 기사에는 동탄역센트럴푸르지오, 동탄역 반도유보라 아이비파크5.0, 용인 성복역롯데캐슬골드타운과 e편한세상수지, 하남 미사강변센트럴자이가 나옵니다. 이 밖에도 노선이 있을 수 있지만 확인된 자료가 없어 적지 않았습니다." },
    { question: "이천으로 발령 나면 꼭 이천에 살아야 하나요?", answer: `아닙니다. 동탄이나 수지, 분당, 하남에서 셔틀로 다니는 직원도 있습니다. 다만 집값 차이가 큽니다. 84㎡ 중간값이 이천 현대성우오스타2단지는 ${price("bubalOsta")}, 용인 성복역롯데캐슬골드타운은 ${price("seongbok")}입니다. 교대 근무를 한다면 회사와 가까운 쪽이 편합니다.` },
    { question: "청주캠퍼스로 출근하면 어느 지역을 보나요?", answer: `흥덕구 가경동과 청원구 오창읍을 비교해 보세요. 84㎡ 중간값은 청주가경아이파크3단지 ${price("gagyeong")}, 오창 한신더휴센트럴파크 ${price("ochang")}입니다. 청주 안에서 셔틀이 서는 단지는 확인된 보도를 찾지 못했습니다.` },
    { question: "여기 나온 가격은 지금 시세인가요?", answer: `${SH_PERIOD.label}에 계약한 매매의 중간값입니다. 하반기에 오른 단지가 많아 지금 매물은 더 비쌀 수 있습니다. 단지마다 적어 둔 ${SH_PERIOD.late} 중간값을 함께 보고, 계약 전에는 최근 실거래를 다시 확인하세요.` },
  ],
  related: [
    { href: "/reports/samsung-shuttle-real-estate-2026/", label: "삼성전자 셔틀버스 아파트" },
    { href: "/reports/seoul-apartment-price-2026/", label: "서울 25개 구 아파트 실거래가" },
    { href: "/tools/sk-hynix-bonus/", label: "SK하이닉스 성과급 계산기" },
    { href: "/tools/home-purchase-fund/", label: "부동산 매매 자금 계산기" },
  ],
};
