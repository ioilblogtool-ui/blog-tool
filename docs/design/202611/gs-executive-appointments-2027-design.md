# GS 임원인사 2027 상세설계

기획 원문은 [GS 임원인사 2027 기획서](../../plan/202611/gs-executive-appointments-2027.md)다. 초기 자료 확인일은 2026-11-26 한국시간이다. 2026년 11월 25일 발표된 2027년도 정기 임원인사를 다룬다.

## 1. 구현 구조

| 경로 | 책임 |
|---|---|
| `src/data/gsExecutiveAppointments2027.ts` | 발표 수치, 법인별 인사, 대표 내정·선임 상태, 출처, FAQ, 메타데이터 |
| `src/pages/reports/gs-executive-appointments-2027.astro` | 데이터 검증, 정적 화면 렌더링, canonical·구조화 데이터 |
| `src/styles/scss/pages/_gs-executive-appointments-2027.scss` | 비교표·카드·막대 차트의 페이지 전용 스타일 |
| `public/og/reports/gs-executive-appointments-2027.png` | 공유 이미지에 “40명 규모 인사”와 발전사 4곳 대표 내정 표시 |
| `src/data/majorGroupsExecutiveAppointments2027.ts` | 허브의 GS 상세 링크와 출처 갱신 |

공개 경로는 `/reports/gs-executive-appointments-2027/`, 분류는 `salary`다. 기존 허브의 `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent`를 재사용한다. 요약, 표, FAQ와 출처는 빌드 시 HTML로 제공한다.

## 2. 데이터 계약

```ts
type Source = {
  id: string;
  title: string;
  url: string;
  publisher: string;
  kind: "official" | "reference";
  publishedAt?: string;
  checkedAt: string;
};

type AppointmentKind = "promotion" | "ceoAppointment" |
  "newManagingDirector" | "externalHire";

type Appointment = {
  id: string;
  announcementId: string;
  legalEntityId: string;
  person: string;
  kind: AppointmentKind;
  rank?: "president" | "vicePresident" | "executiveDirector" | "managingDirector";
  previousRole?: string;
  role?: string;
  status: "reported" | "nominated" | "confirmed";
  effectiveAt?: string;
  sourceIds: string[];
};

type Count = { value: number; scope: string; sourceId: string };
type Announcement = {
  id: string;
  season: 2027;
  publishedAt: string;
  sourceIds: string[];
  total: Count;
  presidentPromotions: Count;
  ceoAppointments: Count;
  vicePresidentPromotions: Count;
  executiveDirectorPromotions: Count;
  newManagingDirectors: Count;
};
```

법인 ID와 발표 ID를 기준으로 명단을 참조한다. 인사 발표, 이사회 절차, 효력일을 각각 보존한다. 유임은 공식 확인 근거가 있는 법인에만 입력한다. 대표이사가 직급 승진한 경우 직급 이벤트와 대표이사 현황을 별도로 기록한다. 출처가 보도에만 있는 행은 `reference`로 표시한다.

### 초기 집계와 비교

| 지표 | 값 | 화면 처리 |
|---|---:|---|
| 전체 발표 규모 | 40명 | 승진, 대표 인사, 신규 상무를 포함한 발표 규모 |
| 사장·부사장·전무 승진 | 2명·6명·4명 | 직급 승진 항목 |
| 대표이사 인사 | 4명 | 초기 상태는 내정. 법인별 공식 자료 확인 후 확정 표시 |
| 신규 상무 | 24명 | 2027년도 그룹 발표치 |
| 직전 신규 상무 | 18명 | 비교 출처가 보도한 직전 기준. 발행 전 포함 범위 확인 |
| 신규 상무 중 40대 | 8명 | 분모는 2027년도 발표치 24명 |

