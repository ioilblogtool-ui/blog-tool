// 정규직 vs 프리랜서 계산기 — 기본값, 문구, 예시
// 설계: docs/design/202612/freelancer-vs-employee-calculator-design.md
// 문구 속 금액은 모두 계산 모듈로 만든다. 숫자를 직접 적지 않는다.
import {
  breakEvenRate,
  calcEmployee,
  calcFreelancer,
} from "../../public/scripts/freelancer-vs-employee-core.js";

export const FVE_META = {
  slug: "freelancer-vs-employee-calculator",
  h1: "정규직 vs 프리랜서 계산기 2027",
  title: "프리랜서 vs 정규직 계산기 2027 | 실수령액·월 단가 비교",
  description:
    "연봉과 프리랜서 월 단가를 입력하면 세금·보험료·퇴직금·공백기까지 뺀 1년 실수령 차이를 바로 계산. 연봉별 본전 단가표와 5월 추가 납부 예상액 포함.",
  heroDescription:
    "월 단가 1,000만원이면 연봉 7,200만원보다 나을까요? 세금, 보험료, 퇴직금, 쉬는 달까지 같은 기준으로 맞춰 비교합니다.",
  checkedAt: "2026-12-29",
};

/** 화면 단위는 만원. months, years 는 그대로 */
export const FVE_DEFAULTS = {
  salary: 7200,
  bonus: 0,
  rate: 1000,
  months: 10,
  cost: 600,
  welfare: 0,
  years: 5,
  points: 0,
  salaryGrowth: 3,
  rateGrowth: 3,
};

const MAN = 10_000;
const round = (won: number) => Math.round(won / MAN);

export const formatMan = (won: number) => {
  const total = Math.abs(round(won));
  const eok = Math.floor(total / 10_000);
  const rest = total % 10_000;
  const text = eok ? `${eok}억${rest ? ` ${rest.toLocaleString("ko-KR")}만` : ""}원` : `${total.toLocaleString("ko-KR")}만원`;
  return round(won) < 0 ? `−${text}` : text;
};

const D = FVE_DEFAULTS;
const employee = calcEmployee({ salary: D.salary * MAN, years: D.years });
const freelancer = calcFreelancer({ rate: D.rate * MAN, months: D.months, cost: D.cost * MAN });
const allYear = calcFreelancer({ rate: D.rate * MAN, months: 12, cost: D.cost * MAN });
export const FVE_EXAMPLE = { employee, freelancer, diff: freelancer.total - employee.total };

const even = (salaryMan: number, months: number) =>
  breakEvenRate(calcEmployee({ salary: salaryMan * MAN, years: D.years }).total, { months, cost: D.cost * MAN })!;

export const FVE_TABLE_MONTHS = [12, 10, 9, 8];
export const FVE_TABLE = [3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 12000].map((salary) => ({
  salary,
  rates: FVE_TABLE_MONTHS.map((months) => even(salary, months)),
}));

const even5 = even(5000, 10);
const evenDefault = even(D.salary, D.months);
const m = formatMan;

