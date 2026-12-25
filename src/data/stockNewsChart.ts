// 주가와 뉴스 함께 보기. 선정 기준: docs/plan/202612/stock-news-chart.md
export type StockId = "hynix" | "samsung";
export const SNC_CATEGORIES = ["실적", "경영진", "상장·계약", "시장"] as const;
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
  title: "삼성전자·SK하이닉스 주가와 뉴스 2026",
  seoTitle: "삼성전자·SK하이닉스 주가와 뉴스 2026 | 급등락한 날 정리",
  description: "삼성전자와 SK하이닉스 주가 차트에 실적, 젠슨 황 사임·복귀, 수출통제 같은 주요 뉴스를 날짜별로 겹쳤습니다. 뉴스 당일과 5·20거래일 뒤 등락률을 코스피와 비교하세요.",
  ogImage: "/og/reports/stock-news-chart.png",
  updatedAt: "2026-12-25",
} as const;

const BOTH: StockId[] = ["hynix", "samsung"];

export const SNC_NEWS: SncNews[] = [
  { id: "samsung-q2-prelim", date: "2026-07-07", category: "실적", stocks: ["samsung"], title: "삼성전자 2분기 잠정 영업이익 89.4조 원", summary: "매출 171조 원, 영업이익 89.4조 원으로 당시 분기 기준 역대 최대였습니다. 사업부별 실적은 7월 30일에 공개됐습니다.", source: { label: "비교계산소 정리", url: "/reports/samsung-q2-earnings-bonus-outlook-2026/" } },
  { id: "hynix-adr", date: "2026-07-13", announced: "2026-07-10", category: "상장·계약", stocks: ["hynix"], title: "SK하이닉스, 나스닥에 ADR 상장", summary: "공모가는 1주당 149달러, 조달 규모는 약 265억 달러였습니다. 새 주식을 발행해 기존 주주의 지분율은 그만큼 낮아졌습니다.", source: { label: "비교계산소 정리", url: "/tools/sk-hynix-adr-premium-calculator/" } },
  { id: "hynix-liquidation", date: "2026-07-28", category: "시장", stocks: ["hynix"], title: "개장 전 이상 체결 뒤 급락", summary: "개장 전 시장에서 단 1주가 하한가 수준에 체결됐고, 이 가격을 쓰던 해외 파생상품에서 약 826억 원이 강제 청산됐습니다.", source: { label: "파이낸셜뉴스", url: "https://www.fnnews.com/news/202607291318553622" }, reportedClose: { hynix: 1550000 } },
  { id: "samsung-q2-final", date: "2026-07-30", category: "실적", stocks: ["samsung"], title: "삼성전자 2분기 확정, 반도체 이익 89.2조 원", summary: "전체 영업이익 89.5조 원 가운데 반도체(DS) 부문이 89.2조 원이었습니다.", source: { label: "비교계산소 정리", url: "/reports/samsung-q2-earnings-bonus-outlook-2026/" } },
  { id: "hynix-chairman-buy", date: "2026-07-30", category: "경영진", stocks: ["hynix"], title: "최태원 회장, SK하이닉스 주식 첫 개인 매수", summary: "보통주 3,620주, 약 48억 원어치를 장내에서 샀습니다. 책임경영 차원으로 알려졌습니다.", source: { label: "뉴시스", url: "https://www.newsis.com/view/NISX20260730_0003730593" }, reportedClose: { hynix: 1322000 } },
  { id: "chip-rally-0731", date: "2026-07-31", category: "시장", stocks: BOTH, title: "반도체주 폭등, SK하이닉스 상한가", summary: "미국 필라델피아 반도체지수가 8% 넘게 오른 다음 날입니다. SK하이닉스는 가격제한폭이 30%로 넓어진 2015년 뒤 처음 상한가를 기록했고 삼성전자도 20%대로 올랐습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/stock/2026/07/31/2026073114355560595" }, reportedClose: { hynix: 1718000 } },
  { id: "samsung-q3-prelim", date: "2026-10-08", category: "실적", stocks: ["samsung"], title: "삼성전자 3분기 잠정 영업이익 107.4조 원", summary: "1년 전보다 782.5% 늘었습니다. 같은 날 외국인과 기관은 코스피에서 2조 원대를 함께 팔았습니다.", source: { label: "삼성전자 뉴스룸", url: "https://news.samsung.com/kr/삼성전자-2026년-3분기-잠정실적-발표" }, reportedClose: { kospi: 6625.93 } },
  { id: "china-memory-1013", date: "2026-10-13", category: "시장", stocks: BOTH, title: "중국 메모리 경쟁 우려, 매도 사이드카", summary: "중국 CXMT가 서버용 DDR5를 연내 내놓겠다고 밝힌 뒤 반도체 대형주 매도가 커졌습니다. 코스피는 장중 6,100선 아래로 내려갔습니다.", source: { label: "머니투데이", url: "https://www.mt.co.kr/stock/2026/10/13/2026101309193659450" }, reportedClose: { kospi: 6035.35 } },
  { id: "circuit-breaker-1015", date: "2026-10-15", category: "시장", stocks: BOTH, title: "코스피 7%대 급락, 서킷브레이커", summary: "낮 12시 38분 코스피 거래가 20분간 멈췄습니다. 외국인은 하루에 3조 6,241억 원을 순매도했습니다.", source: { label: "아시아경제", url: "https://core.asiae.co.kr/article/2026101515453239955" }, reportedClose: { hynix: 1262000, samsung: 210000, kospi: 5554.22 } },
  { id: "hynix-subsidiary-ipo", date: "2026-10-23", category: "상장·계약", stocks: ["hynix"], title: "SK하이닉스, 자회사 상장 검토 중단", summary: "장중 크게 밀리던 코스피가 이 발표 뒤 낙폭을 되돌렸다고 보도됐습니다.", source: { label: "재경일보", url: "https://news.jkn.co.kr/post/1044830" }, reportedClose: { kospi: 5550.3 } },
  { id: "hynix-q3", date: "2026-10-28", category: "실적", stocks: ["hynix"], title: "SK하이닉스 3분기 영업이익 83.3조 원", summary: "매출은 104.6조 원으로 처음 100조 원을 넘었습니다. 직전 분기보다 매출은 32%, 영업이익은 38% 늘었습니다.", source: { label: "SK하이닉스 뉴스룸", url: "https://news.skhynix.co.kr/q3-2026-business-results/" } },
  { id: "samsung-q3-final", date: "2026-10-29", category: "실적", stocks: ["samsung"], title: "삼성전자 3분기 확정, 반도체 이익 106.5조 원", summary: "매출 195.3조 원, 영업이익 107.4조 원으로 확정됐습니다. 반도체(DS) 부문 이익이 대부분을 차지했습니다.", source: { label: "삼성전자 뉴스룸", url: "https://news.samsung.com/kr/삼성전자-2026년-3분기-실적-발표" } },
  { id: "nvidia-ceo-exit", date: "2026-11-13", announced: "2026-11-12", category: "경영진", stocks: BOTH, title: "젠슨 황 엔비디아 CEO 사임", summary: "엔비디아 이사회가 사임을 수리하고 콜레트 크레스 CFO에게 임시 CEO를 맡겼습니다. 코스피는 장중 3% 넘게 올랐다가 하락으로 마감했습니다.", source: { label: "NVIDIA 발표", url: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-CEO-Transition/default.aspx" }, reportedClose: { hynix: 1216000, samsung: 206000, kospi: 5290.53 } },
  { id: "nvidia-q3", date: "2026-11-18", announced: "2026-11-17", category: "실적", stocks: BOTH, title: "엔비디아 3분기 매출 1,158억 달러", summary: "1년 전보다 103% 늘었습니다. 데이터센터 매출은 1,076억 달러였고, 다음 분기 매출은 1,300억 달러(±3%)로 전망했습니다.", source: { label: "NVIDIA 실적 발표", url: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2027/default.aspx" } },
  { id: "nvidia-ceo-return", date: "2026-11-24", announced: "2026-11-23", category: "경영진", stocks: BOTH, title: "젠슨 황, 11일 만에 엔비디아 CEO 복귀", summary: "엔비디아 이사회가 젠슨 황을 다시 CEO로 선임했다고 밝혔습니다. 엔비디아 주가는 미국에서 31% 넘게 올랐습니다.", source: { label: "아이뉴스24", url: "https://www.inews24.com/view/2029992" }, reportedClose: { hynix: 1158000, samsung: 189400, kospi: 5006.03 } },
  { id: "openai-revenue-1204", date: "2026-12-04", category: "시장", stocks: BOTH, title: "오픈AI 매출 정체 보도, 코스피 5% 급락", summary: "오픈AI 매출이 목표에 못 미친다는 보도로 AI 수요 걱정이 커졌고 외국인이 대량으로 팔았습니다. 오후에 매도 사이드카가 발동됐습니다.", source: { label: "세계일보", url: "https://www.segye.com/newsView/20261207500858" }, reportedClose: { hynix: 1253000, samsung: 188800, kospi: 5241.55 } },
  { id: "us-export-control-1222", date: "2026-12-22", announced: "2026-12-21", category: "시장", stocks: BOTH, title: "미국 하원, 대중국 반도체 수출통제 강화안 통과", summary: "첨단 AI 반도체의 중국 수출을 더 제한하고, 동맹국의 장비 수출도 미국 수준으로 맞추게 하는 내용입니다. 시행 여부는 아직 정해지지 않았습니다.", source: { label: "이투데이", url: "https://www.etoday.co.kr/news/view/2664117" }, reportedClose: { hynix: 1182000, samsung: 178900, kospi: 5173.41 } },
];

export const SNC_NOTES = [
  "뉴스가 나온 날의 주가 움직임이 그 뉴스 때문이라는 뜻은 아닙니다. 코스피와의 차이를 함께 보세요.",
  "주가와 코스피는 금융위원회 공공데이터의 일별 종가이며, 다음 영업일 오후에 갱신됩니다. 실시간 시세가 아닙니다.",
  "특정 종목을 사거나 팔라고 권하는 자료가 아닙니다.",
];

export const SNC_INTRO = [
  "2026년 하반기 삼성전자와 SK하이닉스 주가는 실적보다 바깥 소식에 더 크게 흔들린 날이 많았습니다. 삼성전자는 10월 8일 3분기 잠정 영업이익 107.4조 원을 발표했지만, 같은 날 코스피는 2.62% 내렸습니다. SK하이닉스도 10월 28일 매출 104.6조 원으로 처음 100조 원을 넘겼습니다. 좋은 실적과 주가 상승이 늘 같은 날 오지는 않습니다.",
  "엔비디아 소식은 두 종목에 함께 영향을 줄 수 있어 양쪽 차트에 모두 표시했습니다. 젠슨 황의 사임은 미국 시간 11월 12일에 발표돼 한국 증시에서는 11월 13일부터 거래에 반영됐습니다. 그날 SK하이닉스는 3.03% 내린 121만 6,000원, 삼성전자는 0.96% 내린 20만 6,000원에 마감했습니다.",
  "복귀 소식이 전해진 11월 24일에는 반대로 움직였습니다. SK하이닉스는 6.73%, 삼성전자는 6.70% 올랐습니다. 다만 같은 날 코스피도 6.32% 올랐습니다. 두 종목만 특별히 오른 것이 아니라 시장 전체가 함께 움직였다는 점을 봐야 합니다.",
  "그래서 이 페이지는 종목의 등락률 옆에 코스피 등락률과 차이를 함께 적습니다. 예를 들어 12월 22일 SK하이닉스는 5.21%, 코스피는 2.21% 내려 차이가 3.0%포인트였습니다. 시장보다 더 크게 움직인 날과 시장을 따라간 날을 나눠 볼 수 있습니다.",
  "뉴스는 실적, 경영진, 상장·계약, 시장으로 나눴습니다. 회사 발표가 있으면 회사 자료를, 없으면 날짜와 내용을 확인한 언론 보도를 연결했습니다. 한국 장이 끝난 뒤 미국에서 나온 소식은 다음 한국 거래일에 표시했고, 현지 발표일도 함께 적었습니다. 확인된 소식만 골라 계속 추가합니다.",
];

export const SNC_FAQ = [
  { question: "젠슨 황 사임 때 SK하이닉스 주가는 얼마나 떨어졌나요?", answer: "한국 증시에 반영된 2026년 11월 13일 SK하이닉스는 3.03% 내린 121만 6,000원에 마감했습니다. 장중에는 5% 넘게 오르기도 했습니다. 같은 날 코스피는 0.98%, 삼성전자는 0.96% 내렸습니다." },
  { question: "뉴스가 나온 날과 차트에 표시된 날이 왜 다른가요?", answer: "미국에서 나온 소식은 한국 장이 끝난 뒤인 경우가 많습니다. 이때는 한국 투자자가 처음 거래할 수 있는 다음 거래일에 표시합니다. 현지 발표일은 뉴스 상세에 따로 적었습니다." },
  { question: "5거래일과 20거래일 등락률은 어떻게 계산하나요?", answer: "뉴스가 반영되기 바로 전 거래일의 종가를 기준으로 합니다. 반영일을 첫날로 세어 다섯 번째와 스무 번째 거래일의 종가와 비교합니다. 아직 그만큼 지나지 않은 뉴스는 '아직 없음'으로 표시합니다." },
  { question: "주가는 언제 바뀌나요?", answer: "거래일 하루에 한 번 바뀝니다. 금융위원회 공공데이터가 다음 영업일 오후 1시 이후에 올라오기 때문에 하루 늦습니다. 지금 가격은 증권사 앱에서 확인하세요." },
  { question: "다른 종목도 볼 수 있나요?", answer: "지금은 SK하이닉스와 삼성전자를 볼 수 있습니다. 확인된 뉴스가 충분히 모인 국내 종목부터 같은 페이지에 추가합니다. 미국 종목은 주가를 공개할 권리가 필요해 아직 넣지 않았습니다." },
];

export const SNC_RELATED = [
  { href: "/reports/samsung-micron-earnings-2026/", label: "삼성전자·SK하이닉스·마이크론 실적 비교" },
  { href: "/reports/semiconductor-stocks-forecast-2026-2028/", label: "반도체 실적 전망 2026~2028" },
  { href: "/tools/stock-breakeven-calculator/", label: "주식 손익분기점 계산기" },
];
