import {
  WBE_ASSET_DEDUCTION_BY_REGION,
  WBE_MONTHLY_CONVERSION_RATE,
  WBE_WORK_INCOME_DEDUCTION,
} from "./welfareBenefitEligibility";

import { WELFARE_CONFIG } from "./welfareThresholds";
import { resolveThreshold } from "../../public/scripts/welfare-benefit-eligibility-core.js";

export const HBIRC_META = {
  slug: "housing-benefit-income-recognition",
  title: "주거급여 계산기 2027",
  seoTitle: "주거급여 계산기 2027 | 기준임대료 바로 계산",
  seoDescription:
    "가구원 수, 월소득, 재산, 거주 형태를 입력하면 주거급여 선정기준 통과 여부와 예상 기준임대료·수선비용을 바로 계산합니다.",
  dataNote:
    "2027년 선정기준과 기준임대료는 2027년 1월 1일부터 적용됩니다. 소득인정액은 기존 2026년 간이 산정 조건을 참고한 추정입니다.",
  updatedAt: "2026-12-07",
};

export const HBIRC_REGION_LABELS = {
  metro: "대도시",
  city: "중소도시",
  rural: "농어촌",
};

export const HBIRC_HOUSING_LABELS = {
  rent: "월세",
  jeonse: "전세",
  own: "자가",
  free: "무상거주",
};

export const HBIRC_ZONE_LABELS = {
  zone1: "1급지 (서울)",
  zone2: "2급지 (경기·인천)",
  zone3: "3급지 (광역시·세종·수도권 외 특례시)",
  zone4: "4급지 (그 외 지역)",
};

export const HBIRC_REPAIR_GRADE_LABELS = {
  minor: "경보수",
  medium: "중보수",
  major: "대보수",
};

export const HBIRC_STANDARD_RENT: Record<string, Record<string, Record<number, number>>> = {
  2026: {
    zone1: { 1: 369000, 2: 414000, 3: 492000, 4: 571000, 5: 591000, 6: 699000 },
    zone2: { 1: 300000, 2: 335000, 3: 401000, 4: 463000, 5: 479000, 6: 568000 },
    zone3: { 1: 247000, 2: 275000, 3: 327000, 4: 381000, 5: 394000, 6: 463000 },
    zone4: { 1: 212000, 2: 238000, 3: 283000, 4: 329000, 5: 340000, 6: 402000 },
  },
  2027: {
    zone1: { 1: 381000, 2: 431000, 3: 514000, 4: 596000, 5: 618000, 6: 731000 },
    zone2: { 1: 313000, 2: 352000, 3: 422000, 4: 488000, 5: 505000, 6: 599000 },
    zone3: { 1: 259000, 2: 291000, 3: 347000, 4: 403000, 5: 418000, 6: 492000 },
    zone4: { 1: 234000, 2: 265000, 3: 318000, 4: 369000, 5: 382000, 6: 452000 },
  },
};

export const HBIRC_REPAIR_TABLE: Record<
  string,
  { label: string; cycleYears: number; baseAmount: number; description: string }
> = {
  minor: { label: "경보수", cycleYears: 3, baseAmount: 5900000, description: "도배, 장판 등 마감재 개선" },
  medium: { label: "중보수", cycleYears: 5, baseAmount: 10950000, description: "창문, 단열, 보일러 등 기능 개선" },
  major: { label: "대보수", cycleYears: 7, baseAmount: 16010000, description: "지붕, 욕실, 주방 등 구조 개선" },
};

export const HBIRC_PRESETS = [
  {
    id: "single-rent-zone2",
    label: "1인 임차(경기·인천)",
    summary: "월소득 80만 원 · 월세 35만 원",
    input: {
      householdSize: 1,
      region: "metro",
      housingType: "rent",
      zone: "zone2",
      earnedIncome: 800000,
      monthlyRent: 350000,
    },
  },
  {
    id: "family-four-rent-zone1",
    label: "4인 임차(서울)",
    summary: "월소득 250만 원 · 월세 55만 원",
    input: {
      householdSize: 4,
      region: "metro",
      housingType: "rent",
      zone: "zone1",
      earnedIncome: 2500000,
      monthlyRent: 550000,
    },
  },
  {
    id: "elderly-own-rural",
    label: "노인 자가(농어촌)",
    summary: "공적이전 70만 원 · 주택 22년차",
    input: {
      householdSize: 1,
      region: "rural",
      housingType: "own",
      publicTransferIncome: 700000,
      houseAge: 22,
      repairGrade: "major",
    },
  },
  {
    id: "jeonse-two",
    label: "2인 전세",
    summary: "전세보증금 1.2억 · 월소득 150만 원",
    input: {
      householdSize: 2,
      region: "city",
      housingType: "jeonse",
      zone: "zone2",
      earnedIncome: 1500000,
      jeonseDeposit: 120000000,
    },
  },
];

