export interface JeonsePricePoint {
  label: string;
  manwon: number;
  note: string;
}

export interface RentSharePoint {
  label: string;
  rentShare: number;
}

export interface YearOnYearRow {
  label: string;
  period: string;
  before: string;
  now: string;
  change: string;
}

export interface JeonseFaqItem {
  question: string;
  answer: string;
}

export const seoulApartmentJeonseReport = {
  meta: {
    slug: "seoul-apartment-jeonse-report",
    title: "서울 아파트 전세 2026 | 평균 전셋값·월세 비중 한눈에 비교",
    description:
      "서울 아파트 평균 전셋값은 2026년 11월 6억 4,998만 원으로 1년 새 10.6% 올랐습니다. 월세 비중 51%, 전세대출 금리 4.63%까지 비교하고 내 전세대출 이자를 바로 계산하세요.",
    updatedAt: "2026-12-25",
    methodology:
      "현재 전셋값과 월세는 한국부동산원, 2015년부터의 전셋값 흐름은 KB부동산, 월세 비중은 서울부동산정보광장, 대출 금리는 한국은행 통계입니다. 모두 각 기관 발표를 전한 기사에서 확인했습니다.",
    caution:
      "한국부동산원과 KB부동산은 조사 대상이 달라 같은 달에도 평균이 다릅니다. 두 기관의 금액을 섞어 비교하지 마세요. 평균값이라 내가 찾는 동네와 면적의 가격과도 다를 수 있습니다.",
  },
  // 한국부동산원 전국주택가격동향조사, 서울 아파트
  reb: {
    monthLabel: "2026년 11월",
    jeonseManwon: 64_998,
    jeonseYearAgoManwon: 58_757,
    jeonseMedianManwon: 57_700,
    saleManwon: 136_408,
    jeonseRatio: 52.6,
    rentMonthlyManwon: 170.3,
    rentDepositManwon: 19_598,
  },
  // KB부동산 월간 평균 전셋값. 부동산원 금액과 섞지 않는다.
  kbPoints: [
    { label: "2015년 12월", manwon: 37_800, note: "3억 원대 후반" },
    { label: "2020년 8월", manwon: 51_011, note: "처음 5억 원을 넘음" },
    { label: "2022년 6월", manwon: 67_792, note: "당시 최고" },
    { label: "2023년 7월", manwon: 56_981, note: "하락 뒤 저점" },
    { label: "2025년 10월", manwon: 65_736, note: "저점에서 15.4% 오름" },
    { label: "2026년 4월", manwon: 68_147, note: "2022년 최고를 넘음" },
    { label: "2026년 9월", manwon: 72_253, note: "7억 원대" },
    { label: "2026년 11월", manwon: 73_607, note: "2015년 말의 약 1.9배" },
  ] satisfies JeonsePricePoint[],
  // 서울 아파트 전월세 거래 중 월세(보증부 월세·반전세 포함) 비중
  rentShare: [
    { label: "2015년", rentShare: 32.9 },
    { label: "2020년", rentShare: 31.4 },
    { label: "2021년", rentShare: 38.5 },
    { label: "2022년(12월 11일까지)", rentShare: 41.7 },
    { label: "2025년", rentShare: 44.5 },
    { label: "2026년(1~9월)", rentShare: 51.0 },
  ] satisfies RentSharePoint[],
  yearOnYear: [
    { label: "평균 전셋값", period: "11월", before: "5억 8,757만 원", now: "6억 4,998만 원", change: "+10.6%" },
    { label: "평균 월세", period: "9월", before: "144만 3천 원", now: "166만 1천 원", change: "+15.1%" },
    { label: "전세 거래", period: "1~9월", before: "11만 6,272건", now: "8만 4,287건", change: "-27.5%" },
    { label: "월세 거래", period: "1~9월", before: "9만 310건", now: "8만 7,740건", change: "-2.8%" },
    { label: "월세 비중", period: "1~9월", before: "43.7%", now: "51.0%", change: "+7.3%p" },
    { label: "전세 매물", period: "12월 20일", before: "2만 4,301건", now: "2만 3,116건", change: "-4.9%" },
  ] satisfies YearOnYearRow[],
  // 2026년 1~9월 월세 비중. 기사에 수치가 나온 18개 구만 싣는다.
  districtRentShare: [
    { name: "종로구", share: 65.6 },
    { name: "중랑구", share: 64.9 },
    { name: "구로구", share: 63.1 },
    { name: "중구", share: 59.6 },
    { name: "금천구", share: 58.7 },
    { name: "용산구", share: 56.9 },
    { name: "동대문구", share: 56.7 },
    { name: "관악구", share: 56.1 },
    { name: "마포구", share: 54.1 },
    { name: "강남구", share: 54.0 },
    { name: "강북구", share: 53.0 },
    { name: "광진구", share: 52.6 },
    { name: "영등포구", share: 50.2 },
    { name: "동작구", share: 46.0 },
    { name: "강서구", share: 45.6 },
    { name: "도봉구", share: 44.7 },
    { name: "성북구", share: 44.7 },
    { name: "양천구", share: 42.1 },
  ],
  // 한국부동산원 주간 조사, 2026년 초부터 9월 셋째 주까지 누적 전셋값 상승률
  districtJeonseRise: [
    { name: "성북구", rise: 13.32 },
    { name: "노원구", rise: 12.78 },
    { name: "강북구", rise: 10.34 },
    { name: "도봉구", rise: 10.17 },
    { name: "서초구", rise: 4.33 },
    { name: "강남구", rise: 2.26 },
  ],
  // 한국은행. 전세대출은 예금은행 신규취급액 가중평균
  rates: {
    baseRate: 3.25,
    baseRateDate: "2026년 11월 26일",
    jeonseLoan: 4.63,
    jeonseLoanLabel: "2026년 10월",
    history: [
      { label: "2025년 12월", baseRate: 2.5, jeonseLoan: 3.99 },
      { label: "2026년 5월", baseRate: 2.5, jeonseLoan: 3.97 },
      { label: "2026년 9월", baseRate: 3.0, jeonseLoan: 4.57 },
      { label: "2026년 10월", baseRate: 3.0, jeonseLoan: 4.63 },
    ],
    lowLabel: "2026년 5월",
    low: 3.97,
  },
  loanExamples: [10_000, 20_000, 30_000, 40_000],
  calculator: { depositManwon: 65_000, cashManwon: 30_000 },
  causes: [
    {
      title: "나와 있는 전세가 적습니다",
      description:
        "토지거래허가구역에서 집을 산 사람은 직접 들어가 살아야 합니다. 세를 놓을 수 있는 집이 그만큼 줄어듭니다. 전세 매물은 2026년 4월 1만 5천 건대까지 줄었다가 12월에 2만 3천 건 안팎으로 늘었습니다.",
    },
    {
      title: "전세대출이 비싸고 까다로워졌습니다",
      description:
        "전세대출 평균 금리는 2026년 5월 3.97%에서 10월 4.63%로 올랐습니다. 대출 규제도 강해져 보증금을 다 마련하지 못한 사람이 월세나 반전세로 옮겨 갑니다.",
    },
    {
      title: "보증금을 돌려받지 못할까 걱정합니다",
      description:
        "전세사기를 겪은 뒤로 큰 보증금을 맡기는 일을 꺼리는 사람이 늘었습니다. 계약 전에 등기부등본과 전세보증금 반환보증 가입 여부를 확인하세요.",
    },
  ],
  sources: [
    { label: "한국부동산원 11월 전셋값·월세(메트로신문)", href: "https://www.metroseoul.co.kr/article/20261215500499", description: "평균 전셋값과 매매가격, 평균 월세와 보증금" },
    { label: "한국부동산원 11월 중위 전셋값(포쓰저널)", href: "http://www.4th.kr/news/articleView.html?idxno=2124189", description: "중위 전셋값과 전세가율" },
    { label: "한국부동산원 1년 전 전셋값(KMJ)", href: "https://www.kmjournal.net/news/articleView.html?idxno=14668", description: "2025년 11월과 2026년 11월 비교" },
    { label: "KB부동산 11월 전셋값과 전세 매물(헤럴드경제)", href: "https://biz.heraldcorp.com/article/10975034", description: "2025년 10월·2026년 11월 전셋값, 12월 20일 매물" },
    { label: "KB부동산 9월 전셋값(이투데이)", href: "https://www.etoday.co.kr/news/view/2629808", description: "2023년 7월 저점과 2026년 9월 전셋값" },
    { label: "KB부동산 4월 전셋값(한국경제)", href: "https://www.hankyung.com/article/2026042816476", description: "2026년 4월 최고치 경신" },
    { label: "KB부동산 2022년 최고 전셋값(한국경제)", href: "https://www.hankyung.com/article/2026020939236", description: "2022년 6월 전셋값" },
    { label: "KB부동산 2020년 전셋값(이투데이)", href: "https://www.etoday.co.kr/news/view/1969215", description: "2020년 8월 전셋값" },
    { label: "KB부동산 2015년 전셋값(한국일보)", href: "https://www.hankookilbo.com/news/article/201601110897760794", description: "2015년 12월 전셋값" },
    { label: "2026년 월세 비중(한국경제TV)", href: "https://www.wowtv.co.kr/NewsCenter/News/Read?articleId=A202610200066", description: "1~9월 거래량, 구별 월세 비중, 9월 평균 월세" },
    { label: "2020~2022년 월세 비중(매일신문)", href: "https://www.imaeil.com/page/view/2022121117564645132", description: "서울부동산정보광장 집계" },
    { label: "2015년 월세 비중(서울신문)", href: "https://www.seoul.co.kr/news/economy/2016/01/03/20160103800024", description: "서울부동산정보광장 집계" },
    { label: "구별 전셋값 상승률(딜사이트)", href: "https://dealsite.co.kr/articles/169831", description: "2026년 9월 셋째 주까지 누적" },
    { label: "한국은행 10월 대출 금리(직썰)", href: "https://www.ziksir.com/news/articleView.html?idxno=154637", description: "2026년 9월과 10월 전세대출 금리" },
    { label: "5월 전세대출 금리와 4월 전세 매물(센머니)", href: "https://www.senmoney.co.kr/news/articleView.html?idxno=39774", description: "한국은행과 아실 집계" },
    { label: "2025년 12월 전세대출 금리(아이뉴스24)", href: "https://www.inews24.com/view/1932271", description: "한국은행 집계" },
  ],
  faq: [
    {
      question: "서울 아파트 평균 전셋값은 얼마인가요?",
      answer:
        "한국부동산원 기준 2026년 11월 6억 4,998만 원입니다. 1년 전보다 6,241만 원, 10.6% 올랐습니다. KB부동산 기준으로는 같은 달 7억 3,607만 원입니다. 두 기관은 조사하는 아파트가 달라 금액이 다릅니다. 가격순으로 가운데에 있는 중위 전셋값은 한국부동산원 기준 5억 7,700만 원입니다.",
    },
    {
      question: "서울에서 전세보다 월세가 더 많나요?",
      answer:
        "2026년 1~9월 서울 아파트 전월세 거래 가운데 월세가 51.0%로 전세보다 많았습니다. 종전 연간 최고는 2025년의 44.5%였습니다. 여기서 월세에는 보증금이 큰 반전세도 들어갑니다.",
    },
    {
      question: "전세대출 1억 원을 받으면 이자가 얼마인가요?",
      answer:
        "2026년 10월 은행 평균 금리 4.63%로 계산하면 1년에 463만 원, 한 달에 약 38만 6천 원입니다. 5월 평균 금리 3.97%일 때보다 한 달에 약 5만 5천 원 많습니다. 실제 금리는 신용도와 상품에 따라 다릅니다.",
    },
    {
      question: "전셋값이 가장 많이 오른 곳은 어디인가요?",
      answer:
        "2026년 초부터 9월 셋째 주까지 성북구가 13.32%, 노원구가 12.78% 올랐습니다. 같은 기간 서울 평균은 약 8%, 강남구는 2.26%였습니다. 상대적으로 전셋값이 낮은 지역이 더 많이 올랐습니다.",
    },
    {
      question: "서울 아파트 월세는 얼마인가요?",
      answer:
        "한국부동산원 기준 2026년 11월 평균은 보증금 1억 9,598만 원에 월 170만 3천 원입니다. 관리비는 들어 있지 않습니다. 전세와 월세 가운데 어느 쪽이 유리한지는 보증금, 대출 금리, 내 돈의 예금 이자를 함께 넣어 비교해야 합니다.",
    },
  ] satisfies JeonseFaqItem[],
  relatedLinks: [
    { label: "전세 vs 월세 계산기", href: "/tools/jeonse-vs-wolse-calculator/", description: "보증금과 금리를 넣어 어느 쪽이 유리한지 비교합니다." },
    { label: "전월세 전환율 계산기", href: "/tools/jeonwolse-conversion/", description: "보증금을 월세로 돌릴 때 법정 상한을 확인합니다." },
    { label: "대출 금리 변동 계산기", href: "/tools/loan-interest-rate-change-calculator/", description: "금리가 오르면 이자가 얼마나 늘어나는지 계산합니다." },
    { label: "주택 구매 자금 계산기", href: "/tools/home-purchase-fund/", description: "집을 살 때 필요한 현금과 대출을 확인합니다." },
  ],
};

/** 만 원 단위 금액을 "6억 4,998만 원"으로 바꾼다. */
export function formatManwon(value: number): string {
  const rounded = Math.round(value);
  const eok = Math.floor(rounded / 10_000);
  const man = rounded % 10_000;
  if (eok === 0) return `${man.toLocaleString("ko-KR")}만 원`;
  return man === 0 ? `${eok}억 원` : `${eok}억 ${man.toLocaleString("ko-KR")}만 원`;
}

/** 대출금(만 원)과 연 금리(%)로 한 달 이자(만 원)를 계산한다. */
export function monthlyInterest(loanManwon: number, rate: number): number {
  return (loanManwon * rate) / 100 / 12;
}