직전 대비 차이는 `24 - 18`, 증가율은 `(24 - 18) / 18 × 100`이다. 40대 비율은 `8 / 24 × 100`이다. 두 비율은 모두 33.3%이므로 **전년 대비 증가율**과 **신규 상무 중 비중**을 각각 표시한다. 소수 첫째 자리 반올림과 **공개 자료 기반 계산** 표시는 두 지표에 공통 적용한다. 직전 비교 범위가 다르다고 확인되면 증감 카드와 FAQ 답변을 수정한다. [연합뉴스 인사 보도](https://www.yna.co.kr/amp/view/AKR20261125096600003) · [EBN 비교 보도](https://www.ebn.co.kr/news/articleView.html?idxno=1732962)

공개 명단 재집계 23명은 ㈜GS 1명, GS칼텍스 5명, GS리테일 4명, 파르나스호텔·GS EPS·GS글로벌 각 1명, GS건설 10명으로 구성된다. 그룹 발표치 24명과 별도 데이터로 관리한다. GS리테일 외부 영입 1명의 포함 여부는 확인 상태로 기록한다. 법인별 표에는 공개 명단 기준이라는 범위를 붙이고, 전체 법인 순위 차트는 차이가 해소될 때까지 숨긴다. 공개 명단에 없는 인원은 미확인으로 표시한다. [서울경제TV 공개 명단](https://sentv.co.kr/article/view/sentv202611250146)

### 초기 리더십과 사업 범위

| 법인 | 인물과 상태 |
|---|---|
| GS리테일 | 허서홍 기존 대표의 사장 승진. 강윤석·허치홍 부사장, 박우현 전무 인사를 함께 표시 |
| ㈜GS | 이태형 CFO 겸 PM팀장 사장 승진. 재무 건전성과 포트폴리오·신사업 지원 과제를 설명 |
| 인천종합에너지 | 김진학 대표 내정 |
| GS동해전력 | 허창익 대표 내정 |
| GS반월열병합발전 | 여승섭 대표 내정 |
| GS구미열병합발전 | 이종진 대표 내정 |
| GS칼텍스 | 허주홍·김영주 부사장 승진. C&L과 공개 명단상 신규 상무 5명 |
| GS건설 | 성낙현 부사장 승진과 공개 명단상 신규 상무 10명 |

법인 발표를 확보할 때까지 에너지·발전 네 곳의 상태는 내정으로 렌더링한다. 2026년 11월 11일 GS·포스코 AI 데이터센터 협약은 별도 사업 배경으로 표시한다. 유통·업무의 AX와 데이터센터 인프라 사업을 각 섹션에서 설명하며 개별 승진과의 인과관계는 추정하지 않는다. [연합뉴스 인사 보도](https://www.yna.co.kr/amp/view/AKR20261125096600003) · [GS 공식 사업 발표](https://www.gs.co.kr/ko/news/view?bbsSq=930)

## 3. 화면과 접근성

| 섹션 ID | 출력과 행동 |
|---|---|
| `summary` | 40명 규모, 사장 승진 2명, 발전사 4곳 대표 내정, 신규 상무 24명과 자료 확인일 |
| `appointment-breakdown` | 다섯 인사 유형의 인원. 대표 내정은 직급 승진과 다른 범주로 표시 |
| `presidents` | 허서홍·이태형 카드에 기존 역할, 사장 승진, 성과·사업 과제 표시 |
| `leadership` | 발전사 대표 내정 비교표와 주요 계열사 대표 유임 맥락. 선임 상태와 효력일 표시 |
| `new-executives` | 18→24 가로 막대와 +6명·33.3%, 별도 카드에 24명 중 40대 8명 |
| `companies` | GS리테일·GS칼텍스·GS건설을 먼저 보여주고 나머지 공개 명단은 법인별 펼침으로 제공 |
| `energy-ai` | 전력시장과 발전설비 운영, 유통 AX와 데이터센터 협약, 근거가 있는 해석 |
| `faq`, `sources` | 발표 규모·집계 범위·내정 상태를 본문 데이터와 함께 갱신 |

막대에는 텍스트 수치와 단위를 제공한다. 표에 caption과 행·열 헤더를 지정한다. 모바일에서는 법인·인물·상태를 먼저 배치하고 세부 출처와 효력일은 기본 HTML 펼침 또는 표 컨테이너의 가로 스크롤로 제공한다. 색상 외에 텍스트로 확인 상태를 표시한다.

## 4. 등록과 연결

- `BaseLayout`에는 제목·설명·절대 canonical·OG 이미지와 기존 허브 방식의 `Article` 구조화 데이터를 전달한다.
- `src/data/reports.ts`, 홈과 리포트 목록의 `reportMetaBySlug`, `src/styles/app.scss`, `public/sitemap.xml`에 신규 상세 경로를 등록한다.
- 상세 상·하단에서 `/reports/major-groups-executive-appointments-2027/#group-gs`로 연결한다. 공개 경로와 함께 허브의 `gs` 항목에 `detailPath`를 설정한다. 공식 원문을 확인하면 허브와 상세의 근거·발표 상태를 함께 갱신한다.
- GS칼텍스에는 `/tools/oil-refinery-bonus-comparison/`, GS건설에는 `/reports/construction-salary-bonus-comparison-2026/`, 데이터센터에는 `/reports/ai-datacenter-infra-beneficiaries-2026/`, 직장인 관련에는 `/reports/large-company-salary-growth-by-years-2026/`를 연결한다.

## 5. 검증과 발행 기준

- 빌드에서 중복 ID와 출처·법인 참조, 음수·비정수 인원을 검증한다. 발표 구성 2+4+6+4+24=40과 명단 집계 23을 각각 검사한다.
- 본문·FAQ·OG에서 40명의 의미, 대표 내정 4곳, 18→24 증가율, 신규 상무 24명 중 40대 8명이 일치하는지 확인한다.
- 그룹 보도자료, 계열사 이사회·공시, 외부 영입 포함 여부와 후속 조직개편을 발행 전 대조한다.
- 360px 모바일과 데스크톱에서 표·막대·펼침·키보드 탐색을 확인하고, 양방향 허브 링크와 목록·사이트맵·canonical·OG를 검증한다.
- 구현 후 `npm run check:all`과 `npm run build`를 실행하고 결과를 기록한다.
