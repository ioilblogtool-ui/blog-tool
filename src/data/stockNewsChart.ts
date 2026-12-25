// 주가와 뉴스 함께 보기. 선정 기준: docs/plan/202612/stock-news-chart.md
export type StockId = "hynix" | "samsung" | "hyundai" | "kia" | "kb" | "shinhan" | "hana" | "woori"
  | "square" | "lges" | "biologics" | "semco" | "samlife" | "samct";
export const SNC_CATEGORIES = ["실적", "반도체 업황", "신사업·수주", "경영진", "상장·주주환원", "지분 가치", "정책·규제", "시장 전체"] as const;
export type SncCategory = (typeof SNC_CATEGORIES)[number];

export type SncNews = {
  id: string;
  /** 한국 증시에 반영된 첫 거래일 */
  date: string;
  /** 해외에서 먼저 발표됐을 때 현지 날짜 */
  announced?: string;
  category: SncCategory;
  stocks: StockId[];
  title: string;
  summary: string;
  source: { label: string; url: string };
  /** 기사로 확인한 그날 종가. 받은 주가가 맞는지 검사할 때만 쓴다 */
  reportedClose?: Partial<Record<StockId | "kospi", number>>;
};

export const SNC_META = {
  slug: "stock-news-chart",
  title: "삼성전자·SK하이닉스·현대차 주가와 뉴스",
  // 계속 갱신하는 페이지라 제목에 연도를 넣지 않는다 (CLAUDE.md 타이틀 규칙의 예외)
  seoTitle: "삼성전자·SK하이닉스·현대차 주가와 뉴스 | 급등락한 날 정리",
  description: "삼성전자·SK하이닉스·현대차 등 코스피 상위 10종목과 은행주 차트에 뉴스를 날짜별로 겹쳤습니다. 섹터별로 종목을 비교하고 뉴스 당일과 5·20거래일 뒤 등락률을 코스피와 견줘 보세요.",
  ogImage: "/og/reports/stock-news-chart.png",
  updatedAt: "2026-12-25",
} as const;

const BOTH: StockId[] = ["hynix", "samsung"];
const AUTO: StockId[] = ["hyundai", "kia"];
const BANK: StockId[] = ["kb", "shinhan", "hana", "woori"];
const ALL: StockId[] = [...BOTH, ...AUTO, ...BANK, "square", "lges", "biologics", "semco", "samlife", "samct"];

