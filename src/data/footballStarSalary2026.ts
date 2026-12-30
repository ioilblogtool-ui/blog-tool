import type { CurrencyCode, ExchangeRatePreset } from "./koreaWorldcupSquadSalary2026.ts";

// 2026-12-30 손흥민·이강인·월드컵 감독·레전드 연봉 페이지를 월드컵 대표팀 연봉 리포트로 합치며 만든 자료.
// 금액은 모두 기사나 발표에서 확인한 값만 싣는다. 이영표 연봉은 근거 기사를 찾지 못해 뺐다. (scripts/check-football-salary.mjs 가 검사)

// 2026-12-29 하나은행 매매기준율(1,334.60 / 1,424.49 / 1,705.95 / 100엔 820.43)을 반올림
export const FOOTBALL_RATES: ExchangeRatePreset[] = [
  { code: "USD", label: "달러", krwRate: 1335 },
  { code: "EUR", label: "유로", krwRate: 1424 },
  { code: "GBP", label: "파운드", krwRate: 1706 },
  { code: "JPY", label: "엔", krwRate: 8.2 },
  { code: "KRW", label: "원", krwRate: 1 },
];
export const FOOTBALL_RATE_SOURCE = {
  label: "하나은행 매매기준율(2026년 12월 29일)",
  url: "https://www.job-post.co.kr/news/articleView.html?idxno=248288",
};

export const toKrw = (amount: number, currency: CurrencyCode) => amount * FOOTBALL_RATES.find((rate) => rate.code === currency)!.krwRate;

// 표기 규칙은 public/scripts/worldcup-squad-salary-total-comparison-2026.js 와 같아야 한다
export const formatEok = (krw: number) => {
  const eok = krw / 100_000_000;
  return `${eok >= 100 ? Math.round(eok).toLocaleString("ko-KR") : eok.toFixed(1)}억`;
};

export const FOOTBALL_STARS = [
  {
    id: "son-heung-min",
    nameKo: "손흥민",
    club: "LAFC",
    amount: 11_152_852,
    currency: "USD" as CurrencyCode,
    badge: "선수협 발표",
    // 연방 37 + 캘리포니아 13.3 + 메디케어 2.35 + 주 장애보험 1.3
    taxRate: 0.5395,
    taxLabel: "미국·캘리포니아 약 54%",
    source: { label: "MLS 선수협 2026년 보장 보수 (SI)", url: "https://www.si.com/soccer/top-mls-salaries-in-2026-lionel-messi-earns-giant-pay-raise" },
  },
  {
    id: "lee-kang-in",
    nameKo: "이강인",
    club: "아틀레티코 마드리드",
    amount: 6_500_000,
    currency: "USD" as CurrencyCode,
    badge: "추정",
    // 국가 24.5 + 마드리드주 20.5
    taxRate: 0.45,
    taxLabel: "스페인·마드리드 45%",
    source: { label: "스포츠경향 (2026년 7월)", url: "https://sports.khan.co.kr/article/202607290707003/" },
  },
  {
    id: "kim-min-jae",
    nameKo: "김민재",
    club: "바이에른 뮌헨",
    amount: 15_000_000,
    currency: "EUR" as CurrencyCode,
    badge: "추정",
    // 소득세 45 + 그 5.5%인 연대세
    taxRate: 0.47475,
    taxLabel: "독일 약 47%",
    source: { label: "스타뉴스 (2026년 12월), 성과급 포함 최대", url: "https://www.starnewskorea.com/sports/2026/12/28/2026122811032548907" },
  },
];

const [son, lee] = FOOTBALL_STARS;
const krwOf = (star: (typeof FOOTBALL_STARS)[number]) => toKrw(star.amount, star.currency);
export const SON_TEXT = {
  annual: formatEok(krwOf(son)),
  weekly: formatEok(krwOf(son) / 52),
  net: formatEok(krwOf(son) * (1 - son.taxRate)),
};
export const LEE_TEXT = {
  annual: formatEok(krwOf(lee)),
  weekly: formatEok(krwOf(lee) / 52),
  net: formatEok(krwOf(lee) * (1 - lee.taxRate)),
};

export const SON_CAREER = [
  { years: "2010~2013", club: "함부르크", original: "데뷔 때 약 90만 유로" },
  { years: "2013~2015", club: "레버쿠젠", original: "300만 유로" },
  { years: "2015~2018", club: "토트넘 입단", original: "442만 파운드" },
  { years: "2018~2021", club: "토트넘 첫 재계약", original: "728만 파운드" },
  { years: "2021~2025", club: "토트넘 두 번째 재계약", original: "988만 파운드" },
  { years: "2026", club: "LAFC", original: "1,115만 달러" },
];
export const SON_CAREER_SOURCE = { label: "일요신문 (2025년 8월)", url: "https://sports.news.nate.com/view/20250807n26010" };

export const SON_NET_WORTH = [
  { by: "영국 더 선 (2026년 6월)", amount: 74_000_000, currency: "GBP" as CurrencyCode, url: "https://www.xportsnews.com/article/2156200" },
  { by: "샐러리스포츠 (2025년 6월 보도)", amount: 64_600_000, currency: "GBP" as CurrencyCode, url: "https://www.maniareport.com/view.php?ud=20250614070304744991b55a0d56_19" },
  { by: "셀러브리티 넷 워스 (2025년 6월 보도)", amount: 50_000_000, currency: "USD" as CurrencyCode, url: "https://www.maniareport.com/view.php?ud=20250614070304744991b55a0d56_19" },
];

