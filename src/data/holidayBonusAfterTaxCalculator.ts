import { calcHolidayBonus } from "../../public/scripts/holiday-bonus-core.js";

const won = (value: number) => `${Math.round(value).toLocaleString("ko-KR")}원`;
const man = (value: number) => (value % 100_000_000 === 0 ? `${value / 100_000_000}억 원` : `${(value / 10_000).toLocaleString("ko-KR")}만 원`);

export const HBC_META = {
  slug: "holiday-bonus-after-tax-calculator",
  title: "명절 상여금 실수령액 계산기 2027",
  seoTitle: "명절 상여금 계산기 2027 | 설 떡값 세후 실수령액 바로 계산",
  seoDescription:
    "설·추석 상여금과 연봉을 입력하면 소득세·고용보험을 뺀 세후 실수령액을 바로 계산. 연봉별 떡값 20만~300만 원 실수령표와 상품권·선물 과세 기준 포함.",
  dataNote:
    "1인 가구 기준 추정입니다. 연봉만 받을 때와 상여까지 받을 때의 연간 세금 차이를 상여 몫으로 봅니다. 지급월에 회사가 떼는 금액은 이보다 많거나 적을 수 있고, 차이는 연말정산에서 맞춰집니다.",
};

export type InsuranceReflectionMode = "notReflected" | "immediate";

export type HolidayBonusYear = "2026" | "2027";

export interface HolidayBonusInput {
  taxYear: HolidayBonusYear;
  bonusGrossAmount: number;
  annualSalary: number;
  includeLocalIncomeTax: boolean;
  pensionHealthReflection: InsuranceReflectionMode;
}

export const HBC_DEFAULT_INPUT: HolidayBonusInput = {
  taxYear: "2027", // 다음 명절(2027년 2월 7일 설) 상여는 2027년 소득
  bonusGrossAmount: 500_000,
  annualSalary: 45_000_000,
  includeLocalIncomeTax: true,
  pensionHealthReflection: "notReflected",
};

export interface HolidayBonusPreset {
  id: string;
  label: string;
  summary: string;
  input: Partial<HolidayBonusInput>;
}

export const HBC_PRESETS: HolidayBonusPreset[] = [
  { id: "tteok-20", label: "소액 떡값 20만 원", summary: "연봉 4,000만원 예시", input: { bonusGrossAmount: 200_000, annualSalary: 40_000_000 } },
  { id: "bonus-50", label: "일반 명절상여 50만 원", summary: "연봉 4,500만원 예시", input: { bonusGrossAmount: 500_000, annualSalary: 45_000_000 } },
  { id: "bonus-100", label: "대기업 명절상여 100만 원", summary: "연봉 5,500만원 예시", input: { bonusGrossAmount: 1_000_000, annualSalary: 55_000_000 } },
  { id: "bonus-200", label: "기본급 50% 상여 200만 원", summary: "연봉 7,000만원 예시", input: { bonusGrossAmount: 2_000_000, annualSalary: 70_000_000 } },
  { id: "bonus-500", label: "특별 명절격려금 500만 원", summary: "연봉 9,000만원 예시", input: { bonusGrossAmount: 5_000_000, annualSalary: 90_000_000 } },
];

/** 연봉 × 상여 금액별 실수령표. 기본 설정(2027년, 국민연금·건강보험 추가 공제 없음) 기준 */
export const HBC_NET_BONUSES = [200_000, 500_000, 1_000_000, 2_000_000, 3_000_000];
const netOf = (annualSalary: number, bonusGrossAmount: number) =>
  calcHolidayBonus({ ...HBC_DEFAULT_INPUT, annualSalary, bonusGrossAmount });
export const HBC_NET_TABLE = [30_000_000, 40_000_000, 50_000_000, 60_000_000, 80_000_000, 100_000_000].map((annualSalary) => ({
  salary: man(annualSalary),
  nets: HBC_NET_BONUSES.map((bonus) => won(netOf(annualSalary, bonus).netAmount)),
}));
export const HBC_NET_HEAD = HBC_NET_BONUSES.map(man);

