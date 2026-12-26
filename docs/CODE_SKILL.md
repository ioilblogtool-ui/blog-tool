# Code Skill Guide

## 목적
비교계산소에서 새 소스를 만들 때 일관된 품질로 생성하기 위한 코드 작업 기준 문서.

## 기본 생성 단위
새 도구를 추가할 때 기본적으로 아래 4개를 확인한다.

1. `src/data/tools.ts`
2. `src/pages/tools/<slug>.astro`
3. 필요 시 `public/scripts/<tool>.js`
4. 홈·`/tools/` 카테고리, 페이지 스타일 import, `sitemap.xml` 등록 (`AGENT.md` §5-1)

## slug 규칙
- 영어 소문자
- 하이픈 사용
- 의미가 분명해야 함
- 예: `salary`, `samsung-bonus-calculator`, `parental-leave-pay`

## 새 도구 페이지 기본 구조
- 제목
- 한 줄 설명
- 액션 바
- 입력 카드
- 요약 카드
- 상세 표
- 안내 박스

## 코드 스타일 원칙
- 기존 공통 컴포넌트 우선 재사용
- 페이지에서 반복되는 UI는 새 컴포넌트로 분리
- 계산 로직은 명확한 함수 단위로 작성
- 숫자 포맷은 기존 util 함수 흐름을 따른다
- 사용자 입력값 초기화 / 링크 복사 같은 기본 UX는 유지한다

## Chart.js 통합 패턴
차트가 필요한 계산기 페이지에 공통으로 적용하는 규칙.

### 로드 순서
Chart.js는 UMD CDN으로 먼저 동기 로드하고, 그 다음에 `type="module"` 스크립트를 로드한다.

스크립트 주소와 `import` 에는 `?v=날짜` 를 적지 않는다. 빌드할 때 파일 내용으로 만든 버전이 붙고, 불러오는 파일이 바뀌면 함께 바뀐다. 파일끼리 서로 불러오면(순환) 빌드가 멈춘다.
`window.Chart`가 준비된 상태에서 모듈이 실행되어야 한다.

```html
<!-- .astro 파일 맨 아래 -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>
<script type="module" src={withBase("/scripts/your-tool.js")}></script>
```

### 공유 모듈
`public/scripts/chart-config.js`에서 아래를 import해 쓴다.

```js
import { formatKRW, buildDefaultOptions, makeLabelPlugin } from "./chart-config.js";
```

- `formatKRW(value)` — 억/만원 단위 한국어 금액 포맷
- `buildDefaultOptions(overrides)` — 공통 Chart.js 옵션 기반 생성
- `makeLabelPlugin(formatter)` — 바 끝에 레이블 그리는 커스텀 플러그인

### 차트 종류별 규칙
| 차트 | indexAxis | 용도 | 높이 기준 |
|------|-----------|------|----------|
| 도넛 | - | 항목 구성 비율, 중앙 텍스트 총액 | 220px |
| 가로 바 | `"y"` | 직급·구간별 비교, 현재 위치 하이라이트 | 항목수 × 40px |
| 스택 바 (세로) | `"x"` | 연도별 누적 비교 | 220px |

### canvas ID 규칙
페이지 slug를 접두사로 사용한다.

```
sk-hynix-donut-chart
sk-hynix-rank-chart
sk-hynix-scenario-chart
```

### 차트 래퍼 CSS
canvas를 감싸는 wrapper div에 `position: relative`와 고정 높이를 반드시 지정한다.
`Chart.js`의 `responsive: true` + `maintainAspectRatio: false` 조합이 작동하려면 부모 높이가 확정되어야 한다.

```scss
.your-donut-wrap {
  position: relative;
  height: 220px;
  margin-bottom: 16px;
}
```

### 차트 업데이트
데이터 변경 시 애니메이션 없이 즉시 갱신하려면 `chart.update("none")`을 쓴다.

---

## 입력 UX 패턴

