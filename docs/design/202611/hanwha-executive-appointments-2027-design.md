# 한화 임원인사 2027 상세설계

[원본 기획서](../../plan/202611/hanwha-executive-appointments-2027.md) · [상위 허브 설계](major-groups-executive-appointments-2027-design.md)

설계 및 자료 확인일은 2026-11-26 한국시간이다.

## 1. 페이지와 파일 구조

| 항목 | 설계 |
|---|---|
| 제목 | 한화 임원인사 2027 \| 방산·조선·에너지·금융 승진 비교 |
| URL·분류 | `/reports/hanwha-executive-appointments-2027/` · `report` / `salary` |
| 범위 | 2026-10-01 주요 계열사 정기 인사, 8월 사장단·대표이사 인사와 후속 조직개편 확인 현황 |
| 데이터 | `src/data/hanwhaExecutiveAppointments2027.ts`에 법인·발표·집계·출처·FAQ와 관련 링크 저장 |
| 페이지 | `src/pages/reports/hanwha-executive-appointments-2027.astro`에서 빌드 시 정적 렌더링 |
| 스타일·OG | `src/styles/scss/pages/_hanwha-executive-appointments-2027.scss`, `public/og/reports/hanwha-executive-appointments-2027.png` |
| 공통 구성 | `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent` 재사용 |

## 2. 초기 집계와 출처

아래 값은 발표별 검증을 위한 초기 데이터다. 같은 10월 1일 인사라도 회사마다 신규 임원의 승진·선임·위촉을 표현하는 방식이 다르다. 행사일, 발표일, 매체 게재일, 효력일은 근거별로 기록한다.

