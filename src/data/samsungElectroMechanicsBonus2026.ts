import { bonusAfterTax } from "../../public/scripts/bonus-net-core.js";

export type SembScenarioRow = {
  operatingProfitLabel: string;
  operatingProfitHundredMillion: number;
  perPersonAt10pct: number;
  perPersonAt12pct: number;
};

export type SembCompetitor = {
  company: string;
  method: string;
  rateLabel: string;
  badge: "공식" | "보도 기반" | "추정";
  note: string;
  isSelf?: boolean;
};

export type SembGradeMultiplier = {
  grade: string;
  key: string;
  multiplier: number;
};

export type SembFaqItem = {
  q: string;
  a: string;
};

export type SembDivision = {
  name: string;
  englishName: string;
  mainProducts: string;
  revenueShare: string;
  icon: string;
  note: string;
};

export type SembHistoryRow = {
  year: string;
  operatingProfitLabel: string;
  opiRateLabel: string;
  perPersonEstLabel: string;
  badge: "공식" | "보도 기반" | "추정";
  highlight?: boolean;
};

export type SembSalaryRow = {
  grade: string;
  baseSalaryLabel: string;
  bonusPreTaxLabel: string;
  bonusAfterTaxLabel: string;
  totalLabel: string;
  badge: "추정";
};

export type SembTimeline = {
  date: string;
  event: string;
  status: "완료" | "진행 중" | "예정";
};

export const SEMB_META = {
  seoTitle: "삼성전기 성과급 계산기 2026 | 영업이익 10% 적용 시 1인당 얼마",
  seoDescription: "영업이익 규모를 입력하면 삼성전기 성과급 1인당 예상 수령액을 바로 계산합니다. 직급별 배수 시뮬레이션, 세후 실수령액, SK하이닉스·삼성전자 DS 비교 포함.",
  updatedAt: "2026-12-26",
  notice: "2026년 6월 30일 임직원 투표에서 성과급(OPI) 재원을 영업이익의 10%로 바꾸는 안이 가결됐습니다. 2027년 초 지급분부터 적용되고 1인당 상한은 연봉의 50%입니다. 영업이익과 직급 배수는 추정입니다.",
  defaultOperatingProfit: 15000,
  defaultRate: 10,
  defaultHeadcount: 12886,
  defaultSalary: 6000,
  capRate: 0.5,
};

export const SEMB_GRADE_MULTIPLIERS: SembGradeMultiplier[] = [
  { grade: "사원 (CL1)", key: "cl1", multiplier: 0.85 },
  { grade: "대리 (CL2)", key: "cl2", multiplier: 1.00 },
  { grade: "과장 (CL3)", key: "cl3", multiplier: 1.20 },
  { grade: "차장 (CL4)", key: "cl4", multiplier: 1.45 },
  { grade: "부장 (CL4+)", key: "cl4p", multiplier: 1.70 },
];

export const SEMB_SCENARIOS: SembScenarioRow[] = [
  ["1.0조", 10000],
  ["1.2조", 12000],
  ["1.5조", 15000],
  ["1.8조", 18000],
  ["2.0조", 20000],
].map(([operatingProfitLabel, operatingProfitHundredMillion]) => {
  const perPerson = (rate: number) => Math.round((Number(operatingProfitHundredMillion) * 1e4 * rate) / SEMB_META.defaultHeadcount);
  return {
    operatingProfitLabel: String(operatingProfitLabel),
    operatingProfitHundredMillion: Number(operatingProfitHundredMillion),
    perPersonAt10pct: perPerson(0.1),
    perPersonAt12pct: perPerson(0.12),
  };
});

export const SEMB_COMPETITORS: SembCompetitor[] = [
  { company: "SK하이닉스", method: "PS — 영업이익 N%", rateLabel: "10%", badge: "보도 기반", note: "영업이익 10% 재원" },
  { company: "삼성전자 DS", method: "특별경영성과급 N%", rateLabel: "10.5%", badge: "보도 기반", note: "2026년 보도 기준 추정" },
  { company: "삼성전기", method: "OPI — 영업이익 N%", rateLabel: "10%", badge: "보도 기반", note: "2027년 초 지급분부터 적용, 상한 연봉 50%", isSelf: true },
  { company: "LG이노텍", method: "사업부 실적 연동", rateLabel: "비공개", badge: "추정", note: "공식 비공개" },
];