export const FVE_INTRO = [
  `프리랜서 제안을 받으면 월 단가부터 눈에 들어옵니다. 연봉 7,200만원은 한 달에 600만원꼴인데 월 1,000만원을 준다고 하면 크게 남는 것 같습니다. 하지만 1년에 10개월 일하고 경비로 600만원을 쓴다고 보면, 최종 합계는 정규직 ${m(employee.total)}, 프리랜서 ${m(freelancer.total)}으로 거의 같습니다. 이직이나 독립을 앞두고 단가를 정할 때 이 차이를 먼저 확인하세요.`,
  `차이가 줄어드는 첫 번째 이유는 보험료입니다. 직장인은 국민연금 5%와 건강보험 3.595%를 내고 같은 금액을 회사가 내 줍니다. 지역가입자인 프리랜서는 국민연금 10%와 건강보험 7.19%를 혼자 냅니다. 위 예시에서 1년 보험료는 정규직 ${m(employee.insurance)}, 프리랜서 ${m(freelancer.insurance)}입니다.`,
  `두 번째 이유는 세금입니다. 직장인은 근로소득공제와 근로소득세액공제를 받지만 프리랜서는 실제로 쓴 경비만 뺍니다. 그래서 1년 세금은 정규직 ${m(employee.tax)}, 프리랜서 ${m(freelancer.tax)}으로 벌어집니다. 대금을 받을 때 먼저 떼는 2.2%는 ${m(freelancer.withheld)}뿐이라, 나머지 ${m(freelancer.settlement)}은 다음 해 5월에 직접 내야 합니다.`,
  `세 번째 이유는 퇴직금과 쉬는 달입니다. 정규직은 1년 일할 때마다 약 한 달 치 월급이 퇴직금으로 쌓입니다. 예시에서는 세후 ${m(employee.retirement)}입니다. 프리랜서는 계약 사이에 쉬는 달이 있으면 그만큼 수입이 없습니다. 같은 단가로 12개월을 모두 일하면 프리랜서 합계가 ${m(allYear.total)}까지 늘어나므로, 단가만큼 일하는 개월 수도 중요합니다.`,
  `결과는 '본전 월 단가'부터 보세요. 정규직과 1년 합계가 같아지는 금액이라, 제안받은 단가가 이보다 낮으면 돈으로는 손해입니다. 연봉 5,000만원이면 10개월 일할 때 월 약 ${m(even5)}, 연봉 7,200만원이면 약 ${m(evenDefault)}이 본전입니다. 고용 안정과 유급휴가는 금액에 들어 있지 않으니, 본전보다 얼마나 더 받아야 할지는 따로 정하는 것이 좋습니다.`,
  "부양가족, 연금저축, 카드 공제는 양쪽 모두 넣지 않았습니다. 프리랜서 보험료는 같은 소득이 계속된다고 보고 계산했습니다. 실제 건강보험료는 1~2년 전 소득으로 정해지고 집이나 전세 보증금이 있으면 더 나옵니다. 계약하기 전에 국민건강보험공단과 세무 전문가에게 본인 금액을 확인하세요.",
];

export const FVE_INPUT_POINTS = [
  "연봉과 성과급은 세전, 월 단가는 부가가치세를 뺀 계약 금액으로 넣으세요.",
  "일하는 개월 수에는 계약 사이의 공백과 무급휴가를 모두 뺀 기간을 넣습니다.",
  "경비에는 장비, 교통, 통신, 세무 대행처럼 회사가 대신 내 주지 않는 일 관련 비용을 넣습니다.",
];

export const FVE_CRITERIA = [
  "정규직: 2027년 국민연금 5%, 건강보험 3.595%, 장기요양은 건강보험료의 약 13.90%, 고용보험 1.0%(국무회의 의결, 1월 1일 시행 예정). 월 식대 20만원은 비과세로 계산합니다.",
  "프리랜서: 국민연금 10%(월 소득 41만~659만원), 건강보험 7.19%와 재산 점수당 211.5원. 매출에서 경비를 뺀 금액에 매깁니다.",
  "프리랜서 세금: 매출에서 경비, 지역가입자 건강보험료, 국민연금, 본인 공제 150만원을 뺀 뒤 6~45% 세율과 지방소득세 10%를 적용합니다.",
  "국민연금 상·하한은 2027년 6월까지의 값입니다. 지역가입자 건강보험료는 2027년 고시대로 월 20,160원에서 4,715,790원 사이로 계산합니다.",
  "정부가 2026년 12월 29일 발표한 소득세 구간과 식대 비과세 상향은 아직 법이 아니라서 넣지 않았습니다.",
  "성과급은 퇴직금 계산에서 뺐습니다. 회사 규정과 성과급 성격에 따라 포함될 수 있습니다.",
];

