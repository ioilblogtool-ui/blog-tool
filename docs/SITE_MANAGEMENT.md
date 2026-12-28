# 비교계산소 사이트 운영 관리

> 도메인·배포·환경변수 등 운영 정보와 페이지 현황.
> 마지막 확인: 2026-12-26 (아래 "초기 페이지 기록"은 2026-03-24 기준 보관 자료)

---

## 인프라

| 항목 | 내용 |
|---|---|
| 도메인 | `bigyocalc.com` (`www` 는 301 로 이동) |
| 배포 | Cloudflare Pages. `main` 병합 시 자동 배포, PR 마다 미리보기 URL |
| CI | GitHub Actions `.github/workflows/ci.yml` ([`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md)) |
| 서버 함수 | `functions/api/stock-prices.js` → `/api/stock-prices`, `functions/api/exchange-rates.js` → `/api/exchange-rates` (유럽중앙은행·Frankfurter, 인증키 없음) |
| 환경변수 | `DATA_GO_KR_KEY` — Cloudflare Pages 대시보드에서만 설정 ([`SECURITY.md`](./SECURITY.md)) |
| 주소 이동 | `public/_redirects` |
| 캐시 | `public/_headers` (글꼴 1년, 차트 라이브러리 1주, 나머지 스크립트는 쓸 때마다 새 파일인지 확인) |
| 외부 서비스 | Google AdSense, Microsoft Clarity (`src/layouts/BaseLayout.astro`) |
| 새 주소 알림 | sitemap `lastmod` 가 바뀌면 GitHub Actions `indexnow.yml` 이 자동 전송 (Naver·Bing 등), 구글은 Search Console |
| 제도 변경 확정 알림 | 매일 09:10 GitHub Actions `watch-official-values.yml` 이 봉급표·보험료율·실업급여 상한·기초연금을 확인하고, 바뀌면 이슈 생성. 사이트 값은 바꾸지 않음 |
| 외부 링크 점검 | 매달 2일 09:40 GitHub Actions `find-broken-links.yml` 이 확인하고, 없어진 링크가 있으면 이슈 생성. 제휴 링크는 점검하지 않음 |

> `scripts/deploy.sh`, `after-deploy.sh`, `update-metrics.sh` 는 PR 방식 이전의 스크립트로 `main` 에 직접 push 한다. 현재 작업 방식과 맞지 않으므로 쓰지 않는다.

---

## 페이지 현황 (2026-12-26)

| 구분 | 수량 | 기준 |
|---|---|---|
| 계산기 | 193개 | `src/data/tools.ts` |
| 리포트 | 219개 | `src/pages/reports/` (`src/data/reports.ts` 등록은 213개) |
| 색인 제외 | 44개 | `src/data/noindexPaths.ts` |
| sitemap 주소 | 383개 | `public/sitemap.xml` |

전체 목록은 위 파일이 기준이며 이 문서에 따로 옮겨 적지 않는다. 검색 유입은 [`NAVER_SEARCH_STATS.md`](./NAVER_SEARCH_STATS.md) 에 기록한다.

---

## 운영 루틴

| 주기 | 할 일 |
|---|---|
| 배포 직후 | 실제 사이트 확인 → GitHub Actions "새 주소 알림" 성공 확인 → 필요하면 Search Console 색인 요청 |
| 월 1회 | `NAVER_SEARCH_STATS.md` 업데이트, Search Console 색인 수 확인 |
| 분기 1회 | 우선순위 재조정 (`docs/exec-plans/`) |

---

# 초기 페이지 기록 (2026-03-24 기준, 보관)

> 페이지가 24개이던 때의 기록이다. 이후 갱신하지 않았으므로 현재 상태로 읽지 않는다.

## 상태값 정의

| 필드 | 값 | 의미 |
|---|---|---|
| 배포 | 라이브 | 정상 운영 중 |
| 배포 | 준비중 | 개발 중 미배포 |
| 배포 | 보류 | 일시 중단 |
| SEO | ✅ | 제출 완료 / 인덱싱 확인 |
| SEO | 🔄 | 진행중 |
| SEO | ⬜ | 미제출 |
| 제휴 | 운영중 | 링크 삽입 + 수익 발생 |
| 제휴 | 준비중 | 적용 예정 |
| 제휴 | 해당없음 | 제휴 미적용 |

---

## 01 — 계산기 페이지 (13개)

```tsv
ID	페이지 타이틀	URL	배포	GSC	네이버	제휴	개선사항	최종수정	비고
P001	연봉 인상 계산기	/tools/salary/	라이브	✅	✅	해당없음		2026-01-01
P002	퇴직금 계산기	/tools/retirement/	라이브	✅	✅	해당없음		2026-01-01
P003	이직 계산기	/tools/negotiation/	라이브	✅	✅	해당없음		2026-01-01
P004	육아휴직 계산기	/tools/parental-leave/	라이브	✅	✅	해당없음		2026-01-01
P005	가구 소득 계산기	/tools/household-income/	라이브	✅	✅	해당없음		2026-01-01
P006	대기업 성과급 시뮬레이터	/tools/bonus-simulator/	라이브	✅	✅	해당없음		2026-01-01
P007	삼성전자 성과급 계산기	/tools/samsung-bonus/	라이브	✅	✅	해당없음		2026-03-24	플랫 디자인 적용
P008	SK하이닉스 성과급 계산기	/tools/sk-hynix-bonus/	라이브	✅	✅	해당없음		2026-03-24	플랫 디자인 적용
P009	현대자동차 성과금 계산기	/tools/hyundai-bonus/	라이브	✅	✅	해당없음		2026-03-24	플랫 디자인 적용
P010	출산~2세 총지원금 계산기	/tools/birth-support-total/	라이브	✅	✅	준비중		2026-01-01	쿠팡파트너스 제휴 후보 1순위
P011	한 명만 육아휴직 총수령액 계산기	/tools/single-parental-leave-total/	라이브	✅	✅	준비중		2026-01-01	쿠팡파트너스 제휴 후보
P012	육아휴직 급여 계산기	/tools/parental-leave-pay/	라이브	✅	✅	해당없음		2026-01-01
P013	6+6 부모육아휴직제 계산기	/tools/six-plus-six/	라이브	✅	⬜	해당없음	네이버 제출 필요	2026-01-01
```

---

## 02 — 리포트 페이지 (4개)

```tsv
ID	페이지 타이틀	URL	배포	GSC	네이버	제휴	개선사항	최종수정	비고
P014	한국 부자 TOP10 자산 리포트	/reports/korea-rich-top10-assets/	라이브	✅	✅	해당없음		2026-01-15
P015	미국 부자 TOP10 패턴 리포트	/reports/us-rich-top10-patterns/	라이브	✅	✅	해당없음		2026-01-15
P016	2026 신입사원 초봉 비교 리포트	/reports/new-employee-salary-2026/	라이브	⬜	⬜	해당없음	GSC+네이버 제출 필요	2026-03-24	최근 추가
P017	IT 연봉 TOP10 리포트	/reports/it-salary-top10/	라이브	⬜	⬜	해당없음	GSC+네이버 제출 필요	2026-03-24	최근 추가
```

---

## 03 — 정보 / 허브 페이지 (7개)

```tsv
ID	페이지 타이틀	URL	배포	GSC	네이버	개선사항	최종수정	비고
H001	홈	/	라이브	✅	✅		2026-03-24
H002	계산기 목록	/tools/	라이브	✅	✅		2026-01-01
H003	리포트 목록	/reports/	라이브	✅	✅		2026-01-15
I001	소개 (About)	/about/	라이브	✅	✅		2026-03-24	플랫 디자인 적용
I002	문의 (Contact)	/contact/	라이브	✅	✅		2026-03-24	플랫 디자인 적용
I003	면책공고 (Disclaimer)	/disclaimer/	라이브	✅	✅		2026-03-24	플랫 디자인 적용
I004	개인정보처리방침 (Privacy)	/privacy/	라이브	✅	✅		2026-03-24	플랫 디자인 적용
```

---

## 04 — SEO 키워드 현황

> 월 1회 Google Search Console 기준으로 업데이트.

```tsv
ID	페이지 타이틀	대표 키워드 1	키워드 1 순위	대표 키워드 2	키워드 2 순위	구글 월 클릭	네이버 월 유입	마지막 확인일	메모
P001	연봉 인상 계산기							업데이트 필요
P002	퇴직금 계산기							업데이트 필요
P003	이직 계산기							업데이트 필요
P004	육아휴직 계산기							업데이트 필요
P005	가구 소득 계산기							업데이트 필요
P006	대기업 성과급 시뮬레이터							업데이트 필요
P007	삼성전자 성과급 계산기							업데이트 필요
P008	SK하이닉스 성과급 계산기							업데이트 필요
P009	현대자동차 성과금 계산기							업데이트 필요
P010	출산~2세 총지원금 계산기							업데이트 필요
P011	한 명만 육아휴직 총수령액 계산기							업데이트 필요
P012	육아휴직 급여 계산기							업데이트 필요
P013	6+6 부모육아휴직제 계산기							업데이트 필요
P014	한국 부자 TOP10 자산 리포트							업데이트 필요
P015	미국 부자 TOP10 패턴 리포트							업데이트 필요
P016	2026 신입사원 초봉 비교 리포트							GSC 미제출 — 데이터 없음
P017	IT 연봉 TOP10 리포트							GSC 미제출 — 데이터 없음
```

---

## 05 — 제휴마케팅 현황

```tsv
ID	페이지 타이틀	제휴 상태	플랫폼	상품명	링크 위치	월 클릭	월 수익	등록일	메모
P010	출산~2세 총지원금 계산기	준비중	쿠팡파트너스	기저귀/분유 추천 상품	결과 하단		미집계		C001/C002 완성 후 연계 적용 추천
P011	한 명만 육아휴직 총수령액 계산기	준비중	쿠팡파트너스	기저귀/분유 추천 상품	결과 하단		미집계		C001/C002 완성 후 연계 적용 추천
```

---

## 06 — 개선사항 트래커

```tsv
ID	페이지 타이틀	개선 항목	유형	우선순위	상태	등록일	완료일	메모
P013	6+6 부모육아휴직제 계산기	네이버 웹마스터 제출	SEO	상	할 일	2026-03-24		GSC는 제출됨
P016	2026 신입사원 초봉 비교 리포트	GSC 인덱싱 요청	SEO	상	할 일	2026-03-24		신규 배포
P016	2026 신입사원 초봉 비교 리포트	네이버 웹마스터 제출	SEO	상	할 일	2026-03-24		신규 배포
P017	IT 연봉 TOP10 리포트	GSC 인덱싱 요청	SEO	상	할 일	2026-03-24		신규 배포
P017	IT 연봉 TOP10 리포트	네이버 웹마스터 제출	SEO	상	할 일	2026-03-24		신규 배포
전체	404 페이지 처리	없는 URL이 200으로 응답됨	기술	상	완료	2026-03-20		2026-12-26 404 응답 확인
```