export const SNC_NEWS: SncNews[] = [
  { id: "dram-price-0106", date: "2026-01-06", category: "반도체 업황", stocks: BOTH, title: "서버용 D램 1분기 가격, 60~70% 인상 제시", summary: "삼성전자와 SK하이닉스가 클라우드 업체에 전 분기보다 60~70% 높은 서버용 D램 가격을 제시했다고 1월 5일 장 마감 뒤 보도됐습니다.", source: { label: "한국경제", url: "https://www.hankyung.com/article/2026010528761" } },
  { id: "atlas-ces", date: "2026-01-07", category: "신사업·수주", stocks: ["hyundai"], title: "CES에서 휴머노이드 로봇 아틀라스 공개", summary: "현대차그룹이 CES 2026에서 보스턴다이내믹스의 새 아틀라스를 공개한 뒤 처음으로 35만 원을 넘겨 마감했습니다.", source: { label: "한국경제", url: "https://v.daum.net/v/20260107172750842" }, reportedClose: { hyundai: 350500 } },
  { id: "hyundai-top3", date: "2026-01-19", category: "신사업·수주", stocks: AUTO, title: "로봇 사업 재평가, 현대차 시가총액 3위", summary: "보스턴다이내믹스의 로봇 사업이 주목받으며 현대차그룹주가 함께 급등했습니다. 현대차는 48만 원에 마감해 시가총액 3위에 올랐습니다.", source: { label: "뉴시스", url: "https://news.nate.com/view/20260119n23443" }, reportedClose: { hyundai: 480000 } },
  { id: "kb-return-0206", date: "2026-02-06", category: "상장·주주환원", stocks: ["kb"], title: "KB금융, 주주환원 확대 발표 뒤 7% 상승", summary: "전날 장 마감 뒤 지난해 순이익 5조 8,430억 원과 주주환원 확대 방안을 발표했습니다. 배당과 자사주를 합친 주주환원율은 52.4%였습니다.", source: { label: "SR타임스", url: "https://www.srtimes.kr/news/articleView.html?idxno=196223" }, reportedClose: { kb: 149300 } },
  { id: "samsung-hbm4", date: "2026-02-12", category: "반도체 업황", stocks: ["samsung"], title: "삼성전자, HBM4 양산 출하 발표", summary: "AI 가속기에 들어가는 6세대 고대역폭메모리(HBM4)를 양산해 출하한다고 밝혔습니다. 회사는 세계 최초라고 설명했습니다.", source: { label: "삼성전자 뉴스룸", url: "https://news.samsung.com/kr/삼성전자-세계-최초-업계-최고-성능의-hbm4-양산-출하" }, reportedClose: { samsung: 178600, kospi: 5522.27 } },
  { id: "kia-georgia", date: "2026-02-25", category: "신사업·수주", stocks: AUTO, title: "기아, 미국 조지아 공장 누적 생산 500만 대", summary: "코스피가 처음 6,000을 넘은 날입니다. 기아는 미국 공장 누적 생산 500만 대를 발표했고 장중 신고가를 기록했습니다.", source: { label: "뉴시스", url: "https://news.nate.com/view/20260225n31145" }, reportedClose: { hyundai: 572000, kia: 196100 } },
  { id: "saemangeum", date: "2026-02-27", category: "신사업·수주", stocks: ["hyundai"], title: "현대차그룹, 새만금에 9조 원 투자 발표", summary: "인공지능 데이터센터, 로봇 공장, 수소 설비 등을 새만금에 단계적으로 짓는 계획입니다. 개장 직후 내렸다가 발표 뒤 상승으로 돌아섰습니다.", source: { label: "연합뉴스", url: "https://news.nate.com/view/20260227n24588" }, reportedClose: { hyundai: 674000 } },
  { id: "circuit-breaker-0304", date: "2026-03-04", category: "시장 전체", stocks: ALL, title: "코스피 12% 급락, 서킷브레이커", summary: "중동 전쟁이 번질 수 있다는 걱정으로 이틀 연속 급락했습니다. 반도체뿐 아니라 자동차, 조선, 금융 등 대부분의 대형주가 함께 떨어졌습니다.", source: { label: "인베스트조선", url: "https://www.investchosun.com/site/data/html_dir/2026/03/04/2026030480129.html" }, reportedClose: { kospi: 5093.54 } },
  { id: "samsung-q1-prelim", date: "2026-04-07", category: "실적", stocks: ["samsung"], title: "삼성전자 1분기 잠정 영업이익 57.2조 원", summary: "매출은 133조 원이었습니다. 영업이익은 1년 전보다 755%, 직전 분기보다 185% 늘었습니다.", source: { label: "삼성전자 뉴스룸", url: "https://news.samsung.com/kr/삼성전자-2026년-1분기-잠정실적-발표" } },
  { id: "lges-q1", date: "2026-04-07", category: "실적", stocks: ["lges"], title: "LG에너지솔루션 1분기 영업손실 2,078억 원", summary: "두 분기 연속 적자였습니다. 북미 에너지저장장치(ESS) 공장을 늘린 초기 비용과 전기차용 배터리 물량 감소가 원인으로 꼽혔습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/industry/2026/04/07/2026040714542448174" } },
  { id: "hynix-q1", date: "2026-04-23", category: "실적", stocks: ["hynix"], title: "SK하이닉스 1분기 영업이익 37.6조 원", summary: "매출은 52.6조 원으로 처음 50조 원을 넘었고, 영업이익률은 72%였습니다. 영업이익은 직전 분기의 약 2배입니다.", source: { label: "SK하이닉스 뉴스룸", url: "https://news.skhynix.co.kr/q1-2026-business-results/" } },
  { id: "hyundai-q1", date: "2026-04-23", category: "실적", stocks: ["hyundai"], title: "현대차 1분기 영업이익 2조 5,147억 원", summary: "매출은 45조 9,389억 원이었습니다. 영업이익은 1년 전보다 30.8% 줄었고 영업이익률은 5.5%였습니다.", source: { label: "현대자동차그룹", url: "https://www.hyundaimotorgroup.com/ko/news/hyundai-motor-company-2026-first-quarter-earnings" } },
  { id: "kb-shinhan-q1", date: "2026-04-23", category: "실적", stocks: ["kb", "shinhan"], title: "1분기 순이익 KB 1조 8,924억, 신한 1조 6,226억 원", summary: "1년 전보다 KB금융은 11.5%, 신한금융은 9.0% 늘어 나란히 분기 최대였습니다. 증시 호황으로 증권 자회사 이익이 크게 늘었습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/finance/2026/04/23/2026042316182265443" } },
  { id: "biologics-q1", date: "2026-04-23", category: "실적", stocks: ["biologics"], title: "삼성바이오로직스 1분기 영업이익 5,808억 원", summary: "매출은 1조 2,571억 원이었고 영업이익은 1년 전보다 35% 늘었습니다. 22일 장 마감 무렵 나와 다음 거래일에 표시했습니다.", source: { label: "헤럴드경제", url: "https://biz.heraldcorp.com/article/10723263" } },
  { id: "kia-q1", date: "2026-04-24", category: "실적", stocks: ["kia"], title: "기아 1분기 영업이익 2조 2,051억 원", summary: "매출은 29조 5,019억 원으로 분기 최대였지만 영업이익은 1년 전보다 26.7% 줄었습니다. 회사는 관세 영향을 약 7,500억 원으로 설명했습니다.", source: { label: "지디넷코리아", url: "https://zdnet.co.kr/view/?no=20260424160941" } },
  { id: "hana-q1", date: "2026-04-24", category: "실적", stocks: ["hana"], title: "하나금융 1분기 순이익 1조 2,100억 원", summary: "1년 전보다 7.3% 늘었습니다. 2,000억 원 규모의 자사주 매입·소각과 주당 1,145원의 분기 배당도 결정했습니다.", source: { label: "비즈워치", url: "https://news.bizwatch.co.kr/article/finance/2026/04/24/0038" } },
  { id: "woori-q1", date: "2026-04-27", category: "실적", stocks: ["woori"], title: "우리금융 1분기 순이익 6,038억 원, 예상 크게 밑돌아", summary: "1년 전보다 2.1% 줄었고 시장 전망치 8,150억 원에 못 미쳤습니다. 24일 장 마감 뒤 나와 다음 거래일에 표시했습니다.", source: { label: "베타뉴스", url: "https://www.betanews.net/article/view/beta202604270078" }, reportedClose: { woori: 33200 } },
  { id: "semco-q1", date: "2026-04-30", category: "실적", stocks: ["semco"], title: "삼성전기 1분기 영업이익 2,806억 원", summary: "매출은 3조 2,091억 원이었습니다. 일회성 비용 714억 원을 반영하고도 영업이익이 1년 전보다 40% 늘었습니다.", source: { label: "디지털데일리", url: "https://www.ddaily.co.kr/page/view/2026043011524574413" } },
  { id: "square-0504", date: "2026-05-04", category: "지분 가치", stocks: ["square"], title: "SK하이닉스 가치 상승에 SK스퀘어 17% 급등", summary: "SK스퀘어는 SK하이닉스 지분 약 20%를 가진 투자회사입니다. 보유 지분의 가치가 커지며 99만 1,000원에 마감했습니다.", source: { label: "톱스타뉴스", url: "https://www.topstarnews.net/news/articleView.html?idxno=16051540" }, reportedClose: { square: 991000 } },
  { id: "bd-ipo-hope", date: "2026-05-13", category: "신사업·수주", stocks: AUTO, title: "보스턴다이내믹스 상장 기대, 현대차 첫 70만 원", summary: "로봇 자회사 보스턴다이내믹스의 미국 상장 기대와 아틀라스 시연 영상으로 그룹주가 올랐습니다. 현대차는 71만 원에 마감했습니다.", source: { label: "연합뉴스", url: "https://v.daum.net/v/20260513175405742" }, reportedClose: { hyundai: 710000 } },
  { id: "square-q1", date: "2026-05-15", category: "실적", stocks: ["square"], title: "SK스퀘어 1분기 영업이익 8조 2,783억 원", summary: "SK하이닉스 이익이 지분만큼 반영돼 1년 전보다 약 400% 늘었습니다. 14일 장 마감 뒤 나와 다음 거래일에 표시했습니다.", source: { label: "뉴스핌", url: "https://news.nate.com/view/20260514n33958" } },
  { id: "bd-ipo-delay", date: "2026-05-19", category: "신사업·수주", stocks: ["hyundai"], title: "로봇 자회사 상장 시점과 파업 걱정에 급락", summary: "경영진이 보스턴다이내믹스 상장 적기를 2028년으로 언급한 데다 파업 걱정이 겹쳤습니다. 현대차는 5월 15일부터 3거래일 동안 15.16% 내렸습니다.", source: { label: "매일신문", url: "https://www.imaeil.com/page/view/2026052009400327127" } },
  { id: "semco-mlcc-0526", date: "2026-05-26", category: "반도체 업황", stocks: ["semco"], title: "AI 서버 부품 가격 인상 기대, 삼성전기 17% 급등", summary: "AI 서버에 쓰는 적층세라믹커패시터(MLCC)와 기판 가격이 오를 것이라는 기대로 증권사들이 목표주가를 올렸습니다. 157만 2,000원에 마감했습니다.", source: { label: "연합뉴스", url: "https://news.nate.com/view/20260526n27846" }, reportedClose: { semco: 1572000 } },
  { id: "lges-dte", date: "2026-05-28", category: "신사업·수주", stocks: ["lges"], title: "LG에너지솔루션, 미국 DTE에 ESS 배터리 공급", summary: "미국 전력회사 DTE에너지와 16억 달러(약 2조 4,000억 원) 규모의 에너지저장장치(ESS) 배터리 공급 계약을 맺었다고 밝혔습니다.", source: { label: "비즈니스포스트", url: "https://www.businesspost.co.kr/BP?command=article_view&num=438770" } },
  { id: "samlife-0602", date: "2026-06-02", category: "지분 가치", stocks: ["samlife"], title: "삼성전자 지분 가치 부각, 삼성생명 17% 급등", summary: "삼성생명은 삼성전자 지분 8.51%를 가진 최대주주입니다. 삼성전자 주가가 크게 오르며 보유 지분의 가치가 재평가됐다고 보도됐습니다.", source: { label: "비즈니스포스트", url: "https://www.businesspost.co.kr/BP?command=article_view&num=439153" }, reportedClose: { samlife: 480000, kospi: 8801.49 } },
  { id: "els-fine-0605", date: "2026-06-05", category: "정책·규제", stocks: ["kb", "shinhan", "hana"], title: "홍콩 ELS 과징금 약 6,000억 원으로 축소", summary: "4조 원까지 거론되던 은행권 과징금을 금융감독원이 전날 약 6,000억 원으로 의결했습니다. 코스피가 급락한 날에도 은행주는 올랐습니다.", source: { label: "한국경제TV", url: "https://www.wowtv.co.kr/NewsCenter/News/Read?articleId=A202606050569" }, reportedClose: { kb: 171600, shinhan: 107500 } },
  { id: "samct-0615", date: "2026-06-15", category: "지분 가치", stocks: ["samct"], title: "삼성전자 지분 가치 재평가에 삼성물산 급등", summary: "삼성물산은 삼성전자 주식 약 3억 주를 갖고 있습니다. 증권사가 지분 가치 증가를 반영해 목표주가를 올렸고 장중 17%대까지 올랐습니다.", source: { label: "이코노미트리뷴", url: "https://www.economytribune.co.kr/news/articleView.html?idxno=3903086" } },
  { id: "kospi-crash-0623", date: "2026-06-23", category: "시장 전체", stocks: ALL, title: "코스피 하루 910포인트 급락", summary: "코스피가 9.99% 내려 하루 하락 폭으로 역대 가장 컸습니다. 외국인은 5.8조 원어치를 팔았고 개인은 11조 원어치를 샀습니다.", source: { label: "서울신문", url: "https://m.seoul.co.kr/news/economy/securities/2026/06/24/20260624002002" }, reportedClose: { kospi: 8203.84 } },
  { id: "micron-q3", date: "2026-06-25", announced: "2026-06-24", category: "반도체 업황", stocks: BOTH, title: "마이크론 분기 매출 415억 달러, 사상 최대", summary: "3~5월 매출이 1년 전의 4배를 넘었습니다. 마이크론은 두 회사와 같은 메모리 반도체를 만들어 업황을 가늠하는 지표로 쓰입니다.", source: { label: "MTN", url: "https://news.mtn.co.kr/news-detail/2026062515391418703" }, reportedClose: { hynix: 2917000, samsung: 358500, kospi: 8930.3 } },
  { id: "lges-battery-0629", date: "2026-06-29", category: "시장 전체", stocks: ["lges"], title: "이차전지주로 매수 이동, LG에너지솔루션 20% 급등", summary: "삼성전자와 SK하이닉스가 내린 날 그동안 덜 오른 이차전지주에 매수가 몰렸습니다. 40만 500원에 마감했습니다.", source: { label: "뉴스1", url: "https://news.nate.com/view/20260629n27561" }, reportedClose: { lges: 400500 } },
  { id: "samsung-q2-prelim", date: "2026-07-07", category: "실적", stocks: ["samsung"], title: "삼성전자 2분기 잠정 영업이익 89.4조 원", summary: "매출 171조 원, 영업이익 89.4조 원으로 당시 분기 기준 역대 최대였습니다. 사업부별 실적은 7월 30일에 공개됐습니다.", source: { label: "비교계산소 정리", url: "/reports/samsung-q2-earnings-bonus-outlook-2026/" } },
  { id: "lges-q2", date: "2026-07-07", category: "실적", stocks: ["lges"], title: "LG에너지솔루션 2분기 영업이익 1,133억 원", summary: "직전 분기 적자에서 흑자로 돌아섰지만 1년 전보다는 줄었습니다. 미국 세액공제를 빼면 1,277억 원 적자입니다.", source: { label: "아시아경제", url: "https://view.asiae.co.kr/article/2026070709114933478" } },
  { id: "hynix-adr", date: "2026-07-13", announced: "2026-07-10", category: "상장·주주환원", stocks: ["hynix"], title: "SK하이닉스, 나스닥에 ADR 상장", summary: "공모가는 1주당 149달러, 조달 규모는 약 265억 달러였습니다. 새 주식을 발행해 기존 주주의 지분율은 그만큼 낮아졌습니다.", source: { label: "비교계산소 정리", url: "/tools/sk-hynix-adr-premium-calculator/" } },
  { id: "hyundai-q2", date: "2026-07-23", category: "실적", stocks: ["hyundai"], title: "현대차 2분기 영업이익 2조 8,509억 원", summary: "매출은 49조 2,153억 원으로 늘었지만 영업이익은 1년 전보다 20.8% 줄었습니다. 원자재 가격 상승과 부품사 화재로 생산이 차질을 빚었습니다.", source: { label: "현대자동차그룹", url: "https://www.hyundaimotorgroup.com/ko/news/hyundai-motor-company-2026-q2-earnings" } },
  { id: "kb-shinhan-q2", date: "2026-07-23", category: "실적", stocks: ["kb", "shinhan"], title: "상반기 순이익 KB 3조 8,846억, 신한 3조 4,427억 원", summary: "두 회사 모두 반기 기준 최대였습니다. 은행 이익은 신한이 많았지만 증권·보험 등 비은행 이익 비중은 KB가 44%로 더 높았습니다.", source: { label: "아주경제", url: "https://www.ajunews.com/view/20260723143924143" } },
  { id: "biologics-q2", date: "2026-07-23", category: "실적", stocks: ["biologics"], title: "삼성바이오로직스 2분기 영업이익 5,864억 원", summary: "상반기 영업이익이 1조 1,672억 원으로 처음 반기 1조 원을 넘었습니다. 주가는 다음 날 코스피가 급락하는 동안 10% 올랐습니다.", source: { label: "아시아경제", url: "https://view.asiae.co.kr/article/2026072308043893881" } },
  { id: "kia-q2", date: "2026-07-24", category: "실적", stocks: ["kia"], title: "기아 2분기 영업이익 2조 6,285억 원", summary: "판매와 매출은 분기 최대였지만 영업이익은 1년 전보다 4.9% 줄었습니다. 장중 실적이 나온 뒤 12% 넘게 내려 마감했습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/stock/2026/07/27/2026072708202089657" }, reportedClose: { kia: 130500 } },
  { id: "hana-q2", date: "2026-07-24", category: "실적", stocks: ["hana"], title: "하나금융 2분기 순이익 1조 1,928억 원", summary: "상반기 순이익은 2조 4,029억 원으로 반기 최대였습니다. 자사주 2,500억 원 추가 매입·소각과 새 기업가치 제고 계획도 발표했습니다.", source: { label: "더팩트", url: "https://news.tf.co.kr/read/economy/2346801.htm" } },
  { id: "woori-q2", date: "2026-07-27", category: "실적", stocks: ["woori"], title: "우리금융 2분기 순이익 1조 46억 원, 주가 7% 상승", summary: "1년 전보다 7.4% 늘었습니다. 자사주 1,500억 원을 더 사서 없애기로 했습니다. 24일 장 마감 뒤 나와 다음 거래일에 표시했습니다.", source: { label: "비즈니스포스트", url: "https://www.businesspost.co.kr/BP?command=article_view&num=443187" } },
  { id: "hynix-liquidation", date: "2026-07-28", category: "시장 전체", stocks: ["hynix"], title: "개장 전 이상 체결 뒤 급락", summary: "개장 전 시장에서 단 1주가 하한가 수준에 체결됐고, 이 가격을 쓰던 해외 파생상품에서 약 826억 원이 강제 청산됐습니다.", source: { label: "파이낸셜뉴스", url: "https://www.fnnews.com/news/202607291318553622" }, reportedClose: { hynix: 1550000 } },
  { id: "samsung-q2-final", date: "2026-07-30", category: "실적", stocks: ["samsung"], title: "삼성전자 2분기 확정, 반도체 이익 89.2조 원", summary: "전체 영업이익 89.5조 원 가운데 반도체(DS) 부문이 89.2조 원이었습니다.", source: { label: "비교계산소 정리", url: "/reports/samsung-q2-earnings-bonus-outlook-2026/" } },
  { id: "hynix-chairman-buy", date: "2026-07-30", category: "경영진", stocks: ["hynix"], title: "최태원 회장, SK하이닉스 주식 첫 개인 매수", summary: "보통주 3,620주, 약 48억 원어치를 장내에서 샀습니다. 책임경영 차원으로 알려졌습니다.", source: { label: "뉴시스", url: "https://www.newsis.com/view/NISX20260730_0003730593" }, reportedClose: { hynix: 1322000 } },
  { id: "semco-q2", date: "2026-07-30", category: "실적", stocks: ["semco"], title: "삼성전기 2분기 이익 2배에도 주가 14% 급락", summary: "영업이익은 4,404억 원으로 1년 전보다 106.7% 늘었습니다. 좋은 실적에도 장중 발표 뒤 14% 넘게 내렸습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/stock/2026/07/30/2026073014341162966" } },
  { id: "chip-rally-0731", date: "2026-07-31", category: "반도체 업황", stocks: BOTH, title: "반도체주 폭등, SK하이닉스 상한가", summary: "미국 필라델피아 반도체지수가 8% 넘게 오른 다음 날입니다. SK하이닉스는 가격제한폭이 30%로 넓어진 2015년 뒤 처음 상한가를 기록했고 삼성전자도 20%대로 올랐습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/stock/2026/07/31/2026073114355560595" }, reportedClose: { hynix: 1718000 } },
  { id: "samlife-q2", date: "2026-08-13", category: "실적", stocks: ["samlife"], title: "삼성생명 상반기 순이익 1조 8,935억 원", summary: "1년 전보다 35.8% 늘었습니다. 앞으로 보험에서 얻을 이익을 나타내는 보험계약마진(CSM)은 13조 7,000억 원이었습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/finance/2026/08/13/2026081314090042887" } },
  { id: "square-q2", date: "2026-08-18", category: "실적", stocks: ["square"], title: "SK스퀘어 2분기 영업이익 19조 2,354억 원", summary: "SK하이닉스 실적이 반영돼 분기 최대였습니다. 14일 장 마감 뒤 나와 연휴가 끝난 다음 거래일에 표시했습니다.", source: { label: "지디넷코리아", url: "https://zdnet.co.kr/view/?no=20260814172525" } },
  { id: "hynix-buyback", date: "2026-08-20", category: "상장·주주환원", stocks: ["hynix"], title: "SK하이닉스, 자사주 약 40조 원 매입·소각 발표", summary: "보통주 2,407만 주를 장내에서 사들여 모두 없애기로 했습니다. 전날 장 마감 뒤 공시해 이날부터 거래에 반영됐습니다.", source: { label: "경제일보", url: "https://news.nate.com/view/20260820n30879" }, reportedClose: { kospi: 6852.58 } },
  { id: "samsung-return-0824", date: "2026-08-24", category: "상장·주주환원", stocks: ["samsung", "samlife", "samct"], title: "삼성전자 주주환원 발표 뒤 삼성그룹주 급락", summary: "21일 장 마감 뒤 90조~110조 원 규모의 주주환원 계획이 나왔지만 자사주 소각을 기대한 시장에는 못 미쳤다는 평가가 나왔습니다.", source: { label: "비즈니스포스트", url: "https://www.businesspost.co.kr/BP?command=article_view&num=445484" }, reportedClose: { samlife: 285500 } },
  { id: "micron-q4", date: "2026-10-01", announced: "2026-09-30", category: "반도체 업황", stocks: BOTH, title: "마이크론 분기 매출 542억 달러, 전망도 상회", summary: "매출이 1년 전의 4배를 넘었습니다. 다음 분기 매출은 615억 달러로 전망해 시장 예상보다 높았습니다.", source: { label: "아시아경제", url: "https://view.asiae.co.kr/article/2026100105502097221" }, reportedClose: { hynix: 1833000, samsung: 276000, kospi: 6971.35 } },
  { id: "samsung-q3-prelim", date: "2026-10-08", category: "실적", stocks: ["samsung"], title: "삼성전자 3분기 잠정 영업이익 107.4조 원", summary: "1년 전보다 782.5% 늘었습니다. 같은 날 외국인과 기관은 코스피에서 2조 원대를 함께 팔았습니다.", source: { label: "삼성전자 뉴스룸", url: "https://news.samsung.com/kr/삼성전자-2026년-3분기-잠정실적-발표" }, reportedClose: { kospi: 6625.93 } },
  { id: "lges-q3", date: "2026-10-08", category: "실적", stocks: ["lges"], title: "LG에너지솔루션 3분기 영업이익 7,560억 원", summary: "1년 전보다 25.7%, 직전 분기보다 567.3% 늘었습니다. 북미 생산 보조금을 빼면 영업이익은 3,391억 원입니다.", source: { label: "비즈니스코리아", url: "https://www.businesskorea.co.kr/news/articleView.html?idxno=278453" } },
  { id: "china-memory-1013", date: "2026-10-13", category: "반도체 업황", stocks: BOTH, title: "중국 메모리 경쟁 우려, 매도 사이드카", summary: "중국 CXMT가 서버용 DDR5를 연내 내놓겠다고 밝힌 뒤 반도체 대형주 매도가 커졌습니다. 코스피는 장중 6,100선 아래로 내려갔습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/stock/2026/10/13/2026101309193659450" }, reportedClose: { kospi: 6035.35 } },
  { id: "circuit-breaker-1015", date: "2026-10-15", category: "시장 전체", stocks: ALL, title: "코스피 7%대 급락, 서킷브레이커", summary: "낮 12시 38분 코스피 거래가 20분간 멈췄습니다. 외국인은 하루에 3조 6,241억 원을 순매도했습니다.", source: { label: "아시아경제", url: "https://core.asiae.co.kr/article/2026101515453239955" }, reportedClose: { hynix: 1262000, samsung: 210000, kospi: 5554.22 } },
  { id: "tsmc-q3", date: "2026-10-16", announced: "2026-10-15", category: "반도체 업황", stocks: BOTH, title: "TSMC 3분기 순이익 69% 증가", summary: "매출은 467억 달러였고, AI 서버용 등 고성능 컴퓨팅이 68%를 차지했습니다. 한국 장이 끝날 무렵 나와 다음 거래일에 표시했습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/world/2026/10/15/2026101515165126157" } },
  { id: "biologics-court", date: "2026-10-19", category: "정책·규제", stocks: ["biologics"], title: "법원, 삼성바이오로직스 9개 공정 파업 제한", summary: "항소심 법원이 16일 핵심 공정 9개에서 쟁의행위를 금지했습니다. 1심의 3개보다 늘어 생산 차질 걱정이 줄었습니다.", source: { label: "서울경제", url: "https://m.sedaily.com/article/20103189" } },
  { id: "biologics-q3", date: "2026-10-22", category: "실적", stocks: ["biologics"], title: "삼성바이오로직스 3분기 영업이익 6,401억 원", summary: "매출은 18.5% 늘었지만 영업이익은 1.0% 느는 데 그쳤습니다. 21일 장 마감 뒤 나와 다음 거래일에 표시했습니다.", source: { label: "헤럴드경제", url: "https://biz.heraldcorp.com/article/10910719" } },
  { id: "hynix-subsidiary-ipo", date: "2026-10-23", category: "상장·주주환원", stocks: ["hynix"], title: "SK하이닉스, 자회사 상장 검토 중단", summary: "장중 크게 밀리던 코스피가 이 발표 뒤 낙폭을 되돌렸다고 보도됐습니다.", source: { label: "재경일보", url: "https://news.jkn.co.kr/post/1044830" }, reportedClose: { kospi: 5550.3 } },
  { id: "hana-q3", date: "2026-10-23", category: "실적", stocks: ["hana"], title: "하나금융 3분기 순이익 1조 2,214억 원", summary: "1년 전보다 7.9% 늘었고 3분기까지 누적 순이익은 3조 6,243억 원으로 최대였습니다. 자사주 2,500억 원 매입·소각도 결정했습니다.", source: { label: "한국경제", url: "https://www.hankyung.com/article/2026102318241" } },
  { id: "woori-q3", date: "2026-10-26", category: "실적", stocks: ["woori"], title: "우리금융 3분기 순이익 1조 492억 원", summary: "두 분기 연속 1조 원을 넘었지만 1년 전보다는 15.7% 줄었습니다. 23일 장 마감 뒤 나와 다음 거래일에 표시했습니다.", source: { label: "한국경제", url: "https://www.hankyung.com/article/2026102318241" } },
  { id: "shinhan-q3", date: "2026-10-27", category: "실적", stocks: ["shinhan"], title: "신한금융 3분기 순이익 1조 5,846억 원", summary: "누적 순이익이 5조 274억 원으로 지난해 연간 이익을 넘었습니다. 다만 직전 분기보다는 12.9% 줄었습니다. 자사주 4,500억 원 매입도 결정했습니다.", source: { label: "한국경제", url: "https://www.hankyung.com/article/2026102787521" } },
  { id: "hynix-q3", date: "2026-10-28", category: "실적", stocks: ["hynix"], title: "SK하이닉스 3분기 영업이익 83.3조 원", summary: "매출은 104.6조 원으로 처음 100조 원을 넘었습니다. 직전 분기보다 매출은 32%, 영업이익은 38% 늘었습니다.", source: { label: "SK하이닉스 뉴스룸", url: "https://news.skhynix.co.kr/q3-2026-business-results/" } },
  { id: "semco-q3", date: "2026-10-28", category: "실적", stocks: ["semco"], title: "삼성전기 3분기 영업이익 6,910억 원", summary: "1년 전보다 165% 늘었습니다. 반도체 기판을 만드는 패키지솔루션 사업부 매출은 9,390억 원으로 58% 늘었습니다.", source: { label: "한국경제TV", url: "https://www.wowtv.co.kr/NewsCenter/News/Read?articleId=A202610280082" } },
  { id: "samsung-q3-final", date: "2026-10-29", category: "실적", stocks: ["samsung"], title: "삼성전자 3분기 확정, 반도체 이익 106.5조 원", summary: "매출 195.3조 원, 영업이익 107.4조 원으로 확정됐습니다. 반도체(DS) 부문 이익이 대부분을 차지했습니다.", source: { label: "삼성전자 뉴스룸", url: "https://news.samsung.com/kr/삼성전자-2026년-3분기-실적-발표" } },
  { id: "kb-q3", date: "2026-10-29", category: "실적", stocks: ["kb"], title: "KB금융 3분기 잠정 순이익 1조 9,075억 원", summary: "직전 분기보다 4.3% 줄었지만 4대 금융지주 가운데 가장 많았습니다. 이 금액은 11월에 1조 7,589억 원으로 정정됐습니다.", source: { label: "이투데이", url: "https://www.etoday.co.kr/news/view/2641926" } },
  { id: "samct-q3", date: "2026-10-29", category: "실적", stocks: ["samct"], title: "삼성물산 3분기 영업이익 1조 1,430억 원", summary: "건설 부문 이익이 149.5% 늘며 전체 이익도 15.0% 늘었습니다. 28일 장 마감 뒤 나와 다음 거래일에 표시했습니다.", source: { label: "포인트경제", url: "https://www.pointe.co.kr/news/articleView.html?idxno=86786" } },
  { id: "hyundai-q3", date: "2026-10-30", category: "실적", stocks: ["hyundai"], title: "현대차 3분기 영업이익 2조 6,772억 원", summary: "매출은 45조 1,102억 원, 영업이익률은 5.9%였습니다. 영업이익은 1년 전보다 늘었지만 원자재 가격 부담이 이어졌습니다.", source: { label: "디지털데일리", url: "https://www.ddaily.co.kr/page/view/2026103017185984991" } },
  { id: "kia-q3", date: "2026-10-30", category: "실적", stocks: ["kia"], title: "기아 3분기 영업이익, 시장 예상보다 22.9% 적어", summary: "매출은 31조 5,974억 원으로 3분기 기준 최대였습니다. 영업이익은 1조 8,183억 원으로 증권사 평균 예상인 2조 3,597억 원에 못 미쳤습니다.", source: { label: "한국경제", url: "https://www.hankyung.com/article/2026103068501" }, reportedClose: { kia: 95600 } },
  { id: "us-election-1105", date: "2026-11-05", category: "반도체 업황", stocks: BOTH, title: "미국 중간선거 뒤 AI 데이터센터 규제 우려", summary: "선거 결과로 AI 데이터센터 규제가 강해질 수 있다는 걱정이 커지며 반도체주가 급락했습니다. 오전에 매도 사이드카가 발동됐습니다.", source: { label: "문화일보", url: "https://www.munhwa.com/article/11629128" }, reportedClose: { hynix: 1264000, samsung: 201500, kospi: 5383.8 } },
  { id: "kb-q3-revised", date: "2026-11-12", category: "정책·규제", stocks: ["kb"], title: "KB금융 3분기 순이익 1,486억 원 줄여 정정", summary: "KB증권의 국고채 입찰 담합 과징금 3,322억 원이 반영됐습니다. 국민은행의 ELS 과징금 부담은 예상보다 줄어 일부를 만회했습니다. 전날 공시했습니다.", source: { label: "비즈워치", url: "https://news.bizwatch.co.kr/article/finance/2026/11/12/0003" } },
  { id: "samlife-q3", date: "2026-11-12", category: "실적", stocks: ["samlife"], title: "삼성생명 3분기 누적 순이익 2조 6,859억 원", summary: "1년 전보다 26.9% 늘었습니다. 새로 판 보험의 미래 이익(신계약 CSM)은 2조 6,259억 원으로 14.3% 늘었습니다.", source: { label: "파이낸셜뉴스", url: "https://www.fnnews.com/news/202611121417469903" } },
  { id: "nvidia-ceo-exit", date: "2026-11-13", announced: "2026-11-12", category: "경영진", stocks: BOTH, title: "젠슨 황 엔비디아 CEO 사임", summary: "엔비디아 이사회가 사임을 수리하고 콜레트 크레스 CFO에게 임시 CEO를 맡겼습니다. 코스피는 장중 3% 넘게 올랐다가 하락으로 마감했습니다.", source: { label: "NVIDIA 발표", url: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-CEO-Transition/default.aspx" }, reportedClose: { hynix: 1216000, samsung: 206000, kospi: 5290.53 } },
  { id: "square-q3", date: "2026-11-17", category: "실적", stocks: ["square"], title: "SK스퀘어 3분기 이익과 주주환원 계획", summary: "영업이익은 7조 9,406억 원이었습니다. SK하이닉스에서 받을 배당 가운데 4조 3,000억 원 이상을 주주에게 돌려줄 계획입니다. 전날 장 마감 뒤 나왔습니다.", source: { label: "아시아경제", url: "https://view.asiae.co.kr/article/2026111616221317493" } },
  { id: "nvidia-q3", date: "2026-11-18", announced: "2026-11-17", category: "반도체 업황", stocks: BOTH, title: "엔비디아 3분기 매출 1,158억 달러", summary: "1년 전보다 103% 늘었습니다. 데이터센터 매출은 1,076억 달러였고, 다음 분기 매출은 1,300억 달러(±3%)로 전망했습니다.", source: { label: "NVIDIA 실적 발표", url: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2027/default.aspx" } },
  { id: "nvidia-ceo-return", date: "2026-11-24", announced: "2026-11-23", category: "경영진", stocks: BOTH, title: "젠슨 황, 11일 만에 엔비디아 CEO 복귀", summary: "엔비디아 이사회가 젠슨 황을 다시 CEO로 선임했다고 밝혔습니다. 엔비디아 주가는 미국에서 31% 넘게 올랐습니다.", source: { label: "아이뉴스24", url: "https://www.inews24.com/view/2029992" }, reportedClose: { hynix: 1158000, samsung: 189400, kospi: 5006.03 } },
  { id: "openai-revenue-1204", date: "2026-12-04", category: "반도체 업황", stocks: BOTH, title: "오픈AI 매출 정체 보도, 코스피 5% 급락", summary: "오픈AI 매출이 목표에 못 미친다는 보도로 AI 수요 걱정이 커졌고 외국인이 대량으로 팔았습니다. 오후에 매도 사이드카가 발동됐습니다.", source: { label: "세계일보", url: "https://www.segye.com/newsView/20261207500858" }, reportedClose: { hynix: 1253000, samsung: 188800, kospi: 5241.55 } },
  { id: "bank-taxfree-1208", date: "2026-12-08", category: "상장·주주환원", stocks: BANK, title: "세금 없는 배당 기대에 은행주 동반 상승", summary: "배당소득세를 떼지 않는 비과세 배당이 2026년도 결산 배당부터 4대 금융지주로 넓어질 것이라는 기대가 상승 배경으로 보도됐습니다.", source: { label: "한국경제", url: "https://www.hankyung.com/article/2026120869886" }, reportedClose: { woori: 33250 } },
  { id: "ai-funding-1211", date: "2026-12-11", category: "반도체 업황", stocks: BOTH, title: "AI 데이터센터 자금 조달 차질", summary: "AI 데이터센터 사업들이 자금을 구하지 못해 차질을 빚는다는 소식이 급락 배경으로 보도됐습니다. 외국인은 두 종목을 1.8조 원 넘게 팔았습니다.", source: { label: "재경일보", url: "https://news.jkn.co.kr/post/1159307" }, reportedClose: { hynix: 1165000, samsung: 175900 } },
  { id: "micron-q1-fy27", date: "2026-12-18", announced: "2026-12-17", category: "반도체 업황", stocks: BOTH, title: "마이크론 분기 매출 636억 달러, 시간외 주가는 하락", summary: "매출이 시장 예상을 넘었지만 발표 뒤 시간외 거래에서 7% 내렸습니다. 이미 높아진 기대에 못 미쳤다는 해석이 나왔습니다.", source: { label: "재경일보", url: "https://news.jkn.co.kr/post/1176531" }, reportedClose: { hynix: 1225000, samsung: 178100 } },
  { id: "ces2027-robot", date: "2026-12-21", category: "신사업·수주", stocks: AUTO, title: "CES 2027 로봇 전략 발표 예고, 현대차 15% 급등", summary: "기아가 2027년 1월 CES에서 아틀라스의 물류 분야 진출 전략을 공개한다고 밝혔습니다. 현대차는 31만 4,000원에 마감했습니다.", source: { label: "한국경제", url: "https://www.hankyung.com/article/2026122133256" }, reportedClose: { hyundai: 314000 } },
  { id: "us-export-control-1222", date: "2026-12-22", announced: "2026-12-21", category: "반도체 업황", stocks: BOTH, title: "미국 하원, 대중국 반도체 수출통제 강화안 통과", summary: "첨단 AI 반도체의 중국 수출을 더 제한하고, 동맹국의 장비 수출도 미국 수준으로 맞추게 하는 내용입니다. 시행 여부는 아직 정해지지 않았습니다.", source: { label: "이투데이", url: "https://www.etoday.co.kr/news/view/2664117" }, reportedClose: { hynix: 1182000, samsung: 178900, kospi: 5173.41 } },
];

export const SNC_NOTES = [
  "뉴스가 나온 날의 주가 움직임이 그 뉴스 때문이라는 뜻은 아닙니다. 코스피와의 차이를 함께 보세요.",
  "주가와 코스피는 금융위원회 공공데이터의 일별 종가이며, 다음 영업일 오후에 갱신됩니다. 실시간 시세가 아닙니다.",
  "특정 종목을 사거나 팔라고 권하는 자료가 아닙니다.",
];

export const SNC_INTRO = [
  "삼성전자와 SK하이닉스는 모두 메모리 반도체 비중이 큰 회사입니다. 그래서 회사 자체 소식뿐 아니라 마이크론 실적, D램 가격, 엔비디아와 TSMC의 AI 반도체 수요, 미국의 수출 규제 같은 업계 소식에도 함께 움직이는 날이 많습니다. 이 페이지는 회사 소식과 업계 소식을 한 차트에 모아 계속 갱신합니다.",
  "현대차와 기아는 자동차 실적과 로봇 사업 소식에 함께 움직이지만 폭은 다릅니다. 두 회사가 3분기 실적을 발표한 2026년 10월 30일 현대차는 3.59% 내려 코스피(3.48% 하락)와 비슷했습니다. 영업이익이 시장 예상에 못 미친 기아는 11.73% 내렸습니다. '종목끼리 비교'를 누르면 같은 섹터 종목의 등락률을 겹쳐 볼 수 있습니다.",
  "은행주는 반도체와 다르게 움직이는 날이 많습니다. 홍콩 ELS 과징금이 줄었다는 소식이 나온 2026년 6월 5일 코스피는 5.54% 내렸지만 신한지주는 7.39%, KB금융은 4.51% 올랐습니다. 은행끼리도 차이가 납니다. 1분기 이익이 예상에 못 미친 우리금융지주는 4월 27일 5.28% 내렸고, 같은 날 하나금융지주는 0.57% 올랐습니다.",
  "다른 회사 주식을 많이 가진 회사는 그 회사 주가를 따라 움직이기도 합니다. SK스퀘어는 SK하이닉스 지분 약 20%를, 삼성생명과 삼성물산은 삼성전자 지분을 갖고 있습니다. 삼성전자의 주주환원 계획이 기대에 못 미친다는 평가가 나온 2026년 8월 24일 삼성전자는 8.70%, 삼성생명은 13.09%, 삼성물산은 7.84% 내렸습니다. 여러 종목을 갖고 있어도 실제로는 한 회사에 몰려 있을 수 있습니다.",
  "같은 종류의 뉴스라도 반응은 다릅니다. 마이크론이 역대 최대 매출을 발표한 2026년 6월 25일 SK하이닉스는 13.06% 올랐습니다. 하지만 다시 최대 매출을 발표한 12월 18일에는 0.08% 오르는 데 그쳤고 삼성전자는 0.50% 내렸습니다. 좋은 실적이 이미 주가에 반영돼 있으면 발표 뒤에도 크게 오르지 않을 수 있습니다.",
  "같은 섹터라고 늘 같이 움직이는 것도 아닙니다. 삼성전자가 HBM4 양산 출하를 발표한 2026년 2월 12일 삼성전자는 6.44%, SK하이닉스는 3.26% 올랐습니다. 회사별 소식이 나온 날에는 종목을 바꿔 가며 차이를 비교해 보세요.",
  "시장 전체가 움직인 날도 구분해야 합니다. 젠슨 황이 엔비디아 CEO로 복귀한 2026년 11월 24일 SK하이닉스는 6.73%, 삼성전자는 6.70% 올랐지만 코스피도 6.32% 올랐습니다. 반대로 12월 22일에는 SK하이닉스가 5.21%, 코스피가 2.21% 내려 차이가 3.0%포인트였습니다. 그래서 종목 등락률 옆에 코스피 등락률과 차이를 함께 적습니다.",
  "뉴스는 실적, 반도체 업황, 신사업·수주, 경영진, 상장·주주환원, 지분 가치, 정책·규제, 시장 전체로 나눴습니다. 회사 발표가 있으면 회사 자료를, 없으면 날짜와 내용을 확인한 언론 보도를 연결했습니다. 한국 장이 끝난 뒤 해외에서 나온 소식은 다음 한국 거래일에 표시하고 현지 발표일도 함께 적었습니다.",
];

export const SNC_FAQ = [
  { question: "어떤 뉴스를 골라 표시하나요?", answer: "분기 실적처럼 정기적으로 중요한 소식과, 해당 종목이나 코스피가 크게 움직인 날의 주요 소식을 고릅니다. 날짜와 내용을 원문으로 확인할 수 있어야 하고, 움직인 이유가 보도마다 엇갈리는 날은 넣지 않습니다." },
  { question: "마이크론 실적이 왜 삼성전자와 SK하이닉스 주가에 영향을 주나요?", answer: "마이크론은 삼성전자, SK하이닉스와 같은 D램과 낸드플래시를 만드는 미국 회사입니다. 실적 발표 시기가 달라 메모리 가격과 수요를 먼저 가늠하는 지표로 쓰입니다. 다만 이미 기대가 주가에 반영돼 있으면 실적이 좋아도 주가가 내릴 수 있습니다." },
  { question: "젠슨 황 사임 때 SK하이닉스 주가는 얼마나 떨어졌나요?", answer: "한국 증시에 반영된 2026년 11월 13일 SK하이닉스는 3.03% 내린 121만 6,000원에 마감했습니다. 장중에는 5% 넘게 오르기도 했습니다. 같은 날 코스피는 0.98%, 삼성전자는 0.96% 내렸습니다." },
  { question: "현대차 주가는 왜 로봇 뉴스에 크게 움직이나요?", answer: "현대차그룹이 휴머노이드 로봇 아틀라스를 만드는 보스턴다이내믹스를 갖고 있기 때문입니다. 로봇 전략 발표가 예고된 2026년 12월 21일 현대차는 15.23% 올랐습니다. 반대로 로봇 자회사 상장이 늦어질 수 있다는 걱정이 나온 5월에는 3거래일 동안 15.16% 내렸습니다." },
  { question: "은행주는 어떤 뉴스에 많이 움직이나요?", answer: "분기 이익과 함께 배당, 자사주 매입·소각 같은 주주환원 계획, 그리고 과징금 같은 규제 소식이 중요합니다. KB금융은 주주환원 확대를 발표한 다음 날인 2026년 2월 6일 7.03% 올랐습니다. 같은 날 코스피는 1.44% 내렸습니다." },
  { question: "코스피 상위 10종목은 어떻게 정했나요?", answer: "2026년 12월 23일 종가 기준 시가총액 순서입니다. 삼성전자, SK하이닉스, SK스퀘어, LG에너지솔루션, 삼성바이오로직스, 삼성전기, 현대차, 삼성생명, 삼성물산, KB금융입니다. 삼성전자와 같은 회사인 삼성전자우(우선주)는 뺐습니다. 순위는 매일 바뀌므로 목록은 뉴스를 갱신할 때 다시 확인합니다." },
  { question: "뉴스가 나온 날과 차트에 표시된 날이 왜 다른가요?", answer: "해외 소식은 한국 장이 끝난 뒤 나오는 경우가 많습니다. 이때는 한국 투자자가 처음 거래할 수 있는 다음 거래일에 표시합니다. 현지 발표일은 뉴스 상세에 따로 적었습니다." },
  { question: "5거래일과 20거래일 등락률은 어떻게 계산하나요?", answer: "뉴스가 반영되기 바로 전 거래일의 종가를 기준으로 합니다. 반영일을 첫날로 세어 다섯 번째와 스무 번째 거래일의 종가와 비교합니다. 아직 그만큼 지나지 않은 뉴스는 '아직 없음'으로 표시합니다." },
  { question: "주가는 언제 바뀌나요?", answer: "거래일 하루에 한 번 바뀝니다. 금융위원회 공공데이터가 다음 영업일 오후 1시 이후에 올라오기 때문에 하루 늦습니다. 지금 가격은 증권사 앱에서 확인하세요." },
  { question: "관심 종목은 어디에 저장되나요?", answer: "종목 옆 별을 누르면 지금 쓰는 브라우저에만 저장됩니다. 로그인이 필요 없고 서버로 보내지 않습니다. 브라우저 기록을 지우거나 다른 기기에서 열면 다시 골라야 합니다." },
  { question: "1년보다 오래된 뉴스도 볼 수 있나요?", answer: "차트는 최근 1년까지 보여 줍니다. 그보다 오래된 뉴스는 '날짜별 뉴스 요약'에 남겨 둡니다." },
  { question: "다른 종목도 볼 수 있나요?", answer: "지금은 코스피 시가총액 상위 10종목과 기아, 신한지주, 하나금융지주, 우리금융지주까지 14종목을 볼 수 있습니다. 확인된 뉴스가 충분히 모인 국내 종목부터 섹터별로 추가합니다. 미국 종목은 주가를 공개할 권리가 필요해 아직 넣지 않았습니다." },
];

export const SNC_RELATED = [
  { href: "/reports/samsung-micron-earnings-2026/", label: "삼성전자·SK하이닉스·마이크론 실적 비교" },
  { href: "/reports/semiconductor-stocks-forecast-2026-2028/", label: "반도체 실적 전망 2026~2028" },
  { href: "/tools/hyundai-bonus/", label: "현대차 성과급 계산기" },
  { href: "/tools/stock-breakeven-calculator/", label: "주식 손익분기점 계산기" },
];
