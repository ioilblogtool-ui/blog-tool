# AGENTS.md — 비교계산소 Codex 에이전트 가이드

> OpenAI Codex가 이 저장소에서 작업을 시작할 때 자동으로 읽는 파일입니다.
> 상세 기준은 아래 링크된 문서를 참조하세요.

---

## 프로젝트 한 줄 요약

**비교계산소** (bigyocalc.com) — 연봉·육아·부동산·투자 계산기를 한국어로 제공하는 Astro SSG 사이트.
`main` 브랜치 push = 즉시 프로덕션 배포.

---

## 핵심 명령어

```bash
npm run dev        # 로컬 dev 서버
npm run build      # 빌드 (커밋 전 필수 — 에러 있으면 push 금지)
npm run preview    # 빌드 결과 미리보기
npm run og:generate # OG 초안 SVG 생성 — 스크립트에 적힌 13개만. 실제 PNG 는 docs/CODE_SKILL.md 참고
```

---

## Git 작업 방식 (필수)

> 상세: [`docs/GIT_WORKFLOW.md`](./docs/GIT_WORKFLOW.md)

- `main` 에 직접 commit·push 금지 → **작업 브랜치 → PR → CI(`check`) ✅ → 사용자가 병합**
- 커밋 전 로컬 검증: `npm run check:all` → `npm run build` → `scripts/check-*.mjs` 전체 (CI 와 동일)
- CI ❌ PR 병합 금지, 관리자 우회 병합 금지. PR 병합은 사용자가 요청할 때만
- Ruleset·공개 범위·Pages·인증 등 저장소 설정은 사용자 확인 후에만 변경
- 바꾼 파일만 명시해서 `git add` (관련 없는 미커밋 파일 건드리지 않기)

---

## 반드시 읽어야 할 문서

| 문서 | 역할 |
|---|---|
| [`docs/GIT_WORKFLOW.md`](./docs/GIT_WORKFLOW.md) | 브랜치·PR·CI·병합·인증 작업 방식 |
| [`AGENT.md`](./AGENT.md) | 에이전트 공통 가이드 (TOC, 결정 트리, hard rules) |
| [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | 코드 구조 전체 지도 |
| [`docs/QUALITY_SCORE.md`](./docs/QUALITY_SCORE.md) | 배포 전 품질 루브릭 |
| [`docs/SECURITY.md`](./docs/SECURITY.md) | 보안 규칙 |
| [`DEPLOY_CHECKLIST.md`](./DEPLOY_CHECKLIST.md) | 배포 전 QA 체크리스트 |

---

## 절대 하지 말 것

- `npm run build` 실패 상태로 커밋·push 금지
- 사용자 facing 텍스트 영어 작성 금지 (한국어 전용)
- API 키·시크릿 코드에 하드코딩 금지
- `추정`·`시뮬레이션` 배지 없이 추정값을 공식 데이터처럼 제시 금지
- `--no-verify` 플래그로 git hook 우회 금지
- `main` 브랜치에 직접 push·force push 금지 (PR 경유)
- 실패하는 검사 스크립트를 삭제하거나 조건을 느슨하게 바꿔 통과시키기 금지

---

## 새 페이지 추가 시 최소 등록 체크

- [ ] `src/data/tools.ts` 또는 `src/data/reports.ts` 에 slug 등록
- [ ] 카테고리 등록 — 계산기는 홈·`/tools/` 의 `topicBySlug`, 리포트는 홈·`/reports/` 의 `reportMetaBySlug` (`AGENT.md` §5-1)
- [ ] 해당 `.astro` 파일에서 `import "../../styles/scss/pages/_<slug>.scss";` (`app.scss` 에 넣지 않음)
- [ ] `public/sitemap.xml` 에 URL 추가
- [ ] `npm run build` 성공 확인

> 상세 패턴은 [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) 참조