// 삼성전기 3대 사업부
export const SEMB_DIVISIONS: SembDivision[] = [
  {
    name: "컴포넌트 솔루션",
    englishName: "Component Solution (CS)",
    mainProducts: "MLCC, 인덕터, 칩 저항",
    revenueShare: "~55%",
    icon: "🔲",
    note: "반도체·스마트폰 탑재. 고수익 핵심 사업부. 실적 변동이 성과급에 직결.",
  },
  {
    name: "광학통신 솔루션",
    englishName: "Optical Communication Solution (OCS)",
    mainProducts: "카메라 모듈, RF 모듈",
    revenueShare: "~30%",
    icon: "📷",
    note: "삼성전자 스마트폰 공급 비중 높음. 플래그십 카메라 성능 향상 수혜.",
  },
  {
    name: "패키지 솔루션",
    englishName: "Package Solution (PKG)",
    mainProducts: "반도체 기판(패키지), FC-BGA",
    revenueShare: "~15%",
    icon: "💾",
    note: "AI 서버 수요 확대로 고성장 기대. FC-BGA 고부가가치 제품 비중 확대 중.",
  },
];

// 연도별 성과급 이력 (추정 포함)
export const SEMB_HISTORY: SembHistoryRow[] = [
  { year: "2023", operatingProfitLabel: "6,605억원", opiRateLabel: "연봉의 1% 수준", perPersonEstLabel: "약 60만원", badge: "보도 기반" },
  { year: "2024", operatingProfitLabel: "7,350억원", opiRateLabel: "연봉의 5~6% 수준", perPersonEstLabel: "300~360만원", badge: "보도 기반" },
  { year: "2025", operatingProfitLabel: "9,133억원", opiRateLabel: "컴포넌트·광학 6%, 패키지 5%", perPersonEstLabel: "300~360만원", badge: "보도 기반" },
  { year: "2026 (전망)", operatingProfitLabel: "약 1.5조원 전망", opiRateLabel: "영업이익 10% 첫 적용", perPersonEstLabel: "1인 평균 약 1,160만원", badge: "추정", highlight: true },
];

// 직급별 연봉 + 성과급 총보상 추정
const AVERAGE_BONUS = (SEMB_META.defaultOperatingProfit * 1e4 * (SEMB_META.defaultRate / 100)) / SEMB_META.defaultHeadcount; // 만원

export const SEMB_SALARY_TABLE: SembSalaryRow[] = [
  { grade: "사원 (CL1, 1~3년)", low: 4500, high: 5200, multiplier: 0.85 },
  { grade: "대리 (CL2, 4~7년)", low: 5500, high: 6500, multiplier: 1 },
  { grade: "과장 (CL3, 8~11년)", low: 6800, high: 8000, multiplier: 1.2 },
  { grade: "차장 (CL4, 12~15년)", low: 8500, high: 10000, multiplier: 1.45 },
  { grade: "부장 (CL4+, 16년~)", low: 10000, high: 12000, multiplier: 1.7 },
].map(({ grade, low, high, multiplier }) => {
  const gross = Math.round((AVERAGE_BONUS * multiplier) / 10) * 10;
  const net = Math.round(bonusAfterTax(((low + high) / 2) * 1e4, gross * 1e4).net / 1e5) * 10;
  const man = (value: number) => value.toLocaleString("ko-KR");
  return {
    grade,
    baseSalaryLabel: `약 ${man(low)}~${man(high)}만원`,
    bonusPreTaxLabel: `약 ${man(gross)}만원`,
    bonusAfterTaxLabel: `약 ${man(net)}만원`,
    totalLabel: `약 ${man(low + gross)}~${man(high + gross)}만원`,
    badge: "추정" as const,
  };
});

// 전환 타임라인
export const SEMB_TIMELINE: SembTimeline[] = [
  { date: "2026년 5월", event: "삼성전자 노사가 DS부문 성과급 재원을 영업이익 기준으로 바꾸기로 합의", status: "완료" },
  { date: "2026년 6월 18~30일", event: "삼성전기 전 임직원 투표. 12,886명 중 9,343명 참여, 9,068명(97.1%)이 영업이익 10%안 찬성", status: "완료" },
  { date: "2026년 7월 1일", event: "OPI 재원을 EVA의 20%에서 영업이익의 10%로 변경 확정. 상한 연봉 50%는 유지", status: "완료" },
  { date: "2027년 초", event: "새 방식으로 첫 OPI 지급", status: "예정" },
];

