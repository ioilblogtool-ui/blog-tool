# GIT_WORKFLOW.md — 브랜치·PR·CI 작업 방식

> Claude Code, Codex 등 **모든 에이전트와 사람**이 이 저장소에서 코드를 바꿀 때 따르는 기준.
> `AGENTS.md`(Codex), `CLAUDE.md`(Claude), `AGENT.md`(공통)는 이 문서를 가리킨다.
> 최종 정리: 2026-12-04

---

## 0. 한눈에 보기

```
main 최신화 → 작업 브랜치 생성 → 수정 → 로컬 검증 → 커밋 → push → PR 생성
→ CI(check) ✅ → 사용자가 병합 → Cloudflare 자동 배포 → 실제 사이트 확인 → 브랜치 정리
```

| 구성 | 내용 |
|---|---|
| 배포 | Cloudflare Pages 가 `main` 을 빌드해 `bigyocalc.com` 에 배포. PR 마다 미리보기 URL 생성 |
| CI | `.github/workflows/ci.yml` — `main` 대상 PR 마다 실행 (check job) |
| 병합 규칙 | Ruleset `main-ci`: CI `check` 통과 필수 / `Protect main`: PR 필수·강제 push 금지·브랜치 삭제 금지 (저장소 관리자는 우회 가능) |
| GitHub Pages | 사용하지 않음 (2026-12 제거) |

---

## 1. 절대 규칙 (에이전트)

1. **`main` 에 직접 commit·push 하지 않는다.** 항상 작업 브랜치 → PR.
2. **PR 병합은 사용자가 한다.** 에이전트는 사용자가 명시적으로 요청할 때만 병합한다.
3. **CI 가 ❌ 인 PR 을 병합하지 않는다.** 관리자 우회(bypass)로 병합하지 않는다.
4. **검증을 우회하지 않는다.** `--no-verify`, `git push --force`(main), 실패하는 검사 스크립트를 지우거나 조건을 느슨하게 바꿔 통과시키기 금지.
5. **저장소 설정은 사용자 확인 후에만 바꾼다.** Ruleset, 공개 범위, Pages, 위키, 협업자, gh 계정·git 인증 설정 등.
6. **비밀값·로컬 설정 파일을 커밋하지 않는다.** `.env*`, `.claude/`, 토큰·키가 든 파일. (`.gitignore` 에 있어도 `git add -f` 금지)

> 사람이 `scripts/deploy.sh` 등으로 `main` 에 직접 push 하는 경로는 관리자 우회라 **CI 를 거치지 않는다.** 가능하면 PR 경로를 쓴다.

---

## 2. 브랜치

```bash
git switch main && git pull --ff-only
git switch -c <prefix>/<짧은-설명>
```

| prefix | 용도 | 예시 |
|---|---|---|
| `feat/` | 새 계산기·리포트·기능 | `feat/minimum-wage-2028` |
| `fix/` | 버그·깨진 링크·데이터 오류 | `fix/seo-broken-links-og` |
| `content/` | 기존 페이지 문구·메타·데이터 갱신 | `content/meta-ctr-top20` |
| `docs/` | 문서만 변경 | `docs/git-workflow` |
| `chore/` | 설정·정리·의존성 | `chore/remove-github-pages-deploy` |
| `ci/` | CI·검사 스크립트 | `ci/pr-checks` |

- 한 브랜치 = 한 주제. 관련 없는 수정은 섞지 않는다.
- 작업 시작 시 `git status` 로 **관련 없는 미커밋 파일**이 있는지 확인하고, 그 파일들은 건드리거나 커밋하지 않는다.

---

## 3. 커밋

- 메시지: `<type>: <한국어 요약>` (type = feat / fix / content / docs / chore / ci / style / refactor)
- 본문에 **무엇을 왜** 바꿨는지 2~5줄.
- `git add -A` / `git add .` 대신 **바꾼 파일을 명시**해서 추가한다.
- 에이전트가 만든 커밋은 도구 규칙에 따라 Co-Authored-By 라인을 붙인다.

```bash
git add src/data/tools.ts src/pages/tools/<slug>.astro ...
git commit -m "feat: <요약>"
```

---

## 4. 커밋 전 로컬 검증 (CI 와 동일 순서)

```bash
npm run check:all            # astro check(타입) + 카테고리 매핑
npm run build                # 빌드
for f in scripts/check-*.mjs; do node "$f" || echo "FAIL $f"; done   # 검증 스크립트 전체
```

PowerShell 에서는:

```powershell
npm run check:all; npm run build; Get-ChildItem scripts/check-*.mjs | ForEach-Object { node $_.FullName; if ($LASTEXITCODE) { "FAIL $($_.Name)" } }
```

- 하나라도 실패하면 고친 뒤 커밋한다.
- 화면이 바뀌는 수정은 `npm run dev` 또는 `npm run preview` 로 해당 페이지를 직접 열어 확인한다 (`DEPLOY_CHECKLIST.md`).

### 검사 스크립트 규칙

