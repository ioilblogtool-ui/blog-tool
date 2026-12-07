export const CALENDAR_META = {
  slug: 'government-benefit-calendar-2027',
  title: '2027 정부 지원금 신청 캘린더',
  description: '2027 정부 지원금 신청 기간과 접수처를 대상별로 확인하세요. 생계·주거급여, 출산·육아 지원, 청년내일저축계좌, 근로장려금, 기초연금을 정리했습니다.',
  checkedAt: '2026-12-06',
};

export const AUDIENCES = {
  youth: '청년', workers: '직장인', family: '출산·육아', lowIncome: '저소득층', seniors: '어르신',
};

const SOURCES = {
  budget: {
    title: '보건복지부 2027년 확정 예산',
    href: 'https://m.korea.kr/briefing/pressReleaseView.do?newsId=156792116',
  },
  livelihood: {
    title: '복지로 생계급여 안내',
    href: 'https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoReldBizId=WII00000141',
  },
  housing: {
    title: '복지로 주거급여 안내',
    href: 'https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00003201',
  },
  criteria: {
    title: '보건복지부 2027년 기준 중위소득·급여별 선정기준',
    href: 'https://m.korea.kr/briefing/pressReleaseView.do?newsId=156772464',
  },
  nts: {
    title: '국세청 장려금 신청기간 및 방법',
    href: 'https://kids.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=238977&mi=40397',
  },
  pension: {
    title: '국민연금공단 기초연금 신청 안내',
    href: 'https://www.nps.or.kr/pbcpgdnc/mainbiz/getOHAG0059M0.do',
  },
};

type Link = { label: string; href: string };
type Schedule = { label: string; channel: string; application?: Link } & (
  | { kind: 'rolling' | 'pending'; start?: never; end?: never }
  | { kind: 'period'; start: string; end: string }
);
type Benefit = {
  id: string;
  title: string;
  audiences: (keyof typeof AUDIENCES)[];
  summary: string;
  implementation?: string;
  schedules: Schedule[];
  sources: (keyof typeof SOURCES)[];
  related?: Link[];
};

const incomeTool = { label: '기준 중위소득·급여 자격 계산', href: '/tools/welfare-benefit-eligibility/' };
const birthReport = { label: '2027 출산지원금 개편 비교', href: '/reports/childbirth-benefits-changes-2027/' };
const birthTools = [birthReport, { label: '출산지원금 계산기', href: '/tools/birth-support-money/' }];
const bokjiroApplication = { label: '복지로 열기', href: 'https://www.bokjiro.go.kr/ssis-tbu/' };

export const BENEFITS: Benefit[] = [
  {
    id: 'livelihood', title: '생계급여', audiences: ['lowIncome', 'youth'],
    summary: '소득인정액과 가구 요건을 기준으로 확인합니다. 부모와 따로 사는 일부 20대 청년의 분리 지급은 2027년 예산에 반영됐으며, 세부 적용 요건은 공식 안내를 확인하세요.',
    schedules: [{ kind: 'rolling', label: '생계급여 신청', channel: '주소지 읍·면·동 행정복지센터 방문' }],
    sources: ['livelihood', 'criteria', 'budget'],
    related: [incomeTool, { label: '생계급여 소득인정액 계산 · 2026년 기준', href: '/tools/livelihood-benefit-income-recognition/' }],
  },
  {
    id: 'housing', title: '주거급여', audiences: ['lowIncome'],
    summary: '가구의 소득인정액과 임차·자가 여부에 따라 지원 내용을 확인할 수 있습니다.',
    schedules: [{ kind: 'rolling', label: '주거급여 신청', channel: '복지로 로그인 → 서비스 신청 → 복지급여 신청, 또는 주소지 읍·면·동 행정복지센터', application: bokjiroApplication }],
    sources: ['housing', 'criteria'],
    related: [incomeTool, { label: '주거급여 계산 · 2026·2027년 기준', href: '/tools/housing-benefit-income-recognition/' }],
  },
  {
    id: 'pension', title: '기초연금', audiences: ['seniors'],
    summary: '만 65세부터 신청할 수 있습니다. 생일이 속한 달의 한 달 전 첫날부터 사전 신청이 가능합니다. 2027년 선정기준액은 해당 연도 안내를 확인하세요.',
    schedules: [{ kind: 'rolling', label: '기초연금 신청', channel: '복지로 로그인 → 서비스 신청 → 복지급여 신청, 또는 읍·면·동 행정복지센터·국민연금공단 지사', application: bokjiroApplication }],
    sources: ['pension'],
    related: [{ label: '기초연금 자격 계산 · 2026년 기준', href: '/tools/basic-pension-eligibility-calculator/' }],
  },
  {
    id: 'work-incentive', title: '근로·자녀장려금', audiences: ['workers', 'lowIncome'],
    summary: '근로소득만 있는 경우 근로장려금 정기 또는 반기 신청을 선택할 수 있습니다. 사업·종교인 소득이 있는 경우 국세청 정기 신청 안내를 확인하세요.',
    schedules: [
      { kind: 'period', label: '근로장려금 반기 · 2026년 하반기 근로소득분', start: '2027-03-01', end: '2027-03-15', channel: '국세청 홈택스', application: { label: '홈택스 신청', href: 'https://www.hometax.go.kr/' } },
      { kind: 'pending', label: '근로·자녀장려금 정기 · 2026년 귀속', channel: '국세청 정기 신청 안내 확인' },
    ],
    sources: ['nts'],
    related: [{ label: '근로장려금 예상액 계산 · 2026년 기준', href: '/tools/work-incentive-calculator/' }],
  },
  {
    id: 'welcome-grant', title: '아이맞이지원금', audiences: ['family'],
    summary: '2027년 1~6월 출생아 소급 지원이 확정 예산에 반영됐습니다. 지급 기준과 별도 신청 여부는 후속 시행 안내에서 확인하세요.',
    implementation: '2027년 7월 개편 예정',
    schedules: [{ kind: 'pending', label: '개편 급여 접수', channel: '공식 시행 안내 확인 중' }],
    sources: ['budget'],
    related: birthTools,
  },
  {
    id: 'basic-child-allowance', title: '아동기본수당', audiences: ['family'],
    summary: '2027년 1~6월 출생아 소급 지원이 확정 예산에 반영됐습니다. 적용 대상별 지급일과 신청 절차는 시행 안내를 확인하세요.',
    implementation: '2027년 7월 개편 예정',
    schedules: [{ kind: 'pending', label: '개편 급여 접수', channel: '공식 시행 안내 확인 중' }],
    sources: ['budget'],
    related: birthTools,
  },
  {
    id: 'youth-savings', title: '청년내일저축계좌', audiences: ['youth', 'lowIncome'],
    summary: '2027년 확정 예산의 신규 지원 규모는 3만 5천 명입니다. 모집 기간과 소득·연령 요건은 2027년 모집 공고를 기준으로 확인하세요.',
    schedules: [{ kind: 'pending', label: '2027년 신규 가입 모집', channel: '보건복지부·복지로 모집 공고 확인 중' }],
    sources: ['budget'],
  },
];

export function calendarSources(benefit: Benefit) {
  return benefit.sources.map(id => SOURCES[id]);
}
