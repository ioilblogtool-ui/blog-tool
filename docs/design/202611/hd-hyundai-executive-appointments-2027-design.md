# HD현대 임원인사 2027 상세설계

[원본 기획서](../../plan/202611/hd-hyundai-executive-appointments-2027.md) · [상위 허브 설계](major-groups-executive-appointments-2027-design.md)

설계 및 자료 확인일은 2026-11-26 한국시간이다.

## 1. 개요와 파일 구조

| 항목 | 설계 |
|---|---|
| 제목 | HD현대 임원인사 2027 \| 77명 승진·신규 선임과 조선·AX 변화 |
| 경로·분류 | `/reports/hd-hyundai-executive-appointments-2027/` · `report` / `salary` |
| 범위 | 2026년 10월 사장단, 11월 후속 임원인사, 확인된 대표이사 선임과 후속 조직개편 |
| 시즌 표기 | 제목의 2027은 다음 해 경영을 준비하는 인사 시즌이다. 회사 발표의 ‘2026년도’ 명칭과 실제 발표일을 첫 화면에 병기한다. |
| 데이터 | `src/data/hdHyundaiExecutiveAppointments2027.ts` |
| 정적 페이지 | `src/pages/reports/hd-hyundai-executive-appointments-2027.astro` |
| 스타일·OG | `src/styles/scss/pages/_hd-hyundai-executive-appointments-2027.scss`, `public/og/reports/hd-hyundai-executive-appointments-2027.png` |
| 공통 구성 | `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent` 재사용 |

## 2. 발표와 대표이사 상태

