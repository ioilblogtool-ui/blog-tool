// 직종별 연금 비교 리포트 2026 — 공무원·군인·사학·국민연금
// 요율과 산식은 현행 법령(2026-12-25 확인), 금액은 아래 계산 모듈로 빌드할 때 계산한 추정값이다.
import { estimateMonthlyPension, estimateTotalContribution, premiumRateForYear } from '../../public/scripts/national-pension-core.js';
import {
  CIVIL_SELF_RATE,
  MILITARY_SELF_RATE,
  START_YEAR,
  civilPension,
  militaryPension,
  paybackYears,
  selfContribution,
} from '../../public/scripts/pension-by-job-core.js';

export type PensionId = 'civil' | 'military' | 'private-school' | 'national';
export type TermKey = 'y10' | 'y20' | 'y30';

export interface ReportMeta {
  seoTitle: string;
  seoDescription: string;
  ogTitle: string;
  ogDescription: string;
  dataSourceLabel: string;
  updatedAt: string;
  caution: string;
  sources: { label: string; href: string }[];
}

export interface KpiCard {
  label: string;
  value: string;
  sub: string;
  tone?: 'neutral' | 'accent' | 'warn';
}

export interface PensionRecord {
  id: PensionId;
  name: string;
  nameShort: string;
  target: string;
  selfRatePct: number;
  employerRatePct: number;
  totalRatePct: number;
  employerNote?: string;
  rateNote?: string;
  paymentStartAge: string;
  replacementRate20y: string;
  currentStatus: string;
  note: string;
  color: string;
}

export interface ContributionRow {
  pensionId: PensionId;
  selfMonthlyMan: number;
  employerMonthlyMan: number;
  totalMonthlyMan: number;
  selfTotal20yMan: number;  // 20년 본인 납입 총액
}

export interface TermSimRow {
  pensionId: PensionId;
  /** 연금이 없고 일시금만 받는 경우 null */
  monthlyReceiveMan: number | null;
  isEstimate: boolean;
}

export interface TermSimulation {
  termKey: TermKey;
  termLabel: string;
  termYears: number;
  rows: TermSimRow[];
}

export interface BreakevenCard {
  pensionId: PensionId;
  totalContribMan: number;
  monthlyReceiveMan: number;
  breakevenYears: number;
  breakevenAgeNote: string;
  note: string;
  isEstimate: boolean;
}

