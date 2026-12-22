import { NCO_STEPS, OFFICER_STEPS, SOLDIER_PAY } from "./militarySalary2026.ts";

export type MilitaryCategory = "soldier" | "nco" | "officer";

export interface MsRankOption {
  id: string;
  label: string;
  group?: string;
  monthlyBase: number;
  monthlyNet: number;
  annualGross: number;
  note?: string;
}

export interface MsPreset {
  id: string;
  label: string;
  description: string;
  category: MilitaryCategory;
  rankId: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
}

export const MS_META = {
  slug: "military-salary-calculator",
  title: "군인 월급 계산기 2026",
  seoTitle: "군인 월급 계산기 2026 | 계급·호봉별 실수령액 바로 계산",
  seoDescription:
    "병사·부사관·장교 계급과 호봉을 선택하면 2026년 공식 봉급과 세후 실수령액을 바로 계산. 병장 월 150만 원, 복무 기간별 합계와 2027년 인상 안내 포함.",
  dataNote:
    "봉급은 인사혁신처 2026년도 군인의 봉급표(공무원보수규정 별표 13) 금액입니다. 부사관·장교의 세후 금액은 봉급만 받는다고 본 추정치입니다.",
} as const;

// ── 병사: SOLDIER_PAY를 계산기 옵션 형태로 변환 ───────────────
export const SOLDIER_OPTIONS: MsRankOption[] = SOLDIER_PAY.map((item) => ({
  id: item.rank,
  label: `${item.rank} (${item.serviceMonths})`,
  monthlyBase: item.monthlyBase,
  monthlyNet: item.monthlyNet,
  annualGross: item.monthlyBase * 12,
  note: item.note,
}));

// ── 부사관: NCO_STEPS를 계산기 옵션 형태로 변환 ───────────────
export const NCO_OPTIONS: MsRankOption[] = NCO_STEPS.map((item) => ({
  id: `${item.rank}-${item.step}`,
  label: `${item.rank} ${item.step}호봉`,
  group: item.rank,
  monthlyBase: item.monthlyBase,
  monthlyNet: item.monthlyNet,
  annualGross: item.annualGross,
  note: item.note,
}));

// ── 장교: OFFICER_STEPS를 계산기 옵션 형태로 변환 ─────────────
export const OFFICER_OPTIONS: MsRankOption[] = OFFICER_STEPS.map((item) => ({
  id: `${item.rank}-${item.step ?? 1}`,
  label: item.step === null ? item.rank : `${item.rank} ${item.step}호봉`,
  group: item.step === null ? "대장·중장" : item.rank,
  monthlyBase: item.monthlyBase,
  monthlyNet: item.monthlyNet,
  annualGross: item.annualGross,
  note: item.note,
}));

export const MS_OPTIONS_BY_CATEGORY: Record<MilitaryCategory, MsRankOption[]> = {
  soldier: SOLDIER_OPTIONS,
  nco: NCO_OPTIONS,
  officer: OFFICER_OPTIONS,
};

export const MS_CATEGORY_LABELS: Record<MilitaryCategory, string> = {
  soldier: "병사",
  nco: "부사관",
  officer: "장교·준사관",
};

export const MS_PRESETS: MsPreset[] = [
  {
    id: "private-entry",
    label: "이병 (입대 직후)",
    description: "입대 후 1~2개월",
    category: "soldier",
    rankId: "이병",
  },
  {
    id: "sergeant-soldier",
    label: "병장 (전역 직전)",
    description: "입대 후 15개월부터",
    category: "soldier",
    rankId: "병장",
  },
  {
    id: "nco-entry",
    label: "신임 하사",
    description: "부사관 임관 1호봉 기준",
    category: "nco",
    rankId: "하사-1",
  },
  {
    id: "officer-entry",
    label: "신임 소위",
    description: "장교 임관 1호봉 기준",
    category: "officer",
    rankId: "소위-1",
  },
];

export const MS_FAQ: FaqItem[] = [
  {
    question: "2026년 병장 월급은 얼마인가요?",
    answer:
      "월 150만 원입니다. 이병은 75만 원, 일병은 90만 원, 상병은 120만 원입니다. 인사혁신처 2026년도 군인의 봉급표에 나온 금액입니다.",
  },
  {
    question: "병사 월급에서 세금이나 4대보험료를 떼나요?",
    answer:
      "떼지 않습니다. 복무 중인 병이 받는 급여는 소득세 비과세이고, 현역병은 건강보험 직장가입자와 군인연금 적용 대상이 아닙니다. 그래서 병장은 봉급 150만 원을 그대로 받습니다. 적금이나 개인 지출은 별개입니다.",
  },
  {
    question: "2027년 군인 월급은 얼마나 오르나요?",
    answer:
      "2027년 봉급표는 2026년 12월 22일 현재 공포되지 않았습니다. 2027년 예산에는 공통 인상률 3.9%와 하사·중사·소위·중위 등 저연차 초급간부 기본급 최대 5.9% 인상이 반영됐다고 보도됐습니다. 병 봉급의 2027년 금액은 확인되지 않았습니다. 봉급표가 나오면 갱신합니다.",
  },
  {
    question: "하사와 소위 중 어느 쪽 초봉이 더 높나요?",
    answer:
      "2026년 1호봉 봉급은 소위 2,150,400원, 하사 2,133,000원으로 소위가 17,400원 많습니다. 지원하지 않고 임용된 하사는 봉급이 월 150만 원이며 병과 같이 공제가 없습니다.",
  },
  {
    question: "부사관·장교의 세후 금액은 어떻게 계산하나요?",
    answer:
      "봉급에서 군인연금 7%, 건강보험 3.595%, 장기요양보험, 소득세와 지방소득세를 뺍니다. 본인 1인 기준이며 국민연금과 고용보험은 내지 않습니다. 수당을 넣지 않은 추정치라 실제로는 공제액과 받는 돈이 모두 더 많을 수 있습니다.",
  },
  {
    question: "장병내일준비적금까지 합치면 전역 시 얼마나 모이나요?",
    answer:
      "장병내일준비적금은 봉급 일부를 적립하고 정부 매칭지원금과 이자를 더해 받는 별도 제도입니다. 전역 때 받을 금액은 장병내일준비적금 계산기에서 확인할 수 있습니다.",
  },
];

export const MS_RELATED_LINKS: RelatedLink[] = [
  { href: "/tools/military-savings-calculator/", label: "장병내일준비적금 만기 계산기" },
  { href: "/reports/military-salary-2026/", label: "2026 군인 봉급표와 수당 정리" },
  { href: "/tools/police-firefighter-salary-calculator/", label: "경찰·소방 호봉 실수령액 계산기" },
  { href: "/tools/public-servant-salary-calculator/", label: "공무원 호봉 실수령액 계산기" },
  { href: "/tools/salary-tier/", label: "연봉 티어 계산기" },
];
