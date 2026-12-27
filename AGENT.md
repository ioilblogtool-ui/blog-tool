# AGENT.md — 비교계산소 에이전트 가이드

> Claude Code 에이전트가 이 저장소에서 작업을 시작할 때 **가장 먼저** 읽는 파일입니다.
> 전체 맥락을 30초 안에 파악하고, 세부 기준은 아래 링크된 문서로 이동합니다.

---

## 1. 프로젝트 한 줄 요약

**비교계산소** (bigyocalc.com) — 연봉·육아·부동산·투자 계산기를 한국어로 제공하는 Astro SSG 사이트.
`main` 브랜치 push = 즉시 프로덕션 배포.

---

## 2. 핵심 명령어

```bash
npm run dev        # 로컬 dev 서버
npm run build      # 빌드 (커밋 전 필수)
npm run preview    # 빌드 결과 미리보기
npm run og:generate  # 옛 OG 초안용. 공유 이미지는 빌드 때 자동 생성됨 — docs/CODE_SKILL.md
```

---

## 3. 문서 지도 (TOC)

| 문서 | 역할 | 언제 열어야 하나 |
|---|---|---|
| `CLAUDE.md` | 프로젝트 규칙 허브 | 세션 시작 시 자동 로드 |
| `AGENT.md` ← 지금 여기 | 에이전트 빠른 참조 | 세션 시작 직후 |
| `docs/ARCHITECTURE.md` | 코드 구조 전체 지도 | 새 파일 추가·수정 전 |
| `docs/GIT_WORKFLOW.md` | 브랜치·PR·CI·병합·인증 작업 방식 | 코드 변경을 시작할 때 |
| `docs/QUALITY_SCORE.md` | 품질 루브릭 | PR·배포 직전 |
| `docs/SECURITY.md` | 보안 규칙 | API키·외부링크·민감데이터 처리 시 |
| `CONTENT_GUIDE.md` | 콘텐츠·UX·SEO 기준 | 새 페이지 기획·구현 시 |
| `DEPLOY_CHECKLIST.md` | 배포 체크리스트 | 배포 직전 |
| `docs/plan-docs/` | 기획 문서 인덱스 | 새 기능 기획 시 |
| `docs/design-docs/` | 설계 문서 인덱스 | 구현 전 설계 확인 시 |
| `docs/references/` | 외부 레퍼런스 | 라이브러리·API 사용 시 |
| `docs/exec-plans/` | 실행 계획 | 다음 작업 우선순위 결정 시 |

---

## 4. 작업 유형별 빠른 결정 트리

```
새 계산기 추가?
  └─ docs/plan-docs/ → docs/design-docs/ → CONTENT_GUIDE.md → 구현 → 배포

새 리포트 추가?
  └─ docs/ARCHITECTURE.md (reports 패턴) → docs/design-docs/ → 구현

UI/스타일 수정?
  └─ docs/UI_ARCHITECTURE.md → docs/QUALITY_SCORE.md

계산 로직 수정?
  └─ docs/CODE_SKILL.md → docs/QUALITY_SCORE.md

배포 전 점검?
  └─ DEPLOY_CHECKLIST.md → docs/QUALITY_SCORE.md

보안·API키 관련?
  └─ docs/SECURITY.md (먼저)
```

---

## 5. 절대 하지 말 것 (hard rules)

- `main` 브랜치에 직접 commit·push 금지 — 작업 브랜치 → PR → CI(`check`) ✅ → 사용자가 병합 ([`docs/GIT_WORKFLOW.md`](./docs/GIT_WORKFLOW.md))
- CI ❌ PR 병합 금지, 관리자 우회(bypass) 병합 금지
- 실패하는 검사 스크립트를 삭제하거나 조건을 느슨하게 바꿔 통과시키기 금지
- Ruleset·공개 범위·Pages·gh 계정 등 저장소 설정을 사용자 확인 없이 변경 금지
- 사용자 facing 텍스트를 영어로 작성 금지 (한국어 전용)
- `추정` / `시뮬레이션` 배지 없이 추정값을 공식 데이터처럼 제시 금지
- `.env`, API 키, 개인정보를 코드에 하드코딩 금지
- `--no-verify` 플래그로 git hook 우회 금지

---

## 5-1. 신규 페이지 등록 필수 체크포인트 ⚠️

> 새 계산기·리포트를 구현할 때 아래 파일 등록을 **빠짐없이** 완료해야 한다.
> 목록·홈·검색은 등록 파일 하나(`tools.ts` 또는 `reports.ts`)를 읽는다. 빠지면 `npm run check:all` 이 실패한다.

