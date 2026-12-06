# 2027 KBO FA 명단 리포트 상세 설계

신규 sports 리포트 · /reports/kbo-fa-2027/ · [공통 계약 데이터](kbo-fa-data-design.md)

## 화면 순서와 Astro 구성

~~~astro
<BaseLayout>
  <SiteHeader />
  <main class="container page-shell report-page kfa-market" data-report="kbo-fa-2027">
    <CalculatorHero />
    <!-- 자격·승인·등급 요약과 계약 확인 시각 -->
    <!-- 계약 상태·원소속 구단·등급 필터 -->
    <!-- 승인 선수 목록과 선수별 계약 상세 -->
    <!-- 계약 구단별 최대액·보장액 비교 -->
    <!-- 최근 변경과 공식 출처 -->
    <SeoContent />
  </main>
</BaseLayout>
~~~

상단에는 자격 28명, 승인 22명, A·B·C 분포 6·10·6과 두 기준일을 표시한다. 시장 요약의 상태 수는 승인 선수 전체에서 계산한다. 선수 표의 기본 순서는 승인 공시 순서다. 최대액 정렬을 선택하면 공식 공개액 내림차순, 미공개 마지막, 동액은 공시 순서를 적용한다. [KBO 자격 공시](https://www.koreabaseball.com/MediaNews/Notice/View.aspx?bdSe=12242) · [KBO 승인 공시](https://www.koreabaseball.com/MediaNews/Notice/View.aspx?bdSe=12243)

| 위치 | 데스크톱 | 모바일 |
| --- | --- | --- |
| 목차 역할 | 시장 요약에서 계약 표와 구단 집계로 이동 | 같은 앵커를 짧은 텍스트로 제공 |
| 선수 표 | 선수·등급·원소속→계약 구단·상태·기간·최대액 | 선수·등급·상태·최대액 우선 노출 |
| 상세 | 행 아래 상세 행을 버튼으로 개폐 | 동일한 상세 행에서 구단·기간과 계약 구성 표시 |
| 구단 요약 | 10개 구단을 계약 건수와 공개 합계로 비교 | 숫자 칼럼을 우선하고 구단별 세부 정보는 펼침 |

등록 선수가 없는 원소속 구단은 필터에 포함해 0명 상태를 확인할 수 있게 한다. 요약의 계약 없음은 0건, 계약은 있으나 금액 비공개는 공개액 미확인으로 표시한다.

## 화면 상태와 브라우저 동작

~~~ts
type StatusFilter = "all" | "signed" | "unsigned" | "retained" | "transferred";
type MarketFilters = {
  status: StatusFilter;
  originalTeamId: string | null;
  grade: "A" | "B" | "C" | null;
  order: "notice" | "max-total";
};
~~~

- 초기값은 전체·전체 구단·전체 등급·공시 순서다. 기간과 상태가 바뀌어도 URL은 리포트 주소 하나를 유지한다.
- 상태 버튼은 aria-pressed를, 구단·등급·정렬은 레이블이 연결된 select를 사용한다. 조건은 교집합으로 적용한다. 잔류·이적은 계약 완료에 포함하고 공식 예외는 전체에서 별도 표시한다.
- Astro가 모든 행과 구단별 표를 초기 HTML로 제공한다. 스크립트는 공개 data 속성에서 조건을 읽고 선수 행과 상세 행의 hidden 상태를 함께 갱신한다. 결합 조건의 표시 건수는 aria-live로 알린다. 행이 가려지면 열려 있던 상세도 닫는다.
- 초기 상태에서 22명이 읽혀야 한다. 조건 결과가 0건이면 단일 빈 상태 행과 필터 초기화 버튼을 제공한다. 필터 변경 후 조작한 컨트롤에 포커스를 유지한다. 구단 투자 요약은 전체 시장 기준을 유지한다.
- 상세는 버튼의 aria-expanded와 짝이 되는 행 ID를 사용한다. 계약금·발표 연봉·보장 연봉·옵션·연평균·발표일과 공식 링크를 읽기 순서대로 보여준다.

## 파일과 등록

- 새 파일 src/pages/reports/kbo-fa-2027.astro, src/data/kboFa2027.ts, src/styles/scss/pages/_kbo-fa-2027.scss. 필터 코드는 Astro 처리 스크립트로 시작한다.
- 스타일은 .kfa-market 아래에서만 적용한다. 표 숫자는 오른쪽 정렬하고 탭과 입력은 좁은 폭에서 줄바꿈한다. 계약 상태에는 텍스트가 항상 포함된다.
- src/data/reports.ts, src/pages/reports/index.astro, src/pages/index.astro, src/data/compareHub.ts, src/styles/app.scss, public/sitemap.xml을 확인한다. canonical은 후행 슬래시가 있는 리포트 주소다. Article·BreadcrumbList와 전용 OG를 등록한다.
- FAQ는 승인과 자격의 차이, 최대액과 보장액 차이, 미계약의 확인 시점을 설명한다. 시즌 화면에서 역대 순위로 이동할 수 있게 한다. 계산기 링크는 계산기와 함께 공개한다.

## 검수

공시 원본 22명과 선수 ID·등급을 대조한다. 계약 완료 합계는 잔류와 이적 합계와 맞아야 한다. 구자욱 상세가 삼성→SSG, 8년, 최대 308억 원을 보여주고 팀 집계가 SSG에 반영되는지 확인한다. 모바일에서 상세가 잘리지 않는지, 키보드 조작과 스크립트 비활성 상태에서 명단을 읽을 수 있는지 검증한다.
