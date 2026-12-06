# KBO FA 공통 계약 데이터 설계

기획 원본 [KBO FA 콘텐츠 기획](../../plan/202612/kbo-fa-2027.md)

시즌 현황과 역대 순위는 Astro 빌드 시 같은 계약 원장을 읽는다. 승인 명단은 별도 데이터이며, 브라우저에는 화면에 필요한 공개 필드만 전달한다.

## 파일 구조

| 파일 | 책임 |
| --- | --- |
| src/data/kboFaContracts.ts | 계약 원장, 계약 자료 기준 시각과 역사 집계 범위 |
| src/data/kboFa2027.ts | 승인 공시 메타, 선수·원소속·등급·공시 순서, 공식 예외 상태 |
| src/lib/kboFaMetrics.ts | 시즌 행 결합, 구단별 합산, 순위와 기간 대응 검증 |
| src/data/kboFaTop10.ts | 역대 리포트 메타·FAQ·관련 링크, 검증된 계약을 읽는 뷰 모델 |

## 타입 계약

~~~ts
type Won = number;
type TeamId = string;
type Cash = Won | null;
type Source = { url: string; publisher: string; publishedOn: string };
type Grade = "A" | "B" | "C";
type ApprovedPlayer = {
  playerId: string;
  name: string;
  originalTeamId: TeamId;
  grade: Grade;
  noticeOrder: number;
  officialExit?: { reason: "은퇴" | "권리 포기" | "기타"; source: Source };
};
type Contract = {
  id: string;
  playerId: string;
  faSeason: number | null;
  playerName: string;
  priorTeamId: TeamId | null;
  signedTeamId: TeamId;
  kind: "fa" | "return" | "non-fa" | "unverified";
  announcedOn: string;
  guaranteedYears: number | null;
  maxYears: number | null;
  maxTotalWon: Cash;
  maxTotalIncludesOptions: boolean | null;
  signingBonusWon: Cash;
  announcedSalaryWon: Cash;
  guaranteedSalaryWon: Cash;
  maxOptionWon: Cash;
  verifiedGuaranteedTotalWon: Cash;
  sources: Source[];
};
~~~

금액은 0 이상 안전 정수다. null은 확인 불가, 0은 공식적으로 확인된 0원이다. ID는 선수명이나 구단 표시명과 분리한다. 구단명이 바뀐 경우 합산은 일관된 프랜차이즈 ID를 쓰고 계약 당시 명칭은 표시용으로 보존한다. 발표일과 FA 시즌은 독립 필드다. 보장 총액은 발표가 명시했거나 전액 보장 조건을 원문에서 확인한 경우에만 넣는다.

## 실제 자료로 확인하는 레코드

구자욱은 FA 시즌 2027, 발표일 2026-12-03, 삼성에서 SSG로 이동, 기간 8년, 발표 최대액 30,800,000,000원, 계약금 15,000,000,000원, 발표 연봉 12,900,000,000원, 옵션 2,900,000,000원이다. 이 예제는 연봉 합계와 보장 연봉을 분리한다. 보장 합계 필드는 근거 확인 전 null이며, 연평균 최대액은 3,850,000,000원이다. [SSG 공식 발표](https://www.ssglanders.com/media/news/detail?idx=19964)

## 집계와 갱신

- 시즌 리포트는 승인 선수 전원을 기준으로 왼쪽 결합한다. 해당 시즌의 공식 FA 계약을 찾고, 원소속과 계약 구단 일치 여부로 잔류·이적을 파생한다. 계약이 없으면 공시로 확인된 예외 상태를 먼저 적용한다. 전수 대조가 끝난 기본 행은 미계약으로 표시한다.
- 정정은 동일 ID를 수정한다. 동일 선수·시즌에 충돌하는 신규 계약은 기존 계약의 효력과 정정 관계를 먼저 확인한다. 명단·구단·등급은 공시를 우선하고 계약 구성은 계약 구단 발표 원문을 확인한다. 출처 간 충돌은 확인 중으로 표시한다.
- 계약 최대 총액의 범위와 기간을 확인한 경우에만 연평균을 계산한다. 순위의 연평균 비교는 원 단위 금액과 연수의 분수값 기준이며, 표시 반올림으로 동률을 만들지 않는다.
- 구단별 합계는 계약을 지불하는 구단 기준이다. 최대액과 보장액의 공개 건수를 각각 센다. 모든 행이 미공개면 합계도 미공개이며, 일부만 공개면 확인된 부분합과 공개 건수를 함께 표시한다.
- 검수에서 중복 ID, 대상 시즌 승인명단 누락, 음수·소수 원 단위, 보장액이 최대 총액을 초과하는 사례, 금액과 기간 범위 불일치, 출처 없는 공식 상태를 검출한다. 항목 합이 발표 최대액과 다르면 계약 구조를 확인하고 임의 보정 없이 원문을 함께 표시한다.

## 발행 운영

공시 기준일과 계약 전수 대조 시각을 따로 저장한다. 구단 발표가 추가되면 원장 수정 → 양쪽 리포트 집계 재산출 → 변경 이력·SEO 변경일 갱신 → 검수 순으로 진행한다. 최근 시점에 다시 봤다는 이유만으로 Article 변경일을 바꾸지 않는다.

[시즌 현황](kbo-fa-2027-design.md) · [역대 순위](kbo-fa-top10-design.md) · [세후 계산기](kbo-fa-contract-calculator-design.md)
