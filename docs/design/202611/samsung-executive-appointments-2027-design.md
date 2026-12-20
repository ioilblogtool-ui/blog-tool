# 삼성전자 2027 임원인사 리포트 상세설계

[원본 기획서](../../plan/202611/samsung-executive-appointments-2027.md) · [상위 허브 설계](major-groups-executive-appointments-2027-design.md)

설계 및 자료 확인일은 2026-11-26 한국시간이다.

## 1. 페이지와 파일 구조

| 항목 | 설계 |
|---|---|
| 제목 | 삼성 임원인사 2027 \| 삼성전자 사장단·131명 승진 |
| URL·분류 | `/reports/samsung-executive-appointments-2027/` · `report` / `salary` |
| 대상 | 삼성전자 단일 법인, 2026년 11월 발표한 2027년도 사장단·정기 임원인사 |
| 렌더링 | Astro 정적 페이지. `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent` 재사용 |
| 데이터 | `src/data/samsungExecutiveAppointments2027.ts`에 공식 발표, 직급별 집계, 공개 사례, 명단 공개 상태, FAQ와 링크 |
| 페이지 · 스타일 | `src/pages/reports/samsung-executive-appointments-2027.astro`, `src/styles/scss/pages/_samsung-executive-appointments-2027.scss` |
| 공유 이미지 | `public/og/reports/samsung-executive-appointments-2027.png`에 ‘삼성전자 2027 임원인사’와 ‘131명 승진’ 표기 |

## 2. 출처와 데이터 계약

