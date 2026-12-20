# SK 임원인사 2027 상세설계

[원본 기획서](../../plan/202611/sk-executive-appointments-2027.md) · [상위 허브 설계](major-groups-executive-appointments-2027-design.md)

설계 및 자료 확인일은 2026-11-26 한국시간이다.

## 1. 페이지와 파일 구조

| 항목 | 설계 |
|---|---|
| 제목 | SK 임원인사 2027 \| CEO·사장단·AI·에너지 조직 변화 |
| URL·분류 | `/reports/sk-executive-appointments-2027/` · `report` / `salary` |
| 범위 | 2026년 10월 30일 그룹 사장단 발표, 주요 멤버사 후속 인사·조직개편 및 대표이사 선임 확인 현황 |
| 데이터 | `src/data/skExecutiveAppointments2027.ts`에 발표·보직·대표이사·멤버사 확인 상태·출처·FAQ 저장 |
| 페이지 | `src/pages/reports/sk-executive-appointments-2027.astro`에 빌드 시 정적 렌더링 |
| 스타일·OG | `src/styles/scss/pages/_sk-executive-appointments-2027.scss`, `public/og/reports/sk-executive-appointments-2027.png` |
| 공통 구성 | `BaseLayout`, `SiteHeader`, `CalculatorHero`, `InfoNotice`, `SeoContent` 재사용 |

## 2. 초기 데이터와 공식 출처

