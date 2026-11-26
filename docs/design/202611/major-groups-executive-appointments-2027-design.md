# 2027 대기업 임원인사 허브 상세설계

기획 원문은 [2027 대기업 임원인사 허브 기획서](../../plan/202611/major-groups-executive-appointments-2027.md)다. 설계 기준일은 2026-11-26 한국시간이다. 자료 예시는 기획서의 공식 출처를 사용하며, 초기 발행 데이터는 12개 그룹의 원문과 범위를 대조해 확정한다.

## 1. 개요와 파일 구조

| 항목 | 설계 |
|---|---|
| 슬러그·URL | `major-groups-executive-appointments-2027` · `/reports/major-groups-executive-appointments-2027/` |
| 유형·분류 | Astro 정적 리포트 · `salary` |
| 공통 구성 | 지분구조 허브의 `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent` 재사용 |
| 발행 단위 | 허브 1건. 그룹별 상세 페이지는 실제 발행 시 허브에 연결 |
| 데이터 공급 | 저장소의 TypeScript 데이터로 빌드 시 렌더링 |
| 주요 동선 | 요약 → 발표 현황 → 핵심 비교 → 그룹별 근거 → 공통 흐름 → FAQ |

| 경로 | 역할 |
|---|---|
| `src/data/majorGroupsExecutiveAppointments2027.ts` | 그룹 목록, 확인 범위, 발표 기록, 출처, 메타, FAQ, 관련 링크, 변경 이력 |
| `src/pages/reports/major-groups-executive-appointments-2027.astro` | 정적 뷰 모델 산출, 섹션·접근성 마크업, 메타·구조화 데이터 |
| `src/styles/scss/pages/_major-groups-executive-appointments-2027.scss` | 페이지 전용 반응형 스타일 |
| `public/og/reports/major-groups-executive-appointments-2027.png` | 공유 이미지. 시즌과 비교 대상 중심으로 구성 |

## 2. 데이터 계약

그룹 목록은 기획서의 고정 순서와 12개 슬러그를 유지한다. 그룹마다 포함 계열사 및 확인할 발표 유형을 먼저 확정한다. 법인 ID는 동일 법인을 여러 발표에서 참조할 수 있게 고정하고, 그룹 차원의 발표는 해당 발표가 실제로 포괄하는 범위를 기록한다.

```ts
type AnnouncementKind = "leadership" | "officers" | "organization";
type Source = {
  id: string;
  publisher: string;
  title: string;
  url: string;
  kind: "official" | "reference";
  publishedAt: string;
  checkedAt: string;
};
type Coverage = { id: string; label: string; kind: AnnouncementKind };
type CoverageCheck =
  | { state: "announced"; announcementIds: string[] }
  | { state: "notApplicable"; sourceId: string }
  | { state: "scheduled"; scheduledAt: string; sourceId: string }
  | { state: "unverified" };
type Count =
  | { state: "known"; value: number; sourceIds: string[] }
  | { state: "undisclosed" | "unverified" };
type PromotionScope = {
  label: string;
  legalEntityIds: string[];
  rankCodes: string[];
  includedEventTypes: ("promotion" | "newAppointment" | "transfer" | "reassignment")[];
  countingBasis: string;
};
type PromotionMeasure = {
  id: string;
  season: 2026 | 2027;
  scope: PromotionScope;
  total: Count;
  byRank: { rankCode: string; count: Count }[];
};
type CeoEvent = {
  id: string;
  legalEntityId: string;
  result: "changed" | "retained" | "nominated" | "unverified";
  previousName?: string;
  currentOrNomineeName?: string;
  effectiveAt?: string;
  approvalNote?: string;
  sourceIds: string[];
};
type TalentMeasure = {
  kind: "age40s" | "women" | "technology";
  populationLabel: string;
  count: Count;
  denominator?: number;
  examples?: { label: string; sourceId: string }[];
};
type Announcement = {
  id: string;
  season: 2027;
  kind: AnnouncementKind;
  scopeLabel: string;
  legalEntityIds: string[];
  publishedAt: string;
  effectiveAt?: string;
  sourceIds: string[];
  ceoEvents: CeoEvent[];
  organizationChanges: { description: string; sourceId: string }[];
  businessAreas: { label: string; sourceId: string }[];
  talentMeasures: TalentMeasure[];
};
type Group = {
  id: string;
  name: string;
  coverage: (Coverage & { check: CoverageCheck })[];
  announcements: Announcement[];
  promotions: PromotionMeasure[];
  featuredPromotionId?: string;
  previousPromotionId?: string;
  publishedDetailPath?: string;
};
```