export const HBIRC_FAQ = [
  {
    question: "주거급여 소득인정액 기준은 얼마인가요?",
    answer:
      "주거급여 선정기준은 기준 중위소득의 48%입니다. 4인 가구의 월 기준은 2026년 3,117,474원, 2027년 3,326,345원입니다.",
  },
  {
    question: "기준임대료가 무엇인가요?",
    answer:
      "국토교통부가 지역(급지)과 가구원 수별로 고시하는 월 임대료 상한액입니다. 실제 임차료가 기준임대료보다 적으면 실제 금액을, 많으면 기준임대료까지만 인정합니다.",
  },
  {
    question: "월세가 기준임대료보다 비싸면 차액은 못 받나요?",
    answer:
      "네. 기준임대료는 상한선이라 초과분은 본인이 부담해야 합니다. 이 계산기는 실제 월세와 기준임대료 중 작은 값을 기준으로 계산합니다.",
  },
  {
    question: "전세는 어떻게 계산하나요?",
    answer:
      "계약서상 보증금에 고시의 연 4%를 적용한 뒤 12개월로 나눕니다. 보증부 월세라면 이 금액을 월세에 더해 실제임차료를 계산합니다.",
  },
  {
    question: "자가도 주거급여를 받을 수 있나요?",
    answer:
      "네. 자가가구는 임대료 대신 주택 노후도에 따라 경보수·중보수·대보수로 구분한 수선비용을 지원받을 수 있습니다.",
  },
  {
    question: "주거급여는 부양의무자 기준이 있나요?",
    answer:
      "주거급여는 2018년부터 부양의무자 기준이 폐지되어 소득·재산 기준(소득인정액)만으로 판단합니다.",
  },
  {
    question: "계산 결과와 실제 지급액이 다를 수 있나요?",
    answer:
      "그렇습니다. 이 계산기는 자가 점검용 추정이며, 실제 지급액은 주민센터 조사와 국토교통부 최신 고시값에 따라 달라질 수 있습니다.",
  },
];

export const HBIRC_RELATED_LINKS = [
  { href: "/tools/livelihood-benefit-income-recognition/", label: "생계급여 소득인정액 계산기" },
  { href: "/tools/welfare-benefit-eligibility/", label: "2026·2027년 급여별 선정기준 비교" },
  { href: "/tools/basic-livelihood-recipient-asset-standard/", label: "기초생활수급자 재산 기준 계산기" },
  { href: "/compare/welfare/", label: "복지지원금 비교표" },
  { href: "/reports/government-benefit-calendar-2027/", label: "2027 정부 지원금 신청 캘린더" },
];

