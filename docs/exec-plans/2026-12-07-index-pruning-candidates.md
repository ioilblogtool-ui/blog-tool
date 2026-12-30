# [2026-12-07] 구글 색인 1개 — 정리(noindex·통합) 후보 목록

> **상태: Tier 1 적용·`main` 반영 완료 (2026-12-26 확인)** — `src/data/noindexPaths.ts` 44개 → `noindex,follow`, sitemap 447→403. Tier 2·3은 미착수.
> 선행 문서: [`2026-07-06-seo-thin-content-fix.md`](./2026-07-06-seo-thin-content-fix.md) — 당시 결정은 "자연 색인 대기"였음.

## 1. 현황 (Search Console, 최종 업데이트 2026-12-04)

| 항목 | 수치 |
|---|---|
| 색인 생성됨 | **1** (홈 `/` 만) |
| 크롤링됨 - 현재 색인이 생성되지 않음 | 247 (유효성 검사 12/4 시작) |
| 발견됨 - 현재 색인이 생성되지 않음 | 194 (한 번도 크롤링 안 됨) |
| 리디렉션 오류 | 0 (통과) |
| 직접 조치 | 없음 |
| 사이트맵 | `/sitemap.xml` 성공, 434개 발견 (11/10 읽음) |

**추이:** 9월 중순 약 20개 → 9월 말 약 10개 → 10월 초부터 **1개**. 7월에 "기다려 보자"로 결정했지만, 5개월이 지나는 동안 색인이 늘기는커녕 기존 색인 페이지까지 빠졌다. → **크롤 예산이 밀려서라는 가설은 기각.** 사이트 전체에 대한 품질 판단(대량 생산·주제 분산 신호)으로 보는 것이 맞다.

**기술 점검 (이상 없음):** robots 허용, 200 응답, self canonical, `index,follow`, `www`/`http`/슬래시 없는 URL → 301. 수동 조치 없음.

## 2. 측정 (로컬 `dist`, 2026-12-06 빌드 기준)

- `<main>` 본문 텍스트에서 공백을 뺀 글자수: p25 2,741 · 중앙값 3,632 · p75 4,881
- **크롤링됨(c) 중앙값 3,632 vs 발견됨(d) 3,661 — 차이 없음.** 7월 분석과 같은 결론으로, 페이지 하나하나의 분량이 원인이 아니다.
- 템플릿 중복(8단어 shingle이 5개 이상 페이지에 등장하는 비율)이 40%를 넘는 페이지는 빅테크 레벨별 연봉 6개뿐이다. 나머지는 문장 자체는 고유하다.
- 문제는 **양과 분산**이다. 개설 9개월 만에 448페이지(2026-06에만 커밋 233건)가 생겼다. 계산기 사이트인데 정치·선거, 스포츠 선수, 코인 인물, 단기 시황 뉴스까지 다룬다. 같은 주제의 지역별·회사별·국가별 변형도 많다.

## 3. 후보 목록

> 표기: **c** = 크롤링됨-미색인, **d** = 발견됨-미색인
> 실행 전 체크: GSC 실적(최근 16개월)에서 클릭이 있는 URL은 후보에서 제외하거나 통합 대상의 대표 URL로 삼는다. (이번 확인 때는 콘솔이 429를 내서 실적 데이터를 못 봤다.)

### Tier 1 — `noindex` + 사이트맵 제외 (44개)

계산기 사이트의 주제와 맞지 않거나, 시의성이 끝났거나, 정치·특정인을 다루는 YMYL 페이지. 페이지는 남겨 두되 검색 평가 대상에서 뺀다.

