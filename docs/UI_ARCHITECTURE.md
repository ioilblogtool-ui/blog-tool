# 비교계산소 UI 아키텍처 설계안

## 목표
- 모바일 우선으로 설계하고 태블릿, PC까지 자연스럽게 확장한다.
- 계산기마다 정보 밀도가 달라도 같은 제품군처럼 보이게 만든다.
- 블로그형 레이아웃이 아니라 입력, 결과, 비교, 해석 중심의 도구형 화면 구조를 유지한다.
- 이후 새 도구를 만들 때 공통 레이아웃 템플릿 위에 내용만 교체할 수 있게 한다.

## 핵심 원칙
- 첫 화면에서 `제목 -> 핵심 입력 -> 계산 버튼 -> 핵심 결과`가 보여야 한다.
- 긴 표, 기준 메모, 상세 설명은 접을 수 있어야 한다.
- 결과 화면은 숫자만 나열하지 않고 비교와 해석을 같이 제공한다.
- 모바일에서는 1열, 태블릿에서는 2열, PC에서는 역할 기반 2컬럼으로 확장한다.
- 페이지별 커스텀은 허용하되, 공통 패턴을 깨지 않는 범위에서만 조정한다.

## 페이지 타입
### 1. Simple Calculator
- 예: 연봉 인상 계산기, 퇴직금 계산기, 이직 계산기
- 구조: 입력 / 핵심 결과 / 상세표 / 안내

### 2. Comparison Calculator
- 예: 대기업 성과급 시뮬레이터, 6+6 부모육아휴직제 계산기
- 구조: 입력 / 핵심 결과 / 비교 카드 / 해석 / 상세표

### 3. Timeline Calculator
- 예: 한 명만 육아휴직 총수령액 계산기, 육아휴직 급여 계산기, 출산~2세 총지원금 계산기
- 구조: 입력 / 핵심 결과 / 월별 흐름 / 세부 분해 / 안내

## 공통 컴포넌트 레이어
- `CalculatorHero.astro`: 도구 제목과 짧은 설명
- `ToolActionBar.astro`: 초기화, 링크 복사 같은 즉시 행동
- `SummaryCards.astro`: 가장 중요한 요약 지표
- `InfoNotice.astro`: 계산 기준과 주의사항
- `SeoContent.astro`: 검색용 설명, FAQ, 관련 링크
- `DesignTrustPanel.astro`: 자료 출처·기준일 안내
- `GapBar.astro`: 두 금액의 차이를 보여주는 막대 (`public/scripts/gap-bar.js`와 공용)
- `PayrollYearField.astro`: 보험료율 적용 연도 선택
- `CompareCta.astro`: 비교·관련 페이지로 가는 버튼 묶음
- `SiteSearch.astro`: 사이트 전체 검색창 (`SiteHeader`가 포함)
- `NextSteps.astro`: 첫 답변·계산 결과 바로 아래의 다음 행동 링크 (페이지당 1회, 최대 2개)
- `SimpleToolShell.astro`: 단순 계산기용 2컬럼 템플릿
- `CompareToolShell.astro`: 비교형 도구용 2컬럼 템플릿
- `TimelineToolShell.astro`: 타임라인형 도구용 상단 요약 + 하단 흐름 템플릿

## 레이아웃 템플릿
### SimpleToolShell
- 왼쪽: 입력 패널
- 오른쪽: 요약 결과, 상세표, 안내
- PC에서는 입력과 결과를 분리하고 모바일에서는 한 컬럼으로 자연스럽게 내린다.

### CompareToolShell
- 왼쪽: 입력 패널
- 오른쪽: 결과 대시보드
- PC에서는 `입력`과 `결과`를 역할 기준으로 분리한다.
- 모바일에서는 한 컬럼으로 자연스럽게 내려온다.

### TimelineToolShell
- 상단: 입력 패널 + 요약 결과
- 하단: 월별 흐름, 타임라인, 표
- PC에서는 상단 2컬럼, 하단 전체폭 구조를 사용한다.
- 모바일에서는 상단과 하단이 자연스럽게 1열로 이어진다.

## 디자인 토큰
값의 기준은 `src/styles/scss/_tokens.scss` 하나다. `_legacy.scss`의 `--accent` 등은 이 토큰을 참조한다. 디자인 배경은 `docs/design/202612/brand-design-renewal-design.md` 참고.

