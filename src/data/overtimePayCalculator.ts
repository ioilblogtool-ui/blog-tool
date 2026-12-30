export type JobType = 'office' | 'production' | 'shift' | 'it' | 'medical' | 'other';
export type CompanySize = 'under5' | 'under30' | 'over30';

export interface OvertimePreset {
  id: string;
  label: string;
  jobType: JobType;
  basePay: number;
  scheduledHours: number;
  overtimeHours: number;
  nightHours: number;
  holidayHoursUnder8: number;
  holidayHoursOver8: number;
  companySize: CompanySize;
  isPopalImgeum: boolean;
  popalAmount: number;
}

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  office:     '사무직',
  production: '생산직',
  shift:      '교대근무',
  it:         'IT 개발직',
  medical:    '의료·간호',
  other:      '기타',
};

export const OPC_PRESETS: OvertimePreset[] = [
  {
    id: 'preset-it',
    label: 'IT 개발직 야근',
    jobType: 'it',
    basePay: 4000000,
    scheduledHours: 209,
    overtimeHours: 20,
    nightHours: 0,
    holidayHoursUnder8: 0,
    holidayHoursOver8: 0,
    companySize: 'over30',
    isPopalImgeum: false,
    popalAmount: 0,
  },
  {
    id: 'preset-nurse',
    label: '간호사 교대',
    jobType: 'medical',
    basePay: 3400000,
    scheduledHours: 209,
    overtimeHours: 15,
    nightHours: 30,
    holidayHoursUnder8: 8,
    holidayHoursOver8: 8,
    companySize: 'over30',
    isPopalImgeum: false,
    popalAmount: 0,
  },
  {
    id: 'preset-factory',
    label: '생산직 야간교대',
    jobType: 'production',
    basePay: 2800000,
    scheduledHours: 209,
    overtimeHours: 10,
    nightHours: 40,
    holidayHoursUnder8: 8,
    holidayHoursOver8: 0,
    companySize: 'over30',
    isPopalImgeum: false,
    popalAmount: 0,
  },
  {
    id: 'preset-office',
    label: '사무직 월말 마감',
    jobType: 'office',
    basePay: 3200000,
    scheduledHours: 209,
    overtimeHours: 30,
    nightHours: 0,
    holidayHoursUnder8: 8,
    holidayHoursOver8: 0,
    companySize: 'over30',
    isPopalImgeum: false,
    popalAmount: 0,
  },
];