**A. 시의성 만료된 시황·뉴스 (20)**
| URL | 상태 |
|---|---|
| /reports/kospi-sidecar-record-2026/ | c |
| /reports/kospi-october-crash-2026/ | d |
| /reports/sk-hynix-liquidation-upper-limit-2026/ | c |
| /reports/samsung-q2-earnings-bonus-outlook-2026/ | c |
| /reports/sk-hynix-earnings-ps-outlook-2026/ | c |
| /reports/kospi-large-cap-2026-q2-earnings/ | c |
| /reports/us-bigtech-q2-2026-earnings/ | c |
| /reports/nvidia-jensen-huang-earnings-2026/ | c |
| /reports/samsung-broadcom-partnership-2026/ | c |
| /reports/skhynix-nvidia-partnership-2026/ | c |
| /reports/samsung-skhynix-800t-investment-comparison-2026/ | c |
| /reports/ai-capex-slowdown-korea-semiconductor-2026/ | d |
| /reports/ai-stocks-h1-2026/ | c |
| /reports/semiconductor-stocks-h1-2026/ | c |
| /reports/samsung-ai-modular-home-2026/ | c |
| /reports/real-estate-policy-debate-2026/ | c |
| /reports/gyeonggi-fiscal-crisis-2026/ | c |
| /reports/hyundai-motor-union-bonus-2026/ | d |
| /reports/samsung-biologics-union-bonus-2026/ | d |
| /reports/kakao-union-bonus-2026/ | d |

**B. 정치·선거·특정인 재산 (16)**
| URL | 상태 |
|---|---|
| /reports/local-election-byeollection-2026/ | d |
| /reports/local-election-governor-2026/ | d |
| /reports/local-election-superintendent-2026/ | d |
| /reports/local-election-seoul-2026/ | c |
| /reports/local-election-winners-assets-2026/ | d |
| /reports/local-election-candidate-assets-ranking-2026/ | c |
| /reports/local-election-candidate-real-estate-2026/ | c |
| /reports/governor-mayor-candidate-assets-comparison-2026/ | d |
| /reports/gyeonggi-governor-candidate-assets-2026/ | c |
| /reports/seoul-mayor-candidate-assets-2026/ | c |
| /reports/local-leaders-wealth-gap-2026/ | c |
| /reports/han-seong-sook-pm-nominee-career-assets-2026/ | d |
| /reports/president-bundang-apartment-mortgage-sale-2026/ | d |
| /reports/lee-jaemyung-government-officials-assets-salary-2026/ | c |
| /reports/national-assembly-wealth-2026/ | d |
| /reports/national-assembly-district-wealth-2026/ | d |

**C. 주제 이탈 — 인물·코인 담론 (8)**
| URL | 상태 |
|---|---|
| /reports/satoshi-nakamoto-bitcoin-creator/ | d |
| /reports/vitalik-buterin-ethereum-creator/ | d |
| /reports/messi-ronaldo-career-comparison-2026/ | c |
| /reports/soccer-innovation-committee-2026/ | d |
| /reports/bitmine-vs-strategy-2026/ | c |
| /reports/ethereum-undervaluation-thesis-2026/ | c |
| /reports/spacex-ipo-outlook-2026/ | d |
| /tools/high-oil-support-payment-calculator/ | d (본문 951자, 지원 사업이 끝났는지 확인 필요) |

### Tier 2 — 대표 페이지로 통합 (301) (약 75개 → 약 20개)

