# LG 임원인사 2027 상세설계

기획 원문은 [LG 임원인사 2027 기획서](../../plan/202611/lg-executive-appointments-2027.md)다. 초기 데이터의 기준일은 2026-11-26 한국시간이다. 이 문서는 상세 리포트 한 건과 기존 대기업 임원인사 허브의 연결을 설계한다.

## 1. 페이지와 파일 구조

| 경로 | 구현 범위 |
|---|---|
| `src/data/lgExecutiveAppointments2027.ts` | 출처, 법인별 발표, 인사·조직 변경, 전년 비교, FAQ, 메타, 검증 |
| `src/pages/reports/lg-executive-appointments-2027.astro` | 빌드 시 데이터 검증·렌더링, 메타·구조화 데이터 |
| `src/styles/scss/pages/_lg-executive-appointments-2027.scss` | 페이지에 한정한 표·카드·막대 스타일 |
| `public/og/reports/lg-executive-appointments-2027.png` | 공유 이미지. 44명 옆에 LG전자를 명시 |
| `src/data/majorGroupsExecutiveAppointments2027.ts` 및 허브 페이지 | LG 카드에서 상세로 연결. 기존 확인 상태와 그룹 집계 로직을 사용 |

슬러그는 `lg-executive-appointments-2027`, 공개 경로는 `/reports/lg-executive-appointments-2027/`, 분류는 `salary`다. 기존 허브와 동일하게 `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent`를 사용한다. 본문은 Astro 정적 렌더링으로 제공하고, 법인별 세부 내역은 기본 HTML `details`로 펼친다.

## 2. 데이터 계약

출처는 문서 ID, 제목, 발행처, URL, 발표일, 마지막 확인일을 가진다. 발표는 출처 ID와 법인 ID, 대상 시즌을 참조한다. 하나의 보도자료가 여러 법인을 포함할 경우 출처 ID를 공유하고 각 법인의 수치와 효력일은 개별 기록한다.

```ts
type EventKind = "promotion" | "newAppointment" | "transferIn" |
  "externalHire" | "movement" | "roleChange";
type Count =
  | { state: "known"; value: number }
  | { state: "undisclosed" | "unverified" };
type RankCount = { id: string; kind: EventKind; rankLabel?: string; count: Count };
type CompanyAnnouncement = {
  id: string;
  entityId: string;
  season: 2027;
  publishedAt: string;
  personnelEffectiveAt?: string;
  sourceIds: string[];
  counts: RankCount[];
  publishedTotal?: {
    value: number;
    label: string;
    includedCountIds: string[];
    sourceId: string;
  };
};
type Appointment = {
  id: string;
  person: string;
  entityId: string;
  previousEntityId?: string;
  previousRole?: string;
  role: string;
  kinds: EventKind[];
  leadershipRole?: "ceo" | "representativeDirector" | "businessHead";
  status: "current" | "announced" | "nominated" | "confirmed";
  effectiveAt?: string;
  approvalNote?: string;
  sourceIds: string[];
};
type OrganizationChange = {
  id: string;
  entityId: string;
  unit: string;
  change: string;
  effectiveAt?: string;
  sourceIds: string[];
};
```

인물 카드와 본문에 같은 인사가 등장할 때 동일 ID를 참조한다. 인물 사례는 일부 공개 사례이므로 발표 인원은 `counts`에서 읽는다. 이동과 승진이 동시에 발표된 이상우 사례는 한 인물 기록에 두 유형을 둔다. 팜한농 CEO 사례의 대상 법인은 팜한농이고 발표 출처는 LG화학이다. 하범종의 원장 보직과 대표이사 내정은 별도 상태로 기록한다. 날짜는 `YYYY-MM-DD`로 보존하고 효력일 미확인은 화면에 “확인 중”으로 표시한다.

### 초기 발표 데이터

| 법인 | 집계 | 표시 규칙 |
|---|---|---|
| LG전자 | 사장 2·부사장 3·전무 10·상무 29, 합계 44 | 공식 발표 집계. 인사 적용 2027-01-01, 조직개편 적용 2026-12-01 |
| LG CNS | 부사장 승진 1·전무 승진 2·상무 신규 선임 9·전입 1·영입 1 | 승진 3명과 신규 선임 9명을 본행에 표시하고 전입·영입은 세부 항목에 표시 |
| LG에너지솔루션 | 부사장 승진 1·전무 승진 4·상무 신규 선임 6, 합계 11 | 공식 발표 합계에 신규 선임 포함 |
| LG화학 | 부사장 승진 2·전무 승진 2·상무 신규 선임 9·수석연구위원 신규 선임 1, 합계 14 | 수석연구위원 1명 포함을 명시 |
| ㈜LG | 전무 승진 1·이동 4 | 법인 독립 행 |
| LG경영개발원 | 부사장·전무 승진 각 1·수석연구위원 선임 2·이동 3 | 원장과 대표이사 내정은 별도 보직. LG AI연구원 사례는 이 발표에 연결 |