export const OPC_FAQ = [
  {
    question: '통상임금에 식대·교통비도 포함되나요?',
    answer: '일한 대가로 정기적이고 일률적으로 받는 돈이면 들어갑니다. 모든 직원이 매달 같은 금액으로 받는 식대나 교통비가 대표적입니다. 영수증만큼 돌려받는 출장비처럼 실제 쓴 돈을 보전하는 금액은 빼고 계산하세요.',
  },
  {
    question: '재직자에게만 주는 상여금도 통상임금인가요?',
    answer: '네, 정기상여금이라면 들어갑니다. 대법원이 2024년 12월 19일 통상임금 조건에서 고정성을 뺐기 때문에, 재직 조건이나 근무일수 조건이 있다는 이유만으로 제외할 수 없습니다. 이 기준은 판결일 이후의 통상임금부터 적용합니다.',
  },
  {
    question: '포괄임금제이면 야근수당을 추가로 받을 수 없나요?',
    answer: '받을 수 있습니다. 실제로 일한 시간의 법정 수당이 미리 정한 수당보다 많으면 회사가 차액을 줘야 합니다. 고용노동부도 2026년 4월 9일부터 적용한 지침에서 차액을 주지 않으면 임금체불로 다루도록 했습니다. 포괄임금제 칸을 켜면 차액을 바로 볼 수 있습니다.',
  },
  {
    question: '야간근로와 연장근로가 중복되면 어떻게 계산하나요?',
    answer: '야간근로(22:00~06:00)와 연장근로는 중복 적용이 가능합니다. 예를 들어 야간 시간대에 연장근로를 한 경우 연장 가산(+50%)과 야간 가산(+50%)이 모두 적용되어 통상임금의 2.0배를 받을 수 있습니다. 이 계산기에서는 연장과 야간을 각각 입력하면 중복 가산을 자동으로 합산합니다.',
  },
  {
    question: '기본급 300만 원에 야근 20시간이면 수당이 얼마인가요?',
    answer: '월 소정근로시간 209시간 기준 시간당 통상임금은 약 14,354원이고, 연장근로 20시간에 1.5배를 적용하면 세전 약 43만 원입니다. 기본급 300만 원에 이 수당이 매달 더해진다고 보면 늘어나는 소득세·4대보험을 빼고 세후 약 33만 원(약 77%)이 실제로 늘어납니다.',
  },
  {
    question: '5인 미만 사업장은 야근수당이 없나요?',
    answer: '5인 미만 사업장에는 근로기준법 제56조(연장·야간·휴일근로 가산)가 적용되지 않습니다. 그래서 연장·휴일 근무는 일한 시간만큼의 임금(×1.0)만, 밤 10시~오전 6시 야간근로도 가산(+50%) 없이 시간당 임금만 받습니다. 다만 근로계약서·취업규칙에 가산 지급을 정해 두었다면 그 기준을 따릅니다.',
  },
  {
    question: '주 52시간을 초과하면 어떤 처벌이 있나요?',
    answer: '근로기준법 위반으로 사업주는 2년 이하의 징역 또는 2,000만 원 이하의 벌금 처벌을 받을 수 있습니다. 30인 미만 사업장의 계도기간도 2024년 말에 끝났습니다. 5인 미만 사업장에는 이 한도가 적용되지 않습니다.',
  },
  {
    question: '수당 미지급 시 소멸시효가 있나요?',
    answer: '임금 청구권의 소멸시효는 3년입니다. 퇴직 후에도 3년 이내라면 미지급 수당을 청구할 수 있습니다. 고용노동부 노동포털에서 임금체불 진정을 무료로 낼 수 있습니다. 출퇴근 기록과 급여명세서를 미리 모아 두세요.',
  },
  {
    question: '교대근무에서 야간 수당은 어떻게 계산하나요?',
    answer: '교대근무에서 오후 10시~오전 6시 사이에 해당하는 시간만큼 야간 가산(+50%)이 적용됩니다. 예를 들어 밤 10시~오전 6시 8시간 교대 근무라면 전체 8시간에 야간 가산이 붙습니다. 이 계산기에서 야간근로 시간 입력란에 실제 22:00~06:00 사이 근무 시간을 입력하세요.',
  },
  {
    question: '월 소정근로시간 209시간이 아닌 경우도 있나요?',
    answer: '네. 209시간은 주 40시간 기준 일반적인 경우이며, 단시간 근로자·격주 근무제 등은 소정근로시간이 다를 수 있습니다. 근로계약서에 명시된 소정근로시간을 직접 입력하면 더 정확한 통상임금을 산출할 수 있습니다.',
  },
];

