import { FUEL_MONTH_LABEL, FUEL_PRICE, FUEL_SOURCE } from "./fuelPrices";
import { evSubsidyCap } from "../../public/scripts/vehicle-cost-core.js";

// 전기차 vs 내연기관 비교 계산기 (/tools/ev-vs-ice-cost-calculator/)

const won = (price: number) => `${price.toLocaleString("ko-KR")}원/L`;

export const EVC_META = {
  title: "전기차 vs 내연기관 비용 비교 계산기",
  seoTitle: "전기차 vs 휘발유차 비용 비교 계산기 2027 | 5년·10년 뒤 손익",
  seoDescription:
    "차 가격과 연간 주행거리를 입력하면 전기차와 휘발유·경유·LPG차의 5년·10년 총비용과 손익분기점을 바로 계산. 보조금, 2027년 취득세, 충전비, 배터리 교체비 반영.",
  heroDescription: "차값에서 보조금을 빼고 취득세·충전비·보험료·정비비까지 더해, 몇 년을 타면 전기차가 더 싸지는지 계산합니다.",
};

// 공공 전기차 충전요금 (원/kWh). 2026-08-01 시행
export const EVC_CHARGE_RATES = [
  { label: "완속 (30kW 미만)", rate: 295.0 },
  { label: "30kW 이상 50kW 미만", rate: 307.2 },
  { label: "50kW 이상 100kW 미만", rate: 325.6 },
  { label: "100kW 이상 200kW 미만", rate: 348.4 },
  { label: "200kW 이상", rate: 393.1 },
];

const cap = evSubsidyCap(5500);

/** 처음 값. 가격·보조금·보험료·정비비는 만원, 단가는 원 */
export const EVC_DEFAULTS = {
  km: 15_000,
  evPrice: 5500,
  national: cap.national,
  local: cap.local,
  evEff: 6,
  slowPct: 70,
  slowRate: 295,
  fastRate: 348,
  evInsurance: 100,
  evMaintenance: 55,
  battery: 0,
  icePrice: 4500,
  iceEff: 13,
  cc: 2500,
  fuelPrice: FUEL_PRICE.gasoline,
  iceInsurance: 85,
  iceMaintenance: 100,
};

export const EVC_FUEL_PRICES = [
  { type: "gasoline", label: "휘발유", price: FUEL_PRICE.gasoline },
  { type: "diesel", label: "경유", price: FUEL_PRICE.diesel },
  { type: "lpg", label: "LPG", price: FUEL_PRICE.lpg },
];

// 차 가격·전비·연비는 예시값
export const EVC_PRESETS = [
  { id: "ioniq6-vs-k8", label: "아이오닉6 vs K8", evPrice: 5500, evEff: 6.3, icePrice: 4600, iceEff: 11.8, cc: 2497 },
  { id: "tesla3-vs-grandeur", label: "모델3 vs 그랜저 하이브리드", evPrice: 5700, evEff: 6.1, icePrice: 4800, iceEff: 16.5, cc: 1999 },
  { id: "ev3-vs-ray", label: "EV3 vs 레이", evPrice: 3300, evEff: 6.8, icePrice: 1900, iceEff: 14.5, cc: 998 },
];

