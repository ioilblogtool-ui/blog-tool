# 4대보험 계산기: 2027년 고용보험 1.0% 의결 반영 설계

기획: `docs/plan/202612/four-insurance-calculator-loop.md`

## 고칠 파일

| 파일 | 변경 |
|---|---|
| `src/data/fourInsuranceCalculator.ts` | `employmentScenario` 기본값 `true`. `FIC_RULE_STATUS`의 고용보험은 `announced`(의결·발표)로, 건강보험은 고시된 상한으로. `FIC_META.description`("확정되지 않은 요율은 합계에 몰래 넣지 않고…")을 새 화면에 맞게 교체. `FIC_GUIDES`, FAQ 2개, `FIC_SEO_INTRO`, 기준 목록의 옛 설명 교체. `FIC_RULE_STATUS` 위 주석도 수정. `updatedAt` 2026-12-30. 확인일은 "고용보험·건강보험 상한 2026-12-30, 나머지 요율 {checkedAt}"으로 나눠 적음. 공식 자료 2개를 `FIC_SOURCES`로 추가 |
| `src/data/fourInsuranceExamples.ts` | 기존 필드(`before.total`·`after.total`은 세 보험 합계, `employmentCurrent`, `employmentProposal`)는 `check-four-insurance-examples.mjs`가 확인하므로 그대로 둔다. 네 보험 합계 `beforeTotalAll`·`afterTotalAll`(`scenarioComparison` 값)을 새로 추가하고 예시표와 리포트는 이것을 쓴다 |
| `src/pages/tools/four-insurance-calculator.astro` | 체크박스 이름·도움말과 기본 켜짐(HTML `checked`도 데이터 기본값에서), 묶음 제목 "가정·세금" → "고용보험·세금", 상단 확인일 문구, 예시표(고용보험 열을 합계 앞에), 표 아래 설명, 공식 자료 링크 |
| `public/scripts/four-insurance-calculator.js` | 아래 "화면 동작" |
| `public/scripts/four-insurance-core.js` | 안내 문구 3개의 글자만. 계산식·오류 코드·안내 개수는 그대로 |
| `scripts/check-insurance-2027-pages.mjs` (새 파일) | 빌드 결과의 예시표 금액, 남으면 안 되는 옛 문구, 기본 켜짐 확인. 옛 문구는 화면 글자에서만 찾는다(`ficConfig` JSON에는 고치지 않는 공용 규칙의 메모가 들어 있다). 국민연금 2027년 7월 이후의 "고시 전"은 예외 |
| `public/sitemap.xml` | lastmod 2026-12-30 |

`src/data/tools.ts`의 소개 문구에는 고용보험 상태가 없어 고치지 않는다. `socialInsuranceRules.ts`와 기존 검사는 건드리지 않는다. `/tools/health-insurance-premium-calculator/` 링크는 `coreCalculatorLinks.ts`가 이미 한 번 넣으므로 더 넣지 않는다(`check-core-calculator-links.mjs`).

## 화면 동작

공용 모듈은 이미 `assumptions.employmentScenario`가 켜지면 `after.scenarioTotalWon`과 `scenarioComparison{beforeWon, afterWon, deltaWon}`을 돌려준다. 화면이 이 값을 쓰지 않고 있을 뿐이다.

- `scenarioComparison`이 있으면 첫 화면 합계 = `afterWon`, 월 차이와 연 환산 = `deltaWon`, 표 합계 = `beforeWon`/`afterWon`.
- 없으면 지금처럼 소계를 보여준다. 이때 합계에서 빠진 항목에 `missingKinds`뿐 아니라 `assumedKinds`도 적는다(2027년 7월 이후처럼 국민연금을 계산하지 못하면 고용보험도 소계에 들어가지 않기 때문).
- 고용보험 줄의 상태 배지는 "의결·발표 · 단수 가정". "(가정)", "정부안 가정" 문구는 "고용보험 1.0%" 문구로 바꾼다.
- `#ficScenario` 상자는 배지를 "의결·발표"로, 글을 "고용보험 1.0%는 12월 29일 국무회의에서 의결됐고 2027년 1월 1일 시행 예정입니다. 고용보험을 뺀 나머지 보험료는 …원입니다."로 바꾼다.
- 끄면 고용보험을 뺀 소계로 돌아간다. 되돌리기 버튼은 켜진 상태로 돌린다.

## 계산식

근로자 몫. 기준 = 월급 − 비과세. 국민연금은 기준소득월액(천원 미만 버림, 41만~659만 원) × 요율, 원 미만 버림. 건강보험 = 기준 × 3.595%. 장기요양 = 건강보험료 × (0.9448 또는 0.9994) ÷ 7.19. 고용보험 = 기준 × 0.9% 또는 1.0%. 뒤의 세 가지는 10원 미만 버림.

## 테스트 사례 (손계산, 비과세 20만 원, 2026년 11월 → 2027년 1월)

| 월급 | 2027 국민연금 | 건강 | 장기요양 | 고용 | 2027 합계 | 2026 합계 | 차이 |
|---|---|---|---|---|---|---|---|
| 300만 | 140,000 | 100,660 | 13,990 | 28,000 | 282,650 | 272,080 | +10,570 |
| 400만 | 190,000 | 136,610 | 18,980 | 38,000 | 383,590 | 369,260 | +14,330 |
| 500만 | 240,000 | 172,560 | 23,980 | 48,000 | 484,540 | 466,430 | +18,110 |
| 700만 (상한) | 329,500 | 244,460 | 33,970 | 68,000 | 675,930 | 650,805 | +25,125 |

- 400만 원에서 체크를 끄면 2027 소계 345,590원(고용보험 제외)이고, 월 차이는 2026년 같은 세 항목(335,060원)과 비교해 +10,530원.
- 비교월을 2027년 7월로 바꾸면 국민연금은 계산하지 않고, 합계 설명에 국민연금과 고용보험이 빠졌다고 나온다.
- 월급 1억 3,000만 원(비과세 0)이면 건강보험은 "계산 안 함"이고, 안내가 "고시되지 않았다"고 말하지 않는다.

## 타이틀·디스크립션

타이틀은 그대로: `4대보험 계산기 2027 | 국민연금·건강보험·고용보험 공제액 비교`. 디스크립션도 그대로(사실과 다른 내용 없음).

## 화면 확인

- 위 사례 입력(300만, 400만 켜고 끄기, 700만), 2027년 7월, 1억 3,000만 원, 되돌리기
- 375px와 데스크톱에서 가로 넘침, 콘솔 오류, NaN

설계 검증: 통과 (2026-12-30)

구현 검증: 통과 (2026-12-30)
