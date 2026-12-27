import { calcTripCost as calcTrip } from "../../public/scripts/hometown-trip-core.js";
import { FUEL_PRICE, FUEL_SOURCE } from "./fuelPrices";

export const HTC_META = {
  slug: "hometown-trip-cost-calculator",
  title: "명절 귀성길 교통수단 비교 계산기",
  description: "KTX·고속버스·자가용의 왕복 총비용과 문 앞에서 문 앞까지 걸리는 시간을 인원수 기준으로 비교합니다.",
  seoTitle: "명절 귀성길 교통비 계산기 2027 | KTX·버스·자가용 왕복 비용 비교",
  seoDescription:
    "인원수와 구간을 입력하면 2027년 설 귀성길 KTX, 고속버스, 자가용의 왕복 비용과 이동시간을 바로 비교합니다. 유류비, 통행료, 역 이동비, 주차비, 명절 정체 반영.",
  updatedAt: "2026-12-26",
  dataNote:
    "비용은 왕복, 시간은 편도 기준입니다. KTX 서울~부산은 2026년 9월 고속철도 통합 이후 운임이고, 일부 구간과 고속버스 요금은 인상·인하율을 적용한 추정입니다. 실제 요금과 소요시간은 예매 화면과 교통 상황에 따라 달라집니다. 2027년 설은 2월 7일(일)이고 연휴는 2월 6일부터 9일까지입니다.",
};

export type CarType = "compact" | "midsize" | "suv";
export type BusTier = "general" | "premium";
export type TrafficScenario = "normal" | "moderate" | "heavy";

export interface TrainOption {
  label: string;
  station: string;
  fareOneWay: number;
  childFareOneWay: number;
  durationMin: number;
}

export interface RoutePreset {
  id: string;
  label: string;
  distanceKm: number;
  ktx: TrainOption | null;
  srt: TrainOption | null;
  busGeneralFareOneWay: number;
  busPremiumFareOneWay: number;
  busDurationMin: number;
  tollOneWay: number;
  carDurationMin: number;
  sourceNote: string;
}

// 2026-09-01 KTX·SRT 통합. 서울~부산 59,800원 → 54,400원(코레일 발표). 서울~동대구는 평균 인하율 10%를 적용한 추정.
// 고속버스는 2026-10-01 운임 상한 9% 인상을 이전 요금에 적용한 추정. 거리는 고속도로 기준 어림값.
export const HTC_ROUTES: RoutePreset[] = [
  {
    id: "seoul-busan",
    label: "서울 → 부산",
    distanceKm: 400,
    ktx: { label: "KTX (서울역)", station: "서울역", fareOneWay: 54_400, childFareOneWay: 27_200, durationMin: 150 },
    srt: { label: "KTX (수서역)", station: "수서역", fareOneWay: 48_800, childFareOneWay: 24_400, durationMin: 160 },
    busGeneralFareOneWay: 25_100,
    busPremiumFareOneWay: 43_600,
    busDurationMin: 270,
    tollOneWay: 20_400,
    carDurationMin: 270,
    sourceNote: "서울역 출발 KTX는 2026년 9월 통합 이후 운임입니다. 수서역 출발 요금은 통합 전에 확인한 값이라 코레일+ 앱에서 다시 확인하세요. 고속버스는 10월 인상분 9%를 더한 추정입니다. 어린이는 열차와 일반고속 모두 성인의 50%로 계산합니다.",
  },
  {
    id: "seoul-daegu",
    label: "서울 → 대구",
    distanceKm: 290,
    ktx: { label: "KTX (서울역)", station: "서울역", fareOneWay: 39_200, childFareOneWay: 19_600, durationMin: 96 },
    srt: null,
    busGeneralFareOneWay: 22_100,
    busPremiumFareOneWay: 36_200,
    busDurationMin: 210,
    tollOneWay: 16_000,
    carDurationMin: 210,
    sourceNote: "KTX 서울~동대구는 이전 요금 43,500원에 평균 인하율 10%를 적용한 추정입니다. 고속버스는 10월 인상분 9%를 더한 추정입니다. 예매 화면에서 실제 요금을 확인하세요.",
  },
];

export const HTC_CAR_DEFAULTS: Record<CarType, { fuelEfficiencyKmPerLiter: number; label: string }> = {
  compact: { fuelEfficiencyKmPerLiter: 14, label: "경차·소형" },
  midsize: { fuelEfficiencyKmPerLiter: 11, label: "중형" },
  suv: { fuelEfficiencyKmPerLiter: 9, label: "SUV·RV" },
};

export const HTC_DEFAULT_FUEL_PRICE = FUEL_PRICE.gasoline;
export const HTC_DEFAULT_MAINTENANCE_COST_PER_KM = 100;

