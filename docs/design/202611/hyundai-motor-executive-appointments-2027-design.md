# 현대차그룹 임원인사 2027 상세설계

기획 원문은 [현대차그룹 임원인사 2027 기획서](../../plan/202611/hyundai-motor-executive-appointments-2027.md)다. 초기 조사 기준일은 2026-11-26 한국시간이다. **2027**은 허브와 일치하는 인사 시즌이고, 첫 발표일은 **2026-11-26**이다.

## 1. 구현 구조

| 경로 | 책임 |
|---|---|
| `src/data/hyundaiMotorExecutiveAppointments2027.ts` | 법인, 출처, 발표, 보직, 확인 상태, 기술 배경, FAQ 및 메타데이터 |
| `src/pages/reports/hyundai-motor-executive-appointments-2027.astro` | 데이터 검증·정적 렌더링·구조화 데이터 |
| `src/styles/scss/pages/_hyundai-motor-executive-appointments-2027.scss` | 상세 페이지에 한정된 표·카드·반응형 스타일 |
| `public/og/reports/hyundai-motor-executive-appointments-2027.png` | 현대차그룹 임원인사와 계열사 대표 인사 4곳을 표시하는 공유 이미지 |
| `src/data/majorGroupsExecutiveAppointments2027.ts` | 현대자동차그룹 항목의 상세 경로와 발표 근거 연결 |

공개 경로는 `/reports/hyundai-motor-executive-appointments-2027/`, 리포트 분류는 `salary`다. 기존 허브의 `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent`를 재사용한다. 주요 정보는 빌드 시 HTML로 렌더링한다.

## 2. 데이터 계약

법인 ID는 이름과 별도로 고정한다. 현대자동차그룹 발표는 그룹 범위와 실제 대상 법인 ID를 갖는다. 동일 발표의 인물과 법인별 확인 상태는 발표 ID를 참조한다.

```ts
type Source = {
  id: string;
  publisher: string;
  title: string;
  url: string;
  kind: "official" | "reference";
  publishedAt?: string;
  checkedAt: string;
};

type Announcement = {
  id: string;
  season: 2027;
  publishedAt: string;
  originalTitle?: string;
  kind: "leadership" | "officers" | "organization";
  entityIds: string[];
  sourceIds: string[];
};

type Appointment = {
  id: string;
  announcementId: string;
  person: string;
  entityId: string;
  previousEntityId: string;
  previousRole: string;
  newRole: string;
  kind: "representativeDirector" | "operatingRole";
  promotion?: string;
  stage: "reported" | "officiallyAnnounced" | "confirmed";
  effectiveAt?: string;
  tasks: string[];
  sourceIds: string[];
};

type CoverageState =
  | { state: "reported"; announcementId: string }
  | { state: "announced"; announcementIds: string[] }
  | { state: "scheduled"; dateLabel: string; sourceId: string }
  | { state: "unverified" };
```

확인 상태는 법인·발표 유형 단위로 저장하고 확인일을 함께 기록한다. `reported`는 보도로 확인한 단계, `officiallyAnnounced`는 그룹·법인 공식 발표 확인, `confirmed`는 법인 공식 자료에서 선임 또는 보임 확정을 확인한 단계다. 효력일이 공개된 경우에만 `effectiveAt`을 채운다. 대표이사 현황은 인사 이벤트와 별도 데이터로 관리한다. 보직의 발표와 실제 취임을 구분하고, 명단 미등재만으로 유임을 판정하지 않는다.

### 초기 보직과 집계

| 법인 | 인물·발표 보직 | 이전 보직 | 유형 및 과제 |
|---|---|---|---|
| 현대모비스 | 백철승 대표이사 사장 | 현대트랜시스 대표이사 부사장 | 대표 인사 및 사장 승진 보임 · 수익성·전동화·전장 |
| 현대트랜시스 | 박찬영 대표이사 부사장 | 현대자동차 구매본부장 | 대표 인사 · 전동화 조달·현지화·공급망 |
| 현대엔지니어링 | 나태준 대표이사 부사장 | 현대엔지니어링 건축사업본부장 | 대표 인사 · 산업시설 건설·프로젝트 위험 관리 |
| 현대케피코 | 유지한 대표이사 부사장 | 현대자동차 SDV플랫폼담당 | 대표 인사 · 차량 제어·전동화·SDV |
| 현대자동차 | 오준동 국내생산담당 겸 최고안전보건책임자(CSO) | 현대케피코 대표이사 부사장 | 운영 보직 · 유연생산·제조 데이터·품질·안전 |