날짜는 `YYYY-MM-DD`로 저장하고 화면에서 한국시간 기준 날짜 라벨을 사용한다. 담화 해석은 별도 본문 레코드에 근거 발표 ID와 함께 기록한다. 메타에는 `asOf`, 실제 발행일, 실제 수정일, 대표 이미지 경로를 둔다. 변경 이력은 날짜, 변경 대상, 요약, 출처 ID를 가진다.

| 기획서에서 확인한 예시 | 2027 시즌 | 2026 시즌 | 렌더링 |
|---|---|---|---|
| 삼성전자 정기 임원인사 | 부사장 39, 상무 78, 펠로우 2, 마스터 12 · 합계 131명 | 동일 범위 161명 | 삼성전자 131명 · 전년 대비 30명 감소. 사장단 기록은 별도 |
| LG전자 승진 | 사장 2, 부사장 3, 전무 10, 상무 29 · 합계 44명 | 인도LG전자 2명 포함 34명 | LG전자 44명 · 비교 범위 확인 중 |
| SK 사장단 | 10월 30일 공식 발표 | — | 사장단 항목에 발표일 표시. 나머지 범위에 따라 그룹 상태 산출 |

## 3. 빌드 시 산출 규칙

1. **그룹 상태**는 확인 범위 전체가 발표됐거나 공식 근거로 해당 없음이면 발표 완료로 산출한다. 그 외 공식 발표가 하나라도 연결돼 있으면 일부 발표, 발표가 없고 아직 유효한 공식 일정이 있으면 발표 예정, 나머지는 공식 발표 확인 필요로 표시한다. 일정이 지났다면 자료 재확인 대상으로 표시한다. 판정 기준일은 데이터의 `asOf`다.
2. **현황 열**은 유형별 확인 범위에 같은 규칙을 적용한다. 전체 해당 없음은 별도 라벨로 표시하고 유형 범위가 미정이면 확인 필요로 표시한다. 공식 발표가 있는 열에는 확인된 발표일과 범위를 제공한다. 요약 카드의 상태 합은 항상 12다.
3. **대표 승진 숫자**는 명시한 2027 지표 하나를 사용하고 법인·포함 직급을 함께 표시한다. 전년 비교는 양쪽에 근거 수치가 있고 법인 집합·직급 집합·이벤트 유형·집계 방식이 확인된 경우에만 현재에서 전년을 뺀다. 범위 미확정은 ‘비교 범위 확인 중’, 범위 차이 확정은 ‘비교 불가’다. 알려진 0은 ‘0명’, 미공개와 확인 중은 각각 텍스트로 표시한다.
4. **중복과 합계**는 같은 발표의 보도자료와 공시를 하나의 기록에 연결해 처리한다. 동일 인사가 여러 자료에 나오는 경우 합산 전에 중복이 제거됐는지 확인한다. 그룹 간 합계는 동일 직급·이벤트·집계 방식과 겹치지 않는 법인 범위가 검증된 경우에만 포함 그룹 수와 함께 표시한다. 차트는 이 비교 집단 안에서 전년까지 검증한 그룹이 5개 이상일 때 검토한다.
5. **대표이사 요약**은 공식 교체가 확인된 법인 수를 먼저 표시하고 내정·유임은 상세에 병기한다. 교체가 없고 내정이 있으면 내정을 표시한다. ‘유임’은 확인된 법인에만 붙이고 나머지는 확인 필요로 표시한다. 공시 효력일·승인 절차와 사업부 보직 변경을 별도 항목에서 설명한다.
6. **검증**은 중복 그룹·발표·출처 ID, 잘못된 참조, 시즌 불일치, 음수 인원, 완료 상태에 필요한 범위 누락을 잡는다. 직급별 내역이 총계의 완전한 분해로 확인된 경우 합계 일치도 확인한다. 공식 상태와 공개 수치에는 공식 출처 참조가 필요하다.

## 4. Astro 마크업과 상호작용

```astro
<BaseLayout {...layoutProps}>
  <SiteHeader />
  <main class="container page-shell mea-page">
    <CalculatorHero {...heroProps} />
    <InfoNotice {...scopeNotice} />
    <section id="summary" aria-labelledby="summary-title"><!-- 상태별 요약 --></section>
    <section id="announcements" aria-labelledby="announcements-title"><!-- 발표 현황 표 --></section>
    <section id="comparison" aria-labelledby="comparison-title"><!-- 핵심 비교 표 --></section>
    <section id="groups" aria-labelledby="groups-title"><!-- 그룹 카드와 출처 --></section>
    <section id="trends" aria-labelledby="trends-title"><!-- 확인된 경향과 선택 차트 --></section>
    <SeoContent {...seoProps} />
  </main>
</BaseLayout>
```