// 명절 정체는 확정 수치가 아니라 참고용 배율 범위입니다.
export const HTC_TRAFFIC_SCENARIOS: Record<TrafficScenario, { label: string; multiplierMin: number; multiplierMax: number }> = {
  normal: { label: "평시", multiplierMin: 1.0, multiplierMax: 1.0 },
  moderate: { label: "연휴 보통 정체", multiplierMin: 1.3, multiplierMax: 1.6 },
  heavy: { label: "연휴 극심한 정체", multiplierMin: 1.6, multiplierMax: 2.2 },
};

export interface TripInput {
  routeId: string;
  adultCount: number;
  childCount: number;
  busTier: BusTier;
  carType: CarType;
  fuelPricePerLiter: number;
  fuelEfficiencyKmPerLiter: number;
  homeToStationMinutes: number;
  homeToStationCost: number;
  stationToDestMinutes: number;
  stationToDestCost: number;
  parkingCost: number;
  includeVehicleMaintenance: boolean;
  maintenanceCostPerKm: number;
  tollFreeAssumption: boolean;
  trafficScenario: TrafficScenario;
}

export interface ModeResult {
  available: boolean;
  fareCost: number;
  localTransitCost: number;
  totalCost: number;
  perPersonCost: number;
  rideDurationMin: number;
  totalDurationMin: number;
}

export interface CarResult {
  cashCost: number;
  totalCost: number;
  perPersonCost: number;
  durationMinLow: number;
  durationMinHigh: number;
}

export interface TripResult {
  ktx: ModeResult | null;
  srt: ModeResult | null;
  bus: ModeResult;
  car: CarResult;
  cheapestLabel: string;
  fastestLabel: string;
  breakevenPassengers: number | null;
}

export const HTC_DEFAULT_INPUT: TripInput = {
  routeId: "seoul-busan",
  adultCount: 2,
  childCount: 0,
  busTier: "general",
  carType: "midsize",
  fuelPricePerLiter: HTC_DEFAULT_FUEL_PRICE,
  fuelEfficiencyKmPerLiter: HTC_CAR_DEFAULTS.midsize.fuelEfficiencyKmPerLiter,
  homeToStationMinutes: 30,
  homeToStationCost: 5_000,
  stationToDestMinutes: 20,
  stationToDestCost: 4_000,
  parkingCost: 10_000,
  includeVehicleMaintenance: false,
  maintenanceCostPerKm: HTC_DEFAULT_MAINTENANCE_COST_PER_KM,
  tollFreeAssumption: false,
  trafficScenario: "moderate",
};

export const calcTripCost = (route: RoutePreset, input: TripInput): TripResult => calcTrip(route, input, HTC_TRAFFIC_SCENARIOS) as TripResult;

export interface FaqItem {
  question: string;
  answer: string;
}

export const HTC_FAQ: FaqItem[] = [
  {
    question: "KTX와 SRT는 이제 같은 열차인가요?",
    answer:
      "네. 2026년 9월 1일부터 KTX로 통합 운영되고 예매도 코레일+ 앱 하나로 합쳐졌습니다. 출발역은 그대로라 서울역·용산역과 수서역 가운데 집에서 가까운 역을 고르면 됩니다.",
  },
  {
    question: "KTX 요금이 내렸나요?",
    answer:
      "네. 통합과 함께 KTX 운임이 평균 10% 내렸습니다. 서울~부산 일반실은 59,800원에서 54,400원이 됐습니다. 반대로 고속버스는 10월 1일부터 운임 상한이 9% 올랐습니다.",
  },
  {
    question: "가족 여러 명이면 자가용이 항상 더 저렴한가요?",
    answer:
      "반드시 그렇지는 않습니다. 인원이 늘면 자가용 1인당 비용은 낮아지지만, 통행료·유류비·주차비·차량 소모비와 명절 정체시간을 함께 고려해야 합니다. 어린이 철도 할인이 적용되거나 목적지에서 차량이 필요하지 않은 경우에는 대중교통이 더 유리할 수 있습니다.",
  },
  {
    question: "KTX 비용에 역까지 가는 비용도 포함되나요?",
    answer:
      "기본 승차권 요금과 역 이동비는 별도입니다. 이 계산기에서 출발지-역 이동시간·비용과 도착역 이후 이동시간·비용을 입력하면 문전 기준 총비용으로 비교할 수 있습니다.",
  },
  {
    question: "명절 기간 고속도로 통행료는 무료 아닌가요?",
    answer:
      "설·추석 연휴에 고속도로 통행료 면제가 시행된 사례가 있지만, 매번 정부 발표로 날짜가 정해집니다. 2026년 추석에는 9월 24일부터 27일까지 면제됐습니다. 2027년 설은 발표를 확인한 뒤 적용하세요. 기본값은 일반 통행료이고, '통행료 면제 가정' 옵션을 켜면 통행료 없이 계산할 수 있습니다.",
  },
  {
    question: "명절 기차표는 언제부터 예매하나요?",
    answer:
      "명절마다 코레일이 별도 예매 기간을 공지합니다. 2026년 추석(9월 25일)은 9월 8일부터 11일까지였습니다. 2027년 설(2월 7일) 예매일은 코레일 공지사항에서 확인하세요.",
  },
  {
    question: "예약표가 없으면 어떤 수단이 유리한가요?",
    answer:
      "비용이 가장 저렴한 수단보다 실제 좌석을 확보할 수 있는 수단이 우선입니다. KTX·고속버스 모두 매진되면 자가용이 대체 수단이 될 수 있으니, 명절 임박 시에는 예매 가능 여부를 함께 확인하세요.",
  },
];