export const OPC_INTRO = [
  '야근수당은 시간당 통상임금에 근로시간과 가산율을 곱해 계산합니다. 통상임금에는 기본급뿐 아니라 매달 같은 금액으로 받는 고정수당과 정기상여도 들어갑니다. 급여명세서의 수당이 기본급만으로 계산됐다면 실제보다 적을 수 있습니다.',
  '기본급 300만 원만 넣으면 시간당 통상임금은 14,354원이고, 20시간 연장근로 수당은 세전 약 43만 원입니다. 매달 고정수당 20만 원과 연 600만 원의 정기상여까지 더하면 시간당 17,703원, 수당은 약 53만 원으로 10만 원 늘어납니다.',
  '2024년 12월 19일 대법원 판결로 기준이 바뀌었습니다. 예전에는 지급일에 재직 중인 사람에게만 주는 상여를 통상임금에서 빼는 회사가 많았습니다. 지금은 재직 조건이나 근무일수 조건이 있다는 이유만으로 뺄 수 없습니다.',
  '연장근로는 1.5배, 휴일근로는 하루 8시간까지 1.5배, 8시간을 넘긴 시간은 2배입니다. 밤 10시부터 오전 6시까지 일한 시간에는 0.5배를 더합니다. 밤 10시 이후 연장근로라면 합쳐서 2배입니다. 5인 미만 사업장에는 이 가산이 없습니다.',
  '포괄임금 계약이라도 실제 법정 수당이 약속한 수당보다 많으면 차액을 받아야 합니다. 급여명세서에 적힌 연장·야간·휴일 수당을 더해 포괄임금 칸에 넣어 보세요. 차액이 나온다면 출퇴근 기록을 모아 회사에 먼저 확인을 요청하고, 해결되지 않으면 노동포털에 진정할 수 있습니다.',
  '세후 금액은 매달 같은 수당을 받는 1인 가구로 가정한 추정값입니다. 부양가족과 다른 공제에 따라 실제 입금액은 달라집니다.',
];

export const OPC_CRITERIA = [
  '시간당 통상임금 = (기본급 + 매달 고정수당 + 연간 정기상여 ÷ 12) ÷ 월 소정근로시간',
  '주 40시간, 유급 주휴일이 하루인 경우 월 소정근로시간은 209시간입니다.',
  '연장 1.5배, 휴일 8시간 이내 1.5배, 휴일 8시간 초과 2배, 야간 0.5배 추가입니다. 5인 미만 사업장은 가산을 빼고 계산합니다.',
  '어떤 수당이 통상임금인지는 이름이 아니라 지급 조건으로 판단하므로, 다툼이 있으면 고용노동부나 노무사에게 확인하세요.',
];

export const OPC_ORDINARY_WAGE_ITEMS = [
  { item: '기본급', included: '포함', reason: '정해진 근로시간에 대한 대가' },
  { item: '직책·자격·근속수당', included: '포함', reason: '조건에 맞는 직원 모두에게 정기적으로 지급' },
  { item: '모두 같은 금액으로 받는 식대·교통비', included: '포함', reason: '정기적이고 일률적으로 지급' },
  { item: '정기상여금', included: '포함', reason: '재직·근무일수 조건이 있어도 포함' },
  { item: '명절상여·휴가비', included: '조건부 포함', reason: '일한 대가로 정기적·일률적으로 준다면 포함' },
  { item: '부양가족 수에 따라 다른 가족수당', included: '제외', reason: '근로와 관계없는 조건으로 금액이 결정' },
  { item: '실적을 평가해 주는 성과급', included: '제외', reason: '실적과 무관하게 보장된 최소 금액만 포함' },
  { item: '경영성과급·격려금', included: '제외', reason: '회사 실적이나 재량에 따라 일시적으로 지급' },
];

/** 고용노동부 노동포털 (임금체불 진정) */
export const OPC_REPORT_LINK = 'https://labor.moel.go.kr/';

export const OPC_SOURCES = [
  { href: 'https://www.law.go.kr/법령/근로기준법/제56조', label: '근로기준법 제56조 연장·야간·휴일 근로 (국가법령정보센터)' },
  { href: 'https://www.moel.go.kr/local/tongyeong/news/notice/noticeView.do?bbs_seq=20250200626', label: '통상임금 노사지도 지침, 2025년 2월 (고용노동부)' },
  { href: OPC_REPORT_LINK, label: '임금체불 진정 신청 (고용노동부 노동포털)' },
];

export const OPC_RELATED_LINKS = [
  { href: '/reports/overtime-pay-by-job-2026/', label: '직종별 야근·수당 실태 완전 비교' },
  { href: '/tools/salary/', label: '연봉 실수령액 계산기' },
  { href: '/tools/retirement/', label: '퇴직금 계산기 (통상임금 연계)' },
  { href: '/tools/parental-leave-short-work-calculator/', label: '육아기 단축근무 급여 계산기' },
];