정의 위치: `src/styles/scss/_tokens.scss` → CSS Custom Properties로 선언 → JS에서도 `getComputedStyle`로 접근 가능.

### 브랜드 컬러
| 토큰 | 값 | 용도 |
|------|----|------|
| `--color-brand-primary` | `#0F6E56` | 메인 CTA, 주요 강조 |
| `--color-brand-dark` | `#0A4F3E` | hover, 누름 |
| `--color-brand-mid` | `#1D9E75` | 면·그래프·초점선 전용. 작은 글자 금지 (흰 바탕 대비 3.39:1) |
| `--color-brand-tint` | `#E6F2EE` | 핵심 결과 배경, 배지 배경 |
| `--color-compare-base` | `#A9BBB4` | 비교 막대의 기준값. 글자·입력창 테두리 금지 |
| `--color-warning` | `#d97706` | 주의 표시 |
| `--color-warning-tint` | `#fef3c7` | warning 배지 배경 |

### 글자·선·바탕
| 토큰 | 값 | 용도 |
|------|----|------|
| `--color-text` | `#14201C` | 제목·본문 |
| `--color-text-muted` | `#55635E` | 설명·단위. 작은 글자에 이보다 연한 회색(`#888780`, `#B4B2A9` 등) 금지 |
| `--color-line` | `#D5DDDA` | 표·구역 구분선 |
| `--color-control-border` | `#73867E` | 버튼·입력창 테두리 (3:1 이상) |
| `--color-surface-footer` | `#E9EFEC` | 푸터 바탕 |
| `--color-surface-soft` | `#F5F8F6` | 페이지 바탕, 카드 안 보조 영역. 카드는 흰색 + `--color-line` 1px |

초록은 "답"에 쓴다: 비교의 차이, 단일 계산의 최종 금액, 순위의 선택 항목. 카테고리 색은 목록의 작은 표시에만 쓴다.

### 공통 컴포넌트 글자 크기
| 대상 | 크기 |
|------|------|
| 히어로 제목 | PC 34px, 768px 이하 26px, 굵기 700 (홈은 40px, 480px 이하 30px) |
| 결과 숫자 | 24px, 굵기 700 (모바일의 `.result-summary-card`는 20px) |
| 결과 이름·보조 설명·안내 목록 | 13px |
| 결과 표 | 14px, 머리글은 배경 없이 2px 선 |

히어로 공통 규칙은 `_legacy.scss`에만 둔다. `_home.scss`에는 `.hero--home`으로 범위를 좁힌 규칙만 쓴다.

### 글꼴
Pretendard 하나만 쓴다. `public/fonts/pretendard-1.3.9/`에서 직접 제공하며, 쓰는 글자 범위의 파일만 내려받는다.

### 반경
| 토큰 | 값 | 용도 |
|------|----|------|
| `--radius-card` | `12px` | 일반 카드 / 패널 |
| `--radius-btn` | `6px` | 버튼·입력창 |
| `--radius-tag` | `3px` | 공식·추정 표시 |
| `--radius-chip` | `20px` | 배지 / 칩 |

---

## 버튼 컴포넌트
`_legacy.scss`에서 토큰 기반으로 통일. 하드코딩 금지.

| 클래스 | 배경 | 텍스트/보더 |
|--------|------|------------|
| `.button--primary` | `var(--color-brand-primary)` | white |
| `.button--secondary` | `#fff` | `var(--color-text)`, border `var(--color-control-border)` |
| `.button--ghost` | transparent | `var(--color-brand-primary)`, border 없음 |

공통: 높이 44px 이상, 모서리 `var(--radius-btn)`, 그라데이션·그림자 없음.

---

## 배지 시스템 (tool-badge)
배지 색상은 `data-badge` 속성으로 제어한다. 클래스 분기 없이 CSS 속성 선택자만 쓴다.

**HTML**
```html
<span class="tool-badge" data-badge="신규">신규</span>
<span class="tool-badge" data-badge="추천">추천</span>
<span class="tool-badge" data-badge="대표">대표</span>
```