| 항목 | 내용 |
|---|---|
| 자동 실행 | CI 가 `scripts/check-*.mjs` 를 **이름 패턴으로 전부** 실행한다. 새 검사는 이 이름으로 만들면 자동 편입 |
| `check-seo.mjs` | `dist/` 대상 SEO 검사. **오류**(sitemap 불일치, canonical·title·description 누락, 깨진 내부 링크, OG 파일 없음·견본) = CI 실패. **경고**(title 50자 초과·연도 없음, description 80~120자 밖, 기본 OG 등) = 참고용 |
| 전체 보기 | `node scripts/check-seo.mjs --all` |
| dist 의존 | 일부 검사는 `dist/` HTML 을 읽으므로 **빌드 후** 실행 |
| 낡은 테스트 | 데이터가 의도적으로 바뀌어 테스트가 실패하면, 변경 의도를 확인한 뒤 **기대값을 갱신**한다 (테스트 삭제 금지). 의도가 불분명하면 사용자에게 묻는다 |

---

## 5. push · PR

```bash
git push -u origin <branch>
gh pr create --base main --title "<커밋 요약과 같은 형식>" --body-file <본문 파일>
```

PR 본문 기본 구성:

```markdown
## 요약
- 무엇을 왜 바꿨는지

## 변경 페이지
- /tools/<slug>/ ...

## 확인
- check:all / build / check-*.mjs 결과
- 직접 확인한 화면(있다면)

## 병합 후 할 일 (있다면)
```

- PR 하나에 주제 하나. 리뷰 중 발견한 작은 수정은 **같은 브랜치에 커밋을 추가**한다.
- PR 을 열면 CI(`check`)와 Cloudflare 미리보기가 돈다. 미리보기 URL 로 화면을 확인할 수 있다.

---

## 6. CI 결과 대응

| 상태 | 할 일 |
|---|---|
| ✅ 통과 | 사용자에게 병합 가능하다고 알린다 |
| ❌ 실패 | Actions 로그에서 실패 단계·스크립트 확인 → 같은 브랜치에서 수정 → push (CI 자동 재실행) |
| 진행 중 | 기다린다. 결과를 추측해서 보고하지 않는다 |

---

## 7. 병합 후 정리

```bash
git switch main
git pull --ff-only
git branch -d <branch>
git push origin --delete <branch>     # 또는 PR 화면의 Delete branch
```

- 배포 완료 후(보통 수 분) **실제 사이트에서** 바뀐 페이지를 확인한다. 캐시 우회는 `?v=<임의값>`.
- 확인 전에는 "배포 완료"라고 보고하지 않는다.
- 새 페이지나 크게 고친 페이지는 `public/sitemap.xml` 의 `lastmod` 를 바꾼다. 병합하면 `.github/workflows/indexnow.yml` 이 배포를 기다렸다가 네이버·Bing 등에 자동으로 알린다. 직접 보낼 때만 `node scripts/indexnow.mjs https://bigyocalc.com/<경로>/` 를 쓴다. 구글은 서치콘솔에서 따로 요청한다.

---

## 8. GitHub 인증 (로컬 PC)

- 저장소 소유 계정: `ioilblogtool-ui` (쓰기 권한은 이 계정만 있음)
- gh 활성 계정이 `ioilblogtool-ui` 여야 push 가능:

```bash
gh auth status                       # Active account 확인
gh auth switch --user ioilblogtool-ui
gh auth setup-git                    # git 이 gh 인증을 쓰도록 (1회)
```

- `Permission ... denied to <다른계정>` (403) → 위 설정 문제. **에이전트는 다른 계정의 토큰을 꺼내 쓰는 식으로 우회하지 말고** 사용자에게 알린다.

---

## 9. 실제로 겪은 함정 (재발 방지)

| 사례 | 교훈 |
|---|---|
| 추적 중이던 `.claude/settings.local.json` 을 `git rm --cached` 로 빼고 병합 → 다른 체크아웃에서 `git pull` 시 **로컬 파일이 삭제**됨 | 추적 제외 커밋을 받을 때는 해당 파일을 미리 백업하거나, pull 후 `git show <커밋>^:<경로>` 로 복구 |
| `.gitignore` 에 있어도 이미 추적 중인 파일은 계속 커밋됨 | 새로 ignore 한 경로는 `git ls-files <경로>` 로 추적 여부 확인 |
| `withBase()` 복사본이 컴포넌트마다 있어, 외부 URL 이 `/https://...` 로 깨짐 | 링크 헬퍼는 `src/utils/base.ts` 를 import 해서 쓴다. 로컬 복사본 만들지 않기 |
| 관련 링크를 `/tools/` ↔ `/reports/` 혼동, 바뀐 slug 그대로 사용 | 링크 추가 시 `dist/` 에 대상이 있는지 확인 — `check-seo.mjs` 가 잡아준다 |
| `og:image` 에 없는 파일·견본(`sample-tool.png`) 지정 | `BaseLayout` 이 기본 이미지로 대체하지만, 새 페이지는 실제 OG 파일을 만들거나 생략한다 |
| `BaseLayout` 에 `node:fs` 추가 후 타입 검사 실패 | 빌드만 보지 말고 `npm run check:all` 까지 돌린다 |
