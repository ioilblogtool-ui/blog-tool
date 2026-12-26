# 추적 값이 붙은 주소에서 입력이 바뀌는 오류 수정 설계

## 파일

`public/scripts/`의 스크립트 11개와 새 검사 `scripts/check-url-tracking-params.mjs`, `public/sitemap.xml`의 순자산 계산기 lastmod. 페이지 파일은 고치지 않는다. 사이트의 스크립트는 최대 4시간 뒤 다시 확인하도록 설정돼 있어 주소 버전을 올리지 않는다.

## 변경

1. `if (!params.size) return …;`을 `if (!SHARE_KEYS.some((key) => params.has(key))) return …;`로 바꾼다. 돌려주는 값은 그대로 둔다. `SHARE_KEYS`는 `restoreFromUrl` 바로 위에 두며, 각 계산기가 공유 주소에 쓰는 이름 전체다.

| 스크립트 | SHARE_KEYS |
|---|---|
| net-worth-percentile-calculator | re jd sv ds os cr pe dt ag |
| holiday-bonus-after-tax-calculator | bonus salary month insurance |
| short-term-parental-leave-calculator | wage unit six sixMonth used usedMonth |
| parent-welfare-diagnosis-calculator | age hh couple region ltci earned public other re fa debt car house |
| education-benefit-eligibility-calculator-2026 | household income el mid high cost |
| flood-car-insurance-calculator | collision single scenario value repair |
| hometown-trip-cost-calculator | route adults children bus car traffic |
| beolcho-cost-calculator | graves grouping terrain access area distance timing debris addons |
| first-birthday-party-cost | region type guest guarantee meal venue studio snap childHanbok parentHanbok dol giftUnit giftCount host video makeup reserve money |
| travel-expense-split | mode round names preset |
| overseas-travel-cost | r p d n rm fc ht fp hp ml tr ac ins ip sh er b |

2. `num(value, fallback)`이 있는 8개(위 표에서 first-birthday-party-cost, travel-expense-split, overseas-travel-cost를 뺀 것)는 첫 줄에 `if (value === null) return fallback;`을 넣는다. 주소에 없는 값만 null이다. 입력칸을 비우면 빈 문자열이라 지금처럼 0이 된다.
3. `first-birthday-party-cost`는 주소에 없는 체크 값이 켜짐·꺼짐으로 정해지는 구조다. 1번으로 추적 값만 있는 경우를 막고, 체크 값 해석은 바꾸지 않는다. `short-term-parental-leave-calculator`의 `six`·`used`, `parent-welfare-diagnosis-calculator`의 `couple`, `education-benefit-eligibility-calculator-2026`의 `cost`도 같은 구조다. 정상 공유 링크는 모든 값을 담으므로 영향이 없다.

## 검사 스크립트

- `public/scripts/*.js`에 `params.size` 조건이 하나도 없어야 한다. `params.toString()`으로 복원 여부를 정하는 곳은 값마다 기본값이 있는 `ai-automation-hourly-roi`, `coin-dca-calculator`만 허용한다.
- 11개 스크립트의 `SHARE_KEYS`가 같은 파일에서 공유 주소에 쓰는 이름(`params.set("…"`, `new URLSearchParams({ … })`)과 정확히 같아야 한다.
- 8개 `num`을 소스에서 꺼내 실행: `num(null, 7) = 7`, `num("", 7) = 0`, `num("1,200", 7) = 1200`

## 테스트 사례

| 주소 | 기대 결과 |
|---|---|
| 순자산 `?utm_source=x`, `?gclid=1`, `?NaPm=a` | 값 없이 연 화면과 같음(상위 약 44%) |
| 명절 보너스 `?utm_source=x` | 451,500원 |
| 명절 보너스 `?bonus=1000000&salary=45000000&month=9&insurance=<기본값>&utm_source=x` | 보너스 1,000,000원으로 복원 |
| 순자산 `?re=300000000` | 부동산 3억, 나머지는 스크립트 기본값(`initialState`: 예금 3천만, 국내 주식 1천만, 대출 3억). 첫 화면 예시 버튼의 값과는 다름 |
| 11개 모두 `?utm_source=x` | 입력값과 본문이 값 없이 연 화면과 같음 |

## 화면 확인

위 표, 순자산·명절 보너스의 375px·데스크톱, 콘솔 오류, NaN. title·description은 바꾸지 않는다.

설계 검증: 통과 (2026-12-26)
구현 검증: 통과 (2026-12-26)
