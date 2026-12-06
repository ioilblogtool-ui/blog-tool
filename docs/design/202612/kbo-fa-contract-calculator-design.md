# KBO FA 계약금 세후 계산기 상세 설계

신규 스포츠 계산기 · /tools/kbo-fa-contract-calculator/ · [공통 계약 데이터](kbo-fa-data-design.md)

## 화면과 파일 구조

| 파일 | 역할 |
| --- | --- |
| src/pages/tools/kbo-fa-contract-calculator.astro | 기존 BaseLayout, SiteHeader, SimpleToolShell, CalculatorHero, ToolActionBar, SeoContent 조합 |
| src/data/kboFaContractCalculator.ts | 메타, 예제, FAQ, 관련 링크, 공개 예제 계약 변환 |
| src/lib/kboFaCashFlow.ts | 지급 입력 정규화, 계약별 검증과 연도 그룹핑, 승인된 규칙을 사용하는 계산 |
| src/styles/scss/pages/_kbo-fa-contract-calculator.scss | .kfa-calc 아래 입력 행, 결과 표, 연도별 비교 스타일 |

페이지의 Astro 처리 스크립트에서 입력 이벤트를 연결하고 계산 모듈을 불러온다. 사용자 입력은 브라우저에서 처리한다.

~~~astro
<SimpleToolShell calculatorId="kbo-fa-contract-calculator" pageClass="op-page kfa-calc">
  <Fragment slot="hero"><CalculatorHero /></Fragment>
  <Fragment slot="actions"><ToolActionBar /></Fragment>
  <Fragment slot="aside"><!-- 계약 기본값과 지급 일정 입력 --></Fragment>
  <!-- 입력 오류·요약·지급연도별 표·귀속연도별 표·시나리오 차이 -->
  <Fragment slot="seo"><SeoContent /></Fragment>
</SimpleToolShell>
~~~

모바일은 입력 → 검증 오류 → 결과 순서다. 지급표와 귀속표를 제목과 단위로 구분한다. 기본 시나리오 하나를 먼저 보여주고, 비교를 켜면 같은 계약의 지급 일정 또는 옵션 수령액 차이를 보여준다.

## 입력·상태·출력 계약

~~~ts
type PaymentKind = "bonus" | "salary" | "option";
type PaymentDraft = {
  id: string;
  kind: PaymentKind;
  calendarYear: string;
  amount: string;
};
type Scenario = {
  id: string;
  contractStartYear: number;
  contractYears: number;
  signingBonusWon: number | null;
  maxOptionWon: number | null;
  payments: PaymentDraft[];
};
type AnnualResult = {
  year: number;
  signingBonusWon: number;
  salaryWon: number;
  optionWon: number;
  grossWon: number;
  withholdingWon: number | null;
  paidNetWon: number | null;
};
~~~

- 계약기간, 계약금 지급행, 연도별 연봉, 옵션 지급행을 입력한다. 연봉 균등 배분은 명시적으로 선택한 경우에만 자동 채운다. 사용자 입력의 행 ID는 연도 변경과 행 삭제 후에도 안정적이어야 한다.
- 원·만 원·억 원은 입력에서 정수 원으로 변환하고 금액 단위에 필요한 소수 자릿수만 허용한다. 음수, 무한대, 소수 원, 계약금 지급 합계 불일치, 옵션 상한 초과는 오류다. 미확정 지급일은 빈 상태로 남긴다.
- 지급연도는 계약기간 밖에서도 가능하다. 지급일 전체가 필요한 귀속 규칙이 확인되면 연도만 입력받는 UI를 날짜 입력으로 확장한다. 귀속연도는 근거가 확인된 규칙에서 도출하고, 필요한 사실이 빠지면 해당 세후 결과를 미확정으로 표시한다.
- 리포트에서 진입할 때 공개 계약 ID로 기간과 계약금·옵션 등 공개 조건만 불러온다. 발표 연봉 합계와 연도별 지급액을 구분한다. 없는 지급 일정은 빈 상태다. 다른 소득·필요경비·공제는 공유 링크에 넣지 않는다.

