import { SJSC_GUARD_HOURS, SJSC_JOB_PROFILES, SJSC_GOVERNMENT_JOBS, calcJobExample } from "./seniorJobSalaryCalculator2026";

export { SJSC_JOB_PROFILES, SJSC_GOVERNMENT_JOBS };

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
  description: string;
}

export const SJC_META = {
  slug: "senior-job-comparison-2026",
  title: "경비 vs 미화 vs 요양보호사 2027",
  seoTitle: "경비 vs 미화 vs 요양보호사 2027 | 60대 일자리 월급 한눈에 비교",
  seoDescription:
    "경비·미화·요양보호사·주차관리·노인일자리 월급, 준비기간, 체력부담을 한 화면에서 비교합니다. 노인일자리 공공형·사회서비스형 지원금 비교 포함.",
  description: "경비·미화·요양보호사·주차관리·노인일자리 월급, 준비기간, 체력부담을 한 화면에서 비교하는 리포트입니다.",
  updatedAt: "2026-12-25",
  dataNote:
    "민간 일자리(경비·미화·요양보호사·주차관리) 월급은 2027년 최저임금 기준 계산값이며 실제 채용 공고와 다를 수 있습니다. 노인일자리(공공형·사회서비스형)는 2026년 보건복지부·정부24 공고 기준 고정 지원금입니다. 두 성격의 숫자를 같은 기준으로 비교하지 않도록 표를 분리했습니다.",
};

// 계산 예시: 각 직업의 대표 근무시간 프리셋으로 계산해 표 비교 가능하게 함
export const SJC_CALC_EXAMPLES = SJSC_JOB_PROFILES.map((job) => ({
  ...job,
  exampleCalc: calcJobExample(job),
})).sort((a, b) => b.exampleCalc.total - a.exampleCalc.total);

const payValues = SJC_CALC_EXAMPLES.map((j) => j.exampleCalc.total);
export const SJC_MAX_PAY = Math.max(...payValues);
export const SJC_MIN_PAY = Math.min(...payValues);

// ── 개요 KPI ──────────────────────────────────────
export interface OverviewStat {
  label: string;
  value: string;
  note: string;
}

export const SJC_OVERVIEW_STATS: OverviewStat[] = [
  { label: "비교 직업 수", value: `${SJSC_JOB_PROFILES.length}개`, note: "경비·미화·요양보호사·주차관리·학교지킴이" },
  {
    label: "월급 계산 범위",
    value: `${Math.round(SJC_MIN_PAY / 10000).toLocaleString("ko-KR")}만~${Math.round(SJC_MAX_PAY / 10000).toLocaleString("ko-KR")}만원`,
    note: "대표 근무시간 기준 계산 예시",
  },
  { label: "즉시 시작 가능", value: "2개", note: "건물 미화·주차관리 (자격증 불필요)" },
  { label: "정부 지원 유형", value: "2가지", note: "공공형·사회서비스형" },
];

// ── 패턴 분석 ─────────────────────────────────────
export interface PatternInsight {
  title: string;
  description: string;
}

export const SJC_PATTERN_INSIGHTS: PatternInsight[] = [
  {
    title: "체력 부담이 클수록 진입 장벽도 같이 높다",
    description: "요양보호사는 체력·감정노동 부담이 가장 크지만 자격증(320시간 교육)이 필요해 진입 장벽도 가장 높습니다. 반대로 진입 장벽이 낮은 미화·주차관리는 체력 부담이 상대적으로 낮은 편입니다.",
  },
  {
    title: "야간근무 여부가 월급 계산 구조를 바꾼다",
    description: `경비는 24시간 격일제라 휴게시간을 빼도 월 근로시간이 약 ${SJSC_GUARD_HOURS}시간(하루 휴게 8시간 예시)으로 많고 야간수당이 붙어 계산 예시상 월급이 높습니다. 근로계약서의 휴게시간이 길어지면 금액이 줄어듭니다.`,
  },
  {
    title: "준비 기간과 채용 안정성은 별개 문제다",
    description: "미화·주차관리는 준비 기간이 없어 즉시 시작할 수 있지만 상시 채용은 아닙니다. 학교지킴이는 지자체·학교 모집 시기가 정해져 있어 채용 시점 자체가 제한적입니다.",
  },
  {
    title: "정부 지원형은 소득보다 활동 목적에 가깝다",
    description: "노인일자리 공공형(월 29만원)은 민간 일자리 중 가장 낮은 계산 예시보다도 적은 금액입니다. 소득이 목적이라면 민간 일자리나 사회서비스형을, 사회활동과 소일거리가 목적이라면 공공형을 고려하는 것이 자연스럽습니다.",
  },
];

