export const MW27_CURRENT = {
  year: 2027,
  hourly: 10700, // 고용노동부 고시 (2026-08-05 확정)
  prevHourly: 10320,
  prevMonthly: 2_156_880, // 10,320원 × 209시간
};

/** 계산기에서 고르는 해. 요율 표시는 socialInsuranceRules.ts 와 같아야 한다. */
export const MW27_YEARS = {
  "2027": { hourly: MW27_CURRENT.hourly, pension: "5%", care: "13.90%", employment: "1.0%" },
  "2026": { hourly: MW27_CURRENT.prevHourly, pension: "4.75%", care: "13.14%", employment: "0.9%" },
};

export const MW27_HISTORY = [
  { year: 2020, hourly: 8590, changeRate: 2.9 },
  { year: 2021, hourly: 8720, changeRate: 1.5 },
  { year: 2022, hourly: 9160, changeRate: 5.0 },
  { year: 2023, hourly: 9620, changeRate: 5.0 },
  { year: 2024, hourly: 9860, changeRate: 2.5 },
  { year: 2025, hourly: 10030, changeRate: 1.7 },
  { year: 2026, hourly: 10320, changeRate: 2.9 },
  { year: 2027, hourly: 10700, changeRate: 3.7 },
];

// 각국 공식 시급(현지 통화)과 이코노미스트 빅맥지수 2026년 7월 자료의 환율·빅맥 가격.
// 독일·프랑스 빅맥 가격은 유로존 평균.
export const MW27_COUNTRIES = [
  { country: "한국", hourly: 10700, unit: "원", perDollar: 1485.9, bigmac: 5700, note: "2027년 전국" },
  { country: "일본", hourly: 1177, unit: "엔", perDollar: 162.135, bigmac: 500, note: "2026년도 전국 가중평균" },
  { country: "영국", hourly: 12.71, unit: "파운드", perDollar: 0.74187, bigmac: 5.49, note: "2026년 4월부터, 21세 이상" },
  { country: "독일", hourly: 13.9, unit: "유로", perDollar: 0.87439, bigmac: 6.19, note: "2026년 1월부터" },
  { country: "프랑스", hourly: 12.51, unit: "유로", perDollar: 0.87439, bigmac: 6.19, note: "2026년 12월 확인, 세전" },
  { country: "미국", hourly: 7.25, unit: "달러", perDollar: 1, bigmac: 6.22, note: "연방 기준 (주별로 더 높을 수 있음)" },
];

export const MW27_DEFAULTS = { hoursPerDay: 8, daysPerWeek: 5, includeWeeklyHoliday: true, threeMonths: true };

/** 예시표: 하루 시간 × 주 근무일 */
export const MW27_EXAMPLES = [
  { label: "전일제", hoursPerDay: 8, daysPerWeek: 5 },
  { label: "하루 6시간", hoursPerDay: 6, daysPerWeek: 5 },
  { label: "하루 5시간", hoursPerDay: 5, daysPerWeek: 5 },
  { label: "하루 4시간", hoursPerDay: 4, daysPerWeek: 5 },
  { label: "주 3일", hoursPerDay: 8, daysPerWeek: 3 },
  { label: "주말 이틀", hoursPerDay: 8, daysPerWeek: 2 },
  { label: "하루 4시간 주 3일", hoursPerDay: 4, daysPerWeek: 3 },
];

export const MW27_META = {
  slug: "minimum-wage-2027",
  title: "2027 최저임금 계산기 | 시급 10,700원 세후 월급 바로 계산",
  description: "하루 근무시간과 주 근무일을 입력하면 2027년 최저임금 시급 10,700원 기준 세전 월급과 세후 실수령액을 바로 계산. 주휴수당과 4대보험 반영, 2026년 월급과 비교 제공.",
  updatedAt: "2026-12-30",
};

