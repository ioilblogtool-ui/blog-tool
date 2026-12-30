export const PAGE_META = {
  title: '육아기 단축근무 급여 계산기',
  ogImage: '/og/tools/parental-leave-short-work-calculator.png',
  seoTitle: '육아기 단축근무 급여 계산기 2027 | 월급·남은 기간 바로 계산',
  seoDescription:
    '월 통상임금과 단축 전후 근로시간을 입력하면 회사 월급과 고용보험 급여, 한 달 예상 수령액을 바로 계산. 주 35~15시간 비교표와 남은 육아휴직·단축근무 기간 확인 포함.'
} as const;

export const POLICY_CONSTANTS = {
  parentalLeaveDefaultMonths: 12,
  parentalLeaveExtendedMonths: 18,
  shortWorkBaseMonths: 12,
  shortWorkMaxMonths: 36,
  weeklyHoursMinAfterReduction: 15,
  weeklyHoursMaxAfterReduction: 35
} as const;

export const DEFAULT_INPUT = {
  childBirthDate: '2025-10-01',
  monthlyOrdinaryWage: 3200000,
  weeklyHoursBefore: 40,
  weeklyHoursAfter: 30,
  householdType: 'GENERAL',
  spouseUsedThreeMonths: true,
  leaveUsedMonths: 3,
  shortWorkUsedMonths: 0,
  plannedLeaveMonths: 6,
  scenarioMode: 'AUTO'
} as const;

export const HOUSEHOLD_TYPE_OPTIONS = [
  { value: 'GENERAL', label: '일반 가구' },
  { value: 'SINGLE_PARENT', label: '한부모 가정' },
  { value: 'DISABLED_CHILD', label: '중증 장애아동 부모' }
] as const;

export const SCENARIO_OPTIONS = [
  { value: 'AUTO', label: '자동 추천' },
  { value: 'LEAVE_FIRST', label: '휴직 우선' },
  { value: 'SHORT_FIRST', label: '단축 우선' },
  { value: 'MIXED', label: '혼합 사용' }
] as const;

export const SCENARIO_COPY = {
  LEAVE_FIRST: {
    label: '휴직 우선',
    description: '남은 육아휴직을 먼저 쓰고 이후 단축근무를 이어가는 흐름'
  },
  SHORT_FIRST: {
    label: '단축 우선',
    description: '현금흐름 방어를 위해 단축근무부터 길게 가져가는 흐름'
  },
  MIXED: {
    label: '혼합 사용',
    description: '휴직 일부와 단축근무 일부를 섞어 유연하게 사용하는 흐름'
  },
  AUTO: {
    label: '자동 추천',
    description: '현재 입력 기준으로 가장 유리한 시나리오를 자동으로 제안'
  }
} as const;

/** 근거: 남녀고용평등법 제19조의2·제19조의4, 같은 법 시행령 제15조·제15조의2, 고용보험법 제73조의2 */
export const ELIGIBILITY_ITEMS = [
  { label: '아이 나이', rule: '만 12세 이하 또는 초등학교 6학년 이하', note: '둘 중 하나만 맞으면 됩니다.' },
  { label: '단축 후 근로시간', rule: '주 15시간 이상 35시간 이하', note: '이 범위를 벗어나면 육아기 단축근무로 보지 않습니다.' },
  { label: '고용보험 가입', rule: '단축을 시작하기 전까지 합쳐서 180일 이상', note: '월급이 나온 날만 셉니다. 주 5일 근무에 토요일이 무급이면 약 7개월입니다.' },
  { label: '단축 기간', rule: '급여를 받으려면 30일 이상', note: '나누어 쓸 때는 한 번에 1개월 이상이어야 합니다.' },
  { label: '회사 근속', rule: '시작하기 전날까지 6개월 이상', note: '6개월이 안 되면 회사가 거절할 수 있습니다.' }
] as const;