export const SEMB_FAQ: SembFaqItem[] = [
  { q: "삼성전기 성과급은 언제 지급되나요\?", a: "OPI는 해마다 한 번, 1월 말에 지급됩니다. 2025년 실적분은 2026년 1월 30일에 나왔습니다. 새 방식은 2027년 초 지급분부터 적용됩니다. 상·하반기에 나오는 목표달성장려금(TAI)은 별도 제도라 이 계산기에 넣지 않았습니다." },
  { q: "재원 비율은 10%로 확정됐나요?", a: "네. 2026년 6월 투표에서 영업이익 10%안이 가결됐습니다. 노조는 더 높은 비율을 요구했지만 받아들여지지 않았습니다. 12% 칸은 비율이 달라질 때의 차이를 보여주는 가정입니다." },
  { q: "OPI와 PS는 어떻게 다른가요?", a: "OPI(초과이익성과급)는 삼성 계열사가 쓰는 성과급으로, 지금까지 경제적 부가가치(EVA)의 20%를 재원으로 삼았습니다. 자본비용을 차감하기 때문에 영업이익이 높아도 EVA가 낮으면 성과급이 적게 나올 수 있어 예측이 어렵습니다. PS(Profit Sharing) 방식은 영업이익의 N%를 직접 재원으로 삼아 훨씬 직관적입니다." },
  { q: "사업부별로 성과급이 다른가요?", a: "삼성전기는 CS(컴포넌트), OCS(광학통신), PKG(패키지) 3개 사업부가 있습니다. 2025년 실적분 OPI는 컴포넌트와 광학이 연봉의 6%, 패키지가 5%였습니다. 새 방식에서 사업부별로 나눌지는 확인된 발표가 없습니다." },
  { q: "세후 금액은 어떻게 계산하나요?", a: "연봉만 받을 때와 성과급까지 받을 때의 소득세·지방소득세·4대보험 차이를 뺍니다. 1인 가구 기준 추정이라 부양가족이나 다른 공제가 있으면 실제 금액은 달라집니다." },
  { q: "직급 배수는 공식 수치인가요?", a: "아닙니다. 업계 관행 및 제보 기반 추정치입니다. 실제 지급 배수는 사업부·평가등급·회사 정책에 따라 달라집니다." },
  { q: "임직원 12,886명은 어디서 왔나요?", a: "2026년 6월 성과급 투표의 전체 선거인 수입니다. 실제 지급 대상 인원과 다를 수 있어 직접 바꿔 계산할 수 있습니다." },
  { q: "MLCC가 뭔가요? 왜 성과급에 영향을 주나요?", a: "MLCC(적층세라믹커패시터)는 삼성전기 CS 사업부의 핵심 제품으로 전체 매출의 절반 이상을 차지합니다. 스마트폰·서버·전기차에 필수 부품으로 탑재되며, MLCC 수요 사이클이 삼성전기 영업이익에 직결됩니다. AI 서버 투자 확대가 2026년 이후 MLCC 수요 증가 요인으로 꼽힙니다." },
  { q: "이미 받은 성과급에도 소급되나요?", a: "아니요. 2027년 초 지급하는 OPI부터 적용됩니다. 2026년 1월에 받은 2025년 실적분은 기존 EVA 방식입니다." },
];

export const SEMB_SEO_INTRO = `삼성전기는 2026년 6월 30일 임직원 투표로 성과급(OPI) 재원을 EVA의 20%에서 영업이익의 10%로 바꾸기로 했습니다. 2027년 초 지급분부터 적용되고, 1인당 상한은 지금처럼 연봉의 50%입니다. 2026년 영업이익이 증권가 전망대로 1조 5천억 원 안팎이면 재원은 약 1,500억 원, 1인 평균은 세전 약 1,160만 원입니다.`;

export const SEMB_SEO_CRITERIA = [
  "영업이익 1.5조 기준, 재원 비율 10% 적용 시 총 재원 약 1,500억원",
  "투표 선거인 12,886명 기준 1인당 평균 세전 약 1,160만원 추정",
  "세후 금액은 연봉에 성과급이 더해질 때 늘어나는 세금·4대보험을 뺀 추정(1인 가구)",
  "1인당 상한은 연봉의 50%",
  "SK하이닉스(10%), 삼성전자 DS(10.5%) 대비 동일·유사 재원 비율 수준",
  "모든 수치는 보도·추정 기반이며 최종 지급액과 다를 수 있음",
];
