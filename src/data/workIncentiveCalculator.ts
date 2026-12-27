import {
  APPLICATION_TIMING_LABELS,
  APPLICATION_TIMING_REDUCTION,
  APPLICATION_TIMING_SCHEDULE,
  INCENTIVE_ASSET_THRESHOLDS,
  INCENTIVE_HOUSEHOLD_TYPE_DESCRIPTIONS,
  INCENTIVE_HOUSEHOLD_TYPE_LABELS,
  type IncentiveHouseholdType,
} from "./incentiveCalculatorShared";
import { WORK_INCENTIVE_BANDS } from "../../public/scripts/work-incentive-core.js";

export const WIC_META = {
  slug: "work-incentive-calculator",
  title: "근로장려금 계산기 2027",
  seoTitle: "근로장려금 계산기 2027 | 소득·재산별 예상 지급액 바로 계산",
  seoDescription:
    "가구유형과 소득, 재산을 입력하면 2027년에 신청할 근로장려금 예상액 바로 계산. 9월 신청분부터 오르는 맞벌이 최대 360만 원 예정 기준 비교 포함.",
  dataNote:
    "이 계산기는 국세청 근로장려금 산정표를 단순화한 모의계산입니다. 산정 구간과 금액은 매년 조정되며, 실제 지급액은 국세청 홈택스 심사 결과에 따라 달라질 수 있습니다.",
  updatedAt: "2026-12-27",
};

export interface WorkIncentiveBand {
  householdType: IncentiveHouseholdType;
  incomeLimit: number;
  increasingEnd: number;
  flatEnd: number;
  maxAmount: number;
}

// 실제 지급액은 시행령 산정표(구간별 금액)와 몇천 원 차이 날 수 있다.
export const WIC_BANDS = WORK_INCENTIVE_BANDS as Record<2026 | 2027, WorkIncentiveBand[]>;

export const WIC_INCOME_YEARS = [
  { value: "2026", label: "2026년 소득 (2027년 3월·5월 신청)" },
  { value: "2027", label: "2027년 소득 (2027년 9월 신청부터, 예정)" },
];

export const WIC_SOURCES = [
  { label: "정책브리핑 2027년 9월 신청분부터 달라지는 근로장려금(2026-08-07)", href: "https://www.korea.kr/multi/visualNewsView.do?newsId=148969661" },
  { label: "정책브리핑 5년 만에 확대된 근로장려금(2026-09-14)", href: "https://www.korea.kr/multi/visualNewsView.do?newsId=148971808" },
];

export const WIC_PRESETS = [
  {
    id: "single-low",
    label: "단독가구·연 1,200만 원",
    summary: "1인 가구 점감구간 예시",
    input: { householdType: "single", applicantIncome: 12_000_000, spouseIncome: 0, applicationTiming: "regular" },
  },
  {
    id: "single-earner-mid",
    label: "홑벌이가구·연 2,400만 원",
    summary: "외벌이 가구 점감구간 예시",
    input: { householdType: "single-earner", applicantIncome: 24_000_000, spouseIncome: 0, applicationTiming: "regular" },
  },
  {
    id: "dual-earner-late",
    label: "맞벌이가구·기한 후 신청",
    summary: "맞벌이 + 기한 후 신청 감액 예시",
    input: { householdType: "dual-earner", applicantIncome: 18_000_000, spouseIncome: 12_000_000, applicationTiming: "late" },
  },
];

