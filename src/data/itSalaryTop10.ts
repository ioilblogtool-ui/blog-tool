import { formatMan, monthlyNetMan } from "./insuranceSalaryBonusComparison2026.ts";
import { IT_PAY } from "./itCompanyPay2025.ts";

export { formatMan, monthlyNetMan, IT_PAY };

export const dartUrl = (rcpNo: string) => `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${rcpNo}`;

export const ISR_SOURCES = {
  dart: { label: "전자공시시스템(DART)", url: "https://dart.fss.or.kr/", note: `상장 IT 기업 ${IT_PAY.length}곳의 2025년·2024년 사업보고서 직원 현황` },
  game2025: { label: "헤럴드경제", url: "https://biz.heraldcorp.com/article/10589696", note: "넥슨과 엔씨소프트 신입 초봉, 2025년 10월" },
  lgcns: { label: "핀포인트뉴스", url: "https://www.pinpointnews.co.kr/news/articleView.html?idxno=186059", note: "LG CNS와 LG유플러스 대졸 초임, 2023년 3월" },
  krafton: { label: "지디넷코리아", url: "https://zdnet.co.kr/view/?no=20210226090535", note: "크래프톤 신입 초봉, 2021년 2월" },
} as const;

/** 회사 발표나 언론 보도로 확인한 신입 초봉(만 원, 세전, 성과급 제외). 금액이 높은 순 */
export const STARTER_ROWS = [
  { name: "크래프톤 개발직", pay: 6_000, when: "2021년 2월", note: "비개발직은 5,000만 원" },
  { name: "엔씨소프트", pay: 5_500, when: "2025년 10월", note: "최소 금액" },
  { name: "넥슨", pay: 5_000, when: "2025년 10월", note: "언론 보도" },
  { name: "LG CNS", pay: 5_000, when: "2023년 3월", note: "사무직, 언론 보도" },
];

export const payOf = (name: string) => IT_PAY.find((row) => row[0] === name)!;
/** 금액이 같으면 같은 순위 */
export const rankOf = (pay: number) => IT_PAY.filter((row) => row[2] > pay).length + 1;
export const CATEGORIES = ["플랫폼", "통신", "IT서비스", "게임", "금융", "소프트웨어"];
export const categoryTop = (category: string) => IT_PAY.find((row) => row[1] === category)!;
export const OVER_100M = IT_PAY.filter((row) => row[2] >= 10_000).length;
export const RISE_ROWS = [...IT_PAY].sort((a, b) => (b[2] - b[3]) - (a[2] - a[3]));
export const DOWN_ROWS = IT_PAY.filter((row) => row[2] < row[3]);
/** 네이버 사업보고서에 함께 적힌, 스톡옵션 행사 차익을 뺀 평균 */
export const NAVER_WITHOUT_OPTION = 14_300;
/** LG유플러스 사업보고서에 함께 적힌, 판매·유지보수 직원을 뺀 평균 */
export const LGU_WITHOUT_SHOP = 13_500;
export const ISR_DEFAULT_SALARY = 8_000;

const [first, second, third] = IT_PAY;
const naver = payOf("네이버");
const kakao = payOf("카카오");
const sds = payOf("삼성SDS");
const cns = payOf("LG CNS");
const autoever = payOf("현대오토에버");
const krafton = payOf("크래프톤");
const [rise1, rise2] = RISE_ROWS;

export const ISR_META = {
  slug: "it-salary-top10",
  title: "IT 기업 연봉 순위 2026 | 네이버·카카오·SKT 평균 연봉",
  description: `${first[0]} ${formatMan(first[2])}, 네이버 ${formatMan(naver[2])} 등 IT 기업 ${IT_PAY.length}곳의 평균 연봉을 사업보고서로 비교. 게임사·통신사 순위와 확인된 신입 초봉, 월 실수령 포함.`,
  updatedAt: "2026년 12월 28일",
};

export const ISR_INTRO = [
  `IT 기업 연봉을 가장 확실하게 비교하는 방법은 사업보고서를 보는 것입니다. 상장한 회사는 해마다 3월에 직원 수와 한 사람 평균 급여를 공시합니다. 이 페이지는 ${IT_PAY.length}곳의 2025년 금액을 원문에서 옮겼습니다. 1위는 ${first[0]}으로 ${formatMan(first[2])}이고, ${second[0]} ${formatMan(second[2])}, ${third[0]} ${formatMan(third[2])}이 뒤를 잇습니다. 평균 1억 원 이상인 회사는 ${OVER_100M}곳입니다.`,
  `평균 연봉은 신입 연봉이 아닙니다. 오래 다닌 직원이 많은 회사일수록 평균이 올라갑니다. 삼성SDS는 평균 근속이 ${sds[4]}년, KT는 ${payOf("KT")[4]}년인데 크래프톤은 ${krafton[4]}년입니다. 근속이 짧은데도 평균이 높은 크래프톤 같은 회사는 같은 연차끼리 비교하면 차이가 더 클 수 있습니다. 표에 근속 연수를 함께 적은 이유입니다.`,
  `공시된 평균 급여에는 성과급이 들어 있고, 회사에 따라 주식으로 받은 보상과 스톡옵션을 팔아 번 돈도 들어갑니다. 네이버는 스톡옵션 차익을 빼면 ${formatMan(naver[2])}이 아니라 ${formatMan(NAVER_WITHOUT_OPTION)}이라고 사업보고서에 따로 적었습니다. 실적이 좋았던 해와 나빴던 해의 금액도 크게 다를 수 있으니 전년 금액을 함께 보세요.`,
  `신입 초봉은 공시 대상이 아니라서 회사가 밝히지 않으면 알 수 없습니다. 네이버, 카카오, SK텔레콤, KT, 삼성SDS는 믿을 만한 금액을 찾지 못해 신입 초봉 표에서 뺐습니다. 인터넷에 도는 금액은 기본급인지 성과급까지 더한 것인지 섞여 있으니, 입사 제안을 받았다면 계약 연봉과 성과급을 나눠서 물어보는 것이 좋습니다.`,
];