export const FVE_FAQ = [
  {
    question: "프리랜서는 3.3%와 2.2% 중 얼마를 떼나요?",
    answer:
      "2027년 1월 1일 이후에 받는 돈은 2.2%입니다. 일한 날이 아니라 돈을 받은 날이 기준이라, 2026년 12월에 일했어도 1월에 받으면 2.2%를 뗍니다. 의료보건 용역, 보험 모집, 방문판매, 음료품 배달 판매는 3.3%가 그대로입니다. 어느 쪽이든 미리 내는 세금일 뿐이고, 최종 세금은 다음 해 5월 종합소득세 신고에서 정해집니다.",
  },
  {
    question: "연봉 5,000만원이면 월 단가를 얼마나 받아야 하나요?",
    answer: `1년에 10개월 일하고 경비로 600만원을 쓴다면 월 약 ${m(even5)}이 본전입니다. 12개월을 모두 일하면 약 ${m(even(5000, 12))}, 8개월만 일하면 약 ${m(even(5000, 8))}으로 달라집니다. 이 금액은 성과급과 복지가 없는 정규직과 비교한 추정치입니다. 받던 성과급이나 복지가 있다면 계산기에 넣어 다시 확인하세요.`,
  },
  {
    question: "단순경비율을 쓰면 세금이 줄지 않나요?",
    answer:
      "대상이라면 줄 수 있습니다. 직원 없이 혼자 일하고 대가를 받는 인적용역은 직전 연도 수입이 3,600만원보다 적어야 단순경비율을 쓸 수 있습니다. 그해에 새로 시작했다면 그해 수입이 7,500만원보다 적어야 합니다. 월 단가가 500만원을 넘는 전업 프리랜서는 대부분 대상이 아니어서, 이 계산기는 실제로 쓴 경비만 뺍니다.",
  },
  {
    question: "프리랜서 건강보험료는 언제 오르나요?",
    answer:
      "지역가입자 건강보험료는 1월부터 10월까지는 2년 전 소득, 11월과 12월은 1년 전 소득으로 매깁니다. 그래서 독립 첫해에는 직장에 다닐 때의 소득이 반영되고, 프리랜서 소득은 나중에 나타납니다. 소득이 크게 달라졌다면 국민건강보험공단에 조정을 신청할 수 있습니다. 이 계산기는 같은 소득이 이어질 때 내게 될 금액을 보여 줍니다.",
  },
  {
    question: "프리랜서도 퇴직금을 받을 수 있나요?",
    answer:
      "프리랜서 계약에는 보통 퇴직금이 없습니다. 다만 계약서 이름이 프리랜서여도 출퇴근 시간과 장소가 정해져 있고 회사의 지시를 받아 일했다면 근로자로 인정될 수 있습니다. 이때는 1년 이상, 주 15시간 이상 일했는지를 따져 퇴직금을 청구할 수 있습니다. 해당될 것 같으면 고용노동부 상담전화 1350에 먼저 문의하세요.",
  },
  {
    question: "계약이 끝나면 실업급여를 받을 수 있나요?",
    answer:
      "소프트웨어 사업에서 일하는 소프트웨어 기술자처럼 법에 정해진 직종은 프리랜서여도 고용보험에 가입합니다. 그만두기 전 24개월 중 12개월 이상 가입했고, 스스로 그만둔 것이 아니면 구직급여를 신청할 수 있습니다. 정해진 직종이 아니면 따로 가입하지 않는 한 받기 어렵습니다. 이 계산기는 직종마다 다른 프리랜서 고용보험료를 넣지 않았습니다.",
  },
];

export const FVE_SOURCES = [
  { href: "https://www.law.go.kr/법령/소득세법/(22151,20261222)", label: "소득세법 제50조·제55조·제129조 (법률 제22151호, 2027년 시행)" },
  { href: "https://www.law.go.kr/법령/소득세법시행령", label: "소득세법 시행령 제55조·제143조 (필요경비, 단순경비율 대상)" },
  { href: "https://www.law.go.kr/법령/국민건강보험법시행령", label: "국민건강보험법 시행령 제41조·제44조 (소득 반영 시기, 보험료율)" },
  { href: "https://www.law.go.kr/행정규칙/월별건강보험료액의상한과하한에관한고시", label: "월별 건강보험료액의 상한과 하한 고시 (2026년)" },
  { href: "https://www.law.go.kr/법령/고용보험법", label: "고용보험법 제77조의6·제77조의8 (프리랜서 고용보험)" },
  { href: "https://www.korea.kr/news/policyNewsView.do?newsId=148978926", label: "정부 세제 발표 (2026년 12월 29일, 계획 단계)" },
];

export const FVE_RELATED = [
  { href: "/tools/salary/", label: "연봉 실수령액 계산기" },
  { href: "/tools/retirement/", label: "퇴직금 계산기" },
  { href: "/tools/health-insurance-premium-calculator/", label: "건강보험료 계산기" },
  { href: "/tools/negotiation/", label: "이직 계산기" },
  { href: "/reports/it-si-sm-salary-comparison-2026/", label: "SI 기업 연봉 순위" },
  { href: "/reports/it-salary-top10/", label: "IT 기업 연봉 순위" },
];