> **진행 (2026-12-21)**: 빅테크 레벨별 연봉 6→1 적용. 2026-12-18 기준 색인은 여전히 1개(크롤링됨 154, 발견됨 271)라 Tier 2를 시작했다.
> 그룹 지분구조 5→1도 같은 날 적용. 합치면서 한화 인적분할 완료, HD현대 지분 증여, 롯데지주 지분율을 최신으로 고쳤다.
> 순서는 네이버 상위 URL 기록(`docs/NAVER_SEARCH_STATS.md`)에 나온 적이 없는 묶음부터 정한다. `oil-refinery-bonus-comparison`(30일 클릭 101)과 `sk-hynix-shuttle-real-estate-2026`(114)처럼 유입이 있는 페이지는 합치지 않거나 그 페이지를 대표로 삼는다.
> 합칠 때는 고유 내용을 대표 페이지로 옮기고 `node scripts/check-merged-pages.mjs`로 301, sitemap, 내부 링크를 확인한다.
> 골프 3→1 적용(대표 `golf-monthly-cost-calculator`). 회원권 손익분기 계산 오류와 취미 비교의 골프 금액 불일치를 함께 고쳤다.
> 대기업 임원인사 7→1 적용(2026-12-25, 대표 `major-groups-executive-appointments-2027`). 삼성은 단독 페이지로 유지한다. 인사 내용은 옮기기만 했고 확인일은 11월 26~29일 그대로다.
> 국제학교 동남아 4→1 적용(2026-12-25, 대표 `korea-vs-southeast-asia-international-school-2026`). 학비·환율은 7월 9일 확인분 그대로다.
> 국제학교 9→1 적용(2026-12-29, 대표 `/tools/international-school-tuition-calculator-2026/`). 리포트 7개와 동남아 계산기를 국내 학비 계산기로 합쳤다. 국내 학비를 2026~27학년도로, 동남아 환율을 12월 값으로 바꾸고 채드윅의 학교 유형과 제주 국제학교의 근거를 고쳤다. 서울외국인학교·채드윅·SJA는 학교 학비표를 열지 못해 외부 자료 값이다.
> SK하이닉스 ADR 리포트 2개를 계산기로 통합(2026-12-25, 대표 `sk-hynix-adr-premium-calculator`). 김치프리미엄 방향과 순스프레드 계산, SKHY 배당 설명을 함께 고쳤다.
> 여행 비용 리포트 3→1 적용(2026-12-25, 대표 `overseas-travel-cost-compare-2026`). FAQ 금액을 표와 같은 계산값으로 바꾸고 도시세를 2026년 기준으로 고쳤다. 기준 인원이 없던 성수기 금액은 대표 페이지 항공권 데이터로 다시 계산했다.
> 서울 구별 아파트 시세 9→1 적용(2026-12-26, 대표 `seoul-apartment-price-2026`). 옛 페이지의 단지 가격은 확인 전 후보값, 대표 페이지의 구별 가격은 추정값이어서 옮기지 않았다. 서울부동산정보광장 1~10월 실거래로 새로 만들었고(`scripts/update-seoul-apartment-trades.mjs`), 같은 추정값을 쓰던 `seoul-housing-affordability-map-2026`도 함께 바꿨다.
> 경기 남부 아파트 9→1 적용(2026-12-29, 대표 `gyeonggi-south-leader-apartment-comparison-2026`). 옛 가격은 확인 전 후보값이라 옮기지 않고 국토교통부 1~10월 실거래로 새로 만들었다(`scripts/update-gyeonggi-apartment-trades.mjs`, data.go.kr 인증키 필요). 대출 10억~15억을 전제로 한 동탄 20억 분석은 현재 대출 한도(15억 초과 4억)에 맞는 계산으로 바꿨다.
> 축구 연봉 5→1 적용(2026-12-30, 대표 `worldcup-squad-salary-total-comparison-2026`). 안정환·이천수 연봉이 당시 보도보다 2~3배 높게 적혀 있던 것을 고치고, 근거가 없던 이영표 연봉·현재가치 환산·재산 시나리오·감독 경기당 비용은 뺐다. 손흥민·이강인 연봉 검색 유입이 있어 옛 주소는 각 항목 자리로 보낸다.
> 육아휴직 7→2 적용(2026-12-30, 대표 `parental-leave-pay`와 `parental-leave-short-work-calculator`). 네이버 유입이 있는 단축근무는 따로 두고 `childcare-short-time-pay-calculator`만 합쳤다. 급여 계산기의 한부모 첫 3개월 상한(250만→300만원), 단기 휴직의 하한 70만원 누락을 고치고, 2027년 출생아에게는 옛 부모급여를 더하지 않게 했다.
> 출산지원금 3→1 적용(2026-12-30, 대표 `birth-support-money`). 법안(본회의 의결 전)에 맞춰 새 급여 기준일을 2027년 1월 1일 출생으로 바꾸고 상반기 출생아도 계산한다. 어린이집 차액에 쓰던 옛 보육료(54만·47만 5천원)를 2026년 단가로 고쳤고, 출처가 없던 시도별 장려금 표는 옮기지 않았다.

같은 검색 의도를 여러 URL로 쪼갠 묶음. 내용을 대표 페이지 하나로 합치고 나머지는 `public/_redirects`에서 301 처리한다.

