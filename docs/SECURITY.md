# SECURITY.md — 보안 규칙

> 비교계산소 운영 시 지켜야 할 보안 기준입니다.
> 모든 기여자(인간·AI 에이전트 포함)에게 적용됩니다.

---

## 1. 절대 금지 (hard rules)

| 금지 항목 | 이유 |
|---|---|
| API 키·시크릿을 코드·문서에 하드코딩 | 공개 저장소 노출 위험 |
| `.env` 파일 git commit | 인증 정보 유출 |
| 사용자 입력값을 `innerHTML`에 직접 삽입 | XSS 취약점 |
| `eval()` 사용 | 코드 인젝션 위험 |
| 외부 스크립트를 SRI 없이 로드 | 공급망 공격 위험 |
| `git push --force` to `main` | 히스토리 파괴, 배포 위험 |
| `main` 직접 push (PR·CI 우회) | 검사 없이 프로덕션 배포 — [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md) |
| `.claude/`·에디터·에이전트 로컬 설정 commit | 로컬 경로·계정명·명령 이력 노출 (공개 저장소) |
| `.gitignore` 대상 파일 `git add -f` | ignore 우회로 민감 파일 유출 |

---

## 2. 환경변수 관리

| 이름 | 쓰는 곳 | 보관 위치 |
|---|---|---|
| `DATA_GO_KR_KEY` | `functions/api/stock-prices.js` (공공데이터포털 인증키) | Cloudflare Pages 환경변수 |

사이트 주소는 환경변수가 아니라 `astro.config.mjs` 의 `site` 로 정한다(`import.meta.env.SITE`).

### 규칙

- `.env.local` — 로컬 개발 전용, **절대 commit 금지**
- `import.meta.env` 값은 빌드 결과 HTML·JS 에 들어갈 수 있다. 비밀값은 `functions/` 안에서만 읽는다
- Cloudflare Pages 환경변수 — 대시보드에서만 설정

---

## 3. 외부 리소스 로드 정책

### CDN 스크립트 허용 목록

| 리소스 | URL 패턴 | 비고 |
|---|---|---|
| Chart.js | `cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/`, `cdn.jsdelivr.net/npm/chart.js@4.4.x/` | 정확한 버전 고정 필수 (`@4`·버전 생략 금지) |
| Google AdSense | `pagead2.googlesyndication.com` | BaseLayout에서만 |
| Microsoft Clarity | `www.clarity.ms` | BaseLayout에서만. `recordSessions={false}` 로 페이지별로 끌 수 있음 |

> **남은 과제 (2026-12-26 확인)**: SRI(`integrity`)를 붙인 페이지가 아직 없고, 버전을 고정하지 않은 Chart.js 주소도 5곳 있다. 새 페이지부터 지키고 기존 페이지는 따로 정리한다.

### 외부 링크 처리

```html
<!-- 외부 링크는 항상 noopener noreferrer -->
<a href="https://external.com" target="_blank" rel="noopener noreferrer">
```

### 이미지 출처

- 외부 이미지 `<img>` 직접 로드 금지 → `public/` 에 다운로드 후 사용
- OG 이미지는 자체 생성 (`docs/CODE_SKILL.md` 의 OG 이미지 항목)

---

## 4. 사용자 입력 처리

모든 계산은 브라우저에서 실행되고, 입력값을 우리 서버로 보내지 않습니다.
서버 함수는 주가 조회(`functions/api/stock-prices.js`)와 환율 조회(`functions/api/exchange-rates.js`) 둘입니다. 주가는 종목 코드만 받고, 환율은 입력을 받지 않습니다.

```js
// ✅ 올바른 방법: textContent 사용
element.textContent = userInput;

// ❌ 금지: innerHTML에 외부 데이터 직접 삽입
element.innerHTML = userInput; // XSS 위험
```

`innerHTML` 로 목록이나 표를 그려야 하면 URL·입력에서 온 값은 `escapeHtml` 을 거친다. 속성 안에 넣는 값(`id` 등)도 마찬가지다.

URL 파라미터 복원 시:

```js
// ✅ 숫자 파라미터는 parseFloat/parseInt + 범위 검증
const rate = Math.min(Math.max(parseFloat(params.get('rate') || '0'), 0), 100);

// ✅ 문자열 파라미터는 허용 목록(allowlist) 검증
const allowed = ['planning', 'development', 'design'];
const stage = allowed.includes(params.get('stage')) ? params.get('stage') : 'planning';
```

---

## 5. 제휴·광고 링크 처리

```html
<!-- 쿠팡 파트너스 등 제휴 링크 -->
<a
  href="https://link.coupang.com/..."
  target="_blank"
  rel="noopener noreferrer nofollow sponsored"
  class="affiliate-link"
>
  상품명
</a>
<!-- 근처에 반드시 광고 고지 문구 표시 -->
<p class="affiliate-notice">이 포스팅은 쿠팡 파트너스 활동의 일환으로...</p>
```

**규칙:**
- 제휴 링크 고지 문구 필수 (법적 의무)
- `rel="noopener noreferrer nofollow"` 필수 (`CONTENT_GUIDE.md` 6-D), `sponsored` 추가 권장
- 제휴 링크를 공식 데이터 출처처럼 위장 금지

---

## 6. 개인정보 처리

- 사용자가 입력한 연봉·나이·자산 등 수치는 서버로 전송하지 않음
- 입력값은 주소창에 남기지 않는다. 주소가 광고·분석 요청에 그대로 실리기 때문이다(2026-12-27 확인). 스크립트는 `location.search`·`location.href`·`history.replaceState` 대신 `pageAddress.search`·`.href`·`.replace()` 를 쓴다. 입력값은 "링크 복사" 를 누를 때만 공유 주소에 담긴다
  - 구현: `src/components/PageAddress.astro`, 검사: `scripts/check-page-address.mjs`
- Google Analytics / Clarity 등 트래킹 도구는 개인정보처리방침 페이지(`/privacy/`)에 명시

---

## 7. 보안 사고 대응

| 상황 | 즉시 조치 |
|---|---|
| API 키 노출 | 즉시 키 폐기 → GitHub secret scanning 알림 확인 |
| 악성 코드 의심 PR | PR 병합 차단 → 코드 수동 검토 |
| CDN 스크립트 변조 | 해당 스크립트 제거 → 자체 호스팅으로 전환 |
| 사용자 민원 (개인정보) | 48시간 내 답변 → `/contact/` 페이지 통해 접수 |