export const EVC_FAQ = [
  {
    question: "2027년에 전기차를 사면 취득세를 얼마나 깎아 주나요?",
    answer:
      "최대 90만원입니다. 2026년에는 최대 140만원이었는데, 2026년 12월 29일 국회를 통과한 지방세특례제한법 개정안에서 2027년 90만원, 2028~2029년 70만원으로 줄었습니다. 차값 5,500만원이면 취득세 385만원에서 90만원을 뺀 295만원입니다. 개정안은 공포를 거쳐 시행됩니다.",
  },
  {
    question: "전기차 보조금은 얼마인가요?",
    answer:
      "2026년 국비는 중·대형 승용차 최대 580만원, 소형 최대 530만원입니다. 차 가격이 5,300만원 미만이면 전액, 5,300만원 이상 8,500만원 미만이면 절반을 받고, 8,500만원 이상이면 받지 못합니다. 서울은 국비와 시비를 합쳐 중·대형 최대 754만원입니다. 실제 금액은 차종마다 다릅니다.",
  },
  {
    question: "2027년 보조금은 달라지나요?",
    answer:
      "2027년 금액은 1월에 나올 업무처리지침에서 정해집니다. 정부는 전액을 받는 차 가격 기준을 5,300만원 미만에서 5,000만원 미만으로 낮추겠다고 예고했지만 아직 확정되지 않았습니다. 그래서 이 계산기는 2026년 기준을 기본값으로 쓰고, 지침이 나오면 고칩니다.",
  },
  {
    question: "10년을 타면 전기차가 무조건 더 싼가요?",
    answer:
      "아닙니다. 두 차의 가격 차이가 크거나 주행거리가 짧으면 10년을 타도 내연기관차가 더 쌀 수 있습니다. 주행거리가 길고 완속 충전을 많이 할수록 전기차가 유리합니다. 본인이 살 차의 가격과 주행거리를 넣어 확인하세요.",
  },
  {
    question: "배터리 교체비도 넣을 수 있나요?",
    answer:
      "네. 배터리 교체비 칸에 금액을 넣으면 10년차에 한 번 더합니다. 배터리 보증은 제조사와 차종에 따라 대체로 8~10년이고 주행거리 조건도 있으며, 교체비는 배터리 용량에 따라 차이가 큽니다. 보증서와 서비스센터 견적을 확인해 넣으세요. 처음에는 0원으로 계산합니다.",
  },
  {
    question: "아파트에 살아서 집에서 충전하기 어려우면요?",
    answer:
      "완속 충전 비율을 낮추면 됩니다. 기본값은 공공 완속 295원, 급속 348원/kWh입니다. 단지 안 충전기나 가정용 충전기를 쓴다면 충전 카드 앱이나 고지서에 나온 단가를 완속 단가에 넣으세요.",
  },
  {
    question: "경유차·LPG차·하이브리드도 비교할 수 있나요?",
    answer: `네. 연료를 고르면 그 연료의 전국 평균가로 바뀝니다. ${FUEL_MONTH_LABEL} 평균은 휘발유 ${won(FUEL_PRICE.gasoline)}, 경유 ${won(FUEL_PRICE.diesel)}, LPG ${won(FUEL_PRICE.lpg)}입니다(10원 단위 반올림). 하이브리드는 휘발유를 고르고 하이브리드 연비를 넣으세요.`,
  },
  {
    question: "중고 전기차를 살 때도 쓸 수 있나요?",
    answer: "차 가격에 중고차 값을 넣고 보조금 두 칸을 0으로 바꾸세요. 자동차세와 보험료는 새 차 기준으로 계산되므로 참고용으로 보세요.",
  },
];

export const EVC_RELATED_LINKS = [
  { href: "/tools/new-vs-used-car-5year-cost/", label: "신차 vs 중고차 5년 총비용 계산기" },
  { href: "/tools/car-purchase-method-comparison/", label: "리스 vs 할부 vs 현금 비교 계산기" },
  { href: "/tools/car-insurance-premium/", label: "자동차 보험료 계산기" },
];

export const EVC_INPUT_POINTS = [
  "차 가격을 바꾸면 보조금이 가격 기준에 맞춰 서울 상한으로 채워집니다. 실제로 받을 금액을 알면 직접 고치세요.",
  "완속·급속 충전 비율과 단가를 바꿔 본인의 충전 환경에 맞출 수 있습니다.",
  "10년 넘게 탈 계획이면 배터리 교체비를 넣은 결과도 함께 보세요.",
];

export const EVC_CRITERIA = [
  "취득세: 전기차는 차값의 7%에서 최대 90만원 감면(2027년). 내연기관차는 7%, 1,000cc 미만 경차는 4%에서 최대 75만원 감면",
  "자동차세: 전기차 연 13만원. 내연기관차는 배기량별 세율에 지방교육세 30%를 더하고 3년째부터 해마다 5%씩 최대 50% 경감",
  "보조금: 2026년 중·대형 승용차 국비 상한 580만원과 서울 시비 174만원. 차값 5,300만원 이상은 절반, 8,500만원 이상은 0원",
  `유가: ${FUEL_SOURCE}, 10원 단위 반올림`,
  "충전 단가: 2026년 8월 1일부터 적용된 공공 충전요금. 민간 충전소는 사업자마다 다름",
  "보험료·정비비·전비·연비는 예시로 넣은 추정값. 팔 때의 중고차 값은 계산에 넣지 않음",
];