| 날짜 | 사건과 적용 기준 |
|---|---|
| 2026-10-07 | 그룹 사장단 발표. 이상균은 그룹 조선사업 총괄 보임, 조민수는 사장 승진과 안전총괄 대표이사 내정, 한주석·박찬혁은 사장 승진으로 기록한다. [회사 사장단 보도자료](https://www.newswire.co.kr/newsRead.php?no=1044134&picno=607731) · [당일 보도](https://www.yna.co.kr/amp/view/AKR20261007077300003) |
| 2026-11-02 | 후속 임원인사. 부사장·전무 승진과 상무 신규 선임을 발표했다. [회사 배포자료 재게시본](https://ebs.publicnow.com/view/E00ECDCDE643A5D67219C6F93E376D173CF93CEE) · [공개 명단](https://www.yna.co.kr/view/AKR20261102055900003) |
| 2026-11-23 | HD현대중공업 이사회 결의일 및 대표이사 변경일. 공시 재현본에서 각자대표가 이상균·금석호에서 이상균·조민수로 변경된 것을 확인했다. 발행 전 접수번호로 공식 원문을 대조한 뒤 현재 상태와 변경일을 표시한다. [공시 재현본](https://samara.kr/disclosure/20261123800342) · [DART 원문 조회](https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261123800342) |

10월 내정과 11월 선임을 별개 사건으로 저장한다. 대표 체제의 권한 구분은 11월 공시의 ‘각자대표’ 표기를 따른다. 조선사업 총괄 보임은 그룹 업무분장으로 표시한다. 11월 2일 재게시본의 10월 12일 과거 일자 표기는 검증 메모에 남기고, 10월 사장단 발표일에는 당시 자료가 뒷받침하는 10월 7일을 적용한다. 조직개편과 경영계획 전략회의 결과는 확인 상태를 각각 관리한다. 회의 개최 계획은 결과의 근거와 별도로 기록한다.

## 3. 데이터 계약과 검증 기준

```ts
type Rank = "vicePresident" | "seniorExecutive" | "executive";
type Source = {
  id: string; title: string; url: string; checkedAt: string;
  kind: "company" | "companyReprint" | "filing" | "filingReprint" | "reference";
};
type Announcement = {
  id: string; season: 2027; originalTitle: string; originalYear?: number;
  kind: "leadership" | "officers" | "representative" | "organization" | "businessPlan";
  announcedAt: string; effectiveAt?: string; entityIds: string[]; sourceIds: string[];
};
type Officer = {
  id: string; personName: string; entityId: string; rank: Rank;
  appointment: "promotion" | "newAppointment"; specialist?: true;
  announcementId: string; sourceId: string;
};
type LeadershipEvent = {
  id: string; personName: string; entityId: string; announcedRole: string;
  previousRole?: string;
  kind: "promotion" | "assignment" | "nomination" | "appointment";
  effectiveAt?: string; announcementId: string;
};
type FollowUp =
  | { state: "checking"; checkedAt: string }
  | { state: "confirmed"; checkedAt: string; announcementId: string };
```

법인명은 발표 명단의 소속 기준으로 매핑한다. 인물 ID는 한 발표 내 동명이인을 구분하며, 동일 원문과 재게시본에서 반복된 행은 출처를 합친다. 전문위원 3명은 원문의 상무 신규 선임 구획에 포함하고 개별 레코드에 표시한다. `summarizeOfficers`는 11월 2일 발표의 명단을 법인·직급으로 집계해 요약·표·차트·FAQ에 전달한다. 직급 비중은 각각 77명으로 나눈 뒤 표시 단계에서 소수 첫째 자리로 반올림한다. 7명 9.1%, 23명 29.9%, 47명 61.0%다. **승진 30명, 상무 신규 선임 47명, 후속 인사 합계 77명**을 각각 표시한다.

| 14개 법인 검증값 | 부사장 승진 | 전무 승진 | 상무 신규 선임 | 합계 |
|---|---:|---:|---:|---:|
| HD현대중공업 | 2 | 5 | 15 | 22 |
| HD현대오일뱅크 | 1 | 5 | 9 | 15 |
| HD한국조선해양 | 2 | 3 | 5 | 10 |
| HD건설기계 | 1 | 3 | 4 | 8 |
| HD현대일렉트릭 | 1 | 2 | 4 | 7 |
| HD현대삼호 | 0 | 1 | 3 | 4 |
| HD현대마린솔루션 | 0 | 1 | 1 | 2 |
| HD현대로보틱스 | 0 | 0 | 2 | 2 |
| HD현대 | 0 | 0 | 2 | 2 |
| HD현대마린엔진 | 0 | 1 | 0 | 1 |
| HD현대사이트솔루션 | 0 | 0 | 1 | 1 |
| HD현대에너지솔루션 | 0 | 0 | 1 | 1 |
| AMC사이언스 | 0 | 1 | 0 | 1 |
| 씨마크서비스 | 0 | 1 | 0 | 1 |
| 합계 | 7 | 23 | 47 | 77 |

`validateHdHyundaiData`에서 중복 행과 출처·발표 참조, 직급과 인사 유형 조합, 14개 법인별 교차 합계 및 전문위원 3명 포함 여부를 검사한다. 0은 해당 발표 명단 범위에 이름이 없는 경우에 사용한다. 다른 발표의 확인 중·미공개 값에는 상태를 표시한다. 직급별 회사 발표값에 ‘공식 발표’, 표·비중에 ‘공개 명단 및 발표 수치 기반 계산’을 표시한다.

## 4. 화면 구성과 상호작용

| 앵커 | 표시 내용 |
|---|---|
| `#overview` | 두 발표일, 승진·신규 선임 77명, 직급별 7·23·47명, 시즌·회사 발표 명칭과 기준일 |
| `#leadership` | 이상균 총괄 보임, 사장 승진 3명, 조민수 내정과 후속 대표이사 선임 이력 |
| `#comparison` | 직급별 인원·비율, 14개 법인 표, 후속 인사 합계 기준 가로 막대 |
| `#shipbuilding` | 그룹 조선사업 조정과 계열사 협업, HD현대중공업 안전총괄. 조직도 표현은 공식 근거가 확보될 때 적용 |
| `#industries` | HD현대일렉트릭 7명·HD건설기계 8명·HD현대오일뱅크 15명과 각 직급 구성 |
| `#transformation` | 해외사업, AX·DX에 관한 회사 설명과 편집부 해석, 후속 조직개편·경영계획 확인 상태 |
| `#sources`, `#faq` | 공식 자료와 명단, 변경 이력, 기획서 FAQ 7개, 허브 및 관련 콘텐츠 |

```astro
<BaseLayout {...layoutProps}>
  <SiteHeader />
  <main class="container page-shell report-page hdh-page">
    <div id="overview">
      <CalculatorHero {...heroProps} />
      <InfoNotice {...scopeNotice} />
    </div>
    <section id="comparison" aria-labelledby="hdh-comparison-title">
      <h2 id="hdh-comparison-title">직급·법인별 후속 임원인사</h2>
      <!-- 빌드에서 같은 데이터로 표와 막대를 렌더링 -->
    </section>
    <!-- 사장단·사업군·후속 발표·출처 -->
    <SeoContent {...seoProps} />
  </main>
</BaseLayout>
```

사장단 섹션을 비교표보다 먼저 렌더링한다. 막대는 법인 합계 내림차순으로 정렬하고 동률은 표의 법인 순서를 따른다. 공통 축은 0에서 최대 법인 인원까지 사용한다. 법인명과 수치를 텍스트로 제공하고 막대 자체는 보조 시각 요소로 둔다. 표는 캡션, 행 헤더와 열 헤더를 제공한다. `.hdh-table-scroll`에 이름과 키보드 포커스를 지정해 320px에서 해당 영역만 가로 스크롤한다. 요약 카드는 모바일 한 열, 768px부터 다열이다. 목차는 앵커, 출처 이력은 기본 `details/summary`를 사용하며 펼침 상태는 브라우저가 관리한다.

## 5. 허브 연결과 등록

- 상세 상·하단에 `/reports/major-groups-executive-appointments-2027/`를 연결하고 상세 라우트 추가와 함께 허브 HD현대 그룹의 `detailPath`를 설정한다.
- 허브가 상세 데이터의 사장단·후속 임원 발표와 공식 확인된 대표이사 변경을 기존 형식으로 읽도록 한다. 허브 승진 지표에 값을 연결한다면 **부사장·전무 30명**에 법인·직급 범위를 붙여 사용한다. 상무 신규 선임 47명과 77명 합계는 발표 범위 요약에 표시한다. 동일 기준의 전년 자료를 확보할 때 증감을 표시한다.
- `src/data/reports.ts`, 홈·리포트 목록의 `reportMetaBySlug`, `src/styles/app.scss`, `public/sitemap.xml`을 등록한다. `BaseLayout`에 정규 URL·OG·Article 구조화 데이터를 전달한다. OG에는 77명을 ‘승진·신규 선임’으로 명시한다.
- HD현대 지분구조, 대기업 연봉, 조선 성과급 및 AI 자동화 관련 경로는 실제 라우트 확인 후 연결한다.

## 6. 구현 순서와 인수 기준

1. 사장단·후속 임원 원문과 11월 23일 공시를 대조한다. 후속 조직개편과 전략회의 결과를 확인한다.
2. 인물 명단과 발표를 코드로 옮기고 직급·법인 교차 합계 검증을 통과시킨다. 화면과 허브 링크를 구현한 뒤 목록·메타·사이트맵을 등록한다.
3. `npm run check:all` 및 `npm run build`를 실행하고 아래 값을 확인한다.

- [ ] 회사 원문 연도와 리포트 시즌, 10월 7일과 11월 2일, 내정과 선임 변경일을 구분한다.
- [ ] 사장 승진 3건과 11월 77명을 각각 표시한다. 14개 법인 합계, 전문위원 3명, 직급별 비중이 일치한다.
- [ ] 320px에서 표만 스크롤하며 막대·표 숫자, 키보드 포커스, 허브 왕복 링크, 출처·FAQ·OG가 정상이다.
