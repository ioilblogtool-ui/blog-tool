import { FUEL_PRICE } from "./fuelPrices";

// 만원. 국가 보조금은 2026년 중·대형 승용차 상한. 서울은 국비+시비 최대 754만원에서 국비를 뺀 값이고, 다른 지역은 추정이다.
// 차 가격 5,300만원 이상은 절반, 8,500만원 이상은 0원으로 계산한다.
export const EVI_SUBSIDIES = {
  nationalMax: 580,
  local: { seoul: 174, gyeonggi: 300, busan: 350, daegu: 400, incheon: 300, gwangju: 500 } as Record<string, number>,
};

export const EVI_REGION_LABELS: Record<string, string> = {
  seoul: "서울", gyeonggi: "경기", busan: "부산",
  daegu: "대구", incheon: "인천", gwangju: "광주",
};

export const EVI_DEFAULTS = {
  annualKm: 15000,
  holdYears: 10,
  region: "seoul",
  evPrice: 5500,
  homeChargePct: 70,
  homeChargeRate: 120,
  publicChargeRate: 300,
  includeBatteryReplace: false,
  evInsuranceAnnual: 130,
  evMaintenanceAnnual: 30,
  icePrice: 3500,
  iceFuelEff: 12,
  iceCc: 2000,
  iceFuelPrice: FUEL_PRICE.gasoline,
  iceMaintenanceAnnual: 50,
  iceInsuranceAnnual: 110,
};

export const EVI_META = {
  slug: "ev-vs-ice-10year-cost",
  title: "전기차 vs 내연기관 10년 유지비 계산기 2026 | 언제 본전 뽑나?",
  description: "차량가격·보조금·충전비·연료비 입력하면 10년 총비용 비교와 손익분기점 바로 계산. 배터리 교체 시나리오 포함.",
  updatedAt: "2026-12-26",
  caution: "전비·연비·보험료는 차종 및 운전 습관에 따라 다릅니다. 보조금은 예산 소진 시 변경될 수 있습니다.",
};

export const EVI_FAQ = [
  {
    question: "전기차가 내연기관보다 10년 기준 정말 저렴한가요?",
    answer: "주행거리가 길고 가정충전 비중이 높을수록 전기차가 유리합니다. 다만 차 가격이 5,300만원을 넘으면 보조금이 절반으로 줄고, 배터리를 교체하면 10년 총비용이 뒤집힐 수 있습니다. 위 계산기에 본인 조건을 넣어 확인하세요.",
  },
  {
    question: "전기차 배터리 교체 비용은 얼마인가요?",
    answer: "국산 전기차 기준 배터리 교체 비용은 약 800~1,200만원 수준입니다. 대부분의 제조사가 배터리에 8년/16만km 보증을 제공하므로 보증 기간 내에는 무상 교체가 가능합니다. 10년 이상 보유 시 교체 가능성을 고려해야 합니다.",
  },
  {
    question: "2026년 전기차 보조금은 얼마인가요?",
    answer: "국가 보조금은 중·대형 승용차 최대 580만원입니다. 차 가격이 5,300만원 미만이면 전액, 8,500만원 미만이면 절반을 받습니다. 서울은 국비와 시비를 합쳐 최대 754만원입니다. 내연기관차를 처분하면 전환지원금(국비 100만원, 서울은 30만원 추가)이 따로 있습니다. 예산이 떨어지면 일찍 마감될 수 있습니다.",
  },
  {
    question: "아파트 거주자는 공공충전만 써야 하나요?",
    answer: "최근 아파트 단지 내 전기차 충전기 설치가 의무화되어 가정충전에 준하는 단가로 충전할 수 있는 환경이 늘고 있습니다. 공동주택 완속충전기 단가는 kWh당 100~180원 수준으로, 공공 급속충전기(250~350원)보다 저렴합니다.",
  },
  {
    question: "하이브리드 vs 전기차 비교는 어떻게 되나요?",
    answer: "하이브리드는 전기차보다 구매가가 낮고 보조금이 없지만, 연비가 내연기관 대비 40~60% 높아 연료비 절감 효과가 있습니다. 충전 인프라 걱정이 없고 장거리 주행에 유리합니다. 10년 총비용은 하이브리드가 전기차(보조금 받은 경우)와 비슷하거나 약간 높은 수준입니다.",
  },
];