### 슬라이더 ↔ 숫자 입력 양방향 싱크
금액 입력이 있는 계산기에는 `<input type="range">`를 함께 제공해 터치 조작성을 높인다.

**HTML 구조 (`.astro`)**
```html
<label class="field">
  <span>연봉</span>
  <input id="selfSalaryInput" type="number" value="80000000" />
  <small id="selfSalaryHint"></small>
</label>
<div class="calc-slider-row">
  <input type="range" id="selfSalarySlider" class="calc-slider"
         min="30000000" max="300000000" step="1000000" value="80000000" />
  <span id="selfSalarySliderVal" class="calc-slider-val">8,000만원</span>
</div>
```

**JS 싱크 함수 구조**
```js
function syncSelfSalarySlider() {
  const val = Math.min(Math.max(Math.round(Number(selfSalaryInput?.value) || 0), MIN), MAX);
  if (slider) slider.value = val;
  if (valEl)  valEl.textContent = formatKoreanAmount(val);
}
// input 이벤트: 숫자 input 변경 → 슬라이더 반영
selfSalaryInput?.addEventListener("input", () => { syncSelfSalarySlider(); render(); });
// input 이벤트: 슬라이더 변경 → 숫자 input 반영
$("selfSalarySlider")?.addEventListener("input", () => {
  if (selfSalaryInput) selfSalaryInput.value = String($("selfSalarySlider").value);
  syncSelfSalarySlider();
  render();
});
```

### 라디오칩 토글 (mode-chip)
`<select>` 대신 라디오 버튼을 visually-hidden 처리하고 `<span>`을 카드처럼 스타일링해 탭·터치 친화적 토글을 만든다.

**HTML 구조**
```html
<div class="toggle-grid">
  <label class="mode-chip" id="payoutActualChip">
    <input type="radio" name="payoutMode" value="ACTUAL" checked />
    <span>2026 실제값</span>
  </label>
  <label class="mode-chip">
    <input type="radio" name="payoutMode" value="SCENARIO" />
    <span>시나리오</span>
  </label>
</div>
```

**JS에서 값 읽기**
```js
function getPayoutMode() {
  return document.querySelector('input[name="payoutMode"]:checked')?.value || "ACTUAL";
}
```

**특정 칩 비활성화 (조건부)**
```js
const actualInput = document.querySelector('input[name="payoutMode"][value="ACTUAL"]');
const actualChip  = document.getElementById("payoutActualChip");
const disable = year !== "2026";
actualInput.disabled      = disable;
actualChip.style.opacity      = disable ? "0.38" : "1";
actualChip.style.pointerEvents = disable ? "none" : "";
if (disable && actualInput.checked) { scenarioInput.checked = true; }
```

## 반응형 UI 기준
- 모바일을 기본 브레이크포인트로 먼저 설계한다.
- 핵심 입력과 핵심 결과는 모바일 첫 화면에서 최대한 빠르게 보이게 한다.
- 태블릿에서는 여백과 카드 배치를 정리해 답답하지 않게 만든다.
- PC에서는 넓어진 화면을 활용하되 과도한 빈 공간 없이 정보 밀도를 조절한다.
- 특정 환경 전용 UI보다 하나의 반응형 구조를 우선한다.

## 어떤 도구를 우선 만들 것인가
### 우선순위 높음
- 연봉 실수령
- 월급 실수령
- 성과급 계산
- 대기업 보상 계산
- 초봉 / 직급별 비교

### 우선순위 중간
- 육아 / 복지 확장 도구
- 정책성 계산기
- 비교 시뮬레이터

## SEO 관점 생성 기준
새 도구는 아래 조건을 만족하면 더 좋다.
- 검색 의도가 명확함
- 비교 의도가 존재함
- 가이드 문서로 확장 가능함
- 회사별 / 직급별 / 상황별 랜딩으로 파생 가능함

