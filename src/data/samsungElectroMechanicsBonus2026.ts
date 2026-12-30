import { estimateBonusNet } from "../../public/scripts/payroll-estimate-2026-core.js";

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
  seoTitle: "삼성전기 성과급 계산기 2027 | 영업이익 10% 1인당 얼마",
  seoDescription: "영업이익과 연봉을 입력하면 2027년 1월 삼성전기 성과급(OPI) 1인당 예상 금액과 세후 실수령액을 바로 계산. 영업이익 2.27조 원 전망 기준, 직급별 추정표 포함.",
  updatedAt: "2026-12-30",
  notice: "2026년 6월 30일 임직원 투표에서 성과급(OPI) 재원을 영업이익의 10%로 바꾸는 안이 가결됐습니다. 2027년 1월 지급분부터 적용되고 1인당 상한은 연봉의 50%입니다. 2026년 영업이익은 증권사 평균 전망(약 2조 2,700억 원)이고 직급 배수는 추정입니다. 실제 지급률은 아직 발표되지 않았습니다.",
  defaultOperatingProfit: 22700,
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
  ["1.5조", 15000],
  ["2.0조", 20000],
  ["2.27조 (2026년 전망)", 22700],
  ["2.5조", 25000],
  ["3.0조", 30000],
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
  { company: "삼성전기", method: "OPI — 영업이익 N%", rateLabel: "10%", badge: "보도 기반", note: "2027년 1월 지급분부터 적용, 상한 연봉 50%", isSelf: true },
  { company: "LG이노텍", method: "사업부 실적 연동", rateLabel: "비공개", badge: "추정", note: "공식 비공개" },
];

// 삼성전기 3대 사업부
export const SEMB_DIVISIONS: SembDivision[] = [
  {
    name: "컴포넌트 솔루션",
    englishName: "Component Solution (CS)",
    mainProducts: "MLCC, 인덕터, 칩 저항",
    revenueShare: "약 50%",
    icon: "🔲",
    note: "2026년 3분기 매출 1조 8,830억 원. AI 데이터센터용 고용량 제품 수요로 1년 전보다 36% 늘었습니다.",
  },
  {
    name: "광학통신 솔루션",
    englishName: "Optical Communication Solution (OCS)",
    mainProducts: "카메라 모듈, RF 모듈",
    revenueShare: "약 25%",
    icon: "📷",
    note: "2026년 3분기 매출 9,413억 원. 해외 거래처 수요가 줄어 전 분기보다 9% 감소했습니다.",
  },
  {
    name: "패키지 솔루션",
    englishName: "Package Solution (PKG)",
    mainProducts: "반도체 기판(패키지), FC-BGA",
    revenueShare: "약 25%",
    icon: "💾",
    note: "2026년 3분기 매출 9,390억 원. AI 서버용 기판(FC-BGA) 공급이 늘어 1년 전보다 58% 증가했습니다.",
  },
];

// 연도별 성과급 이력 (추정 포함)
export const SEMB_HISTORY: SembHistoryRow[] = [
  { year: "2023", operatingProfitLabel: "6,605억원", opiRateLabel: "연봉의 1% 수준", perPersonEstLabel: "약 60만원", badge: "보도 기반" },
  { year: "2024", operatingProfitLabel: "7,350억원", opiRateLabel: "연봉의 5~6% 수준", perPersonEstLabel: "300~360만원", badge: "보도 기반" },
  { year: "2025", operatingProfitLabel: "9,133억원", opiRateLabel: "컴포넌트·광학 6%, 패키지 5%", perPersonEstLabel: "300~360만원", badge: "보도 기반" },
  { year: "2026 (전망)", operatingProfitLabel: "약 2.27조원 전망", opiRateLabel: "영업이익 10% 첫 적용 (발표 전)", perPersonEstLabel: "1인 평균 약 1,760만원", badge: "추정", highlight: true },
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
  const net = Math.round(estimateBonusNet({ annualSalary: ((low + high) / 2) * 1e4, bonus: gross * 1e4, year: "2027" }).net / 1e5) * 10;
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
  { date: "2026년 12월 22일", event: "하반기 목표달성장려금(TAI) 지급률을 전 사업부 월 기본급의 100%로 발표 (언론 보도)", status: "완료" },
  { date: "2027년 1월", event: "새 방식으로 첫 OPI 지급. 지급률과 정확한 날짜는 아직 발표 전", status: "예정" },
];