export const PAGE_FAQ = [
  {
    question: '주 40시간에서 30시간으로 줄이면 얼마를 받나요?',
    answer:
      '월 통상임금 300만원이면 회사 월급 225만원에 고용보험 급여 62만 5천원을 더해 약 287만 5천원입니다. 회사 월급은 시간에 비례해 줄어든다고 본 금액입니다.'
  },
  {
    question: '회사가 안내한 월급이 계산과 다르면 어떻게 하나요?',
    answer:
      '회사 월급 칸에 안내받은 금액을 넣으면 그 금액으로 다시 계산합니다. 회사 월급과 고용보험 급여의 합이 월 통상임금을 넘으면 넘은 만큼 급여에서 뺍니다.'
  },
  {
    question: '육아휴직 급여와 단축근무 급여를 같은 달에 함께 받을 수 있나요?',
    answer:
      '같은 기간에 두 급여를 겹쳐 받을 수는 없습니다. 휴직한 기간은 육아휴직 급여로, 단축해서 일한 기간은 단축 급여로 나누어 계산합니다.'
  },
  {
    question: '배우자 한 명만 3개월 쓰면 18개월이 되나요?',
    answer:
      '아닙니다. 같은 자녀에 대해 부모가 각각 3개월 이상 육아휴직을 사용해야 18개월 연장 조건으로 계산합니다. 한부모 가정이나 중증 장애아동 부모는 별도 예외입니다.'
  },
  {
    question: '육아기 근로시간 단축은 최대 몇 개월까지 가능한가요?',
    answer:
      '기본 12개월에, 육아휴직 1년 중 쓰지 않은 기간의 2배를 더해 최대 36개월입니다. 육아휴직을 3개월 썼다면 12 + 9 × 2 = 30개월입니다. 부모가 함께 써서 늘어난 6개월은 2배 가산에 들어가지 않습니다.'
  },
  {
    question: '단축근무 급여 상한 250만원은 어떻게 적용되나요?',
    answer:
      '최초 10시간 단축분은 월 상한 250만원, 그 외 추가 단축분은 월 상한 160만원 구조를 적용합니다. 상한과 하한 50만원은 급여 기준액에 적용한 뒤 단축시간 비율을 곱하므로, 단축시간이 짧으면 실제 급여는 50만원보다 적을 수 있습니다. 회사 지급분과 합산한 예상 월 수령액을 보여줍니다.'
  },
  {
    question: '아이가 몇 살까지 신청할 수 있나요?',
    answer:
      '육아휴직은 만 8세 이하 또는 초등학교 2학년 이하, 육아기 근로시간 단축은 만 12세 이하 또는 초등학교 6학년 이하일 때 신청할 수 있습니다. 만 8세 이하는 9세 생일 전날까지, 만 12세 이하는 13세 생일 전날까지를 뜻합니다.'
  },
  {
    question: '급여를 받으려면 고용보험에 얼마나 가입해야 하나요?',
    answer:
      '단축을 시작하기 전까지 가입 기간이 합쳐서 180일 이상이어야 합니다. 달력 날짜가 아니라 월급이 나온 날을 셉니다. 주 5일 일하고 주휴일 하루가 유급이면 한 주에 6일씩 쌓여 약 7개월이 걸립니다.'
  },
  {
    question: '단축근무와 급여는 언제까지 신청해야 하나요?',
    answer:
      '단축근무는 시작하려는 날의 30일 전까지 회사에 문서로 신청합니다. 급여는 단축을 시작하고 1개월이 지난 뒤부터 끝난 날로부터 12개월 안에 신청해야 합니다. 본인이나 가족의 질병처럼 법에서 정한 사유로 못 했다면 그 사유가 끝난 뒤 30일 안에 신청할 수 있습니다.'
  },
  {
    question: '30일 전 기한을 놓치면 단축근무를 못 하나요?',
    answer:
      '늦게 신청해도 쓸 수 있습니다. 다만 시작일을 회사가 신청일부터 30일 안에서 정하므로 원하는 날보다 늦어질 수 있습니다.'
  },
  {
    question: '회사가 단축근무를 거절할 수 있나요?',
    answer:
      '근속이 6개월 미만이거나, 업무 성격상 시간을 나누기 어렵거나 사업 운영에 큰 지장이 있다는 것을 회사가 증명하면 거절할 수 있습니다. 이때 회사는 이유를 서면으로 알리고, 육아휴직이나 출퇴근 시간 조정 같은 다른 방법을 근로자와 협의해야 합니다.'
  },
  {
    question: '이미 육아휴직을 썼다면 급여는 몇 개월차부터 계산하나요?',
    answer:
      '이미 쓴 개월 수를 이어서 셉니다. 3개월을 썼다면 다음 휴직은 4개월차라 상한이 월 200만원이고, 7개월차부터는 통상임금의 80%, 상한 160만원입니다.'
  },
  {
    question: '실제 회사에서 받는 금액과 같나요?',
    answer:
      '아닙니다. 통상임금 산정 방식, 회사 지급 규정, 실제 신청 승인 조건에 따라 달라질 수 있어 참고용 모의계산으로 보셔야 합니다.'
  },
  {
    question: '단축 후 근로시간은 최대 몇 시간까지 줄일 수 있나요?',
    answer:
      '단축 후 주 근로시간은 15시간에서 35시간 사이로만 인정됩니다. 이 범위를 벗어나면 육아기 근로시간 단축 급여 지급 대상에서 제외되므로 신청 전에 조정 범위를 확인해야 합니다.'
  }
] as const;

export const REFERENCE_LINKS = [
  {
    href: 'https://www.law.go.kr/법령/고용보험법/제73조의2',
    label: '고용보험법 제73조의2',
    description: '급여를 받는 조건(180일, 30일)과 급여 신청 기한'
  },
  {
    href: 'https://www.law.go.kr/법령/남녀고용평등과일ㆍ가정양립지원에관한법률/제19조의2',
    label: '남녀고용평등법 제19조의2',
    description: '아이 나이, 단축 후 근로시간, 회사가 거절할 때의 의무'
  },
  {
    href: 'https://www.moel.go.kr',
    label: '고용노동부 육아휴직·육아기 근로시간 단축 안내',
    description: '제도 개편, 자격 조건, 신청 절차 확인용 공식 자료'
  },
  {
    href: 'https://www.work24.go.kr',
    label: 'Work24 고용보험 모의계산·제도 안내',
    description: '육아휴직과 육아기 근로시간 단축 급여 안내 원문 확인용'
  }
] as const;

export const RELATED_LINKS = [
  { href: "/reports/childbirth-benefits-changes-2027/", label: "2027 부모급여·아동수당 개편안 비교" },
  { href: '/tools/parental-leave-pay/', label: '육아휴직 급여 계산기' },
  { href: '/tools/parental-leave-pay/#six-plus-six', label: '6+6 부모육아휴직제 계산' },
  { href: '/tools/birth-support-total/', label: '출산~2세 총지원금 계산기' }
] as const;
