# 롯데 임원인사 2027 상세설계

기획 원문은 [롯데 임원인사 2027 기획서](../../plan/202611/lotte-executive-appointments-2027.md)다. 초기 조사 기준일은 2026-11-26 한국시간이다. 리포트는 2026년 11월 16일 발표된 2027년도 정기 임원인사를 다룬다.

## 1. 구현 구조

| 경로 | 책임 |
|---|---|
| `src/data/lotteExecutiveAppointments2027.ts` | 발표·집계·인사·조직개편 데이터, 출처, 메타데이터, FAQ |
| `src/pages/reports/lotte-executive-appointments-2027.astro` | 데이터 검증, 정적 렌더링, 메타와 구조화 데이터 |
| `src/styles/scss/pages/_lotte-executive-appointments-2027.scss` | 페이지 전용 표·카드·반응형 스타일 |
| `public/og/reports/lotte-executive-appointments-2027.png` | 공유 이미지. 44%를 사용할 경우 “신임 임원 중 40대”를 같은 줄에 표기 |
| `src/data/majorGroupsExecutiveAppointments2027.ts` | 기존 롯데 항목의 상세 링크와 근거 갱신 |

공개 경로는 `/reports/lotte-executive-appointments-2027/`, 분류는 `salary`다. 기존 허브의 `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent`를 재사용한다. 주요 수치와 출처는 빌드 시 HTML로 렌더링한다.

## 2. 데이터 계약

발표에는 ID, 인사 대상 연도, 발표일, 집계 대상 설명, 출처 ID를 둔다. 출처에는 ID, 발행처, 제목, URL, `official` 또는 `reference`, 발행일과 확인일을 둔다. 법인과 사업부에는 각각 ID를 부여하고 사업부는 소속 법인 ID를 참조한다.

```ts
type Metric = {
  id: "participatingEntities" | "promotions" | "newExecutives" |
    "fortiesShare" | "specialPromotions";
  value: number;
  unit: "companies" | "people" | "percent";
  scope: string;
  parentMetricId?: "promotions" | "newExecutives";
  sourceId: string;
};

type RoleEvent = {
  id: string;
  personId: string;
  entityId: string;
  unitId?: string;
  kind: "promotion" | "representativeDirector" | "businessHead" |
    "concurrentRole";
  previousRole?: string;
  role: string;
  rankLabel?: string;
  status: "reported" | "nominated" | "confirmed";
  effectiveAt?: string;
  sourceIds: string[];
};
```

인물 이름은 인물 ID로 참조한다. 같은 인물의 승진, 새 보직, 겸직에는 각각 이벤트 ID를 부여한다. 조직개편은 법인·조직 ID, 이전·이후 구성, 발표일, 효력일, 출처로 기록한다. 미확인 효력일은 생략하고 화면에 “확인 중”을 표시한다. 공개 명단이 내정으로 표기한 인사는 `nominated`로, 내정 표시 없이 보도된 인사는 공식 확인 전 `reported`로 둔다. 주총·이사회 결정이나 공식 공시 등으로 확인한 행을 `confirmed`로 갱신한다.

### 초기 지표

| 지표 | 값 | 범위 및 연결 |
|---|---:|---|
| 인사 대상 | 30개사 | 롯데지주 포함 |
| 전체 승진 | 153명 | 이번 정기 인사 발표 범위 |
| 신임 임원 | 86명 | 전체 승진에 포함 |
| 신임 임원 중 40대 | 44% | 신임 임원 86명이 분모. 보도된 비율 그대로 표시 |
| 발탁 승진 | 19명 | 별도 지표로 출력. 공식 정의 및 다른 지표와의 중복 여부 확인 중 |