// ── 선택 체크리스트 ────────────────────────────────
export const SJC_SELECTION_CHECKLIST: string[] = [
  "당장 소득이 필요한가, 소일거리가 필요한가 — 전자는 민간 일자리·사회서비스형, 후자는 공공형을 우선 고려합니다.",
  "야간근무가 가능한가 — 불가능하면 경비보다 미화·주차관리·학교지킴이가 맞습니다.",
  "체력에 자신이 있는가 — 약한 편이라면 요양보호사·미화보다 학교지킴이·주차관리가 부담이 적습니다.",
  "자격증 취득에 시간과 비용을 들일 수 있는가 — 가능하다면 요양보호사가 장기적으로 안정적인 선택지가 됩니다.",
  "지금 당장 시작해야 하는가 — 그렇다면 준비기간이 없는 미화·주차관리부터 알아보는 것이 빠릅니다.",
];

// ── 방법론·출처 ────────────────────────────────────
export interface SourceItem {
  label: string;
  note: string;
}

export const SJC_SOURCES: SourceItem[] = [
  { label: "고용노동부 (2026-08-05 확정 고시)", note: "2027년 최저임금 시급 10,700원 — 민간 일자리 계산의 기준값" },
  { label: "정부24 지자체 노인일자리 공고", note: "2026년 공공형 활동비 월 29만원(일 3시간·월 30시간) 실사례" },
  { label: "보건복지부 노인일자리 사업 안내", note: "공공형·사회서비스형·시장형사업단·취업알선형 공식 유형 정의" },
  { label: "노인복지법 시행규칙 제29조의2·별표10의2", note: "요양보호사 표준교육과정 320시간(이론126·실기114·실습80)" },
  { label: "근로기준법 제55조·제56조", note: "주휴수당(주 15시간 이상) 및 야간근로수당(22시~06시 50% 가산) 기준" },
];

export const SJC_FAQ: FaqItem[] = [
  {
    question: "노인일자리 공공형과 사회서비스형은 뭐가 다른가요?",
    answer: "공공형은 만 65세 이상 기초연금 수급자 대상 봉사활동 성격(월 29만원), 사회서비스형은 만 60세 이상이 전문성을 활용하는 근로 성격(월 59만~76만원대)입니다.",
  },
  {
    question: "노인일자리와 일반 알바 중 뭐가 나은가요?",
    answer: "소득 목적이면 민간 알바나 경비·미화가 유리하고, 소일거리·사회활동 목적이면 노인일자리 공공형이 부담이 적습니다.",
  },
  {
    question: "경비·미화·요양보호사 중 준비 기간이 가장 짧은 건?",
    answer: "건물 미화가 자격증 없이 즉시 시작 가능해 가장 짧습니다. 경비는 며칠~1주, 요양보호사는 자격증 취득에 1~2개월 이상 걸립니다.",
  },
  {
    question: "요양보호사가 다른 직업보다 월급이 높은 이유는?",
    answer: "자격증 취득 장벽이 있고 돌봄 노동의 강도가 높기 때문입니다. 장기 근무 시 안정적인 수요가 있다는 것도 특징입니다.",
  },
  {
    question: "이 페이지 월급은 실제 채용 공고와 다를 수 있나요?",
    answer: "네. 민간 일자리 월급은 2027년 최저임금 기준 계산값이며, 실제 사업장은 지역·경력·수당에 따라 이보다 높거나 낮을 수 있습니다.",
  },
  {
    question: "경비 계산 예시가 다른 직업보다 훨씬 높게 나오는 이유는?",
    answer: `격일제로 일하면 하루 휴게 8시간을 빼도 월 근로시간이 약 ${SJSC_GUARD_HOURS}시간으로 다른 직업보다 많고, 밤에 일한 시간에 50% 야간수당이 붙기 때문입니다. 시급이 높아서 생기는 차이가 아닙니다. 휴게시간은 사업장마다 달라 실제 월급은 근로계약서로 확인해야 합니다.`,
  },
  {
    question: "체력이 약한 편인데 그래도 할 수 있는 일자리가 있나요?",
    answer: "학교지킴이나 주차관리처럼 체력 부담이 낮은 편(LOW~MEDIUM)인 일자리부터 고려하는 것이 좋습니다. 요양보호사나 건물 미화는 체력 부담이 상대적으로 큰 편입니다.",
  },
  {
    question: "노인일자리 시장형사업단·취업알선형은 왜 표에 없나요?",
    answer: "시장형사업단은 매출에 연동돼 고정 금액을 제시하기 어렵고, 취업알선형은 연계처 급여 기준을 따르기 때문에 공공형·사회서비스형처럼 고정 지원금으로 비교하기 어려워 별도 안내로 남겼습니다.",
  },
];