| 묶음 | 통합 대상 (→ 대표) | 수 |
|---|---|---|
| 빅테크 레벨별 연봉 (템플릿 중복 40%+) | apple·nvidia·microsoft·amazon·tesla·oracle `-salary-by-level-2026` → `/reports/us-bigtech-salary-comparison-2026/` | 6→1 |
| 대기업 임원인사 2027 | lg·sk·hyundai-motor·lotte·hanwha·hd-hyundai·gs `-executive-appointments-2027` → `/reports/major-groups-executive-appointments-2027/` (삼성은 별도 유지 검토) | 7→1 |
| 그룹 지분구조 | hanwha·lotte·hd-hyundai·ls·doosan `-group-ownership-2026` → `/reports/group-ownership-hub-2026/` (삼성·SK·현대차·LG는 유지) | 5→1 |
| 지역별 아파트 실거래가 (13개 모두 d) | gangnam·songpa·mapo·seongdong·yongsan·gangdong·gangseo-magok `-apartment-price-2026` + `seoul-district-apartment-price-ranking-2026` → `/reports/seoul-apartment-price-2026/` | 8→1 |
| 〃 경기 남부 | bundang·suji·gwanggyo·suwon-yeongtong·hanam-misa·dongtan `-apartment-price-2026` + `dongtan-hot-apartment-ranking-2026` + `dongtan-20-billion-apartment-affordability-2026` → `/reports/gyeonggi-south-leader-apartment-comparison-2026/` | 8→1 |
| 국제학교 국내 | jeju·seoul `-international-school-comparison-2026`, `international-school-admission-guide-2026`, `international-school-vs-foreign-school-2026`, `international-school-vs-kindergarten-2026` → `/reports/international-school-overview-2026/` | 5→1 |
| 국제학교 동남아 | malaysia·thailand·vietnam `-international-school-guide-2026` + `korea-vs-southeast-asia-international-school-2026` → 동남아 1개 (태국 페이지가 가장 길다) | 4→1 |
| 월드컵 연봉 | **(2026-12-27 선수단 4개, 2026-12-30 감독·레전드 통합 완료)** brazil·argentina·france·korea `-worldcup-squad-salary-2026`, `worldcup-manager-salary-comparison-2026`, `korea-football-legends-salary-comparison-2026` → `/reports/worldcup-squad-salary-total-comparison-2026/` | 6→1 |
| 축구 선수 개인 | **(2026-12-30 통합 완료)** `son-heung-min-lafc-salary-net-worth-2026`, `lee-kang-in-psg-salary-2026` → 위 월드컵 대표 또는 Tier 1 | 2 |
| 업종별 성과급 비교 도구 | auto·finance·telecom·oil-refinery·shipbuilding·it-platform·it-bigtech·game-industry·airline·semiconductor `-bonus-comparison` → `/compare/bonus/` (업종 탭) | 10→1 |
| 성과급 리포트 중복 | `corporate-bonus-ranking-top10-2026` → `corporate-bonus-comparison-2026` / `samsung-bonus-rank-net-comparison-2026` → `samsung-ds-bonus-calculation-guide` / `lg-bonus-2026` → `/tools/lg-bonus/` / `sk-hynix-bonus-2027` → `/tools/sk-hynix-bonus/` / `samsung-vs-skhynix-earnings-bonus-2026` → `semiconductor-bonus-comparison` 대표 | 5→0 |
| 육아휴직 계산기 | `parental-leave`, `six-plus-six`, `single-parental-leave-total`, `short-term-parental-leave-calculator` **(2026-12-30 통합 완료, `parental-leave-short-work-calculator`는 유지)** → `/tools/parental-leave-pay/` (모드 탭) | 5→1 |
| 출산·육아 지원금 | `birth-support-total`, `baby-government-support` → `/tools/birth-support-money/` **(2026-12-30 통합 완료)** | 2→1 |
| SK하이닉스 ADR | `sk-hynix-adr-listing-2026`, `sk-hynix-korea-vs-adr-investment-2026` → `/tools/sk-hynix-adr-premium-calculator/` | 2→1 |
| 셔틀버스 아파트 | `sk-hynix-shuttle-real-estate-2026` + `samsung-shuttle-real-estate-2026` → 1개 | 2→1 |
| 최저임금 | `/tools/minimum-wage-2026/` → `/tools/minimum-wage-2027/` | 1→0 |
| 전기차 vs 내연기관 | `ev-vs-ice-cost-calculator` + `ev-vs-ice-10year-cost` → 1개 **(2026-12-30 통합 완료)** | 2→1 |
| 배당 계산기 | `dividend-monthly-income` → `monthly-dividend-etf-calculator` | 1→0 |
| 골프 | `golf-membership-vs-public` + `golf-monthly-cost-calculator` + `golf-vs-hobbies-cost-comparison` → 1개 | 3→1 |
| 여행 비용 리포트 | `domestic-vs-overseas-travel-cost-2026`, `travel-peak-offpeak-cost-comparison-2026` → `overseas-travel-cost-compare-2026` | 2→0 |
| 금·은 10년 | `silver-price-2016-vs-2026` → `gold-price-2016-vs-2026` (금·은 통합) | 1→0 |
| 연금 수령 나이 | `pension-age-comparison-2026` → `/tools/pension-optimal-age/` | 1→0 |