### 계산기 (tools/) 신규 추가 시

| 순서 | 파일 | 등록 내용 |
|---|---|---|
| 1 | `src/data/tools.ts` | `{ slug, title, description, order, category, badges }` 항목 추가 |
| 2 | 페이지 `.astro` 파일 | `import "../../styles/scss/pages/_<slug>.scss";` 추가 (`app.scss` 에 넣지 않음) |
| 3 | `public/sitemap.xml` | `<url>` 블록 추가 |

**`category` 값** (`src/data/categories.ts`, 홈에서는 일부가 다른 이름으로 보이지만 따로 적지 않는다):
`"연봉·이직"` / `"성과급 비교"` / `"출산·육아 제도"` / `"육아 비용"` / `"복지·지원금"` / `"부동산·집 마련"` / `"투자·은퇴"` / `"세금·연말정산"` / `"대출·금융"` / `"보험·의료비"` / `"결혼·웨딩"` / `"여행·생활비"` / `"AI·생산성"` / `"스포츠·레저"` / `"자동차"` / `"암호화폐"` / `"반려동물"`

### 리포트 (reports/) 신규 추가 시

| 순서 | 파일 | 등록 내용 |
|---|---|---|
| 1 | `src/data/reports.ts` | `{ slug, title, description, order, category, eyebrow, tags, isNew, badges }` 항목 추가 |
| 2 | 페이지 `.astro` 파일 | `import "../../styles/scss/pages/_<slug>.scss";` 추가 (`app.scss` 에 넣지 않음) |
| 3 | `public/sitemap.xml` | `<url>` 블록 추가 |

**`category` 값 목록 (`src/data/categories.ts`):**
`"salary"` / `"bonus"` / `"estate"` / `"asset"` / `"life"` / `"culture"` / `"support"` / `"insurance"` / `"tax"` / `"politics"` / `"crypto"` / `"sports"`

### 구현 완료 후 검증 명령어

```bash
npm run check:all
```

> `astro check`(타입·임포트 오류) + `check:mapping`(등록 누락·중복)을 순서대로 실행.
> 둘 다 통과해야 커밋. 이어서 `npm run build` 와 `scripts/check-*.mjs`(SEO 검사 `check-seo.mjs` 포함)까지 돌리면 PR CI 와 같은 검사가 된다 — 순서는 [`docs/GIT_WORKFLOW.md`](./docs/GIT_WORKFLOW.md) §4.

등록만 빠르게 보려면:

```bash
npm run check:mapping
```

### 기존 페이지 본문을 고쳤을 때

사이트맵 날짜를 오늘로 바꾼다. 날짜가 그대로면 네이버·Bing 자동 알림에서 빠지고, PR CI 가 실패한다. 계산 스크립트만 고쳐 결과가 달라진 경우는 CI 가 모르므로 꼭 직접 바꾼다.

```bash
node scripts/sitemap-dates.mjs tools/salary reports/teacher-salary-2026
```

---

## 6. 파일 네이밍 컨벤션

| 종류 | 패턴 | 예시 |
|---|---|---|
| 계산기 페이지 | `src/pages/tools/<slug>.astro` | `fire-calculator.astro` |
| 리포트 페이지 | `src/pages/reports/<slug>.astro` | `salary-asset-2016-vs-2026.astro` |
| 클라이언트 JS | `public/scripts/<slug>.js` | `fire-calculator.js` |
| SCSS | `src/styles/scss/pages/_<slug>.scss` | `_fire-calculator.scss` |
| 데이터 TS | `src/data/<camelCase>.ts` | `fireCalculator.ts` |
| 기획 문서 | `docs/plan/YYYYMM/<slug>.md` | `docs/plan/202604/ai-stack-cost-calculator.md` |
| 설계 문서 | `docs/design/YYYYMM/<slug>-design.md` | `docs/design/202604/ai-stack-cost-calculator-design.md` |

---

## 7. 데이터 배지 기준

| 배지 | 의미 | 예시 |
|---|---|---|
| `공식` | 정부·공공기관·기업 공개 수치 | 보험료율 9.5% |
| `시뮬레이션` | 가정 기반 추정값 | 납입 총액 6,800만원 |
| `참고` | 외부 출처 인용 (정확도 제한) | OECD 소득대체율 |
| `추정` | 편집팀 자체 추산 | 체감 비용 변화 |