요약의 **4곳**은 11월 26일 발표에서 대표이사 인사가 공개된 고유 법인 수다. 같은 법인의 중복 기록은 한 번만 센다. 오준동은 새 보직 유형을 기준으로 집계한다. 초기 단계는 보도 확인이며, 정식 선임 여부와 효력일은 법인 공시 또는 공식 자료 확보 후 갱신한다. [연합뉴스 발표 보도](https://www.yna.co.kr/view/AKR20261126062800003) · [인물과 과제 보도](https://www.yna.co.kr/amp/view/AKR20261126062851003)

### 후속 발표 및 출처

- 12월 중순 후속 정기 임원인사는 11월 보도에서 전달한 예정 설명으로 표시한다. 정확한 일자를 추정하지 않고 그룹 또는 법인의 공식 일정 확인 뒤 상태를 갱신한다.
- 현대차·기아 대표 현황은 IR·공시에서 확인하고, 정기 임원인사와 조직개편 상태는 각각 기록한다. 현대오토에버 류석문 대표 정보는 현황에 표시한다. 모비스·42dot 및 추가 계열사는 관련 공식 발표 확보 시 반영한다. [현대오토에버 이사회](https://www.hyundai-autoever.com/kor/ir/management-information/board-of-directors/contents.do?cntnSeq=185)
- 기획 단계에 본문을 확인하지 못한 글로벌 발표 링크는 발행 전 재확인 대상으로 둔다. 확인 가능한 국문 그룹 발표나 법인 공시를 우선 확보하고 후속 확인일을 기록한다. [허브에 등록된 글로벌 발표 링크](https://www.hyundai.com/worldwide/en/newsroom/detail/0000001310)
- AI·로보틱스, 약 9조 원 새만금 AI 밸리 투자, 현대오토에버의 GPU 서비스 SPC 참여는 사업 배경 데이터로 관리한다. 인사 사유와 별개의 출처를 표시한다. [현대차그룹 새만금 사업 발표](https://www.hyundaimotorgroup.com/ko/news/hyundai-motor-group-ai-data-center-saemangeum-investment)

## 3. 화면과 접근성

| 섹션 ID | 출력과 동작 |
|---|---|
| `summary` | 발표일, 계열사 대표 인사 4곳, 현대차 국내생산·안전 보직, 후속 인사 상태와 마지막 확인일 |
| `ceo-comparison` | 네 법인의 대표 인사를 비교. 법인·인물·과제 중심으로 표시하고 이전 보직·선임 상태·효력일·근거를 함께 제공 |
| `business-priorities` | 모비스 전장·전동화, 케피코 SDV·차량 제어, 트랜시스 공급망·원가, 엔지니어링 첨단산업 건설을 법인별 카드나 과제 표로 제공 |
| `manufacturing-safety` | 오준동의 국내생산·CSO 보직과 생산·품질·안전 과제 |
| `ai-strategy` | AI·로보틱스 사업 배경과 공식 출처 |
| `follow-up` | 법인별 정기 임원인사·조직개편 확인 상태와 정정·추가 발표 이력 |
| `faq`, `sources` | 기획의 FAQ와 출처·조사 기준. FAQ는 위 데이터의 이름·날짜·상태를 참조 |

SDV는 차량 소프트웨어 아키텍처·제어·업데이트를 포함하는 개념으로 설명한다. 42dot·CODA·Atria AI를 추가할 때는 공개 자료가 밝힌 역할만 연결한다. 전년도 인원 차트는 동일 법인·직급·승진 범위의 공식 자료가 확보되면 추가를 검토한다.

표에는 `caption`과 행·열 헤더를 사용한다. 모바일에서는 법인·인물·과제를 먼저 읽을 수 있게 배치하고 상세 항목은 키보드로 조작 가능한 기본 HTML 펼침이나 표 자체의 가로 스크롤로 제공한다. 상태는 색상과 함께 텍스트로 표시한다. 목차, 표, FAQ, 출처는 자바스크립트 없이 접근 가능해야 한다.

## 4. SEO·등록·허브 연결

- `BaseLayout`에 제목, 설명, 절대 canonical, OG 경로와 기존 허브의 `Article` 구조화 데이터 패턴을 적용한다. 페이지·리포트 목록·홈에 반복되는 제목과 설명은 데이터에서 참조한다.
- `src/data/reports.ts`에 등록하고 `src/pages/index.astro`와 `src/pages/reports/index.astro`의 `reportMetaBySlug`에 `salary` 메타를 추가한다. `src/styles/app.scss`에 `@use` 등록, `public/sitemap.xml`에 canonical 경로를 추가한다.
- 상세 상·하단에서 `/reports/major-groups-executive-appointments-2027/#group-hyundai-motor`로 연결한다. 상세 경로를 발행할 때 허브 `hyundai-motor`의 기존 `detailPath` 필드를 채운다. 허브 발표 상태와 근거는 상세의 확인 수준과 일치시킨다.
- 계열사 관계에는 `/reports/hyundai-motor-group-ownership-2026/`, 직장인 관련에는 `/reports/large-company-salary-growth-by-years-2026/`와 `/reports/hyundai-motor-union-bonus-2026/`, 전동화에는 `/tools/ev-vs-ice-cost-calculator/`를 연결한다.

## 5. 구현 검증과 발행 기준

- 빌드에서 출처·법인·발표 ID 참조와 중복 ID를 검증한다. 보도만 확인한 행과 공식 확정 행을 구분하며, 미확인 효력일은 빈 상태와 확인일을 표시한다.
- 초기 데이터에서 대표 인사 4개 법인, 운영 보직 1건, 현대케피코 유지한 표기, 2026년 발표일과 2027 시즌 표기가 본문·FAQ·OG·허브와 일치하는지 검사한다.
- 발행 직전 그룹·법인 원문으로 성명·보직·효력 상태와 후속 인사 범위를 대조한다. 기술 자료와 인사 발표의 출처가 각각 연결되는지 확인한다.
- 360px 모바일과 데스크톱에서 표·앵커·키보드 탐색을 검증한다. 프리뷰에서 허브 양방향 링크, 관련 콘텐츠, OG 이미지, canonical 및 사이트맵을 대조한다.
- 구현 후 `npm run check:all`과 `npm run build`를 실행하고 결과를 기록한다.
