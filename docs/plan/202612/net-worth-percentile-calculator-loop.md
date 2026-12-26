# 추적 값이 붙은 주소에서 입력이 바뀌는 오류 수정 기획

- 대표 URL: /tools/net-worth-percentile-calculator/ (이상이 보인 계산기 9개와 같은 약점이 있는 2개, 모두 11개를 고친다)
- 고른 근거: 2026-12-25 루프에서 같은 형태의 오류를 발견(큐 33번). 오류 수정이라 30일 규칙의 예외다.

## 지금 페이지의 문제 (실제로 열어 확인)

2026-12-26에 `origin/main`(033832b) 빌드를 띄워 `/tools/`에 연결된 계산기 193개를 `?utm_source=x`가 있을 때와 없을 때로 열고 입력값과 본문을 비교했다. 9개가 달랐다.

| 계산기 | 원래 | 추적 값이 붙으면 |
|---|---|---|
| 순자산 상위 % (`net-worth-percentile-calculator`) | 상위 약 44% | 모든 금액 0, 상위 약 97% |
| 명절 보너스 세후 (`holiday-bonus-after-tax-calculator`) | 451,500원 | 0원 |
| 단기 육아휴직 (`short-term-parental-leave-calculator`) | 288만원 | 0만원 |
| 부모님 복지 진단 (`parent-welfare-diagnosis-calculator`) | 68세 3인, 176만원 | 0세 0인, 117만원 |
| 교육급여 (`education-benefit-eligibility-calculator-2026`) | 4인 가구, 학생 2명 | 1인 가구, 학생 0명 |
| 침수차 보험 (`flood-car-insurance-calculator`) | 손해율 56.3% | 차량가액 0원, 0% |
| 귀성 비용 (`hometown-trip-cost-calculator`) | 성인 2명 275,200원 | 성인 1명 137,600원 |
| 여행 경비 정산 (`travel-expense-split`) | 예시 비용 3개 | 다른 기본값 |
| 해외여행 비용 (`overseas-travel-cost`) | 예시 안내 | "공유된 링크 입력값을 불러왔습니다" 문구(값은 같음) |

원인은 주소에 값이 하나라도 있으면 공유 링크로 보는 조건(`if (!params.size) return`)이다. 광고 클릭, 메신저, 뉴스레터는 주소에 `utm_*`, `gclid`, `fbclid`, `NaPm` 같은 값을 붙인다. 여기에 더해 주소에 없는 값을 숫자로 바꾸면 0이 되어(`Number("")`) 기본값을 쓰지 못한다.

방문자 가운데 몇 명이 이런 주소로 들어오는지는 확인하지 못했다.

## 검색자가 알고 싶은 것

어떤 경로로 들어와도 처음부터 정상 예시와 결과를 보는 것.

## 바꿀 것 / 바꾸지 않을 것

- 바꿀 것: 9개와 같은 약점이 숨어 있는 2개(`beolcho-cost-calculator`, `first-birthday-party-cost`)까지 11개 스크립트에서 "계산기가 쓰는 값이 있을 때만" 주소를 복원. 주소에 없는 숫자는 기본값을 쓰게 함. 다시 생기지 않도록 검사 스크립트 추가.
- 바꾸지 않을 것: 공유 링크 형식, 계산식, 화면 문구, 페이지 파일(`.astro`).

## 같은 값을 쓰는 곳

검색: `params.size`, `params.toString()` (`public/scripts/`)

- `params.size` 조건은 스크립트 11개에 있고 모두 고친다. `params.toString()` 조건을 쓰는 2개(`ai-automation-hourly-roi`, `coin-dca-calculator`)는 없는 값에 기본값을 쓰므로 고치지 않는다.
- 큐에 적혀 있던 `ai-side-income-calculator`는 실제로 열어 보니 정상이다.
- 기획 검증자가 sitemap의 나머지 도구·리포트·play까지 모두 372개 주소를 같은 방법으로 비교했고, 다른 곳은 위 9개뿐이었다.

## 성공 지표

11개 계산기를 `?utm_source=x`로 열었을 때 값 없이 연 화면과 같다. 공유 링크는 전과 같이 복원된다.

## 출처

새로 넣는 수치가 없다. 위 표는 2026-12-26 직접 비교한 결과다.

기획 검증: 통과 (2026-12-26)