초기 출처는 [LG전자](https://www.lg.co.kr/media/release/30800), [LG CNS](https://www.lg.co.kr/media/release/30811), [LG에너지솔루션](https://www.lg.co.kr/media/release/30807), [LG화학](https://www.lg.co.kr/media/release/30810), [㈜LG·LG경영개발원](https://www.lg.co.kr/media/release/30803) 발표를 사용한다.

### 전년 비교와 허브 연결

전년 숫자는 두 레코드로 보존한다. 비교 카드는 2027년도 발표가 함께 제시한 전년 33명과 올해 44명을 사용한다. 차이 11명, 증가율 `(44 - 33) / 33 × 100`을 같은 데이터에서 계산해 33.3%로 표시한다. 별도 2026년도 발표의 34명은 인도LG전자 2명 포함으로 주석에 표시하고 차이의 이유는 확인 중으로 둔다. [LG전자 2027년도 발표](https://www.lg.co.kr/media/release/30800) · [LG전자 2026년도 발표](https://www.lge.co.kr/story/newsroom/234451)

상세의 비교는 **2027년도 발표가 인용한 전년 대비**로 라벨링한다. 허브의 전년 값은 현재 34명과 인도LG전자 포함 범위를 보존하고 동일 범위 증감은 보류한다. LG 행 및 `#group-lg` 카드에 상세 링크를 추가하고, 범위가 공식 확인되면 상세 주석·FAQ와 허브를 함께 갱신한다. 허브 대표 수치 44명에는 LG전자 법인명을 붙인다.

## 3. 화면과 접근성

| 섹션 ID | 출력과 행동 |
|---|---|
| `summary` | 세 카드에 LG전자 44명·LG에너지솔루션 11명·LG화학 14명. 발표일과 마지막 확인일은 구분 |
| `company-comparison` | 여섯 법인의 이름·발표 규모·핵심 분야. 세부 직급, 인사 유형, 출처는 법인별 펼침으로 제공 |
| `lg-electronics-yoy` | 33명과 44명 가로 막대, 두 수치와 증감의 텍스트 표현, 34명 출처 주석 |
| `leadership` | 류재철 현 대표 상태, 백승태·이상우 사장 승진, 심규석·김무용·최학용 보직, 하범종 내정 절차 |
| `business-changes` | LG전자 로봇·AIDC 냉각과 두 시행일, LG CNS 배민·김지욱 및 AX, 배터리 품질·R&D, 화학 소재, LG AI연구원 EXAONE·Physical Intelligence |
| `faq` / `sources` | 검색 FAQ, 법인별 출처와 자료 확인일, 정정·후속 발표 내역 |

시각적 막대는 장식으로 두고 읽히는 수치와 단위를 제공한다. 비교표에 `caption`과 열·행 헤더를 지정한다. 좁은 화면에서 법인·규모·핵심 분야가 먼저 보이게 하고, 표가 넘칠 경우 표 컨테이너에만 가로 스크롤을 제공한다. 목차와 펼침은 키보드로 접근할 수 있게 한다. 주요 수치·FAQ·링크는 자바스크립트 없이 읽을 수 있게 한다.

## 4. SEO·등록·내부 링크

- `BaseLayout`에 제목, 설명, 사이트 기준 절대 canonical, OG 이미지와 기존 허브 패턴의 `Article` 구조화 데이터를 전달한다. 여러 위치에 쓰이는 제목·설명과 FAQ 문구는 데이터에서 참조한다.
- `src/data/reports.ts`에 등록하고 홈과 `src/pages/reports/index.astro`의 `reportMetaBySlug`에 `salary` 메타를 추가한다. `src/styles/app.scss`에 페이지 스타일을 `@use`하고, `public/sitemap.xml`에 canonical 경로를 등록한다.
- 상단과 하단에서 `/reports/major-groups-executive-appointments-2027/#group-lg`로 연결한다. 법인 범위 설명에는 `/reports/lg-group-ownership-2026/`, LG CNS에는 `/tools/ai-automation-hourly-roi/`와 `/tools/ai-stack-cost-calculator/`, 직장인 관련 콘텐츠에는 `/reports/large-company-salary-growth-by-years-2026/`를 사용한다.

## 5. 검증과 발행 조건

- 빌드 시 출처·법인 ID 참조, 중복 ID, 음수·비정수 인원, 발표 합계의 포함 항목과 합산을 검사한다. 공식 합계가 없는 회사는 해당 칸을 그대로 유지한다.
- 44·11·14명, LG CNS 3·9·1·1명, 33→44 및 34명 주석을 기획 데이터와 대조한다. 전체 법인의 가산 합계가 UI 및 OG에 표시되지 않는지 확인한다.
- LG전자 효력일 두 개와 하범종 내정 절차를 대조한다. LG디스플레이 등 추가 법인은 발행 직전 공식 발표를 확인해 보조 섹션 편입을 결정한다.
- 모바일 360px, 데스크톱 및 키보드 탐색에서 표·차트·펼침·목차·양방향 허브 링크를 확인한다. 프리뷰에서 canonical, OG, 사이트맵, 리포트 목록을 대조한다.
- 구현 후 `npm run check:all`과 `npm run build`를 실행하고 결과를 기록한다.