export const SEMB_FAQ: SembFaqItem[] = [
  { q: "삼성전기 성과급은 언제 지급되나요\?", a: "OPI는 해마다 한 번, 1월 말에 지급됩니다. 2025년 실적분은 2026년 1월 30일에 나왔고, 2026년 실적분은 새 방식으로 2027년 1월에 지급될 예정입니다. 정확한 날짜는 아직 발표되지 않았습니다." },
  { q: "2027년 1월에 1인당 얼마나 받나요?", a: "2026년 영업이익이 증권사 평균 전망인 약 2조 2,700억 원이면 재원은 약 2,270억 원, 1인 평균은 세전 약 1,760만 원입니다. 2026년 7월 보도에 나온 1,164만 원은 당시 전망 1조 5천억 원으로 계산한 값입니다. 연봉과 사업부별 차이가 반영되지 않은 단순 평균이라 실제 금액은 다릅니다." },
  { q: "2026년 하반기 TAI는 얼마인가요?", a: "언론 보도에 따르면 전 사업부가 월 기본급의 100%입니다. TAI는 상·하반기에 나오는 별도 장려금이라 이 계산기 금액에는 들어 있지 않습니다." },
  { q: "재원 비율은 10%로 확정됐나요?", a: "네. 2026년 6월 투표에서 영업이익 10%안이 가결됐습니다. 노조는 더 높은 비율을 요구했지만 받아들여지지 않았습니다. 12% 칸은 비율이 달라질 때의 차이를 보여주는 가정입니다." },
  { q: "OPI와 PS는 어떻게 다른가요?", a: "OPI(초과이익성과급)는 삼성 계열사가 쓰는 성과급으로, 지금까지 경제적 부가가치(EVA)의 20%를 재원으로 삼았습니다. 자본비용을 차감하기 때문에 영업이익이 높아도 EVA가 낮으면 성과급이 적게 나올 수 있어 예측이 어렵습니다. PS(Profit Sharing) 방식은 영업이익의 N%를 직접 재원으로 삼아 훨씬 직관적입니다." },
  { q: "사업부별로 성과급이 다른가요?", a: "삼성전기는 CS(컴포넌트), OCS(광학통신), PKG(패키지) 3개 사업부가 있습니다. 2025년 실적분 OPI는 컴포넌트와 광학이 연봉의 6%, 패키지가 5%였습니다. 새 방식에서 사업부별로 나눌지는 확인된 발표가 없습니다." },
  { q: "세후 금액은 어떻게 계산하나요?", a: "연봉만 받을 때와 성과급까지 받을 때의 소득세·지방소득세·4대보험 차이를 뺍니다. 1인 가구 기준 추정이라 부양가족이나 다른 공제가 있으면 실제 금액은 달라집니다." },
  { q: "직급 배수는 공식 수치인가요?", a: "아닙니다. 업계 관행 및 제보 기반 추정치입니다. 실제 지급 배수는 사업부·평가등급·회사 정책에 따라 달라집니다." },
  { q: "임직원 12,886명은 어디서 왔나요?", a: "2026년 6월 성과급 투표의 전체 선거인 수입니다. 실제 지급 대상 인원과 다를 수 있어 직접 바꿔 계산할 수 있습니다." },
  { q: "MLCC가 뭔가요? 왜 성과급에 영향을 주나요?", a: "MLCC(적층세라믹커패시터)는 삼성전기 CS 사업부의 핵심 제품으로, CS 사업부는 2026년 3분기 매출의 절반을 냈습니다. 스마트폰·서버·전기차에 필수 부품으로 탑재되며, MLCC 수요가 삼성전기 영업이익을 크게 좌우합니다. 2026년에는 AI 데이터센터용 수요가 실적을 끌어올렸습니다." },
  { q: "이미 받은 성과급에도 소급되나요?", a: "아니요. 2027년 1월 지급하는 OPI부터 적용됩니다. 2026년 1월에 받은 2025년 실적분은 기존 EVA 방식입니다." },
];

export const SEMB_SEO_INTRO = `삼성전기는 2026년 6월 30일 임직원 투표로 성과급(OPI) 재원을 EVA의 20%에서 영업이익의 10%로 바꾸기로 했습니다. 2027년 1월 지급분부터 적용되고, 1인당 상한은 지금처럼 연봉의 50%입니다. 2026년 12월 증권사 평균 전망대로 영업이익이 약 2조 2,700억 원이면 재원은 약 2,270억 원, 1인 평균은 세전 약 1,760만 원입니다. 투표 당시 전망(1조 5천억 원)으로 계산한 1,164만 원보다 600만 원가량 많습니다.`;

export const SEMB_SEO_CRITERIA = [
  "영업이익 2조 2,700억 원(12월 증권사 평균 전망) × 10% = 총 재원 약 2,270억 원",
  "투표 선거인 12,886명 기준 1인당 평균 세전 약 1,760만원 추정",
  "세후 금액은 연봉에 성과급이 더해질 때 늘어나는 세금·4대보험을 뺀 추정(1인 가구, 2027년 보험료율)",
  "1인당 상한은 연봉의 50%",
  "SK하이닉스(10%), 삼성전자 DS(10.5%) 대비 동일·유사 재원 비율 수준",
  "모든 수치는 보도·추정 기반이며 최종 지급액과 다를 수 있음",
];

export const SEMB_SOURCES = [
  { label: "한국경제: 삼성전기 2026년 영업이익 2조 2,824억 원 전망 (2026.12.29)", href: "https://www.hankyung.com/article/2026122991751" },
  { label: "비즈워치: 영업이익 전망 2조 2,717억 원, 3분기 사업부별 매출 (2026.12.22)", href: "https://news.bizwatch.co.kr/article/industry/2026/12/22/0018" },
  { label: "프라임경제: 삼성전기 하반기 TAI 100% (2026.12.22)", href: "https://www.newsprime.co.kr/news/article/?no=760357" },
  { label: "지디넷코리아: OPI 재원 영업이익 10%로 변경 (2026.7.1)", href: "https://zdnet.co.kr/view/?no=20260701140801" },
];
