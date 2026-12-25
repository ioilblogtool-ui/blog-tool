// 소득 대비 집값 부담 계산기 — 데이터 파일. 계산식은 public/scripts/home-loan-core.js
import type { OwnershipType, RegionType } from "./homePurchaseFund";

export const PAGE_META = {
  title: "소득 대비 집값 부담 계산기 — 연봉으로 살 수 있는 적정 매매가",
  subtitle:
    "연봉과 보유 현금을 입력하면 DSR·LTV 기준 최대 대출 가능액과 적정 매매가, 연봉 대비 집값 배수(PIR)를 계산합니다.",
  methodology:
    "DSR·LTV·취득세·중개보수 기준은 2026년 12월 기준이며, 내집마련 자금 계산기와 동일한 기준을 사용합니다.",
  caution:
    "이 계산기는 참고용 추정값을 제공합니다. 실제 대출 가능액은 신용평가, 기존 부채, 소득 증빙, 금융기관 정책에 따라 달라질 수 있습니다.",
  updatedAt: "2026년 12월 기준",
};

export const DSR_OPTIONS = [
  { value: 0.35, label: "35%" },
  { value: 0.4, label: "40% (기본)" },
  { value: 0.5, label: "50%" },
];

export interface IncomeAffordabilityPreset {
  id: string;
  label: string;
  income: number;
  cash: number;
  existingDebtAnnual: number;
  regionType: RegionType;
  ownershipType: OwnershipType;
  rate: number;
  term: number;
  dsr: number;
}

export const PRESETS: IncomeAffordabilityPreset[] = [
  {
    id: "single_6000",
    label: "🟢 연봉 6천·1인 가구",
    income: 60000000,
    cash: 150000000,
    existingDebtAnnual: 0,
    regionType: "regulated",
    ownershipType: "none",
    rate: 4.0,
    term: 30,
    dsr: 0.4,
  },
  {
    id: "couple_9000",
    label: "🟡 부부합산 9천",
    income: 90000000,
    cash: 300000000,
    existingDebtAnnual: 0,
    regionType: "regulated",
    ownershipType: "none",
    rate: 4.0,
    term: 30,
    dsr: 0.4,
  },
  {
    id: "couple_12000_seoul",
    label: "🔴 부부합산 1.2억·서울",
    income: 120000000,
    cash: 600000000,
    existingDebtAnnual: 0,
    regionType: "regulated",
    ownershipType: "none",
    rate: 4.0,
    term: 30,
    dsr: 0.4,
  },
  {
    id: "regional_5000",
    label: "🔵 연봉 5천·지방",
    income: 50000000,
    cash: 100000000,
    existingDebtAnnual: 0,
    regionType: "local",
    ownershipType: "none",
    rate: 4.0,
    term: 30,
    dsr: 0.4,
  },
];

export const PAGE_FAQ = [
  {
    question: "연봉 6,000만 원이면 대출을 얼마까지 받을 수 있나요?",
    answer:
      "금리 4%, 30년, 다른 대출이 없다면 DSR 40% 기준으로 수도권·규제지역은 약 3억 원, 지방은 약 3억 8,000만 원입니다. 심사할 때 수도권은 3%p, 지방은 0.75%p의 스트레스 금리를 더하기 때문에 차이가 납니다. 규제지역은 여기에 LTV 40%가 함께 적용됩니다.",
  },
  {
    question: "적정 매매가는 어떻게 계산되나요?",
    answer:
      "DSR 한도 내 최대 대출 가능액과 보유 현금에서 취득세·중개보수를 뺀 자기자본을 더해, 그 범위 안에서 살 수 있는 가장 높은 매매가를 역산한 추정값입니다.",
  },
  {
    question: "DSR 40%는 모든 은행에 동일하게 적용되나요?",
    answer:
      "차주 단위 DSR 규제 비율이며 은행, 상품, 소득 구간, 정책에 따라 35~50% 등으로 달라질 수 있습니다. 이 계산기에서는 DSR 한도를 직접 선택할 수 있습니다.",
  },
  {
    question: "PIR(소득 대비 집값 배수)이 높으면 무조건 무리한 건가요?",
    answer:
      "PIR이 높을수록 소득 대비 집값 부담이 크다는 의미이지만, 자산·소득 증가 가능성이나 거주 목적에 따라 판단 기준은 달라질 수 있어 참고 지표로 활용하는 것이 좋습니다.",
  },
  {
    question: "서울은 왜 살 수 있는 집값이 낮게 나오나요?",
    answer:
      "서울 전역과 경기 12곳은 규제지역이라 무주택자도 LTV가 40%이기 때문입니다. 현금 2억 원이면 소득과 관계없이 3억 원대 초반이 한계입니다. 생애최초 구입자는 70%까지 가능하고, 이미 집이 있으면 구입 목적 주택담보대출이 나오지 않습니다.",
  },
  {
    question: "기존 대출이 있으면 결과가 어떻게 달라지나요?",
    answer:
      "기존 대출의 연간 원리금 상환액만큼 DSR 한도에서 차감되어 신규 대출 가능액과 적정 매매가가 함께 줄어듭니다.",
  },
  {
    question: "계산 결과와 실제 대출 한도가 다른 이유는 무엇인가요?",
    answer:
      "신용점수, 기존 대출 종류, 소득 증빙 방식, 스트레스 DSR 단계 적용 여부 등에 따라 실제 한도는 이 계산기 결과와 다를 수 있습니다.",
  },
];

export const relatedLinks = [
  { href: "/tools/home-purchase-fund/", label: "내집마련 자금 계산기" },
  { href: "/tools/salary/", label: "연봉 실수령액 계산기" },
  { href: "/tools/retirement/", label: "퇴직금 계산기" },
];