발표 현황과 핵심 비교는 각자 의미 있는 캡션, 열 헤더, 그룹 행 헤더를 가진 표로 제공한다. 핵심 비교의 기본 열은 그룹·상태·CEO 변화·승진 규모·사업 키워드다. 그룹 셀의 링크로 해당 카드에 이동하고, 그룹 카드에서 법인별 직급 내역·전년 비교·조직개편·출처를 기본 `details/summary`로 펼친다. 예시 요약 라벨은 ‘삼성 인사 세부 내역’이다. 브라우저가 펼침 상태와 키보드 동작을 관리하므로 클라이언트 상태 객체나 스크립트가 필요 없다.

그룹 카드 ID는 `group-${group.id}`를 사용한다. 현황 표 상세 링크는 발행 경로가 없으면 이 앵커로 연결한다. 상세 페이지 발행 후에는 검증된 슬래시 포함 경로로 연결하고, 상세 본문에 허브 링크를 둔다. 카드 출처는 발표 또는 지표 바로 아래에 배치하고 공식·참고를 텍스트로 표시한다. 공통 흐름에는 조사 범위와 확인 사례를 함께 밝힌다.

## 5. 반응형 스타일과 검색 메타

- 페이지 접두사는 `mea-`를 사용한다. `.mea-summary-grid`는 작은 화면에서 2열, 768px 이상에서 최대 4열로 배치한다. 그룹 카드와 수치 블록은 내용 길이에 따라 줄바꿈된다.
- 비교표는 `.mea-table-scroll` 내부에서만 가로 스크롤한다. 영역에 접근 가능한 이름과 키보드 포커스를 제공하고 포커스 표시가 보이게 한다. 320px 화면에서 본문 전체 가로 스크롤이 생기는지 확인한다. 배지는 상태를 색과 텍스트로 함께 표시한다.
- `SeoContent`는 기획서의 FAQ 5개와 지분구조 허브·연봉 비교·성과급 시뮬레이터를 연결한다. 제목과 설명을 데이터 메타에서 공유하고 canonical·OG는 `BaseLayout`의 기존 처리 흐름을 따른다. `Article` 구조화 데이터에는 정규 URL, 제목, 설명, 언어, 실제 발행·수정일을 사용한다.
- `src/data/reports.ts`에 항목을 등록하고 홈과 `src/pages/reports/index.astro`의 `reportMetaBySlug`에 `salary`를 지정한다. `src/styles/app.scss`에 페이지 스타일을 등록하고 `public/sitemap.xml`에 허브 정규 URL을 추가한다.

## 6. 구현 순서와 인수 기준

1. 12개 그룹의 확인 범위, 시즌, 공식 출처와 법인 단위를 확정한다. 확정된 자료부터 데이터에 입력하고 범위 미확정 항목을 명시한다.
2. 데이터와 산출 로직을 작성하고 상태·비교 검증을 마친 뒤, 정적 뷰와 모바일 펼침을 구현한다.
3. 메타·공유 이미지·목록·사이트맵을 등록하고 아래 항목을 점검한다.

- [ ] 12개 그룹이 중복 없이 표시되고 4가지 그룹 상태의 합이 12다. 일부 발표와 공식 일정 경과 사례가 완료로 집계되지 않는다.
- [ ] 삼성전자 131명과 전년 대비 30명 감소의 집계 범위가 보인다. LG전자 전년 비교 범위가 불확실하면 증감을 보류한다.
- [ ] 0명·미공개·확인 중·비교 불가가 서로 구분된다. 범위가 다른 숫자의 합계·순위가 노출되지 않는다.
- [ ] 교체와 내정, 유임, 사업부 보직 변경, 효력일이 구분된다. 출처와 변경 이력이 추적된다.
- [ ] 모바일에서 표를 스크롤하고 키보드로 그룹 링크와 펼침을 사용할 수 있다. 미발행 상세 링크는 카드로 이동한다.
- [ ] 홈·리포트 목록·사이트맵·정규 URL·OG 이미지·FAQ를 확인한다. `npm run check:all`과 `npm run build`의 실제 결과를 구현 기록에 남긴다.