const example = netOf(HBC_DEFAULT_INPUT.annualSalary, HBC_DEFAULT_INPUT.bonusGrossAmount);
const highExample = netOf(100_000_000, HBC_DEFAULT_INPUT.bonusGrossAmount);
const exampleText = `연봉 ${man(HBC_DEFAULT_INPUT.annualSalary)}인 1인 가구가 상여금 ${man(HBC_DEFAULT_INPUT.bonusGrossAmount)}을 받으면 약 ${won(example.totalDeduction)}(${(100 - example.netRate).toFixed(1)}%)이 빠져 ${won(example.netAmount)}`;

export interface GiftTypeRow {
  giftType: string;
  treatment: string;
}

export const HBC_GIFT_TYPE_TABLE: GiftTypeRow[] = [
  { giftType: "현금 상여금, 계좌로 받은 떡값", treatment: "과세 근로소득" },
  { giftType: "백화점·온라인 상품권", treatment: "과세 근로소득" },
  { giftType: "복지포인트", treatment: "과세 근로소득 (2024년 12월 대법원 판결)" },
  { giftType: "한우·과일 같은 현물 선물", treatment: "원칙은 시가만큼 과세 근로소득. 연 10만 원 기준은 회사가 내는 부가가치세 기준이라 소득세와 별개" },
  { giftType: "거래처에서 받은 선물", treatment: "회사 급여가 아니므로 이 계산과 무관" },
];

export interface PayComparisonRow {
  category: string;
  regularPay: string;
  holidayBonus: string;
}

export const HBC_PAY_COMPARISON_TABLE: PayComparisonRow[] = [
  { category: "소득 구분", regularPay: "근로소득", holidayBonus: "근로소득" },
  { category: "지급 시 세금", regularPay: "간이세액표 적용", holidayBonus: "상여 원천징수 방식 적용" },
  { category: "최종 세금", regularPay: "연말정산에서 확정", holidayBonus: "연말정산에서 함께 확정" },
  { category: "지급월 공제액", regularPay: "비교적 일정", holidayBonus: "지급 방식에 따라 변동 가능" },
  { category: "4대보험", regularPay: "보수 기준", holidayBonus: "보험별 반영 방식 차이" },
];

export interface BonusTypeRow {
  aspect: string;
  regularBonus: string;
  oneTimeBonus: string;
}