## 생성 후 체크리스트
- [ ] `src/data/tools.ts` 등록
- [ ] 도구 페이지 생성
- [ ] 제목 / 설명 / 메타 확인
- [ ] 모바일 레이아웃 점검
- [ ] 태블릿 / PC 반응형 확인
- [ ] `npm run build` 통과
- [ ] 추후 가이드 / 비교 페이지 확장 가능성 검토
- [ ] 차트가 있으면 Chart.js CDN이 모듈 `<script>` 보다 먼저 로드되는지 확인
- [ ] 슬라이더가 있으면 min/max/step이 숫자 input 범위와 일치하는지 확인

## 참고 문서
- 목표: `docs/MONTHLY_1M_GOAL.md`
- SEO: `docs/SEO_ADSENSE_ROADMAP.md`
- 운영: `docs/SITE_MANAGEMENT.md`
- 에이전트 기준: `AGENT.md`

## OG 이미지 생성 스크립트

비교계산소는 OG 이미지를 `public/og/` 아래 PNG로 관리한다.

### 스크립트
- 홈·기본 이미지·파비콘·앱 아이콘: `scripts/generate-brand-assets.mjs` (Pretendard 글꼴 설치 필요)
- 계산기/리포트 PNG: `scripts/generate-og-tools.py` (스크립트의 `TOOLS`·`REPORTS` 목록에 항목을 먼저 추가)
- `npm run og:generate`(`scripts/generate-og.mjs`)는 계산기 13개의 SVG 초안만 만든다. 공유 이미지로 쓰려면 PNG 가 필요하다

### 출력 경로
- 홈: `public/og/og-home.png`
- 계산기: `public/og/tools/<slug>.png`
- 리포트: `public/og/reports/<slug>.png`

### 실행
```bash
node scripts/generate-brand-assets.mjs
python scripts/generate-og-tools.py
```

### OG 이미지 지정 규칙
- 페이지에서 `ogImage="/og/tools/<slug>.png"` 처럼 지정한다. **파일을 실제로 만든 뒤** 지정한다.
- `BaseLayout` 은 빌드 시 `public/` 에 파일이 있는지 확인하고, 없거나 견본(`/og/sample-tool.png`, `/og/sample-report.png`)이면 `og-home.png` 로 대체하며 빌드 로그에 `[og]` 경고를 남긴다.
- 대체돼도 빌드는 통과하지만 `check-seo.mjs` 에서 "기본 OG 이미지 사용" 경고로 집계된다.

## 링크 헬퍼 (`withBase`)

- 내부 링크에 base 경로를 붙일 때는 `src/utils/base.ts` 의 `withBase` 를 import 해서 쓴다. 컴포넌트·페이지 안에 로컬 복사본을 만들지 않는다.
- `withBase` 는 외부 URL(`https://`, `mailto:` 등)을 그대로 둔다. 로컬 복사본은 외부 URL 앞에 `/` 를 붙여 `/https://...` 로 깨뜨린 사례가 있다.
- 내부 링크는 항상 트레일링 슬래시(`/tools/<slug>/`)를 붙이고, 대상이 `/tools/` 인지 `/reports/` 인지 확인한다. 깨진 내부 링크는 `check-seo.mjs` 가 CI 오류로 잡는다.

---

## 최근 환율을 기본값으로 쓰기

"지금 환율"이 기본값이어야 하는 계산기는 환율을 숫자로 적지 말고 `public/scripts/exchange-rate.js`의 `useTodayRates`를 쓴다. 값은 `/api/exchange-rates`가 하루 한 번 바뀌는 유럽중앙은행 자료로 준다.

- 페이지에는 환율을 받지 못할 때 쓸 기본값과 안내 문구(`class="fx-note"`)를 적어 둔다.
- 공유 주소에 담긴 환율과 직접 입력한 환율은 덮어쓰지 않는다(`param`, `keep`).
- 기준일이 있는 리포트와 과거 수치, 다른 값과 묶인 예시(SK하이닉스 ADR 등)에는 쓰지 않는다. 숫자가 서로 맞지 않게 된다.
- 검사: `node scripts/check-exchange-rates.mjs`, 배포 후 `--live`