## 계산 흐름

1. parseScenario에서 입력을 정규화하고 행별 오류를 만든다. 지급 합계가 계약 총액의 가정과 일치하는지 확인한다. 금액이 유효한 행만 부분 합산해 확정값처럼 표시하는 방식은 사용하지 않는다.
2. groupByPaymentYear에서 계약금·연봉·옵션을 합산한다. 해당 연도 원천징수 기준이 확인되면 지급 시 수령액을 계산한다. 지급 시 수령액은 세전 지급액에서 원천징수를 뺀 값이다.
3. buildTaxBase에서 규칙 적용에 필요한 사실과 적용 연도, 다른 종합소득·필요경비·공제의 사용자 입력을 확인한다. 지급행을 세무상 귀속연도로 분류한다.
4. estimateIncrementalTax에서 같은 귀속연도의 전체 추정 세액과 계약 수입을 제외한 기준 시나리오의 추정 세액 차이를 구한다. 세목별 분류, 공제, 차감과 반올림 규칙은 세무 검토 결과에 따른다. 원천징수는 결제 흐름과 신고 정산에서 연결하고 계약 최종 세부담에 중복 합산하지 않는다.
5. 비교 결과는 지급연도 합집합으로 맞춰 보여준다. 실제 정산 지급일을 모를 때는 귀속연도별 추정 정산으로만 표시하고 특정 지급연도 현금흐름에 합산하지 않는다.

## 세무 설계 확정 항목

국내 거주 선수를 초기 범위로 둔다. 직업운동선수의 사업활동 관련 전속계약금은 소득세법 시행령 제37조 제1항과 프로야구 선수 판결을 출발점으로 삼는다. 해당 계약의 연봉·옵션 분류, 선급·분할 귀속시기, 원천징수 적용과 세액공제, 지방소득세, 필요경비·다른 소득 반영, 실제 신고·정산 시점은 검토 결과를 구현 설계에 기록한다. 검토 전에는 세전 예제로 로직을 검증하며 공개 페이지의 세후값은 적용 규칙과 검산값이 확보된 뒤 제공한다. [소득세법 시행령 제37조](https://law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=126408) · [관련 판결](https://law.go.kr/LSW/precInfoP.do?precSeq=210033)

## 검산 사례와 등록

| 사례 | 기대 결과 |
| --- | --- |
| 계약금 20억, 연봉 연 5억, 4년, 옵션 0원 | 계약 전체 세전 40억 |
| 같은 계약, 계약금 10억씩 2년 분할 | 총액 40억 유지, 첫 두 지급연도 세전 15억씩 |
| 같은 계약, 마지막 해 옵션 4억 달성 | 전체 44억, 마지막 해 세전 9억 |
| 합계 20억 계약금에 지급행 19억 | 차액 1억 표시, 결과 갱신 보류 |
| 공시 계약에 지급 일정 누락 | 공개 금액만 채움, 일정 입력 전 연도별 결과 미확정 |
| 원천징수 후 추가 납부·환급, 지급과 귀속연도 불일치 | 승인된 세무 검산표와 각각 대조하고 최종세액 중복 차감 점검 |

src/data/tools.ts, src/pages/tools/index.astro, src/pages/index.astro, src/styles/app.scss, public/sitemap.xml에 기존 KBO 연봉계산기의 스포츠 등록 방식을 따른다. WebApplication, 표시되는 FAQ, 전용 OG, 두 리포트에서의 링크를 확인한다. 변경 시 npm run check:all, npm run build와 scripts/check-*.mjs 검증 후 모바일과 데스크톱에서 키보드 입력, 오류 이동, 초기화, 시나리오 변경을 확인한다.