export const HBC_BONUS_TYPE_TABLE: BonusTypeRow[] = [
  { aspect: "지급 근거", regularBonus: "취업규칙·단체협약·근로계약", oneTimeBonus: "회사 재량 가능" },
  { aspect: "지급 주기", regularBonus: "설·추석 등 정기적", oneTimeBonus: "비정기적" },
  { aspect: "임금성", regularBonus: "인정 가능성 높음", oneTimeBonus: "지급 조건에 따라 판단" },
  { aspect: "통상임금", regularBonus: "정기적·일률적이면 포함. 재직자에게만 주는 조건이 있어도 같음", oneTimeBonus: "포함 가능성 낮음" },
  { aspect: "퇴직금 평균임금", regularBonus: "임금으로 인정되면 반영 가능", oneTimeBonus: "임금성 여부에 따라 다름" },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const HBC_FAQ: FaqItem[] = [
  {
    question: "명절 상여금은 몇 퍼센트나 떼나요?",
    answer: `연봉에 따라 다릅니다. 2027년 기준으로 ${exampleText}이 남는 것으로 추정됩니다. 연봉 1억 원이면 같은 상여에서 약 ${(100 - highExample.netRate).toFixed(1)}%가 빠집니다. 국민연금과 건강보험은 지급월에 더 떼지 않는 경우입니다.`,
  },
  {
    question: "상여금이 적은데 세금이 많이 나온 이유는?",
    answer:
      "회사는 상여금을 지급 대상 기간의 개월 수로 나눠 월급에 더한 뒤 간이세액표로 세금을 뗍니다. 기간이 따로 없으면 1월부터 지급한 달까지로 봅니다. 2월에 받는 설 상여는 두 달로만 나누기 때문에 연말정산으로 확정되는 세금보다 많이 떼일 수 있습니다. 더 낸 세금은 연말정산에서 돌려받습니다.",
  },
  {
    question: "설 상여금은 어느 해 연말정산에 들어가나요?",
    answer:
      "과세되는 상여금은 받은 해의 총급여에 들어갑니다. 2027년 2월에 받은 설 상여금은 2027년 소득이라 2028년 초 연말정산에서 정산됩니다. 2027년 1~2월에 하는 2026년분 연말정산에는 들어가지 않습니다.",
  },
  {
    question: "상여 지급월에 국민연금도 늘어나나요?",
    answer:
      "보통 바로 늘지 않습니다. 국민연금은 신고된 기준소득월액으로 매달 부과됩니다. 상여금은 다음 해 기준소득월액에 반영되어 그때 보험료가 오를 수 있습니다. 그래서 이 계산기의 기본값은 반영 안 함입니다.",
  },
  {
    question: "건강보험료는 상여금에 바로 붙나요?",
    answer:
      "회사마다 다릅니다. 지급월에 바로 떼는 회사도 있고, 다음 해 4월 보수총액 정산에서 한꺼번에 떼는 회사도 있습니다. 바로 떼는 회사라면 반영 방식을 즉시 반영 추정으로 바꿔 보세요.",
  },
  {
    question: "상품권이나 선물세트도 세금을 내나요?",
    answer:
      "회사가 직원에게 주는 상품권은 과세 근로소득입니다. 한우나 과일 같은 현물도 원칙은 시가만큼 과세됩니다. 흔히 말하는 연 10만 원 기준은 회사가 내는 부가가치세에 적용되는 것이라 직원의 소득세와는 별개입니다. 실제로 어떻게 처리했는지는 급여명세서에서 확인하세요.",
  },
  {
    question: "명절 상여금도 통상임금과 퇴직금에 포함되나요?",
    answer:
      "취업규칙이나 근로계약에 따라 정기적으로, 정해진 대상 모두에게 주는 명절 상여금은 통상임금에 들어갑니다. 2024년 12월 19일 대법원 판결 뒤로는 재직 중인 사람에게만 준다는 조건이 있어도 마찬가지입니다. 임금으로 인정되면 퇴직금을 정하는 평균임금에도 반영됩니다. 회사가 그때그때 정해서 주는 격려금은 빠질 수 있습니다.",
  },
  {
    question: "다른 회사들은 설 상여금을 얼마나 주나요?",
    answer:
      "중소기업중앙회가 2026년 1월 중소기업 819곳을 조사한 결과, 46.8%가 설 상여금을 줄 계획이라고 답했고 40.2%는 계획이 없다고 했습니다. 정해진 금액으로 주는 곳은 1인당 평균 59만 3,000원, 기본급 비율로 주는 곳은 평균 50%였습니다. 2027년 설 조사는 아직 나오지 않았습니다.",
  },
  {
    question: "성과급 계산기와 결과가 다른 이유는 무엇인가요?",
    answer:
      "세금 계산식은 같습니다. 이 계산기는 국민연금과 건강보험을 지급월에 더 떼지 않는 것을 기본으로 하고, 성과급 세후 실수령액 계산기는 늘어나는 보험료까지 뺍니다. 반영 방식을 즉시 반영 추정으로 바꾸고 연도를 맞추면 같은 기준이 됩니다.",
  },
];

export interface RelatedLink {
  href: string;
  label: string;
}

export const HBC_RELATED_LINKS: RelatedLink[] = [
  { href: "/tools/bonus-after-tax-calculator/", label: "성과급 세후 실수령액 계산기" },
  { href: "/tools/salary/", label: "연봉 실수령액 계산기" },
  { href: "/tools/hometown-trip-cost-calculator/", label: "귀성길 교통수단 비교 계산기" },
];

export const HBC_SEO_CONTENT = {
  introTitle: "명절 상여금에서 세금은 얼마나 빠지나요?",
  intro: [
    `2027년 설은 2월 7일 일요일이고, 연휴는 대체공휴일을 포함해 2월 6일부터 9일까지입니다. 설 상여금은 보통 연휴 전에 지급되므로 2027년 소득으로 잡힙니다. ${exampleText}이 남습니다. 1인 가구에 다른 공제가 없다고 본 추정값입니다.`,
    "상여금에 고정 세율이 있는 것은 아닙니다. 이 계산기는 연봉만 받을 때의 연간 세금과 상여금까지 받을 때의 연간 세금을 각각 구해 그 차이를 상여금 몫으로 봅니다. 연봉이 높아 더 높은 세율 구간에 들어가면 같은 상여금이라도 남는 돈이 줄어듭니다. 부양가족이나 신용카드, 월세 공제가 있으면 실제 세금은 이보다 적을 수 있습니다.",
    "급여명세서의 금액은 계산 결과와 다를 수 있습니다. 회사는 상여금을 지급 대상 기간의 개월 수로 나눠 월급에 더하고, 그 금액에 간이세액표를 적용한 뒤 다시 개월 수를 곱해 세금을 뗍니다. 대상 기간이 없는 설 상여를 2월에 받으면 기간은 1월과 2월 두 달입니다. 많이 뗀 세금은 다음 해 연말정산에서 돌려받습니다.",
    "보험료는 종류마다 다르게 움직입니다. 고용보험은 받은 금액의 1.0%(2027년)를 바로 떼지만, 국민연금은 신고된 기준소득월액으로 매달 부과되어 지급월에 바로 늘지 않는 경우가 많습니다. 건강보험은 회사에 따라 지급월에 떼거나 다음 해 4월에 정산합니다. 그래서 세금만 뺀 금액, 고용보험까지 뺀 금액, 모든 보험료를 뺀 금액을 나눠 보여 줍니다.",
  ],
  criteria: [
    "소득세는 상여금 때문에 늘어나는 연간 세금을 계산한 추정치입니다. 1인 가구, 월 식대 20만 원 비과세, 기본공제와 사회보험료 공제만 넣었습니다.",
    "국민연금·건강보험·장기요양보험은 기본값을 반영 안 함으로 두며, \"즉시 반영 추정\"으로 바꾸면 상여금만큼 늘어나는 보험료를 계산합니다. 월급이 국민연금 상한(월 659만 원, 2027년 6월까지)을 넘으면 국민연금은 늘지 않습니다.",
    "2027년 근로자 부담은 국민연금 5%, 건강보험 3.595%, 장기요양은 건강보험료의 13.90%입니다. 고용보험은 2027년 1월 1일 시행 예정인 1.0%로 계산합니다.",
  ],
};

export const HBC_SOURCES = [
  { label: "국가법령정보센터: 소득세법 시행령 제195조(상여 원천징수)", url: "https://law.go.kr/LSW/lsLinkCommonInfo.do?lspttninfSeq=126794" },
  { label: "대법원 2024두34122: 복지포인트는 근로소득", url: "https://www.law.go.kr/LSW//precInfoP.do?precSeq=599691" },
  { label: "고용노동부: 통상임금 개정 지침", url: "https://www.moel.go.kr/local/tongyeong/news/notice/noticeView.do?bbs_seq=20250200626" },
  { label: "쿠키뉴스: 중소기업중앙회 2026년 설 자금 수요조사", url: "https://www.kukinews.com/article/view/kuk202602100060" },
];