export const SJC_SEO_INTRO = [
  "60대 이후 일자리를 알아볼 때 가장 많이 비교하는 조합이 경비, 건물 미화, 요양보호사입니다. 셋 다 진입 장벽이 상대적으로 낮은 편이지만 준비 기간, 체력 부담, 월급 구조가 서로 다릅니다. 이 리포트는 다섯 가지 대표 직업(경비·미화·요양보호사·주차관리·학교지킴이)과 정부가 운영하는 노인일자리 사업까지 한 화면에서 비교합니다.",
  "표에 나오는 민간 일자리 월급은 실제 시장 평균이 아니라 2027년 최저임금(시급 10,700원)을 기준으로 대표 근무시간을 계산한 예시값입니다. 실제 채용 공고를 확인해보면 같은 직종이라도 시급 1만원대 단기 알바부터 지자체 정규직 월 300만원 이상까지 편차가 매우 커서, 단일 평균값을 제시하는 것보다 확정된 기준으로 계산한 값을 보여주는 편이 더 정확합니다.",
  "노인일자리 및 사회활동지원사업은 성격이 완전히 다릅니다. 공공형은 만 65세 이상 기초연금 수급자를 대상으로 한 봉사활동 성격의 사업으로 일 3시간·월 30시간에 월 29만원을 지급하고, 사회서비스형은 만 60세 이상이 전문성을 활용하는 근로 성격으로 월 60시간 내외 활동에 월 59만~76만원대를 지급합니다. 소득이 목적이라면 사회서비스형이나 민간 일자리를, 사회활동과 소일거리가 목적이라면 공공형을 고려하는 것이 일반적입니다.",
  "직업별로 준비 과정도 크게 다릅니다. 건물 미화와 주차관리는 자격증 없이 즉시 시작할 수 있지만, 요양보호사는 노인복지법 시행규칙에 따른 표준교육과정 320시간을 이수해야 합니다. 경비는 격일제 근무가 일반적이고 사업장에 따라 일반경비원 신임교육이 필요합니다. 학교지킴이는 지자체·학교별 모집 시기가 정해져 있어 상시 채용이 아니라는 점도 다른 직업과의 차이점입니다.",
  "체력 부담과 감정노동도 직업 선택에서 중요한 기준입니다. 요양보호사는 돌봄 노동 특성상 체력·감정노동 부담이 가장 큰 편이고, 경비는 입주민 민원 대응이라는 감정노동이 있습니다. 반면 건물 미화나 학교지킴이는 사람 응대 부담이 상대적으로 적은 대신 체력(미화)이나 근무 안정성(학교지킴이)에서 다른 제약이 있습니다.",
];

export const SJC_SEO_CRITERIA = [
  "민간 일자리 월급은 2027년 최저임금(시급 10,700원) 기준 계산값이며 시장 평균이 아닙니다",
  "2026년 노인일자리 공공형(월 29만원)·사회서비스형(월 59만~76만원대)은 민간 계산값과 다른 정부 고정 지원금입니다",
  "요양보호사 표준교육 320시간은 노인복지법 시행규칙 제29조의2·별표10의2 기준입니다",
  "준비기간·체력부담·자격증 여부는 각 직업의 대표적인 특징을 정리한 것으로 사업장마다 다를 수 있습니다",
];

export const SJC_RELATED_LINKS: RelatedLink[] = [
  { href: "/tools/senior-job-salary-calculator-2026/", label: "60대 일자리 월급 계산기", description: "나이·체력·희망 월수입을 입력해 맞는 일자리를 추천받습니다." },
  { href: "/tools/security-guard-salary-calculator-2026/", label: "아파트 경비 월급 계산기", description: "격일제·야간수당까지 반영한 상세 계산." },
  { href: "/tools/cleaning-job-salary-calculator-2026/", label: "건물 미화 월급 계산기", description: "오전 파트타임 근무 기준 상세 계산." },
  { href: "/tools/caregiver-certificate-roi-calculator-2026/", label: "요양보호사 자격증 투자비 회수 계산기", description: "자격증 교육비를 몇 개월 만에 회수하는지 계산." },
  { href: "/tools/basic-pension-eligibility-calculator/", label: "기초연금 수급 가능성 계산기", description: "일자리와 함께 받을 수 있는 기초연금도 확인." },
  { href: "/tools/ltci-grade-benefit-calculator-2026/", label: "장기요양등급 혜택·비용 계산기", description: "돌봄을 받는 쪽의 혜택도 함께 확인." },
  { href: "/reports/nursing-home-vs-home-care-cost-2026/", label: "요양원 vs 재가요양 월비용 비교", description: "요양보호사가 근무하는 현장의 비용 구조를 비교합니다." },
];
