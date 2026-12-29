// 가격과 셔틀 보도는 shuttleApartments2026.ts 에서 온다. 여기에는 삼성전자 페이지의 구성과 문구만 둔다.
import { SH_PERIOD, areaRange, formatPrice, formatRange, shApartments as apt } from "./shuttleApartments2026";
import type { ShArea, ShCampus, ShSource } from "./shuttleApartments2026";

const campuses: ShCampus[] = ["suwon", "giheung", "hwaseong", "pyeongtaek"];
const price = (id: string) => `${formatPrice(apt[id].median)}원`;

const areas: ShArea[] = [
  { name: "수원 영통", campuses, ids: ["yeongtongHill", "yeongtongIpark", "maetan"], text: "수원 삼성디지털시티와 가장 가깝습니다. 망포동의 비교적 새 단지와 매탄동의 오래된 큰 단지는 같은 84㎡라도 가격 차이가 큽니다." },
  { name: "광교", campuses, ids: ["gwanggyoHill", "gwanggyoJungheung"], text: "수원과 기흥 캠퍼스를 모두 볼 수 있는 자리입니다. 호수공원과 신분당선 때문에 회사와 관계없이 찾는 사람도 많습니다." },
  { name: "용인 수지", campuses, ids: ["seongbok", "sujiEpyeon"], text: "두 단지 모두 삼성전자와 SK하이닉스 셔틀이 지난다고 보도됐습니다. 신분당선으로 강남과 판교에 갈 수 있어 맞벌이 부부가 함께 보기 좋습니다." },
  { name: "화성 동탄", campuses, ids: ["dongtanLotte", "dongtanHanwha", "dongtanCentral84", "dongtanCentral59", "dongtanBando59"], text: "화성과 기흥 캠퍼스가 가깝고 평택으로도 내려갈 수 있습니다. 동탄역에 붙은 단지와 걸어가기 먼 단지의 가격 차이를 꼭 비교하세요." },
  { name: "성남 분당", campuses, ids: ["baekhyeon7", "parkview", "yangji"], text: "서울과 판교에 가깝지만 이 표에서 가장 비쌉니다. 거래가 많지 않아 한두 건에 따라 중간값이 달라질 수 있습니다." },
  { name: "평택", campuses, ids: ["jije", "godeokJeil", "godeokParagon"], text: "평택캠퍼스로 출근한다면 가장 가깝고 가격도 가장 낮습니다. 다른 캠퍼스로 옮길 가능성이 있다면 출근 거리가 크게 늘어납니다." },
];
const area = (name: string) => formatRange(areaRange(areas.find((item) => item.name === name)!));