export const MW27_SOURCES = [
  { label: "고용노동부: 2027년 적용 최저임금안 시간급 10,700원", href: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19659" },
  { label: "세계일보: 2027년 최저임금 확정·고시 (2026-08-05)", href: "https://www.segye.com/newsView/20260805506126" },
  { label: "국민연금공단: 연도별 보험료율", href: "https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0016M0.do?menuId=MN24001108" },
  { label: "보건복지부: 2027년 장기요양보험료율", href: "https://mohw.go.kr/gallery.es?act=view&b_list=12&bid=0003&cg_code=&keyField=&list_no=380579&mid=a10607030000&nPage=1&orderby=&vlist_no_npage=3" },
  { label: "KDI 경제정보센터: 2027년 건강보험료율 7.19% 동결", href: "https://eiec.kdi.re.kr/policy/materialView.do?num=286498" },
  { label: "고용보험법 제10조: 2027년 고용보험 가입 기준", href: "https://www.law.go.kr/lsInfoP.do?lsiSeq=284449&efYd=20270101" },
  { label: "고용노동부: 고용보험 월 보수 80만원 기준 국무회의 의결 (2026-12-29)", href: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=20490" },
  { label: "국민연금법 시행령 제2조: 근로시간이 짧은 사람의 가입 기준", href: "https://www.law.go.kr/법령/국민연금법시행령/제2조" },
  { label: "국민건강보험법 시행령 제9조: 직장가입자에서 빠지는 사람", href: "https://www.law.go.kr/법령/국민건강보험법시행령/제9조" },
  { label: "이코노미스트 빅맥지수 원자료", href: "https://github.com/TheEconomist/big-mac-data" },
  { label: "일본 후생노동성: 2026년도 지역별 최저임금", href: "https://www.mhlw.go.jp/stf/newpage_75950.html" },
  { label: "영국 정부: National Minimum Wage", href: "https://www.gov.uk/national-minimum-wage-rates" },
  { label: "독일 연방통계청: Minimum wages", href: "https://www.destatis.de/EN/Themes/Labour/Earnings/Minimum-Wages/_node.html" },
  { label: "프랑스 정부: Smic", href: "https://www.service-public.fr/particuliers/vosdroits/F2300" },
  { label: "미국 정부: Minimum wage", href: "https://www.usa.gov/minimum-wage" },
];

export const MW27_FAQ = [
  {
    question: "2027년 최저임금은 얼마인가요?",
    answer: "시간당 10,700원입니다. 2026년 10,320원보다 380원(3.7%) 올랐고 2027년 1월 1일 근무분부터 적용됩니다. 주 40시간에 유급주휴를 더한 월 209시간으로 환산하면 세전 2,236,300원입니다.",
  },
  {
    question: "2026년 최저임금은 얼마인가요?",
    answer: "시간당 10,320원이고, 주 40시간 기준 세전 월급은 2,156,880원입니다. 2026년 12월 31일까지 일한 시간에 적용됩니다. 계산기에서 2026년을 고르면 그해 보험료율로 세후 금액을 계산합니다.",
  },
  {
    question: "2027년 최저임금 월급의 세후 실수령액은 얼마인가요?",
    answer: "주 40시간 근무, 부양가족 없음, 비과세 식대 없음으로 보면 약 197만 7,540원으로 추정됩니다. 국민연금 5%, 건강보험 3.595%, 장기요양보험, 고용보험 1.0%와 소득세를 뺀 값입니다. 회사의 간이세액표 적용 방식과 부양가족 수에 따라 달라집니다.",
  },
  {
    question: "주휴수당은 어떤 경우에 받나요?",
    answer: "1주 소정근로시간이 15시간 이상이고 정해진 근무일에 모두 출근하면 받습니다. 주 40시간이면 8시간분이고, 더 짧게 일하면 (주 근로시간 ÷ 40) × 8시간으로 줄어듭니다. 예를 들어 주 20시간이면 4시간분입니다.",
  },
  {
    question: "주휴수당을 빼고 최저임금만 주면 안 되나요?",
    answer: "주휴수당 요건을 채웠다면 시급 10,700원과 별도로 주휴수당도 받아야 합니다. 시급에 주휴수당이 포함됐다고 계약했다면, 주휴수당을 뺀 시급이 10,700원 이상인지 확인하세요.",
  },
  {
    question: "2026년 12월 근무분을 2027년 1월에 받으면 어느 시급인가요?",
    answer: "급여를 받는 날이 아니라 일한 날이 기준입니다. 2026년 12월 31일까지 일한 시간은 10,320원, 2027년 1월 1일부터 일한 시간은 10,700원 이상이어야 합니다.",
  },
  {
    question: "2027년 고용보험료는 얼마나 오르나요?",
    answer: "근로자 부담이 0.9%에서 1.0%로 오릅니다. 2026년 12월 29일 국무회의에서 의결됐고 2027년 1월 1일 시행 예정입니다. 세전 월 2,236,300원이면 고용보험료가 22,360원으로, 0.9%일 때보다 2,240원 많습니다.",
  },
  {
    question: "주 15시간 미만으로 일해도 4대보험에 가입하나요?",
    answer: "보험마다 다릅니다. 국민연금과 건강보험은 월 60시간 미만으로 일하면 대체로 직장에서 가입하지 않습니다. 고용보험은 2027년 1월 1일부터 월 보수가 80만원 이상이거나 3개월 이상 계속 일하면 가입합니다. 예를 들어 하루 4시간씩 주 3일, 3개월 이상 일하면 세전 556,400원에서 고용보험료 5,560원과 소득세·지방소득세 2,320원이 빠져 약 548,520원을 받습니다.",
  },
  {
    question: "수습 기간에는 최저임금보다 적게 줘도 되나요?",
    answer: "1년 이상 일하기로 계약했다면 수습을 시작한 날부터 3개월까지 최저임금의 90%를 줄 수 있습니다. 1년 미만 계약이거나 편의점 계산, 청소, 배달 같은 단순노무 일이라면 수습이라도 전액을 받아야 합니다.",
  },
  {
    question: "두 곳에서 일하면 근무시간을 합쳐 주휴수당을 받나요?",
    answer: "아닙니다. 사업장마다 따로 봅니다. 두 곳에서 각각 주 10시간씩 일하면 합이 20시간이어도 주휴수당은 나오지 않습니다.",
  },
  {
    question: "식대나 상여금도 최저임금에 들어가나요?",
    answer: "매달 현금으로 받는 식대, 교통비, 상여금은 최저임금을 지켰는지 따질 때 모두 들어갑니다. 밥을 직접 제공하는 것처럼 현금이 아닌 것과 몇 달에 한 번 나오는 상여금은 들어가지 않습니다.",
  },
  {
    question: "최저임금보다 적게 받으면 어떻게 하나요?",
    answer: "최저임금에 못 미치는 임금을 정한 계약은 그 부분이 무효이고 최저임금을 받을 수 있습니다. 근로계약서, 출퇴근 기록, 급여명세서를 모아 고용노동부 고객상담센터(1350)에 문의하세요.",
  },
];