신임 임원 86명을 전체 승진 153명에 더하지 않는다. 44%에서 40대 인원수를 역산하지 않는다. 발탁 승진을 도넛 차트 등에서 다른 승진 범주와 배타적인 분류로 사용하려면 공식 정의와 중복 범위를 확인한다. [연합뉴스 집계 보도](https://www.yna.co.kr/view/AKR20261116105751030) · [뉴시스 발탁 승진 보도](https://nwww.newsis.com/view/NISX20261116_0003870254)

### 인사와 조직개편 초기 데이터

- 신유열은 미래성장실장 부사장에서 사장으로 승진한 이벤트, 경영전략실 총괄 보직, 롯데바이오로직스 대표이사 겸직을 각각 기록한다. 경영전략실의 중장기 전략·포트폴리오·신사업·글로벌·AX 범위와 기존 명단상의 직책 및 적용 시점을 대조한다. [인사 및 조직개편 보도](https://www.yna.co.kr/view/AKR20261116105751030)
- 법인 대표 행에는 롯데웰푸드 서정호, 롯데캐피탈 추광식과 롯데홈쇼핑 박재홍·롯데글로벌로지스 권순근·호텔롯데 박두환·롯데에너지머티리얼즈 황민재의 내정을 담는다. 사업부·사업 단위에는 롯데웰푸드 푸드사업부 허진성·롯데쇼핑 슈퍼사업부 신주백의 내정, 호텔롯데 롯데면세점 김동하, 롯데케미칼 첨단소재사업 주우현을 표시한다. [공개 인사 명단](https://www.pointdaily.co.kr/news/articleView.html?idxno=326141)
- 전년 비교 후보치인 CEO 20명과 올해 약 10곳은 대상과 단위가 다르거나 확인 중이다. 올해에는 사업부 대표 인사가 포함될 수 있다. 기간, 법인, 인사 유형과 확정 기준이 일치하기 전까지 증감·순위·3개년 차트 출력을 비활성화한다. 기획의 주요 인사 10개 행도 법인 대표 교체 집계에 직접 사용하지 않는다.

## 3. 화면과 접근성

| 섹션 ID | 출력과 동작 |
|---|---|
| `summary` | 86명, 신임 임원 중 40대 44%, 발탁 승진 19명, 신유열 사장 승진. 발표일과 마지막 확인일을 표시 |
| `strategy-office` | 신유열의 이전 직급·보직, 사장 승진, 경영전략실의 역할과 바이오 대표 겸직 |
| `promotion-scope` | 30개사·총 승진 153명·신임 임원 86명의 범위와 포함 관계. 44%의 분모와 출처를 인접 배치 |
| `leadership` | 법인·사업부·인물·직급·인사 유형·상태·효력일 비교. 모바일은 법인 또는 조직·인물·상태 우선 |
| `business-changes` | 마트·슈퍼 분리와 푸드사업부, 화학·소재 보직, 송도·시라큐스 사업 배경, 경영전략실 AX |
| `faq`, `sources` | 기획의 FAQ와 출처 목록, 전년 교체 범위 확인 상태, 자료 갱신 내역 |

모바일 표에는 `caption`과 행·열 헤더를 지정한다. 이전 보직·출처·효력일은 기본 HTML 펼침 또는 키보드 접근 가능한 표 스크롤 안에서 확인할 수 있게 한다. 상태를 텍스트로 표시하고 요약·표·FAQ·출처는 자바스크립트 없이 읽을 수 있게 한다. 사업 단위 책임경영은 **해석**으로 표시한다. 바이오 운영과 AX는 공개된 담당 범위와 사업 배경만 설명한다.

## 4. SEO·등록·허브 연결

- 기존 허브 패턴에 맞춰 `BaseLayout`에 제목·설명·절대 canonical·OG 이미지·`Article` 구조화 데이터를 전달한다. 화면과 FAQ는 동일 데이터에서 인원과 상태를 가져온다.
- `src/data/reports.ts`에 등록하고 홈·리포트 목록의 `reportMetaBySlug`에 `salary`를 지정한다. `src/styles/app.scss`에 스타일을 `@use`하고 `public/sitemap.xml`에 canonical을 추가한다.
- 상세 상·하단에서 `/reports/major-groups-executive-appointments-2027/#group-lotte`로 연결한다. 공개 경로와 함께 허브 `lotte` 항목의 기존 `detailPath`를 설정한다. 공식 원문이 확인되면 허브의 출처와 발표 상태를 상세와 함께 갱신한다.
- 그룹 구조에는 `/reports/lotte-group-ownership-2026/`, 직장인 관련에는 `/reports/large-company-salary-growth-by-years-2026/`, 경영전략실 AX에는 `/tools/ai-automation-hourly-roi/`를 연결한다.

## 5. 구현 검증과 발행 기준

- 빌드 시 중복 ID, 법인·조직·출처 참조, 비정수 인원, 비율 범위, 신임 임원 수와 전체 승진 수의 포함 관계를 검증한다.
- 본문·FAQ·OG에서 30개사·153명·86명·44%·19명의 범위와 출처를 대조한다. 40대 인원 추정과 CEO 교체 증감이 노출되지 않는지 확인한다.
- 그룹 원문과 법인 공시로 신유열의 보직·겸직, 공개 명단의 직급·내정·효력일, 계열사 조직개편을 발행 전 대조한다.
- 360px 모바일과 데스크톱에서 표, 펼침, 키보드 탐색, 양방향 허브 링크를 확인한다. 프리뷰에서 canonical, OG, 사이트맵, 홈 및 리포트 목록을 대조한다.
- 구현 후 `npm run check:all`과 `npm run build` 결과를 기록한다.