export const SAMSUNG_SHUTTLE = {
  title: "삼성전자 셔틀버스 아파트 2026 | 동탄·광교·평택 실거래가",
  description: "삼성전자 셔틀이 선다고 보도된 아파트와 수원·동탄·광교·평택 대표 단지의 2026년 실거래가를 비교합니다. 매매와 전세, 캠퍼스까지 거리를 확인하세요.",
  eyebrow: "삼성전자 출퇴근 아파트",
  heading: "삼성전자 셔틀버스 아파트 실거래가 2026",
  lead: "수원·기흥·화성·평택 캠퍼스로 다니기 좋은 지역의 아파트가 올해 얼마에 거래됐는지 비교합니다.",
  cards: [
    { label: "동탄 84㎡", value: `${formatPrice(apt.dongtanHanwha.median)}원`, text: "시범한화 꿈에그린 프레스티지" },
    { label: "광교 84㎡", value: `${formatPrice(apt.gwanggyoHill.median)}원`, text: "자연앤힐스테이트" },
    { label: "수원 영통 84㎡", value: `${formatPrice(apt.yeongtongHill.median)}원`, text: "힐스테이트영통" },
    { label: "평택 고덕 84㎡", value: `${formatPrice(apt.godeokJeil.median)}원`, text: "제일풍경채2차에듀" },
  ],
  message: `올해 가격이 많이 움직였습니다. 광교 자연앤힐스테이트 84㎡ 중간값은 ${SH_PERIOD.early} ${formatPrice(apt.gwanggyoHill.change!.from)}원에서 ${SH_PERIOD.late} ${formatPrice(apt.gwanggyoHill.change!.to)}원이 됐습니다.`,
  areas,
  shuttleFacts: [
    { title: "노선 약 1,700개", text: "삼성전자 직원 5만여 명이 날마다 통근버스를 탄다고 보도됐습니다.", source: "womennews" as ShSource },
    { title: "동탄구에 300대 넘게", text: "사업장 곳곳으로 가는 셔틀버스가 동탄구에서 300대 이상 다닌다고 보도됐습니다.", source: "hankook" as ShSource },
    { title: "화성사업장은 먼 곳까지", text: "고양·광명·과천·구리·하남·부천·천안을 오가는 노선이 소개됐습니다. 2022년 기사라 지금은 다를 수 있습니다.", source: "asiatoday" as ShSource },
  ],
  sources: ["molit", "sedaily", "womennews", "mt", "hankook", "asiatoday"] as ShSource[],
  actions: [
    { href: "/tools/home-purchase-fund/", label: "집 살 때 필요한 돈 계산" },
    { href: "/tools/samsung-bonus/", label: "삼성전자 성과급 계산" },
  ],
  introTitle: "삼성전자 셔틀 아파트, 이렇게 고르세요",
  intro: [
    `먼저 어느 캠퍼스로 출근하는지 확인하세요. 수원 캠퍼스는 영통과 광교, 기흥과 화성은 동탄, 평택은 고덕과 지제가 가깝습니다. 대표 단지의 84㎡ 매매 중간값은 영통 ${area("수원 영통")}원, 광교 ${area("광교")}원, 동탄 ${area("화성 동탄")}원, 평택 ${area("평택")}원입니다. 캠퍼스에 따라 필요한 집값이 몇억 원씩 달라집니다.`,
    `셔틀이 선다고 보도된 단지는 많지 않습니다. 용인 성복역롯데캐슬골드타운과 e편한세상수지, 동탄역 반도유보라 아이비파크5.0은 삼성전자와 SK하이닉스 셔틀이 모두 지난다고 소개됐습니다. 두 회사에 다니는 부부라면 먼저 볼 만하지만, 기사가 나온 뒤 노선이 바뀌었을 수 있으니 회사 안내로 다시 확인하세요.`,
    `셔틀이 있다는 이유만으로 집값이 정해지지는 않습니다. 같은 동탄에서도 동탄역롯데캐슬 84㎡는 ${price("dongtanLotte")}, 동탄역센트럴푸르지오 84㎡는 ${price("dongtanCentral84")}입니다. 역까지 거리, 지은 해, 단지 크기가 함께 가격을 만들기 때문에 셔틀은 여러 조건 가운데 하나로 보는 편이 좋습니다.`,
    `집을 사기 전에 전세로 먼저 살아 보는 방법도 있습니다. 올해 새로 맺은 전세 계약의 중간값은 힐스테이트영통 84㎡ ${formatPrice(apt.yeongtongHill.jeonse.median)}원, 고덕 제일풍경채2차에듀 84㎡ ${formatPrice(apt.godeokJeil.jeonse.median)}원입니다. 근무지가 바뀔 수 있다면 전세로 출퇴근을 겪어 본 뒤 매매를 결정해도 늦지 않습니다.`,
  ],
  faq: [
    { question: "삼성전자 셔틀버스 노선은 어디서 확인하나요?", answer: "회사가 외부에 노선표를 공개하지 않습니다. 직원이라면 사내 안내에서, 입사 예정자라면 채용 담당자에게 확인하는 것이 정확합니다. 부동산이나 인터넷 글에 나온 정류장은 바뀌었을 수 있습니다." },
    { question: "삼성전자 셔틀이 선다고 알려진 아파트는 어디인가요?", answer: "2026년 기사에는 용인 성복역롯데캐슬골드타운과 e편한세상수지, 동탄역 반도유보라 아이비파크5.0이 나옵니다. 세 단지 모두 SK하이닉스 셔틀도 지난다고 소개됐습니다. 광교 자연앤힐스테이트도 통근버스가 선다고 보도됐지만 회사 이름은 적혀 있지 않습니다." },
    { question: "평택캠퍼스로 출근하면 고덕과 동탄 중 어디가 나을까요?", answer: `가격과 거리만 보면 고덕입니다. 고덕 제일풍경채2차에듀 84㎡ 중간값은 ${price("godeokJeil")}으로, 동탄 시범한화 꿈에그린 프레스티지 ${price("dongtanHanwha")}의 절반이 안 됩니다. 화성이나 기흥으로 옮길 수 있거나 서울에 자주 간다면 동탄도 비교해 보세요.` },
    { question: "여기 나온 가격은 지금 시세인가요?", answer: `${SH_PERIOD.label}에 계약한 매매의 중간값입니다. 하반기에 오른 단지가 많아 지금 매물은 더 비쌀 수 있습니다. 단지마다 적어 둔 ${SH_PERIOD.late} 중간값을 함께 보고, 계약 전에는 최근 실거래를 다시 확인하세요.` },
    { question: "직원이 아니어도 셔틀을 탈 수 있나요?", answer: "회사 통근버스는 직원이 출퇴근할 때 타는 버스입니다. 협력사 직원이나 방문객이 탈 수 있는지는 사업장마다 다를 수 있으니 담당 부서에 물어보세요." },
  ],
  related: [
    { href: "/reports/sk-hynix-shuttle-real-estate-2026/", label: "SK하이닉스 셔틀버스 아파트" },
    { href: "/reports/gyeonggi-south-leader-apartment-comparison-2026/", label: "경기 남부 아파트 실거래가" },
    { href: "/tools/samsung-bonus/", label: "삼성전자 성과급 계산기" },
    { href: "/tools/home-purchase-fund/", label: "부동산 매매 자금 계산기" },
  ],
};