### Tier 3 — 유지 + 보강 + 색인 요청 (에버그린 핵심 20개)

검색 수요가 꾸준하고 사이트 정체성과 맞는 계산기. 본문(해설·예시 계산·출처·FAQ)을 보강한 뒤 GSC URL 검사로 **하루 몇 개씩만** 색인을 요청한다.

`/tools/salary/`(12-07 보강, 4,166자), `/tools/retirement/`(12-07·12-25 보강), `/tools/four-insurance-calculator/`, `/tools/national-pension-calculator/`, `/tools/unemployment-benefit-calculator/`, `/tools/year-end-tax-refund-calculator/`, `/tools/parental-leave-pay/`, `/tools/minimum-wage-2027/`, `/tools/bonus-after-tax-calculator/`, `/tools/overtime-pay-calculator/`, `/tools/health-insurance-premium-calculator/`, `/tools/capital-gains-tax-calculator/`, `/tools/real-estate-acquisition-tax/`, `/tools/gift-tax-calculator/`, `/tools/jeonwolse-conversion/`, `/tools/jeonse-vs-wolse-calculator/`, `/tools/loan-refinancing-calculator/`, `/tools/apt-cheonyak-gajum-calculator/`, `/tools/dca-investment-calculator/`, `/tools/fire-calculator/`

## 4. 실행에 필요한 기술 작업

1. **`BaseLayout.astro:62`에 robots 값이 `index,follow`로 고정되어 있다.** `noindex` prop을 추가해야 Tier 1을 처리할 수 있다. `scripts/check-seo.mjs`도 noindex 페이지는 sitemap에 없어야 한다는 규칙으로 맞춘다.
2. `public/sitemap.xml`에서 Tier 1과 Tier 2 통합 대상을 빼고, 남은 URL 모두에 `lastmod`를 채운다(현재 448개 중 265개만 있음).
3. Tier 2의 301은 `public/_redirects`에 추가한다(슬래시 있는 URL을 정확히 매칭, 와일드카드 금지).
4. **파라미터 붙은 내부 링크**가 크롤링되고 있다(예: `/tools/dca-investment-calculator/?m=300000&p=10&a=SP500,...` — 성과급 계산기 6곳 이상, `?tab=SEMICONDUCTOR` 등). CTA 링크를 깨끗한 URL로 바꾸거나 `rel="nofollow"`를 붙인다.
5. 홈·`/tools/`·`/reports/` 허브에서 Tier 3로 가는 내부 링크를 우선 배치한다.
6. 작업 중에는 **새 페이지 추가를 중단**한다. 현재 untracked 상태인 KBO FA 2027과 임원인사 설계 문서들도 Tier 2 방침에 맞춰 재검토한다.

## 5. 기대 효과 / 재확인

- 색인 대상 448개 → 약 330개. Tier 3 보강 후 GSC에서 2~4주 단위로 "색인 생성됨" 수치를 확인한다.
- 4~6주 지나도 색인이 회복되지 않으면 Tier 2를 더 넓힌다(리포트 전반 축소).