export const HBIRC_SEO_CONTENT = {
  introTitle: "주거급여는 소득인정액 통과 후 거주 형태에 따라 받는 금액이 달라집니다",
  intro: [
    "월세나 전세를 살면서 생활비 부담을 줄이고 싶을 때, 또는 오래된 자가 주택을 고칠 비용이 막막할 때 가장 먼저 떠오르는 제도가 주거급여입니다. 하지만 \"내가 받을 수 있는지\", \"받는다면 얼마나 받는지\"는 소득인정액과 거주 형태를 같이 따져봐야 알 수 있어 막연하게 느껴지기 쉽습니다. 이 계산기는 가구원 수, 월소득, 재산, 거주 형태를 입력해 그 답을 한 번에 확인하도록 만든 도구입니다.",
    "주거급여는 생계급여처럼 소득인정액이 기준선 아래인지부터 확인합니다. 2027년 주거급여 선정기준은 기준 중위소득의 48%로, 4인 가구는 월 3,326,345원입니다. 다만 주거급여는 기준을 통과한 뒤가 더 중요합니다. 임차가구(월세·전세)는 국토교통부가 지역(급지)과 가구원 수별로 고시하는 기준임대료까지 실제 임차료를 보전받고, 자가가구는 주택 노후도에 따라 경보수·중보수·대보수로 나눈 수선비용을 지원받는 방식이 서로 다르기 때문입니다.",
    "결과를 해석할 때는 두 단계를 차례로 봐야 합니다. 먼저 소득인정액이 선정기준보다 낮은지로 신청 가능성을 가늠하고, 그다음 임차가구라면 실제 월세와 기준임대료 중 더 작은 값이 지급 기준이 된다는 점을, 자가가구라면 수선 등급에 따라 지원금액이 달라진다는 점을 함께 확인해야 합니다. 실제 월세가 기준임대료보다 비싸면 초과분은 본인이 부담해야 한다는 점도 결과에서 따로 표시됩니다.",
    "다만 이 계산기는 실제 제도를 단순화한 자가 점검용 추정입니다. 기준임대료에는 해당 연도 국토교통부 고시를 사용합니다. 소득인정액은 기존 2026년 간이 산식을 사용하며 자동차·재산 특례와 도서지역 수선 가산은 개별 확인이 필요합니다. 정확한 수급 여부와 지급액은 복지로 또는 주소지 읍면동 주민센터에서 최종 확인해야 합니다.",
    "자가가구 수선비용은 주기와 등급에 따라 금액이 다릅니다. 3년 주기의 경보수는 마감재 개선 기준 590만원, 5년 주기의 중보수는 창문·단열·보일러 개선 기준 1,095만원, 7년 주기의 대보수는 지붕·욕실·주방 구조 개선 기준 1,601만원을 기준 지원금액으로 사용합니다. 소득인정액에 따라 기준 지원액의 100%, 90%, 80%를 적용합니다. 실제 수선 등급은 주택 조사로 결정됩니다.",
  ],
  inputPoints: [
    "가구원 수와 거주 형태(월세·전세·자가)별 2026·2027년 주거급여 선정기준을 확인할 수 있습니다.",
    "월소득과 재산을 반영한 소득인정액을 간이 추정할 수 있습니다.",
    "임차가구는 예상 기준임대료, 자가가구는 예상 수선비용까지 함께 볼 수 있습니다.",
  ],
  criteria: [
    "기준 중위소득과 주거급여 선정기준은 선택 연도의 공식 선정기준을 사용합니다.",
    "기준임대료는 국토교통부의 연도별 공식 고시값입니다.",
    "소득인정액 계산은 실제 제도를 단순화한 자가 점검용 추정입니다.",
    "최종 수급 여부는 복지로 또는 주민센터에서 확인해야 합니다.",
  ],
};

export const HBIRC_CONFIG = {
  thresholds: Object.fromEntries(([2026, 2027] as const).map(year => [year,
    Array.from({ length: WELFARE_CONFIG.limits.maxHousehold }, (_, index) => {
      const householdSize = index + 1;
      const amount = (key: 'housing' | 'livelihood' | 'medical') => {
        const cell = resolveThreshold(WELFARE_CONFIG, year, householdSize, key);
        if (cell.amount === null) throw new Error(`주거급여 기준 누락: ${year}년 ${householdSize}인 ${key}`);
        return cell.amount as number;
      };
      return { householdSize, housing: amount('housing'), livelihood: amount('livelihood'), medical: amount('medical') };
    }),
  ])),
  assetDeductions: WBE_ASSET_DEDUCTION_BY_REGION,
  rates: WBE_MONTHLY_CONVERSION_RATE,
  workDeduction: WBE_WORK_INCOME_DEDUCTION,
  standardRent: HBIRC_STANDARD_RENT,
  repairTable: HBIRC_REPAIR_TABLE,
  presets: HBIRC_PRESETS,
  labels: {
    regions: HBIRC_REGION_LABELS,
    housing: HBIRC_HOUSING_LABELS,
    zones: HBIRC_ZONE_LABELS,
    repairGrades: HBIRC_REPAIR_GRADE_LABELS,
  },
};