| 출처 ID | 발표일 | 용도 |
|---|---|---|
| `leadership2027` | 2026-11-20 | 사장 승진과 위촉업무 변경, 대표이사 유지. [삼성전자 사장단 인사](https://news.samsung.com/kr/삼성전자-사장단-인사-2) |
| `officers2027` | 2026-11-24 | 공식 집계, 보도자료에 실린 인재 사례, 조직개편 후속 공지. [2027년 정기 임원인사](https://news.samsung.com/kr/삼성전자-2027년-정기-임원-인사) |
| `officers2026` | 2025-11-25 | 동일 법인·직급 전년 비교. [2026년 정기 임원인사](https://news.samsung.com/kr/삼성전자-2026년-정기-임원-인사) |

```ts
type Rank = "부사장" | "상무" | "펠로우" | "마스터";
type SourceId = "leadership2027" | "officers2027" | "officers2026" | "organization2027" | "roster2027";
type Source = { title: string; url: string; publishedAt: string; checkedAt: string };
type Season = {
  year: 2026 | 2027;
  entity: "삼성전자";
  counts: Record<Rank, number>;
  officialTotal: number;
  sourceId: "officers2026" | "officers2027";
};
type Leadership = {
  personId: string;
  division: "DS" | "DX";
  kind: "사장 승진" | "위촉업무 변경";
  previousRole: string;
  announcedRole: string;
  retainedCeo?: true;
  effectiveAt?: string;
  sourceId: "leadership2027";
};
type RosterEntry = { personId: string; rank: Rank; division?: string; sourceId: SourceId };
type Roster =
  | { state: "officialComplete"; sourceId: SourceId; entries: RosterEntry[] }
  | { state: "publicExamples"; sourceId: SourceId };
type Example = {
  personId: string;
  publishedRole: string;
  themes: ("메모리·AI 저장장치" | "AI·로봇·제조 AX" | "파운드리" | "공개 인재 사례")[];
  contribution: string;
  sourceId: "officers2027";
};
type Organization =
  | { state: "checking"; checkedAt: string; sourceId: "officers2027" }
  | { state: "confirmed"; checkedAt: string; sourceId: "organization2027"; effectiveAt?: string; changes: string[] };
```

인물 이름은 `personId`가 가리키는 레코드에 저장한다. 동명이인은 공식 부문·보직으로 식별한다. 기술 태그를 여러 개 달아도 직급별 명단과 승진 집계에서 인물은 한 번만 센다. 출처 원문에 공개된 보직과 확인 가능한 효력일을 쓰고, 자료 확인일·발표일·효력일·실제 사이트 발행일을 구분한다. 원문 수정 시 변경일과 수정 범위, 근거 ID를 변경 이력에 남긴다.

| 직급 | 2026년도 | 2027년도 | 증감 |
|---|---:|---:|---:|
| 부사장 | 51 | 39 | −12 |
| 상무 | 93 | 78 | −15 |
| 펠로우 | 1 | 2 | +1 |
| 마스터 | 16 | 12 | −4 |
| 합계 | 161 | 131 | −30 |

`summarizePromotions`는 네 직급의 합산 결과를 공식 총계와 검증하고 연도별 합계·직급별 증감·총 증감을 만든다. 증감률은 `(올해 합계 − 전년 합계) / 전년 합계 × 100`을 사용하고 표시할 때 소수 첫째 자리로 반올림한다. 현재 표시값은 **18.6% 감소**다. 표와 FAQ, 요약 카드에 같은 계산 결과를 전달한다. 발표 인원은 ‘공식’, 증감과 증감률은 ‘공식 자료 기반 계산’으로 표기한다.

사장 승진은 황상준(메모리사업부장), 조상연(System LSI사업부장), 이종명(DS CTO 겸 반도체연구소장) 세 건이다. 위촉업무 변경은 전영현(대표이사 겸 DS부문장), 노태문(대표이사·DX부문장·RX사업추진실장), 최원준(MX사업부장) 세 건이다. 이전 보직은 원문과 대조해 입력한다. 사장단 6건과 정기 임원 승진 131명은 각각의 발표 범위로 표시한다.

## 3. 명단과 조직개편 공개 상태

- 11월 24일 보도자료에서 공식 131명 집계와 공개 인물 사례를 확인했다. 131명 전원의 공식 명단은 해당 원문에서 확인되지 않아 초기 상태를 `publicExamples`로 둔다. ‘공개된 발탁 사례’와 공식 발표 링크를 제공한다. 전체 명단은 별도 공식 원본을 확보하고 직급별 39·78·2·12명, 총 131명 및 중복 여부를 검증했을 때 활성화한다.
- 전체 명단이 확인되면 부문별 `details` 안에서 직급별 표를 제공한다. 공식 원문에서 부문이 확인되지 않은 행은 ‘부문 미공개’에 둔다. 사례 태그는 명단 분류와 집계에 사용하지 않는다.
- 조직개편은 ‘공식 후속 발표 확인 중’으로 표시하고 확인일을 함께 제공한다. 11월 20일에 공개된 대표이사·사업부장 보직 변경은 해당 발표의 확정 범위로 설명한다. 별도 개편 원문 확인 시 부문·직책, 효력일, FAQ 및 허브의 삼성전자 발표 항목을 함께 갱신한다.
- 회사가 여성 임원 승진 규모를 역대 최대라고 설명한 사실과 공개 사례를 표시한다. 여성·연령별 인원이나 비율은 공식 인원과 해당 모집단을 확인한 경우에만 제공한다.

## 4. 섹션과 모바일 동작

| 앵커 | 화면 |
|---|---|
| `#overview` | 131명, 전년 대비 30명·18.6% 감소, 사장 승진 3명. 법인·네 직급·자료 기준일과 허브 링크를 가까이 배치 |
| `#promotions` | 직급별 두 연도와 증감, 합계 표. 네 직급은 동일 단위로 비교하며 차트는 후속 검토 |
| `#leadership` | 승진 3명의 전후 보직 카드, 위촉업무 변경 3명의 표 |
| `#talent` | 하경수·김명오·박태훈·박진표·장세정의 메모리·AI 저장장치 사례, 형승용·구동한·이재훈·최진필의 AI·로봇·제조 AX 사례, 송태중·이기조·이호·류효겸·송주영·문창성·임호철의 파운드리 사례 및 여성·차세대·기술전문가 공개 사례 |
| `#organization` | DS 전영현·DX 노태문 대표이사 유지, 메모리·MX 보직 변경 및 후속 개편 상태 |
| `#analysis` | 전체 승진 규모 감소와 분야별 발탁 사례를 설명. 공식 발표가 제시한 방향과 편집부 해석에 각자 근거를 붙이고, 인원 감소의 원인은 공식 근거가 확인된 범위에서만 설명 |
| `#roster` | 공개 범위에 따라 발탁 사례 또는 검증된 전체 명단과 공식 링크 |
| `#sources`, `#faq` | 공식 자료와 갱신 이력, 기획서의 FAQ 8개, 관련 콘텐츠와 허브 링크 |

```astro
<BaseLayout {...layoutProps}>
  <SiteHeader />
  <main class="container page-shell report-page sea-page">
    <div id="overview">
      <CalculatorHero {...heroProps} />
      <InfoNotice {...scopeNotice} />
      <!-- 핵심 수치와 허브 링크 -->
    </div>
    <!-- 목차와 직급·사장단·인재·조직·해석 섹션 -->
    <section id="roster" aria-labelledby="roster-title">
      <h2 id="roster-title">{rosterTitle}</h2>
      <!-- 공식 전체 명단 확인 시 부문별 details와 직급 표 -->
    </section>
    <!-- 출처와 변경 이력 -->
    <SeoContent {...seoProps} />
  </main>
</BaseLayout>
```

빌드 시 `summarizePromotions`와 조직·명단 상태로 표시 데이터를 만든다. 목차는 일반 앵커이며 명단과 변경 이력에는 브라우저 기본 `details/summary`를 사용한다. 접힘 상태는 브라우저가 관리한다. 표는 캡션과 행·열 헤더를 갖춘다. `.sea-table-scroll`에 접근 가능한 이름과 키보드 포커스를 지정해 320px 화면에서 표만 가로로 움직이게 한다. `.sea-summary`와 `.sea-leadership-grid`는 작은 화면에서 한 열, 768px 이상에서 내용에 따라 두세 열을 사용한다. 링크·펼침·스크롤 컨테이너의 포커스를 표시한다.

## 5. 허브 연결 및 등록

- 상단과 하단에서 [임원인사 허브](/reports/major-groups-executive-appointments-2027/)로 연결한다. 상세 라우트와 함께 `majorGroupsExecutiveAppointments2027.ts`의 삼성 그룹에 `detailPath`를 설정해 허브에서 상세로 이동하게 한다.
- 허브와 상세의 집계는 상세 데이터 모듈의 직급·총계·출처를 공통 입력으로 쓴다. 기존 허브 데이터 형식은 어댑터로 변환하고 허브 데이터만 상세 데이터 모듈을 가져오도록 한다. 허브의 삼성이 대상으로 삼는 계열사 범위와 상세의 삼성전자 법인 범위를 화면에서 각각 명시한다.
- `src/data/reports.ts`, 홈·리포트 목록의 `reportMetaBySlug`, `src/styles/app.scss`, `public/sitemap.xml`에 등록한다. `BaseLayout`에 제목·설명·정규 URL·OG 이미지와 `Article` 구조화 데이터를 전달한다. 실제 게시·수정일을 메타에 기록한다.
- 기획서의 삼성 지분구조·삼성전자와 마이크론 실적 비교·DS 성과급 가이드·삼성전자 성과급 계산기 경로를 등록 전 확인한다.

## 6. 구현 및 인수 기준

1. 공식 자료에서 직급과 발표일, 사장단 전후 직책, 기술 사례를 대조한다. 전체 명단과 조직개편의 공개 상태를 다시 확인한다.
2. 데이터·집계를 작성하고 섹션과 반응형 화면을 구현한다. 라우트·OG·목록·사이트맵과 허브 양방향 링크를 같은 변경에서 등록한다.
3. `npm run check:all`, `npm run build` 후 빌드 결과와 모바일 주요 동선을 검증한다.

- [ ] 2026년도 161명과 2027년도 131명, 직급별 증감, 30명·18.6% 감소가 일치한다.
- [ ] 사장 승진 3건, 위촉업무 변경 3건, 대표이사 2인 유지가 공식 원문과 일치한다.
- [ ] 공식 전체 명단이 있으면 직급별·합계 검증을 통과한다. 공개 사례만 확인되면 해당 상태의 표제와 공식 링크가 보인다.
- [ ] 기술 사례, 여성·연령 안내, 조직개편 상태마다 공개 범위와 출처를 확인할 수 있다.
- [ ] 320px에서 페이지 가로 넘침 없이 표를 스크롤할 수 있고, 키보드로 목차와 펼침을 조작할 수 있다.
- [ ] 허브와 상세를 오갈 수 있고 정규 URL, OG, 관련 링크, FAQ, 사이트맵과 목록이 정상이다.