export const WIC_FAQ = [
  {
    question: "2027년 근로장려금은 얼마나 오르나요?",
    answer:
      "정부 개편안은 최대 지급액을 단독 165만 원에서 180만 원, 홑벌이 285만 원에서 310만 원, 맞벌이 330만 원에서 360만 원으로 올립니다. 소득 기준도 단독 2,600만 원, 홑벌이 3,700만 원, 맞벌이 5,200만 원 미만으로 넓어집니다. 2027년에 번 소득부터 적용할 예정이며, 공포된 법령은 2026년 12월 27일 현재 확인하지 못했습니다.",
  },
  {
    question: "2027년 5월에 신청하면 새 기준으로 받나요?",
    answer:
      "아니요. 2027년 3월 반기 신청과 5월 정기 신청은 2026년 소득을 심사하므로 종전 기준(맞벌이 최대 330만 원)을 씁니다. 새 기준은 2027년 상반기 소득을 신청하는 2027년 9월 반기 신청부터이고, 정기 신청은 2028년 5월부터입니다.",
  },
  {
    question: "근로장려금 신청 기한을 놓쳤어요, 지금도 신청 가능한가요?",
    answer:
      "2025년 소득분은 정기 신청(5월 1일~6월 1일)을 놓쳤더라도 2026년 12월 1일까지 기한 후 신청을 받았고, 이제는 마감됐습니다. 2026년 소득분은 2027년 5월에 정기 신청합니다. 기한 후에 신청하면 산정액의 95%만 지급됩니다.",
  },
  {
    question: "집이 있으면 근로장려금을 못 받나요?",
    answer:
      "재산 합계가 2.4억 원 미만이면 신청할 수 있습니다. 다만 1.7억 원 이상 2.4억 원 미만이면 산정액의 50%만 지급됩니다.",
  },
  {
    question: "전세금도 재산에 포함되나요?",
    answer: "네. 재산 합계에는 주택, 전세금·임차보증금, 예금, 주식·증권, 자동차 등이 포함됩니다.",
  },
  {
    question: "맞벌이 부부는 둘 다 신청할 수 있나요?",
    answer:
      "근로장려금은 가구 단위로 1건만 신청할 수 있습니다. 맞벌이가구는 신청인과 배우자 각각의 총급여가 300만 원 이상인 경우를 말하며, 소득 상한이 더 높게 적용됩니다.",
  },
  {
    question: "근로장려금과 자녀장려금을 같이 받을 수 있나요?",
    answer: "네. 두 장려금은 별도로 산정되어 동시에 신청할 수 있습니다. 자녀장려금 계산기에서 추가로 확인해보세요.",
  },
  {
    question: "계산 결과와 실제 지급액이 다른 이유는 무엇인가요?",
    answer:
      "산정표의 소득 구간과 최대 지급액은 매년 조정될 수 있고, 실제 소득·재산 심사 결과나 가구원 구성에 따라 달라질 수 있습니다. 정확한 금액은 국세청 홈택스에서 확인하세요.",
  },
];

export const WIC_RELATED_LINKS = [
  { href: "/tools/child-incentive-calculator/", label: "자녀장려금 계산기" },
  { href: "/tools/salary/", label: "연봉 실수령액 계산기" },
  { href: "/tools/welfare-benefit-eligibility/", label: "복지급여 수급 자격 계산기" },
  { href: "/tools/youth-savings-maturity-calculator/", label: "청년 적금 만기 수령액 계산기" },
];

