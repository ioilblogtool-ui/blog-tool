// LG전자 성과급 리포트. 지급률·날짜·출처는 계산기와 같은 lgCompensation.ts 를 쓴다.
import { estimateBonusNet } from "../../public/scripts/payroll-estimate-2026-core.js";
import { LG_AS_OF, lgDivisions, lgRankPresets, lgRate } from "./lgCompensation";

export const LG_BONUS_REPORT_META = {
  slug: "lg-bonus-2026",
  title: "LG전자 성과급 2026·2027 | 사업본부별 지급률·지급일 비교",
  description:
    "LG전자 성과급 지급률을 사업본부별로 3년 비교. 2026년 2월 지급분은 전장 539%, 냉난방공조 215~445%, 생활가전 200~320%, TV 47%입니다. 2027년 지급 예상 시기와 직급별 금액 포함.",
  dateModified: "2026-12-30",
  updatedAt: LG_AS_OF,
} as const;

const man = (won: number) => `${Math.round(won / 10_000).toLocaleString("ko-KR")}만 원`;

/** 직급별 예시: 사업본부별 세전 금액과 전장(VS) 세후 (2027년 보험료율) */
export const LG_RANK_ROWS = lgRankPresets.map((preset) => {
  const gross = lgDivisions.map((d) => ({ code: d.code, amount: (preset.defaultMonthlyBase * lgRate(d, "MID")) / 100 }));
  const vs = gross.find((g) => g.code === "VS")!.amount;
  return {
    rank: preset.label,
    monthlyBase: man(preset.defaultMonthlyBase),
    gross: gross.map((g) => ({ code: g.code, label: man(g.amount) })),
    vsNet: man(estimateBonusNet({ annualSalary: preset.defaultAnnualSalary, bonus: vs, year: "2027" }).net),
  };
});

export const LG_BONUS_STRUCTURE = [
  {
    title: "1년에 한 번, 전년도 실적으로 지급",
    body: "LG전자 경영성과급은 전년도 실적을 평가해 1월 말에 지급률을 공지하고 2월 초에 지급해 왔습니다. 2025년분은 2026년 1월 30일에 공지하고 2월 10일에 나왔습니다.",
  },
  {
    title: "월 기본급에 지급률을 곱한다",
    body: "지급률은 연봉이 아니라 월 기본급 대비 비율입니다. 월 기본급이 400만 원이고 지급률이 539%면 세전 2,156만 원입니다.",
  },
  {
    title: "사업본부마다 따로 평가한다",
    body: "연초에 세운 목표를 얼마나 달성했는지, 경쟁력과 브랜드 기여도가 나아졌는지를 함께 봅니다. 같은 사업본부 안에서도 사업부별로 다를 수 있어 생활가전과 냉난방공조는 범위로 보도됐습니다.",
  },
];

export const LG_BONUS_FAQ = [
  { question: "2027년 LG전자 성과급은 언제 나오나요?", answer: "아직 발표되지 않았습니다. 최근 3년은 2월 2일, 2월 5일, 2월 10일에 지급돼 이번에도 2월 초일 가능성이 큽니다." },
  { question: "2026년분 지급률은 정해졌나요?", answer: `${LG_AS_OF} 현재 발표 전입니다. 최근 3년은 1월 24일에서 30일 사이에 사내에 공지됐습니다.` },
  { question: "가장 많이 받은 사업본부는 어디인가요?", answer: "2025년분은 전장(VS)이 539%로 1위입니다. 2024년분도 510%로 1위였고, 2023년분은 생활가전이 최대 665%로 가장 높았습니다." },
  { question: "TV 사업본부는 왜 47%였나요?", answer: "TV를 맡는 MS사업본부가 2025년에 7,509억 원 영업손실을 냈기 때문입니다. 2026년 3분기에는 1,467억 원 흑자를 냈습니다." },
  { question: "2027년에는 더 오를까요?", answer: "단정할 수 없습니다. 2026년 3분기까지 회사 전체 영업이익은 55.9% 늘었지만 생활가전과 냉난방공조는 3분기 이익이 줄었습니다. 지급률은 목표 달성도까지 함께 평가합니다." },
  { question: "세후 금액은 어떻게 확인하나요?", answer: "LG전자 성과급 계산기에 월 기본급과 연봉을 넣으면 됩니다. 성과급은 연봉과 합쳐 과세되므로 연봉이 높을수록 많이 빠집니다." },
];

export const LG_BONUS_RELATED = [
  { href: "/tools/lg-bonus/", label: "LG전자 성과급 계산기", desc: "내 기본급으로 세전·세후 계산" },
  { href: "/tools/bonus-after-tax-calculator/", label: "성과급 세후 계산기", desc: "세금과 4대보험 자세히 보기" },
  { href: "/tools/samsung-bonus/", label: "삼성전자 성과급 계산기", desc: "사업부별 OPI·TAI 계산" },
  { href: "/reports/corporate-bonus-comparison-2026/", label: "대기업 성과급 비교", desc: "삼성전자·SK하이닉스·현대차" },
];