| 사업군 | 법인과 신규 임원 수 | 근거 및 처리 |
|---|---|---|
| 방산·우주 및 ICT | 한화에어로스페이스 16, 한화시스템 5 | 각사의 발표 인용 보도. [연합뉴스](https://www.yna.co.kr/view/AKR20261001145600003) |
| 조선 | 한화오션 15 | 연구·설계·생산 6, 사업관리·지원 9. [전자신문](https://www.etnews.com/20261001000465) |
| 별도 법인 | ㈜한화 10 | 독립 행으로 표시. [연합뉴스](https://www.yna.co.kr/view/AKR20261001145651003) |
| 에너지·소재 | 한화솔루션 9, 한화첨단소재 1 | 개별 행을 유지하고 연령만 검증된 두 법인 합산 범위로 표시. [연합인포맥스](https://kbthink.com/news-list/view.html?newsId=20261001161643591) |
| 에너지 및 조선 기자재 | 한화에너지 3, 한화토탈에너지스 1, 한화파워 2, 한화엔진 1 | 네 법인의 신규 위촉을 회사 배포자료에서 확인. 한화파워는 발표 표기를 사용하고 등기 법인명은 발행 전 확인. [한화토탈에너지스 배포자료](https://www.hankyung.com/article/202610017937P) |
| 금융 | 한화생명 12, 한화손해보험 7 | 공개 인사 명단 보도. [서울신문](https://www.seoul.co.kr/news/peoples/movement/2026/10/02/20261002023004) |
| 금융 | 한화투자증권 3, 한화자산운용 7 | 공개 인사 명단 보도. [전자신문](https://www.etnews.com/20261001000473) |
| 금융 | 한화생명금융서비스 1, 한화저축은행 1 | 법인별 명단 확인. [EBN](https://www.ebn.co.kr/news/articleView.html?idxno=1726488) · [비즈니스포스트](https://m.businesspost.co.kr/BP?command=article_view&num=448520) |
| 기계·서비스 | 한화M&S, 한화비전, 한화세미텍, 한화호텔앤드리조트, 한화푸드테크, 한화갤러리아, 아워홈 | 보조 표에 배치하고 법인별 집계 범위 확인 후 수치 추가. [공개 명단 확인 후보](https://www.fntimes.com/html/list.php?ct=g0305&nmd=1&pg=4&ssk=) |

회사 뉴스룸과 공시, 회사 배포자료의 재게시, 회사 발표 인용 보도, 매체에 게재된 명단을 출처 유형으로 저장한다. 회사 배포자료에는 발행 주체와 재게시 매체를 모두 표시한다. 수치의 공식 여부는 각 행의 출처로 판단한다.

## 3. 데이터 계약과 집계

```ts
type Evidence = "company" | "companyReleaseReprint" | "reported" | "publishedRoster";
type Source = {
  id: string; title: string; url: string; evidence: Evidence;
  publisher: string; issuedBy?: string; publishedAt?: string; checkedAt: string;
};
type Entity = {
  id: string; label: string; legalName?: string; sector: string; parentId?: string;
};
type Announcement = {
  id: string; season: 2027;
  kind: "regularOfficers" | "leadership" | "organization" | "representativeFiling";
  entityIds: string[]; announcedAt?: string; effectiveAt?: string; sourceIds: string[];
};
type Population = {
  id: string; entityId: string; announcementId: string;
  label: string; scopeKey?: string; sourceId: string;
} & ({ state: "known"; count: number } | { state: "checking" | "undisclosed" });
type Cohort = {
  id: string; populationIds: string[]; sourceIds: string[];
  numerator?: number; breakdown?: { label: string; count: number }[];
};
type FollowUp = {
  entityId: string; kind: Announcement["kind"]; checkedAt: string;
} & ({ state: "checking" } | { state: "confirmed"; announcementId: string });
```

- `buildCompanyRows`는 법인별 인원과 원문 용어를 표시한다. 확인 중·미공개·확인된 0을 각각 표시한다. 동일 법인의 동일 인사를 회사 공동 보도자료와 개별 자료에서 확인하면 출처만 추가한다. 발표 범위가 겹치는 하위 법인의 숫자를 중복 합산하지 않는다.
- `buildComparisonSeries`는 직급, 신규 임원의 정의, 발표 범위가 동일하다고 검증된 행에만 같은 `scopeKey`를 부여한다. 같은 키에 속하는 서로 다른 법인이 두 곳 이상이면 해당 묶음의 가로 막대를 0부터 같은 축으로 표시한다. 기준이 확인되지 않으면 비교표를 제공한다.
- `summarizeCohort`는 참조한 고유 모집단으로 합계를 계산한다. 금융 6개 법인의 보도 명단을 대조해 중복 없이 확인하면 **31명**을 ‘공개 명단 기반 합산’으로 표시하고 포함 법인을 열거한다. 한화솔루션·한화첨단소재의 **6/10명(60%)**은 두 법인의 1980년대생 집계로 표시한다. 그룹 전체 합계는 그 범위를 명시한 공식 자료에서만 표시한다.
- `validateHanwhaData`는 중복 ID, 잘못된 발표·법인·출처 참조, 음수·비정수 인원, 합산에서 중복 참조, 연령 분자가 분모를 넘는 경우를 검증한다. 한화오션 분류가 전체의 분해로 확인되면 6+9=15도 검증한다.
- 8월 경영진 인사와 10월 신규 임원 인사를 다른 발표 ID와 유형으로 관리한다. 후속 대표이사 변동에는 법인·발표 보직·내정 또는 선임 확정·효력일·공시 링크를 기록한다. 정정이나 후속 발표 시 확인일과 변경 이유를 이력에 남긴다.

## 4. 화면과 모바일 동작

| 앵커 | 내용 |
|---|---|
| `#overview` | 10월 1일 발표, 한화에어로스페이스 16명·한화오션 15명·한화생명 12명, 각 법인·자료 유형과 기준일 |
| `#comparison` | 사업군·법인·신규 임원 수·원문 인사 유형·출처. 검증된 동일 범위만 막대 비교 |
| `#defense`, `#shipbuilding` | 글로벌 현지화·기술 전문성, 한화시스템 AX 사업과 한화오션 제조 AX의 공개 인사 배경 |
| `#energy` | 에너지·소재 법인별 행과 두 법인의 연령 분모·분자·60% |
| `#finance-services` | 금융 6개 법인 개별 행과 검증된 합산, 기계·서비스 보조 표 |
| `#timeline`, `#analysis` | 8월 경영진과 10월 정기 인사, 후속 공시 상태, 회사 설명에 근거한 해석 |
| `#sources`, `#faq` | 발표·보도 출처와 갱신 이력, 기획서 FAQ 7개, 관련 콘텐츠 및 허브 링크 |

```astro
<BaseLayout {...layoutProps}>
  <SiteHeader />
  <main class="container page-shell report-page hwa-page">
    <div id="overview">
      <CalculatorHero {...heroProps} />
      <InfoNotice {...scopeNotice} />
    </div>
    <section id="comparison" aria-labelledby="hwa-comparison-title">
      <h2 id="hwa-comparison-title">계열사별 신규 임원 인사</h2>
      <!-- 집계 표와 조건부 막대 비교 -->
    </section>
    <!-- 사업군·인사 이력·출처 -->
    <SeoContent {...seoProps} />
  </main>
</BaseLayout>
```

목차는 앵커, 보조 표와 갱신 이력은 기본 `details/summary`를 사용한다. 펼침 상태는 브라우저가 관리한다. `.hwa-table-scroll`에 접근 가능한 이름과 키보드 포커스를 제공한다. 표에 캡션과 행·열 헤더를 두고 법인·인원 열을 앞에 배치한다. 320px에서 표 영역만 스크롤한다. `.hwa-summary`는 작은 화면에서 한 열, 768px 이상에서 최대 세 열이다. 차트가 표시되면 모든 막대에 수치 라벨을 제공하고 동일 수치를 표에서도 확인할 수 있게 한다.

## 5. 허브 연동과 인수 기준

- 상세 상·하단에 `/reports/major-groups-executive-appointments-2027/`를 연결한다. 상세 라우트 등록과 함께 허브 한화 그룹의 `detailPath`를 설정한다.
- 허브가 상세 데이터 모듈의 발표 범위·출처를 읽어 기존 허브 형식으로 변환한다. 현재 참고 보도 행의 상태는 검증한 공식 발표의 법인·유형 범위만 반영해 갱신한다. 한 법인의 수치나 금융 합산값은 한화그룹 총계로 전달하지 않는다.
- `src/data/reports.ts`, 홈과 리포트 목록의 `reportMetaBySlug`, `src/styles/app.scss`, `public/sitemap.xml`에 등록한다. `BaseLayout`에 정규 URL·OG·`Article` 메타를 전달한다. OG는 시즌과 계열사 비교 범위를 표기한다. 한화 지분구조, 대기업 연봉, 한화 성과급, AI 자동화 관련 경로를 연결 전 확인한다.
- 발행 전 법인별 원문과 한화파워 법인명, 기계·서비스 계열 집계, 8월·10월 인사와 후속 공시를 대조한다. 금융 31명과 6/10명·60%의 모집단을 확인한다.
- 구현 후 `npm run check:all`과 `npm run build`를 실행한다. 모바일 표와 키보드 펼침, 막대와 표 수치 일치, 허브 왕복 경로, FAQ·출처·OG·사이트맵을 확인한다.