export const MANAGER_SOURCE = { label: "샐러리리크스 (2026년 6월)", url: "https://www.salaryleaks.com/blogs/world-cup-2026-coach-salary-rankings" };

type ManagerRow = [rank: number, country: string, manager: string, thousandEur: number, after: string];
const MANAGER_ROWS: ManagerRow[] = [
  [1, "브라질", "카를로 안첼로티", 9500, "유임, 2030년까지"],
  [2, "잉글랜드", "토마스 투헬", 5800, "유임"],
  [3, "미국", "마우리시오 포체티노", 5200, "퇴임, 후임 로베르토 마르티네스"],
  [4, "독일", "율리안 나겔스만", 4800, "퇴임, 후임 위르겐 클롭"],
  [5, "포르투갈", "로베르토 마르티네스", 4000, "퇴임, 후임 조르제 제주스"],
  [6, "우즈베키스탄", "파비오 칸나바로", 4000, ""],
  [7, "프랑스", "디디에 데샹", 3800, "퇴임, 후임 지네딘 지단"],
  [8, "아르헨티나", "리오넬 스칼로니", 3000, "유임"],
  [9, "네덜란드", "로날트 쿠만", 3000, "퇴임, 후임 사비 에르난데스"],
  [10, "우루과이", "마르셀로 비엘사", 3000, "퇴임"],
  [11, "캐나다", "제시 마치", 2500, ""],
  [12, "멕시코", "하비에르 아기레", 2500, "퇴임, 후임 라파엘 마르케스"],
  [13, "파라과이", "구스타보 알파로", 2500, ""],
  [14, "카타르", "훌렌 로페테기", 2400, ""],
  [15, "튀르키예", "빈첸초 몬텔라", 2200, ""],
  [16, "한국", "홍명보", 2160, "퇴임, 후임 로베르트 모레노"],
  [19, "스페인", "루이스 데 라 푸엔테", 2000, "우승 뒤 유임"],
  [29, "일본", "모리야스 하지메", 865, ""],
];
export const FOOTBALL_MANAGERS = MANAGER_ROWS.map(([rank, country, manager, thousandEur, after]) => ({ rank, country, manager, amount: thousandEur * 1000, after }));

export const KOREA_MANAGERS = [
  { name: "파울루 벤투", years: "2018~2022", salary: "약 18억원", note: "130만 유로 추정치를 당시 환율로 바꾼 금액. 2022 월드컵 16강" },
  { name: "위르겐 클린스만", years: "2023~2024", salary: "약 29억원", note: "중도 해임 위약금이 약 70억원으로 추산됨" },
  { name: "홍명보", years: "2024~2026", salary: "약 20억원", note: "해외 추정치 216만 유로와 차이가 큼. 축구협회는 해외 추정치를 부인" },
  { name: "로베르트 모레노", years: "2026~2027 아시안컵", salary: "미공개", note: "2026년 9월 임시로 맡은 뒤 12월 정식 감독이 됨" },
];
export const KOREA_MANAGER_SOURCES = [
  { label: "아시아경제 (2026년 7월)", url: "https://sports.news.nate.com/view/20260701n05799" },
  { label: "머니투데이 (2026년 6월)", url: "https://sports.news.nate.com/view/20260628n08125" },
  { label: "헤럴드경제 (2026년 12월)", url: "https://biz.heraldcorp.com/article/10956641" },
];

export const FOOTBALL_LEGENDS = [
  { id: "park-ji-sung", name: "박지성", when: "2011년 맨체스터 유나이티드", original: "470만 파운드", thenKrw: "약 83억원", note: "주급 9만 파운드 보도를 연봉으로 바꾼 금액", source: { label: "쿠키뉴스 (2011년)", url: "https://sports.news.nate.com/view/20110814n07662?mid=n0000" } },
  { id: "ki-sung-yueng", name: "기성용", when: "2014년 스완지시티", original: "주급 3만 5,000파운드", thenKrw: "약 32억원", note: "재계약 때 최소 금액으로 추정한 값", source: { label: "데일리안 (2015년)", url: "https://www.dailian.co.kr/news/view/489697" } },
  { id: "lee-chun-soo", name: "이천수", when: "2003년 레알 소시에다드", original: "50만 달러", thenKrw: "약 6억원", note: "차량·주택·통역은 따로 지원", source: { label: "한국일보 (2003년)", url: "https://www.hankookilbo.com/news/article/200307080078654042" } },
  { id: "ahn-jung-hwan", name: "안정환", when: "2000년 페루자", original: "45만 달러", thenKrw: "약 5억원", note: "수당을 포함한 금액", source: { label: "이데일리 (2014년)", url: "https://edaily.co.kr/News/Read?mediaCodeNo=258&newsId=01407126606089248" } },
  { id: "cha-bum-kun", name: "차범근", when: "1983년 레버쿠젠", original: "40만 달러", thenKrw: "기록 엇갈림", note: "52만 마르크였다는 기록도 있어 원화로 바꾸지 않음", source: { label: "한국일보 (2016년)", url: "https://www.hankookilbo.com/news/article/201606180441613886" } },
];