export const WIC_SEO_CONTENT = {
  introTitle: "근로장려금은 가구유형·소득·재산을 함께 봐야 정확합니다",
  intro: [
    "근로장려금은 일은 하지만 소득이 낮은 가구의 생활을 지원하기 위해 국세청이 지급하는 장려금입니다. 가구유형(단독·홑벌이·맞벌이)에 따라 소득 기준과 최대 지급액이 다르고, 지급액은 소득 구간에 따라 점증→평탄→점감 구조로 계산되기 때문에 단순히 \"내 연봉이 얼마니까 얼마 받는다\"라고 한 줄로 말하기 어렵습니다.",
    "2026년 소득은 2027년 3월(반기, 근로소득만 있는 경우)과 5월(정기)에 신청합니다. 정기 신청을 놓쳐도 마감 뒤 6개월 안에 기한 후 신청을 할 수 있지만, 이 경우 산정액의 95%만 지급되어 5%가 줄어듭니다. 이 감액은 재산 기준에 따른 감액과는 완전히 별개로 적용된다는 점을 헷갈리지 않아야 합니다.",
    "재산 기준도 함께 확인해야 합니다. 가구원 재산 합계가 2.4억 원 이상이면 신청 자체가 어렵고, 1.7억 원 이상 2.4억 원 미만이면 산정액의 50%만 지급됩니다. 즉 기한 후 신청과 재산 감액 구간이 동시에 적용되면 산정액의 47.5%(0.95 × 0.5)만 받게 되는 경우도 생길 수 있습니다.",
    "이 계산기는 가구유형, 소득, 재산, 신청유형을 입력해 두 가지 감액을 모두 반영한 예상 지급액을 계산합니다. 다만 산정표의 구간 경계값과 최대 지급액은 매년 조정될 수 있어, 정확한 최종 지급액은 국세청 홈택스 모의계산 또는 실제 심사 결과로 다시 확인하는 절차를 거치는 것이 안전합니다.",
    "가구유형별 소득 상한과 최대 지급액도 크게 다릅니다. 2026년 소득 기준으로 단독가구는 총소득 2,200만 원까지 최대 165만 원, 홑벌이가구는 3,200만 원까지 최대 285만 원, 맞벌이가구는 4,400만 원까지 최대 330만 원을 받을 수 있습니다. 점증구간은 단독가구 400만 원, 홑벌이가구 700만 원, 맞벌이가구 800만 원까지이며, 이 구간을 넘어서면 평탄구간을 거쳐 점감구간으로 들어가는 구조입니다. 2027년 소득부터는 최대 지급액이 180만·310만·360만 원으로 오를 예정이라, 소득 연도를 바꿔 두 기준을 비교할 수 있습니다.",
  ],
  inputPoints: [
    "가구유형별 소득 기준과 점증·평탄·점감 구간에 따른 예상 산정액을 확인할 수 있습니다.",
    "재산 1.7억~2.4억 구간 50% 감액과 기한 후 신청 5% 감액을 모두 반영한 최종 예상 지급액을 볼 수 있습니다.",
    "자녀장려금 계산기로 바로 이동해 같은 조건으로 함께 확인할 수 있습니다.",
  ],
  criteria: [
    "2026년 소득은 현행 기준, 2027년 소득은 정부 개편안 기준입니다. 개편안은 법령 공포를 확인하기 전의 예정 금액입니다.",
    "재산 합계 2.4억 원 이상은 신청 불가, 1.7억 원 이상 2.4억 원 미만은 산정액 50% 감액입니다.",
    "기한 후 신청(정기 신청 마감 뒤 6개월 안)은 산정액의 95%만 지급되며 재산 감액과 별도로 적용됩니다.",
    "정확한 최종 지급액은 국세청 홈택스 모의계산 또는 실제 심사 결과로 확인해야 합니다.",
  ],
};

export const WIC_HOUSEHOLD_TYPE_LABELS = INCENTIVE_HOUSEHOLD_TYPE_LABELS;
export const WIC_HOUSEHOLD_TYPE_DESCRIPTIONS = INCENTIVE_HOUSEHOLD_TYPE_DESCRIPTIONS;
export const WIC_APPLICATION_TIMING_LABELS = APPLICATION_TIMING_LABELS;

export const WIC_CONFIG = {
  bands: WIC_BANDS,
  assetThresholds: INCENTIVE_ASSET_THRESHOLDS,
  timingReduction: APPLICATION_TIMING_REDUCTION,
  timingSchedule: APPLICATION_TIMING_SCHEDULE,
  presets: WIC_PRESETS,
  labels: {
    household: INCENTIVE_HOUSEHOLD_TYPE_LABELS,
    timing: APPLICATION_TIMING_LABELS,
  },
};