**CSS 분류 기준**
| data-badge | 배경 | 텍스트 | 의미 |
|-----------|------|--------|------|
| `신규` | `--color-brand-tint` | `--color-brand-primary` | 새로 추가된 도구 |
| `추천` | `--color-warning-tint` | `--color-warning` | 편집부 추천 |
| `대표` | `--color-surface-soft` | `--color-text` | 카테고리 대표 도구 |

기본값(속성 없음)은 brand-tint + brand-primary.

---

## breakdown-chip
배지와 동일한 반경 토큰 사용: `border-radius: var(--radius-chip, 20px)`.
`--radius-md` 같은 별개 변수 금지.

---

## 스타일 레이어
### 1. Legacy Layer
- 기존 `app.scss`와 `scss/_legacy.scss`에서 안정적으로 쓰이던 토큰, 카드, 버튼, 입력, 테이블 스타일을 보존한다.
- 빠른 전면 교체보다 점진적 이전을 목표로 한다.

### 2. Layout Layer
- 페이지 유형별 레이아웃 규칙을 둔다.
- 예: `layouts/_simple-tool.scss`, `layouts/_compare-tool.scss`, `layouts/_timeline-tool.scss`

### 3. Page Layer
- 개별 도구의 정보 밀도와 우선순위를 조정한다.
- 예: `pages/_bonus-simulator.scss`

## SCSS 구조
- `src/styles/app.scss`: 공통 스타일 진입점 (페이지 스타일은 각 페이지가 import)
- `src/styles/scss/_legacy.scss`: 기존 공통 스타일 보존
- `src/styles/scss/layouts/_simple-tool.scss`: 단순 계산기 템플릿 레이아웃
- `src/styles/scss/layouts/_compare-tool.scss`: 비교형 템플릿 레이아웃
- `src/styles/scss/layouts/_timeline-tool.scss`: 타임라인형 템플릿 레이아웃
- `src/styles/scss/pages/_salary.scss`: 연봉 인상 계산기 조정
- `src/styles/scss/pages/_retirement.scss`: 퇴직금 계산기 조정
- `src/styles/scss/pages/_negotiation.scss`: 이직 계산기 조정
- `src/styles/scss/pages/_timeline-tools.scss`: 타임라인형 계산기 공통 조정
- `src/styles/scss/pages/_bonus-simulator.scss`: 성과급 시뮬레이터 전용 조정
- `src/styles/scss/pages/_single-parental-leave-total.scss`: 한 명만 육아휴직 총수령액 페이지 조정
- `src/styles/scss/pages/_six-plus-six.scss`: 6+6 페이지 조정
- `src/styles/scss/pages/_sk-hynix-bonus.scss`: SK하이닉스 성과급 계산기 전용 조정 (차트 래퍼, 슬라이더, 라디오칩 포함)

## 적용 상태

> 초기 계산기의 적용 기록이다. 이후 추가된 페이지는 여기에 적지 않는다. 현재 상태는 `src/pages/tools/`에서 확인한다.

- `salary`: simple calculator 템플릿 적용 완료
- `retirement`: simple calculator 템플릿 적용 완료
- `negotiation`: simple calculator 템플릿 적용 완료
- `bonus-simulator`: comparison calculator 템플릿 적용 완료
- `single-parental-leave-total`: timeline calculator 템플릿 적용 완료
- `parental-leave-pay`: timeline calculator 템플릿 적용 완료
- `birth-support-total`: timeline calculator 템플릿 적용 완료
- `six-plus-six`: comparison calculator 템플릿 적용 완료
- `sk-hynix-bonus`: Chart.js 3종 차트, 연봉 슬라이더, 라디오칩 PS 방식 적용 완료
- `samsung-bonus`: sk-hynix-bonus 패턴 적용 완료
- `hyundai-bonus`: sk-hynix-bonus 패턴 적용 완료
- `parental-leave`: simple calculator 템플릿 적용 완료
- `household-income`: simple calculator 템플릿 적용 완료
- `diaper-cost`: simple calculator 템플릿 적용 완료
- `formula-cost`: simple calculator 템플릿 적용 완료
- `home-purchase-fund`: simple calculator 템플릿 적용 완료

## 다음 대상
- 공통 detail-box / table mobile 패턴 추가 정리
- `tools/index`: 템플릿 분류 기반 카드 정보 강화