export interface ReformCard {
  title: string;
  description: string;
  affectedPensionIds: PensionId[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface RelatedLink {
  label: string;
  href: string;
  description: string;
}

export interface IncomeCompareRow {
  pensionId: PensionId;
  receive300Man: number;
  receive500Man: number;
}

export interface PensionByJobReportData {
  meta: ReportMeta;
  kpis: KpiCard[];
  pensions: PensionRecord[];
  contributions: ContributionRow[];
  termSimulations: TermSimulation[];
  breakevenCards: BreakevenCard[];
  reformCards: ReformCard[];
  faq: FaqItem[];
  relatedLinks: RelatedLink[];
  incomeCompare: IncomeCompareRow[];
}

// ── 계산 (월 기준소득 300만 원, 2026년 1월 시작) ───────────────────────────────
const INCOME = 300;
const IDS: PensionId[] = ['civil', 'military', 'private-school', 'national'];

function monthly(id: PensionId, income: number, years: number): number | null {
  if (id === 'national') return estimateMonthlyPension({ monthlyIncome: income, startYear: START_YEAR, years });
  return id === 'military' ? militaryPension(income, years) : civilPension(income, years);
}

/** 20년 이상이면 네 연금 모두 금액이 있다 */
function monthly20(id: PensionId, income: number): number {
  const value = monthly(id, income, 20);
  if (value === null) throw new Error(`20년 연금액 없음: ${id}`);
  return value;
}

function selfTotal20(id: PensionId): number {
  if (id === 'national') return Math.round(estimateTotalContribution({ monthlyIncome: INCOME, startYear: START_YEAR, years: 20 }));
  return Math.round(selfContribution(INCOME, 20, id === 'military' ? MILITARY_SELF_RATE : CIVIL_SELF_RATE));
}

const share20 = (id: PensionId) => `${Math.round((monthly20(id, INCOME) / INCOME) * 100)}%`;
const won20 = (id: PensionId) => Math.round(monthly20(id, INCOME));
const gap = (id: PensionId, income: number) => (monthly20(id, income) / monthly20('national', income)).toFixed(1);
const GAP_300 = gap('civil', 300);
const GAP_500 = `${gap('civil', 500)}~${gap('military', 500)}`;
const NATIONAL_RATE = Math.round(premiumRateForYear(START_YEAR) * 10_000) / 100;

// ── 연금 레코드 ───────────────────────────────────────────────────────────────
export const pensions: PensionRecord[] = [
  {
    id: 'civil',
    name: '공무원연금',
    nameShort: '공무원',
    target: '국가·지방 공무원',
    selfRatePct: 9,
    employerRatePct: 9,
    totalRatePct: 18,
    employerNote: '국가·지자체',
    paymentStartAge: '1996년 이후 임용자는 퇴직연도에 따라 62~65세(2033년 퇴직자부터 65세). 10년 이상 재직',
    replacementRate20y: share20('civil'),
    currentStatus: '2015년 개정: 1년 지급률 1.736%(2026년)에서 1.7%(2035년)로 인하',
    note: '1년 지급률 중 1%는 소득이 낮을수록 더 쳐준다.',
    color: '#6366f1',
  },
  {
    id: 'military',
    name: '군인연금',
    nameShort: '군인',
    target: '부사관 이상 현역 군인',
    selfRatePct: 7,
    employerRatePct: 7,
    totalRatePct: 14,
    employerNote: '국가',
    paymentStartAge: '20년 이상 복무하면 전역 때부터. 20년 미만은 퇴직일시금',
    replacementRate20y: share20('military'),
    currentStatus: '1년 지급률 1.9%, 최대 62.7%',
    note: '19년 6개월 이상 복무하면 20년으로 본다.',
    color: '#0f766e',
  },
  {
    id: 'private-school',
    name: '사학연금',
    nameShort: '사학',
    target: '사립학교 교직원',
    selfRatePct: 9,
    employerRatePct: 9,
    totalRatePct: 18,
    employerNote: '교원은 학교법인 5.294%·국가 3.706%, 사무직원은 학교법인 9%',
    paymentStartAge: '공무원연금과 같은 기준. 10년 이상 재직',
    replacementRate20y: share20('private-school'),
    currentStatus: '급여는 공무원연금법 준용',
    note: '급여 산식이 공무원연금과 같다.',
    color: '#9333ea',
  },
  {
    id: 'national',
    name: '국민연금',
    nameShort: '국민',
    target: '18세 이상 60세 미만 국민(직역연금 가입자 제외)',
    selfRatePct: NATIONAL_RATE / 2,
    employerRatePct: NATIONAL_RATE / 2,
    totalRatePct: NATIONAL_RATE,
    employerNote: '회사(지역가입자는 본인이 전액)',
    rateNote: '2026년 기준. 2033년까지 본인 6.5%, 합계 13%로 인상',
    paymentStartAge: '출생연도에 따라 63~65세(1969년생부터 65세). 10년 이상 가입',
    replacementRate20y: share20('national'),
    currentStatus: '2026년 가입 기간부터 소득대체율 43%(40년 가입 기준)',
    note: '전체 가입자 평균소득을 반영해 소득이 낮을수록 유리하다.',
    color: '#0891b2',
  },
];

// ── 납입 부담 (첫 해 월 납입액과 20년 합계) ─────────────────────────────────────
export const contributions: ContributionRow[] = pensions.map((p) => {
  const man = (pct: number) => Math.round(INCOME * pct) / 100;
  return {
    pensionId: p.id,
    selfMonthlyMan: man(p.selfRatePct),
    employerMonthlyMan: man(p.employerRatePct),
    totalMonthlyMan: man(p.totalRatePct),
    selfTotal20yMan: selfTotal20(p.id),
  };
});

// ── 납입 기간별 예상 월 수령액 ─────────────────────────────────────────────────
const TERMS: { termKey: TermKey; termYears: number }[] = [
  { termKey: 'y10', termYears: 10 },
  { termKey: 'y20', termYears: 20 },
  { termKey: 'y30', termYears: 30 },
];

export const termSimulations: TermSimulation[] = TERMS.map(({ termKey, termYears }) => ({
  termKey,
  termYears,
  termLabel: `${termYears}년 납입`,
  rows: IDS.map((pensionId) => {
    const value = monthly(pensionId, INCOME, termYears);
    return { pensionId, monthlyReceiveMan: value === null ? null : Math.round(value), isEstimate: true };
  }),
}));

// ── 월급에 따른 차이 (20년) ────────────────────────────────────────────────────
export const incomeCompare: IncomeCompareRow[] = IDS.map((pensionId) => ({
  pensionId,
  receive300Man: Math.round(monthly20(pensionId, 300)),
  receive500Man: Math.round(monthly20(pensionId, 500)),
}));

// ── 손익분기점 (월 300만 원, 20년 납입, 본인 부담 기준) ─────────────────────────
const PAYBACK_NOTES: Record<PensionId, { start: string; note: string }> = {
  civil: { start: '연금을 받기 시작하고', note: '' },
  military: { start: '전역 뒤 바로 받으면', note: '받기 시작하는 나이가 빨라 총 수령 기간도 길어질 수 있습니다.' },
  'private-school': { start: '연금을 받기 시작하고', note: '' },
  national: { start: '연금을 받기 시작하고', note: '보험료율이 2033년까지 해마다 오르는 것을 반영했습니다.' },
};

export const breakevenCards: BreakevenCard[] = IDS.map((pensionId) => {
  const totalContribMan = selfTotal20(pensionId);
  const breakevenYears = paybackYears(totalContribMan, monthly20(pensionId, INCOME));
  const { start, note } = PAYBACK_NOTES[pensionId];
  return {
    pensionId,
    totalContribMan,
    monthlyReceiveMan: won20(pensionId),
    breakevenYears,
    breakevenAgeNote: `${start} 약 ${breakevenYears}년`,
    note,
    isEstimate: true,
  };
});

// ── 법 개정 요약 카드 ──────────────────────────────────────────────────────────
export const reformCards: ReformCard[] = [
  {
    title: '국민연금 (2026년 시행)',
    description:
      '보험료율이 9%에서 2026년 9.5%로 올랐고, 해마다 0.5%p씩 올라 2033년 13%가 됩니다. 소득대체율은 2026년 이후 가입 기간부터 43%입니다. 그 전 기간은 당시 비율로 계산합니다.',
    affectedPensionIds: ['national'],
  },
  {
    title: '공무원·사학연금 (2015년 개정)',
    description:
      '본인이 내는 비율이 7%에서 9%로 올랐고, 1년 지급률은 1.9%에서 2035년 1.7%까지 해마다 조금씩 내려갑니다. 소득이 낮은 사람에게 더 쳐주는 소득재분배도 이때 들어왔습니다.',
    affectedPensionIds: ['civil', 'private-school'],
  },
  {
    title: '연금만 비교하면 놓치는 것',
    description:
      '민간 회사원은 국민연금과 별도로 회사에서 퇴직금을 받습니다. 공무원·군인·사립학교 교직원은 퇴직금 대신 퇴직수당을 받습니다. 이 리포트의 금액에는 둘 다 넣지 않았습니다.',
    affectedPensionIds: ['civil', 'military', 'private-school', 'national'],
  },
];

// ── FAQ ──────────────────────────────────────────────────────────────────────
export const faq: FaqItem[] = [
  {
    q: '공무원연금이 국민연금보다 얼마나 더 받나요?',
    a: `월 기준소득 300만 원으로 20년을 내면 공무원연금은 월 약 ${won20('civil')}만 원, 국민연금은 약 ${won20('national')}만 원으로 추정됩니다. 약 ${GAP_300}배입니다. 대신 공무원은 소득의 9%를, 회사원은 2026년에 ${NATIONAL_RATE / 2}%를 냅니다. 회사원은 퇴직금을 따로 받는다는 점도 함께 봐야 합니다.`,
  },
  {
    q: '군인연금은 10년만 복무해도 받을 수 있나요?',
    a: '아닙니다. 군인연금은 20년 이상 복무해야 받습니다. 19년 6개월 이상이면 20년으로 봅니다. 20년을 채우면 나이와 관계없이 전역한 때부터 연금이 나옵니다. 20년을 채우지 못하면 연금 대신 퇴직일시금을 받습니다. 다만 국민연금과의 연계를 신청해 복무 기간과 국민연금 가입 기간의 합이 20년 이상이 되면 65세부터 연계연금을 받을 수 있습니다.',
  },
  {
    q: '사학연금은 공무원연금과 같은 수준인가요?',
    a: '급여 계산은 공무원연금법을 그대로 따르고, 본인이 내는 비율도 9%로 같습니다. 다른 점은 나머지 9%를 내는 곳입니다. 교원은 학교법인이 5.294%, 국가가 3.706%를 나눠 내고, 사무직원은 학교법인이 9%를 모두 냅니다.',
  },
  {
    q: '연금은 몇 살부터 받나요?',
    a: '1996년 이후 임용된 공무원과 사립학교 교직원은 퇴직연도에 따라 62~65세이고, 2033년 퇴직자부터 65세입니다. 국민연금은 1961~1964년생 63세, 1965~1968년생 64세, 1969년생부터 65세입니다. 세 연금 모두 10년 이상 내야 합니다.',
  },
  {
    q: '월급이 더 많으면 차이도 커지나요?',
    a: `네. 월 500만 원으로 20년을 내면 공무원연금은 약 ${Math.round(monthly20('civil', 500))}만 원, 군인연금은 약 ${Math.round(monthly20('military', 500))}만 원, 국민연금은 약 ${Math.round(monthly20('national', 500))}만 원으로 추정돼 차이가 약 ${GAP_500}배로 벌어집니다. 국민연금은 전체 가입자 평균소득을 절반 반영해서 소득이 늘어도 연금이 그만큼 늘지 않습니다.`,
  },
];

// ── 관련 링크 ─────────────────────────────────────────────────────────────────
export const relatedLinks: RelatedLink[] = [
  {
    label: '국민연금 세대별 손익 비교 2026',
    href: '/reports/national-pension-generational-comparison-2026/',
    description: '세대별 납입·수령 손익분기점을 비교합니다.',
  },
  {
    label: '연금 수령 나이별 실수령액 비교',
    href: '/reports/pension-age-comparison-2026/',
    description: '조기·정상·연기 수령 시 월 수령액과 생애 누적을 비교합니다.',
  },
  {
    label: '2026 공무원 9급 연봉 가이드',
    href: '/reports/public-servant-salary-2026/',
    description: '호봉별 기본급·수당·실수령액을 확인하세요.',
  },
];

// ── 메타 ──────────────────────────────────────────────────────────────────────
export const reportMeta: ReportMeta = {
  seoTitle: '공무원연금 vs 국민연금 2026 | 군인·사학까지 월 수령액 비교',
  seoDescription: `월급 300만 원으로 20년 부으면 공무원·군인·사학연금은 월 약 ${won20('civil')}만 원, 국민연금은 약 ${won20('national')}만 원(추정)입니다. 내는 돈, 받는 나이, 회수 기간까지 2026년 법 기준으로 비교했습니다.`,
  ogTitle: '공무원연금 vs 국민연금 2026 | 군인·사학까지 월 수령액 비교',
  ogDescription: '같은 월급으로 20년 냈을 때 직종별 연금 월 수령액을 비교합니다.',
  dataSourceLabel: '공무원연금법·군인연금법·사립학교교직원 연금법·국민연금법',
  updatedAt: '2026-12-25',
  caution:
    '수령액은 월 기준소득 300만 원으로 2026년 1월에 시작했다고 보고 법의 산식으로 계산한 추정값입니다. 이미 일한 기간은 당시 지급률이 적용돼 실제 금액과 다릅니다. 정확한 금액은 각 연금 기관에서 확인하세요.',
  sources: [
    { label: '공무원연금법', href: 'https://www.law.go.kr/법령/공무원연금법' },
    { label: '군인연금법', href: 'https://www.law.go.kr/법령/군인연금법' },
    { label: '사립학교교직원 연금법', href: 'https://www.law.go.kr/법령/사립학교교직원연금법' },
    { label: '국민연금법', href: 'https://www.law.go.kr/법령/국민연금법' },
  ],
};

// ── KPI ──────────────────────────────────────────────────────────────────────
export const kpis: KpiCard[] = [
  {
    label: '공무원·군인·사학연금 20년 (추정)',
    value: `월 약 ${won20('civil')}만 원`,
    sub: '월 300만 원이면 세 연금이 같음',
    tone: 'accent',
  },
  {
    label: '국민연금 20년 (추정)',
    value: `월 약 ${won20('national')}만 원`,
    sub: '월 300만 원 기준',
    tone: 'neutral',
  },
  {
    label: '직역연금과 국민연금의 차이 (추정)',
    value: `약 ${GAP_300}배`,
    sub: `월 500만 원이면 약 ${GAP_500}배`,
    tone: 'warn',
  },
  {
    label: '2026년 본인 월 납입',
    value: '27만 원 vs 14.25만 원',
    sub: '공무원·사학 9%와 국민연금 4.75%. 군인은 7%로 21만 원',
    tone: 'neutral',
  },
];

// ── 전체 익스포트 ─────────────────────────────────────────────────────────────
export const pensionByJobReport: PensionByJobReportData = {
  meta: reportMeta,
  kpis,
  pensions,
  contributions,
  termSimulations,
  breakevenCards,
  reformCards,
  faq,
  relatedLinks,
  incomeCompare,
};