## 6. 실제 사이트 점검 (2026-12-27)

`node scripts/measure-live-seo.mjs`로 사이트맵 375개를 모두 열어 확인했다.

| 항목 | 결과 |
|---|---|
| 응답 | 375개 모두 200, 중앙값 0.3초, 가장 느린 페이지 0.9초 |
| canonical, 색인 허용 | 375개 모두 정상, `X-Robots-Tag` 없음 |
| `http`, `www`, 슬래시 없는 주소 | 301 |
| 없는 주소 | 404 |
| 구글봇 이름으로 요청(17개 표본) | 일반 요청과 같은 내용. 실제 구글 IP의 요청은 크롤링 통계로만 확인할 수 있다 |
| 정적 HTML | 본문과 링크가 JS 없이도 들어 있음 |

**Search Console (사용자 확인, 색인 보고서 12월 21일 기준)**

| 항목 | 12월 18일 | 12월 21일 |
|---|---|---|
| 색인 생성됨 | 1 | 1 |
| 크롤링됨 - 미색인 | 154 | 136 |
| 발견됨 - 미색인 | 271 | 291 |

- 최근 90일 크롤링 8,050건, 평균 응답 134ms, 200 응답 97%, 호스트 장애 없음. 직접 조치와 보안 문제도 없다.
- 요청의 52%가 광고용 로봇이고 스마트폰 Googlebot은 3%, 새 주소를 찾는 크롤링은 1% 미만이다.
- 마지막 크롤링: `/tools/salary/` 12월 7일, `/reports/professor-salary-2026/` 7월 16일. 둘 다 색인 가능하지만 미색인이다.
- `/about/`, `/contact/`, `/privacy/`, `/disclaimer/`, `/reports/`도 발견만 되고 크롤링되지 않았다. 실제 사이트에서는 모든 페이지가 이 주소들을 링크한다.
- 사이트맵은 12월 22일에 읽었고 396개를 발견했다. 12월 25~26일 통합은 아직 반영되지 않았다.

**결론:** 사이트 쪽에서 색인을 막는 문제는 찾지 못했다. 구글이 주소를 알고도 거의 읽으러 오지 않는 상태로, 사이트 전체에 대한 평가라는 1절의 판단과 맞는다. 정확한 이유는 구글이 알려 주지 않아 확정할 수 없다.

**찾아서 고친 것**
- 색인에서 뺀 공직자 재산 페이지가 메뉴에 남아 375개 페이지 모두에서 링크되고 있었다. 메뉴에서 뺐다.
- 핵심 20개 중 14개가 메뉴에 없고, 실업급여 계산기는 링크한 페이지가 4개뿐이었다. 연말정산, 4대보험, 실업급여와 네이버 유입 상위인 교수·교사·의사 연봉을 메뉴에 넣었다.

- 같은 사이트가 `blog-tool-ciw.pages.dev`에서도 검색 제외 표시 없이 열리고 있었다. canonical은 `bigyocalc.com`이라 주원인일 가능성은 낮지만 `public/_headers`에서 이 주소만 `noindex`로 뺐다.

**남은 것**
- 입력값이 주소에 붙어 광고 요청까지 전달되는 문제는 `fix/keep-inputs-out-of-url` 브랜치에서 따로 고친다. 광고용 로봇 비중이 높은 것과 관련 있을 수 있지만 확인된 것은 아니다. 고친 뒤 크롤링 통계의 비중이 바뀌는지 본다.
- 비슷한 페이지: 월드컵 연봉 4개(겹침 41~59%), 한화·두산 성과급 계산기(53%), 업종별 성과급 비교(24~35%). 경찰·소방 연봉은 60%로 가장 높지만 경찰 페이지에 네이버 유입이 있어 합치지 않고 고유 내용을 늘린다.
- 12월 21~26일 통합의 효과는 아직 판단할 수 없다. 1월 중순부터 2주 간격으로 색인 수를 확인한다.
- 구글 Indexing API는 채용 공고와 라이브 방송용이라 쓰지 않는다.