export const ISR_FAQ = [
  { q: "IT 기업 중 평균 연봉이 가장 높은 곳은 어디인가요?", a: `2025년 사업보고서 기준으로 ${first[0]}이 ${formatMan(first[2])}으로 가장 높습니다. ${second[0]}가 ${formatMan(second[2])}, ${third[0]}가 ${formatMan(third[2])}으로 뒤를 잇습니다. 이 페이지에서 비교한 상장사 ${IT_PAY.length}곳 중 순위입니다.` },
  { q: "네이버와 카카오 평균 연봉은 얼마나 차이 나나요?", a: `2025년 기준 네이버 ${formatMan(naver[2])}, 카카오 ${formatMan(kakao[2])}으로 ${formatMan(naver[2] - kakao[2])} 차이입니다. 두 회사 모두 스톡옵션으로 번 돈이 들어 있는 금액이고, 네이버는 이를 빼면 ${formatMan(NAVER_WITHOUT_OPTION)}입니다.` },
  { q: "네이버, 카카오 신입 초봉은 얼마인가요?", a: "두 회사 모두 신입 초봉을 공개하지 않아 확인된 금액이 없습니다. 연봉 사이트의 금액은 이용자가 적은 값을 모은 추정치라 사이트마다 크게 다릅니다. 정확한 금액은 채용 절차에서 받는 처우 안내로 확인해야 합니다." },
  { q: "삼성SDS와 LG CNS 중 어디 연봉이 더 높나요?", a: `평균 연봉은 삼성SDS가 ${formatMan(sds[2])}으로 LG CNS(${formatMan(cns[2])})보다 ${formatMan(sds[2] - cns[2])} 높습니다. 다만 평균 근속도 삼성SDS ${sds[4]}년, LG CNS ${cns[4]}년으로 차이가 있습니다. 현대오토에버는 ${formatMan(autoever[2])}, 근속 ${autoever[4]}년입니다.` },
  { q: "게임회사 중 연봉이 가장 높은 곳은 어디인가요?", a: `사업보고서를 내는 게임사 중에는 크래프톤이 ${formatMan(krafton[2])}으로 가장 높고 엔씨소프트가 ${formatMan(payOf("엔씨소프트")[2])}으로 다음입니다. 넥슨은 일본 증시에 상장해 국내 사업보고서가 없어 순위에서 뺐고, 국내 상장사인 넥슨게임즈만 넣었습니다.` },
  { q: "평균 연봉이 가장 많이 오른 IT 기업은 어디인가요?", a: `2024년보다 가장 많이 오른 곳은 ${rise1[0]}으로 ${formatMan(rise1[2] - rise1[3])} 올랐고, ${rise2[0]}가 ${formatMan(rise2[2] - rise2[3])}으로 뒤를 이었습니다. 반대로 시프트업과 위메이드 등 ${DOWN_ROWS.length}곳은 평균이 내려갔습니다.` },
];

export type AffiliateProduct = { title: string; desc: string; tag: string; url: string };

export const AFFILIATE_BOXES: { icon: string; title: string; context: string; products: AffiliateProduct[] }[] = [
  {
    icon: "📚",
    title: "IT 취업 준비에 도움이 되는 책",
    context: "코딩 테스트와 기술 면접을 준비할 때 볼 만한 책입니다.",
    products: [
      { title: "이것이 취업을 위한 코딩 테스트다", desc: "코딩 테스트에 자주 나오는 유형을 차례로 익히는 책", tag: "코딩 테스트", url: "https://link.coupang.com/a/eaeeGK" },
      { title: "파이썬 알고리즘 인터뷰", desc: "파이썬으로 푸는 알고리즘 면접 문제와 해설", tag: "알고리즘 면접", url: "https://link.coupang.com/a/eaegxa" },
      { title: "AI 개발자가 되고 싶으세요?", desc: "현직 개발자들이 들려주는 AI 개발자 진로 이야기", tag: "진로", url: "https://link.coupang.com/a/eaelWd" },
    ],
  },
  {
    icon: "⌨️",
    title: "오래 앉아 일하는 사람을 위한 용품",
    context: "사무실이나 집에서 컴퓨터를 오래 쓸 때 필요한 물건입니다.",
    products: [
      { title: "레오폴드 FC900RBT MX2A 저소음 적축", desc: "소리가 작은 적축 기계식 키보드", tag: "키보드", url: "https://link.coupang.com/a/eaepCM" },
      { title: "카멜 싱글 모니터암 CA1", desc: "모니터 높이와 위치를 바꿀 수 있는 거치대", tag: "모니터암", url: "https://link.coupang.com/a/eaerCl" },
      { title: "생활탐정홈즈 체중분산 메모리폼 의자방석", desc: "의자에 올려 쓰는 메모리폼 방석", tag: "방석", url: "https://link.coupang.com/a/eaet2T" },
    ],
  },
];
