# plan-docs/ — 기획 문서 인덱스

> 실제 기획 원본 문서는 `docs/plan/YYYYMM/` 에 저장됩니다.
> 이 폴더에는 기획 프로세스 가이드(이 파일)와 2026년 4~5월에 작성된 일부 기획 문서가 있습니다. 새 기획은 `docs/plan/` 에 둡니다.

---

## 폴더 구조

```
docs/plan-docs/
├── README.md              ← 지금 이 파일 (가이드)
├── 202604/                ← 초기 기획 문서 (보관)
└── 202605/                ← 초기 기획 문서 (보관)
```

실제 기획 문서 위치:
```
docs/plan/
├── 202603/ … 202612/      ← 작성한 달(YYYYMM)별 기획 문서
└── CONTENT_PLAN.md        ← 2026년 3월 초기 콘텐츠 계획
```

---

## 기획 문서 작성 원칙

1. **파일명**: `docs/plan/YYYYMM/<slug>.md`
2. **언제 작성**: 구현 시작 전 반드시 기획 문서 존재 여부 확인
3. **최소 포함 내용**:
   - 배경·목적
   - 타겟 사용자
   - 입력값·출력값 정의
   - 섹션 구성
   - SEO 키워드
   - 데이터 출처

---

## 기획 → 설계 → 구현 흐름

```
1. docs/plan/YYYYMM/<slug>.md 작성
2. docs/design/YYYYMM/<slug>-design.md 작성
3. 구현 (data → scss → astro → js)
4. npm run build 확인
5. DEPLOY_CHECKLIST.md 기준 QA
6. PR → CI ✅ → 사용자가 병합 (docs/GIT_WORKFLOW.md)
```

---

## 문서 찾기

목록을 따로 관리하지 않습니다. `docs/plan/` 과 `docs/design/` 에서 slug 로 검색합니다.
