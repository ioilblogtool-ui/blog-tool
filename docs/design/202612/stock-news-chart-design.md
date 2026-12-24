# 주가와 뉴스 함께 보기 — 설계

> 기획: [stock-news-chart.md](../../plan/202612/stock-news-chart.md) · 시안: [prototypes/stock-news-chart.html](./prototypes/stock-news-chart.html) (주가는 예시 숫자)

## 파일

| 경로 | 역할 |
|---|---|
| `src/data/stockNewsChart.ts` | 메타, 뉴스, 안내 문구, FAQ. 뉴스 한 건을 여러 종목에 연결한다 |
| `public/scripts/stock-news-core.js` | 종목 목록, 등락률 계산. 화면·서버 함수·검사가 함께 쓴다 |
| `functions/api/stock-prices.js` | Cloudflare Pages Function. 공공데이터를 받아 종가만 돌려준다 |
| `public/scripts/stock-news-chart.js` | 차트와 선택 동작 |
| `src/pages/reports/stock-news-chart.astro` | 뉴스 목록까지 정적으로 출력 |
| `scripts/check-stock-news-chart.mjs` | 자료·계산·서버 함수 검사 |

## 주가 흐름

`화면 → /api/stock-prices?stock=hynix → 공공데이터 2개(종목, 코스피) → 날짜로 합쳐 [날짜, 종가, 코스피] 반환`

- 인증키는 서버 함수의 환경변수에만 있다. 응답과 오류 문구에 넣지 않는다.
- 허용한 종목 이름만 받는다. 주소로 임의의 종목코드를 조회할 수 없다.
- 정상 응답은 1시간 저장한다. 원자료가 하루 한 번 바뀌므로 호출량을 줄인다. 오류는 저장하지 않는다.
- 실패하면 차트 자리에 안내를 띄우고 뉴스 목록은 그대로 쓸 수 있다. 예시 숫자로 대신하지 않는다.
- 원자료는 수정주가가 아니다. 액면분할이 있는 종목을 추가하기 전에 보정 방법을 정한다.

## 계산

- 기준은 반영일 직전 거래일 종가다. 당일 = 반영일 종가, 5·20거래일 = 반영일을 1일째로 센 5·20번째 거래일 종가.
- 차이(%p) = 종목 등락률 − 코스피 등락률. 당일 차이가 2%p 미만이면 "코스피와 비슷했다"고 안내한다.
- 한국 장 마감 뒤 나온 해외 소식은 다음 한국 거래일을 `date`로, 현지 발표일을 `announced`로 적는다.

## 종목 추가 방법

1. `stock-news-core.js`의 `STOCKS`에 이름과 종목코드를 추가한다.
2. `stockNewsChart.ts`의 뉴스 `stocks`에 그 종목을 넣는다. 5건 이상 모은 뒤 추가한다.
3. 검사와 빌드를 돌린다.

## QA

- 375px에서 가로 넘침 없음, 번호 버튼 누르는 영역 24px 이상, 키보드로 번호·목록 선택 가능
- 등락은 색과 ▲▼를 함께 쓴다
- 주가 응답이 없을 때, 기간에 뉴스가 없을 때, 링크의 종목·뉴스 값이 잘못됐을 때