export interface RelatedLink {
  href: string;
  label: string;
}

export const HTC_RELATED_LINKS: RelatedLink[] = [
  { href: "/tools/travel-expense-split/", label: "여행 경비 분담 계산기" },
  { href: "/tools/holiday-bonus-after-tax-calculator/", label: "명절 상여금 실수령 계산기" },
  { href: "/tools/beolcho-cost-calculator/", label: "벌초 대행비용 계산기" },
];

export const HTC_HIDDEN_COST_TABLE = [
  { item: "승차권", ktx: "O", bus: "O", car: "-" },
  { item: "역·터미널 이동비", ktx: "O", bus: "O", car: "-" },
  { item: "목적지 이동비", ktx: "O", bus: "O", car: "-" },
  { item: "통행료·유류비", ktx: "-", bus: "-", car: "O" },
  { item: "주차비", ktx: "경우에 따라", bus: "경우에 따라", car: "O" },
  { item: "차량 소모비", ktx: "-", bus: "-", car: "선택 반영" },
  { item: "좌석 미확보 위험", ktx: "O", bus: "O", car: "-" },
  { item: "운전자 피로", ktx: "-", bus: "-", car: "큼" },
];

export const HTC_SEO_CONTENT = {
  introTitle: "귀성길 비용, 승차권만 보면 왜곡될 수 있습니다",
  intro: [
    "KTX는 서울역·용산역과 수서역에서 출발합니다. 승차권 요금만 비교하면 실제로 더 저렴하거나 빠른 수단을 놓칠 수 있어, 이 계산기는 역까지 이동시간·비용과 도착 후 이동까지 포함한 문전 기준으로 비교합니다.",
    "자가용도 유류비와 통행료만이 아니라 주차비, 원한다면 차량 소모비까지 반영할 수 있고, 명절 정체를 감안한 시간 범위를 함께 보여줍니다.",
    "2026년 9월 1일 KTX와 SRT가 통합되면서 KTX 운임이 평균 10% 내렸습니다. 서울~부산은 54,400원입니다. 예매도 코레일+ 앱으로 합쳐졌으니 예전 SRT 앱을 쓰던 분은 새 앱을 이용해야 합니다.",
    "고속버스는 서울~부산 일반 약 25,100원, 우등 약 43,600원으로 추정합니다. 열차보다 저렴하지만 약 270분이 걸려 KTX(150분)보다 두 시간쯤 깁니다. 자가용은 통행료가 편도 2만 원대이고, 명절 정체 때는 평시의 1.3~2.2배까지 늘어날 수 있어 유류비만으로는 실제 부담을 알기 어렵습니다.",
    "교통수단별로 숨어 있는 비용 항목도 다릅니다. 열차·버스는 역이나 터미널까지 이동비와 좌석 미확보 위험이 있고, 자가용은 통행료·유류비 외에 경우에 따라 주차비와 차량 소모비, 장거리 운전에 따른 운전자 피로가 추가됩니다. 왕복 인원수가 많을수록 열차·버스의 인원수 비례 요금 구조와 자가용의 고정비 구조 사이에서 유리한 수단이 달라집니다. 어린이는 열차와 일반고속버스에서 성인 요금의 50%로 계산합니다.",
  ],
  criteria: [
    "KTX 서울~부산 54,400원은 2026년 9월 통합 이후 운임이고, 수서역 출발 요금과 서울~대구·고속버스 요금은 확인이 필요한 추정값입니다.",
    "비용은 왕복, 시간은 편도 기준입니다.",
    `유가 기본값은 휘발유 ${FUEL_SOURCE}이며 10원 단위로 반올림했습니다.`,
    "역·터미널 이동시간·비용은 사용자 입력값이며, 거주지에 따라 달라질 수 있습니다.",
    "명절 정체 시간은 확정치가 아닌 시나리오 범위(평시/보통 정체/극심한 정체)로 제공합니다.",
  ],
};