| 출처 ID | 자료와 역할 |
|---|---|
| `groupLeadership` | 2026-10-30 그룹 사장단·대표이사 내정·동남아 총괄 발표. [SK그룹 발표](https://sk.com/ko/media/news_view.jsp?idx=1779&pageNo=1) |
| `innovationLeadership` | 2026-10-30 에너지 계열 보직과 전력 사업 방향. 정승일 총괄사장, 강동수 SK이노베이션·SK에너지 사장 보직은 2026-11-01 적용. [SK이노베이션 발표](https://askinno.com/archives/172520) |
| `hynixPrior`, `hynixAgm` | SK하이닉스의 2026년도 HBM·AI 조직과 주총 당시 대표이사 확인. [2026년도 조직개편·임원인사](https://news.skhynix.co.kr/executive-personnel-and-organizational-reorganization-2026/) · [정기주주총회](https://news.skhynix.co.kr/78th-annual-general-meeting/) |
| `telecomPrior` | 정재헌 CEO와 MNO·AI 양대 CIC의 2026년도 배경. [SK텔레콤 2026년도 조직개편](https://news.sktelecom.com/216688) |

| 법인·조직 | 인물 | 초기 표시 |
|---|---|---|
| SK㈜ | 장용호·김선혁 | 장용호 대표이사 유임, 김선혁 담당 사장 승진 |
| SK이노베이션 | 정승일·강동수 | 정승일 총괄사장 보임·CEO 내정, 강동수 사장 보임·각자대표 내정. 11월 1일은 사장 보직 적용일 |
| SK에너지 | 강동수 | 사장 겸직 및 대표이사 내정. 대표이사 효력일은 법인별로 확인 |
| SK지오센트릭 | 김원기 | SK엔무브 CIC 사장과 SK지오센트릭 사장 겸직 발표. 대표이사 효력은 공시 확인 후 표시 |
| SK디스커버리 | 윤병석 | 대표이사 내정 |
| SK가스 | 송경열 | 사장 승진·대표이사 내정 |
| 수펙스추구협의회 | 권영수 | 담당 사장 승진 |
| 동남아 총괄 | 추형욱 | 지역 총괄 신설·보임. 미주·중국·일본 총괄과 함께 조직 맥락을 설명 |
| SK하이닉스·SK텔레콤 | — | 2027년 별도 임원인사와 조직개편 공식 자료 확인 중. 2026년도 정보는 연도를 붙여 배경으로 노출 |

## 3. 데이터 계약과 표시 규칙

```ts
type EventKind = "leadership" | "officers" | "organization" | "representativeFiling";
type Source = { id: string; title: string; url: string; publishedAt: string; checkedAt: string };
type Announcement = {
  id: string;
  season: 2026 | 2027;
  entityId: string;
  kind: EventKind;
  sourceId: string;
};
type RoleChange = {
  id: string;
  personId: string;
  entityId: string;
  previousRole?: string;
  announcedRole: string;
  kind: "promotion" | "assignment" | "concurrent";
  effectiveAt?: string;
  announcementId: string;
};
type Representative = {
  id: string;
  entityId: string;
  personId: string;
  priorPersonId?: string;
  roleLabel: string;
  status: "retained" | "nominated" | "confirmed";
  effectiveAt?: string;
  approvalNote?: string;
  announcementId: string;
};
type FollowUp = {
  entityId: string;
  kind: "officers" | "organization" | "representativeFiling";
  checkedAt: string;
} & (
  | { state: "checking" }
  | { state: "scheduled"; scheduledAt: string; sourceId: string }
  | { state: "confirmed"; announcementId: string }
);
```

법인과 하위 조직은 `entityId`로 식별하고 조직 유형과 소속 법인을 갖는다. 같은 강동수 `personId`를 두 법인 기록에 사용한다. 정승일과 강동수는 SK이노베이션 내정 행을 각각 갖는다. 보임과 대표이사 사건은 효력일을 독립 기록한다. 날짜가 확인되지 않으면 ‘효력일 확인 중’을 표시한다. 이전 대표이사도 공식 근거를 확보한 행에서 표시한다.

`buildLeadershipRows`는 2027년 발표만 대상으로 법인별 대표이사 상태와 직책을 렌더링한다. `buildFollowUpCards`는 멤버사별 2027년 상태와 2026년 배경을 읽어 각기 제목과 기준일을 붙인다. 후속 선임 공시가 있으면 새 발표 기록을 추가하고 현재 대표이사 상태를 갱신한다. 최초 내정 발표와 확인 근거는 이력에 보존한다.

승진·신규 선임 인원과 전년 증감은 법인·직급·포함 기준이 확인된 자료에서 계산한다. 초기 페이지는 사장단과 법인별 보직을 비교하는 표를 제공한다. 인원 차트는 비교 가능한 자료를 확보한 경우에 추가 검토한다. `validateSkData`에서 ID 중복, 출처 참조, 2027년 확인 상태에 연결된 발표의 연도·법인·유형 일치를 검증한다.

## 4. 화면과 상호작용

| 앵커 | 내용 |
|---|---|
| `#overview` | 10월 30일 발표, SK㈜ 유임, SK이노베이션 대표 내정, 동남아 총괄 신설, 자료 확인일과 허브 링크 |
| `#leadership` | 회사·인물·대표이사 상태를 앞에 배치. 이전·발표 보직, 효력일과 출처를 같은 행에 제공 |
| `#energy` | 정승일의 전력 사업, 강동수의 수익성·현금흐름과 투자, 김원기의 화학 사업 경쟁력, SK가스·SK디스커버리 인사 |
| `#affiliates` | SK하이닉스·SK텔레콤의 후속 임원인사·조직개편 확인 상태와 2026년도 AI 메모리·통신 및 AI 사업 배경 |
| `#global` | 추형욱과 동남아 총괄의 현지 연구개발·사업화 방향, 권영수와 수펙스의 멤버사 협업 |
| `#analysis` | 김선혁 사장 승진과 사업 구성 조정·재무 건전성의 공식 방향, 편집부 해석을 표시한 에너지·AI 분석 |
| `#sources`, `#faq` | 발표 원문, 정정·후속 발표 이력, 기획서의 FAQ 7개, 관련 리포트와 허브 링크 |

```astro
<BaseLayout {...layoutProps}>
  <SiteHeader />
  <main class="container page-shell report-page ske-page">
    <div id="overview">
      <CalculatorHero {...heroProps} />
      <InfoNotice {...scopeNotice} />
    </div>
    <!-- 앵커 목차, 법인별 표, 에너지·멤버사·글로벌·해석 섹션 -->
    <section id="sources" aria-labelledby="sk-sources-title">
      <h2 id="sk-sources-title">공식 자료와 갱신 이력</h2>
      <!-- 공식 출처 링크와 기본 details/summary -->
    </section>
    <SeoContent {...seoProps} />
  </main>
</BaseLayout>
```

앵커와 기본 `details/summary`로 이동·펼침을 구현한다. 브라우저가 펼침 상태를 관리한다. `.ske-table-scroll`에 접근 가능한 이름과 키보드 포커스를 지정하고 표의 캡션과 행·열 헤더를 제공한다. 320px에서 표만 가로 스크롤한다. 멤버사 카드는 작은 화면에서 한 열, 768px 이상에서 두 열로 배치한다. 상태는 ‘유임’, ‘내정’, ‘확정’, ‘공식 자료 확인 중’ 텍스트를 표시한다.

## 5. 허브 연결과 구현 완료 조건

- 상세 라우트를 추가하는 변경에서 허브의 SK `detailPath`를 설정한다. 상세 상·하단은 `/reports/major-groups-executive-appointments-2027/`로 연결한다.
- 허브는 상세 데이터 모듈의 그룹 사장단 발표일·출처와 검증된 CEO 상태를 가져와 기존 허브 타입으로 변환한다. 내정은 내정으로 표시하고, 멤버사별 확인 범위를 반영해 그룹 상태를 산출한다. 상세 데이터는 허브를 가져오지 않는다.
- SK 지분구조, SK하이닉스 성과급·실적 비교, 반도체 투자와 AI 자동화 콘텐츠 경로를 확인 후 연결한다. `src/data/reports.ts`, 홈·리포트 목록의 `reportMetaBySlug`, `src/styles/app.scss`, `public/sitemap.xml`에 등록한다. OG에는 시즌·SK·사장단 및 조직 변화를 담고, `BaseLayout`은 정규 URL·OG·`Article` 메타를 제공한다.

1. 발행 직전에 법인별 선임 공시와 멤버사 후속 원문을 확인한다.
2. 데이터·표·본문·FAQ를 작성한 뒤 목록·OG·사이트맵과 허브 양방향 링크를 등록한다.
3. `npm run check:all`과 `npm run build`를 실행하고 모바일·링크·메타를 확인한다.

- [ ] 내정과 선임 확정, 사장 보임 적용일과 대표이사 효력일이 구분된다.
- [ ] 강동수의 두 법인 역할과 김원기의 CIC 겸직이 정확하며 인원 집계에 중복이 없다.
- [ ] SK하이닉스·SK텔레콤의 2026년 배경과 2027년 확인 상태가 각각 보인다.
- [ ] 전력 사업·동남아 총괄·포트폴리오 설명의 공식 근거를 찾을 수 있다.
- [ ] 모바일 표 스크롤과 키보드 펼침, 허브 왕복 링크, FAQ·OG·사이트맵이 정상이다.
