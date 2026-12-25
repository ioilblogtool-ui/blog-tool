import { formatManwon, seoulHousing2016Vs2026 } from "./seoulHousing2016Vs2026.ts";

export { formatManwon };

export interface WagePoint {
  year: number;
  /** 임금근로자 월평균 소득(세전, 만 원) */
  mean: number;
  /** 월 소득 중앙값(세전, 만 원) */
  median: number;
}

export interface AssetPair {
  y2016: number;
  y2026: number;
}

// 국가데이터처 임금근로일자리 소득(보수). 2016년은 2017년 발표 때 다시 계산한 값(첫 발표는 281만, 209만 원)
export const wageSeries: WagePoint[] = [
  { year: 2016, mean: 277, median: 202 },
  { year: 2017, mean: 287, median: 210 },
  { year: 2018, mean: 297, median: 220 },
  { year: 2019, mean: 309, median: 234 },
  { year: 2020, mean: 320, median: 242 },
  { year: 2021, mean: 333, median: 250 },
  { year: 2022, mean: 353, median: 267 },
  { year: 2023, mean: 363, median: 278 },
  { year: 2024, mean: 375, median: 288 },
];

// 가계금융복지조사, 매년 3월 말. 2026년 보도자료 "연도별 자산과 부채 추이"(만 원)
export const assetSeries = [
  { year: 2016, asset: 36_637, debt: 6_719, net: 29_918 },
  { year: 2017, asset: 38_671, debt: 7_099, net: 31_572 },
  { year: 2018, asset: 42_036, debt: 7_668, net: 34_368 },
  { year: 2019, asset: 43_191, debt: 7_910, net: 35_281 },
  { year: 2020, asset: 44_543, debt: 8_256, net: 36_287 },
  { year: 2021, asset: 50_253, debt: 8_801, net: 41_452 },
  { year: 2022, asset: 54_772, debt: 9_170, net: 45_602 },
  { year: 2023, asset: 52_727, debt: 9_186, net: 43_540 },
  { year: 2024, asset: 54_022, debt: 9_128, net: 44_894 },
  { year: 2025, asset: 56_678, debt: 9_534, net: 47_144 },
  { year: 2026, asset: 59_478, debt: 9_679, net: 49_799 },
];

// 2016년은 2017년 보도자료에 실린 값, 2026년은 2026년 보도자료(만 원)
export const assetMedian: AssetPair = { y2016: 22_240, y2026: 30_602 };
export const netMedian: AssetPair = { y2016: 17_740, y2026: 24_260 };
export const top10NetShare: AssetPair = { y2016: 42.1, y2026: 47.0 };

export const housingTypes: { label: string; median: AssetPair; mean: AssetPair }[] = [
  { label: "자가", median: { y2016: 32_761, y2026: 50_410 }, mean: { y2016: 48_753, y2026: 80_141 } },
  { label: "전세", median: { y2016: 15_152, y2026: 29_300 }, mean: { y2016: 29_544, y2026: 60_593 } },
  { label: "월세 등", median: { y2016: 2_400, y2026: 4_900 }, mean: { y2016: 8_170, y2026: 18_422 } },
];

export const ageAssets: ({ label: string } & AssetPair)[] = [
  { label: "29세 이하", y2016: 8_636, y2026: 12_165 },
  { label: "30대", y2016: 26_029, y2026: 38_883 },
  { label: "40대", y2016: 37_244, y2026: 66_315 },
  { label: "50대", y2016: 44_482, y2026: 69_918 },
  { label: "60세 이상", y2016: 37_248, y2026: 62_565 },
];

// 국세청 연말정산 신고자의 1인당 평균 급여(만 원)
export const annualPay = { y2016: 3_360, y2024: 4_475 };
// 영리기업 규모별 월평균 소득(만 원). 2016년은 2017년 발표의 증가액으로 되돌린 값
export const companyWage = {
  large: { y2016: 476, y2024: 613 },
  small: { y2016: 213, y2024: 307 },
};

export const growth = (before: number, after: number) => (after / before - 1) * 100;
export const signed = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

const homeAt = (year: number) => seoulHousing2016Vs2026.prices.find((item) => item.year === year)!;
export const home2016 = homeAt(2016);
export const home2024 = homeAt(2024);
export const home2026 = homeAt(2026);

export const wage2016 = wageSeries[0];
export const wage2024 = wageSeries[wageSeries.length - 1];
const asset2016 = assetSeries[0];
const asset2026 = assetSeries[assetSeries.length - 1];

/** 서울 아파트 평균 매매가가 평균 연봉의 몇 배인지. 연봉 통계가 2024년까지라 2024년 집값과 비교한다. */
export const homeToPay = {
  y2016: home2016.saleManwon / annualPay.y2016,
  y2024: home2024.saleManwon / annualPay.y2024,
};
const homeTimes = home2026.saleManwon / home2016.saleManwon;

export const indexSeries = assetSeries.map(({ year, asset }) => {
  const wage = wageSeries.find((item) => item.year === year);
  return {
    year,
    wage: wage ? Math.round((wage.median / wage2016.median) * 100) : null,
    asset: Math.round((asset / asset2016.asset) * 100),
    home: Math.round((homeAt(year).saleManwon / home2016.saleManwon) * 100),
  };
});

const wageGrowth = growth(wage2016.median, wage2024.median);
const owner = housingTypes[0];
const jeonse = housingTypes[1];
const rent = housingTypes[2];
const ageTop = [...ageAssets].sort((a, b) => growth(b.y2016, b.y2026) - growth(a.y2016, a.y2026))[0];

export const compareRows = [
  { label: "월급 중앙값", before: `${wage2016.median}만 원`, after: `${wage2024.median}만 원`, note: "2024년", change: signed(wageGrowth) },
  { label: "평균 월급", before: `${wage2016.mean}만 원`, after: `${wage2024.mean}만 원`, note: "2024년", change: signed(growth(wage2016.mean, wage2024.mean)) },
  { label: "평균 연봉", before: formatManwon(annualPay.y2016), after: formatManwon(annualPay.y2024), note: "2024년", change: signed(growth(annualPay.y2016, annualPay.y2024)) },
  { label: "대기업 평균 월급", before: `${companyWage.large.y2016}만 원`, after: `${companyWage.large.y2024}만 원`, note: "2024년", change: signed(growth(companyWage.large.y2016, companyWage.large.y2024)) },
  { label: "중소기업 평균 월급", before: `${companyWage.small.y2016}만 원`, after: `${companyWage.small.y2024}만 원`, note: "2024년", change: signed(growth(companyWage.small.y2016, companyWage.small.y2024)) },
  { label: "가구 자산 중앙값", before: formatManwon(assetMedian.y2016), after: formatManwon(assetMedian.y2026), note: "2026년", change: signed(growth(assetMedian.y2016, assetMedian.y2026)) },
  { label: "가구 평균 자산", before: formatManwon(asset2016.asset), after: formatManwon(asset2026.asset), note: "2026년", change: signed(growth(asset2016.asset, asset2026.asset)) },
  { label: "가구 평균 빚", before: formatManwon(asset2016.debt), after: formatManwon(asset2026.debt), note: "2026년", change: signed(growth(asset2016.debt, asset2026.debt)) },
  { label: "서울 아파트 평균 매매가", before: formatManwon(home2016.saleManwon), after: formatManwon(home2026.saleManwon), note: "2026년", change: signed(growth(home2016.saleManwon, home2026.saleManwon)) },
];

export const salaryAsset2016Vs2026 = {
  meta: {
    slug: "salary-asset-2016-vs-2026",
    title: "평균 연봉·자산 2016 vs 2026 | 월급과 집값 10년 비교",
    description: `2016년부터 2024년까지 월급 중앙값은 ${wageGrowth.toFixed(1)}%, 서울 아파트값은 ${growth(home2016.saleManwon, home2024.saleManwon).toFixed(1)}% 올랐습니다. 2026년 나이대와 자가·전세별 자산을 비교하고 내 연봉으로 집값까지 바로 계산하세요.`,
    updatedAt: "2026-12-25",
    methodology:
      "월급은 국가데이터처, 연봉은 국세청, 가구 자산은 가계금융복지조사, 집값은 KB부동산의 서울 아파트 평균입니다. 월급과 연봉은 가장 최근 통계가 2024년이라 2016년과 2024년을 비교합니다.",
    caution:
      "월급과 연봉은 한 사람, 자산은 한 가구가 기준입니다. 중앙값은 한 줄로 세웠을 때 가운데 값이라 평균보다 보통 사람의 형편에 가깝습니다.",
  },
  lead: `월급 중앙값은 2016년 ${wage2016.median}만 원에서 2024년 ${wage2024.median}만 원으로 ${wageGrowth.toFixed(1)}% 올랐습니다. 같은 기간 서울 아파트 평균 매매가는 ${growth(home2016.saleManwon, home2024.saleManwon).toFixed(1)}% 올랐고, 2026년에는 ${formatManwon(home2026.saleManwon)}이 됐습니다.`,
  kpis: [
    { label: "월급 중앙값", value: `${wage2024.median}만 원`, sub: `2016년 ${wage2016.median}만 원, 2024년까지 ${signed(wageGrowth)}` },
    { label: "평균 연봉", value: formatManwon(annualPay.y2024), sub: `2016년 ${formatManwon(annualPay.y2016)}, 2024년까지 ${signed(growth(annualPay.y2016, annualPay.y2024))}` },
    { label: "서울 아파트 평균", value: formatManwon(home2026.saleManwon), sub: `2016년 ${formatManwon(home2016.saleManwon)}, ${homeTimes.toFixed(2)}배`, accent: true },
    { label: "가구 자산 중앙값", value: formatManwon(assetMedian.y2026), sub: `2016년 ${formatManwon(assetMedian.y2016)}, ${signed(growth(assetMedian.y2016, assetMedian.y2026))}` },
    { label: "가구 평균 자산", value: formatManwon(asset2026.asset), sub: `2016년 ${formatManwon(asset2016.asset)}, ${signed(growth(asset2016.asset, asset2026.asset))}` },
    { label: "상위 10%의 순자산 몫", value: `${top10NetShare.y2026.toFixed(1)}%`, sub: `2016년 ${top10NetShare.y2016.toFixed(1)}%`, accent: true },
  ],
  sources: [
    { label: "2026년 가계금융복지조사 결과", href: "https://mods.go.kr/boardDownload.es?bid=215&list_no=448199&seq=1", description: "연도별 자산과 빚, 2026년 나이대·입주형태별 자산" },
    { label: "2017년 가계금융복지조사 결과", href: "https://clik.nanet.go.kr/clikr-collection/policyinfo/205/1030/2017/CLIKC3992067006481568_attach_3.pdf", description: "2016년 나이대·입주형태별 자산과 중앙값" },
    { label: "2024년 임금근로일자리 소득(이투데이)", href: "https://www.etoday.co.kr/news/view/2558430", description: "2024년 월급 평균과 중앙값, 기업 규모별 월급" },
    { label: "2017년 임금근로일자리 소득 브리핑", href: "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156315537", description: "2017년 월급과 2016년 대비 증가액" },
    { label: "국세청 2016년 평균 급여(이투데이)", href: "https://www.etoday.co.kr/news/view/1579146", description: "2016년 연말정산 신고자 평균 급여" },
    { label: "국세청 2024년 평균 급여(이데일리)", href: "https://news.nate.com/view/20251223n01601", description: "2024년 연말정산 신고자 평균 급여" },
    { label: "KB부동산 데이터허브", href: "https://data.kbland.kr/", description: "서울 아파트 평균 매매가와 전셋값, 매년 11월" },
  ],
  relatedLinks: [
    { label: "내 순자산 상위 몇 % 계산기", href: "/tools/net-worth-percentile-calculator/", description: "우리 집 자산이 전국에서 어디쯤인지 확인합니다." },
    { label: "연봉 티어 계산기", href: "/tools/salary-tier/", description: "내 연봉의 위치를 확인합니다." },
    { label: "서울 집값 2016 vs 2026", href: "/reports/seoul-housing-2016-vs-2026/", description: "25개 구의 집값 변화를 비교합니다." },
    { label: "부동산 매매 자금 계산기", href: "/tools/home-purchase-fund/", description: "집을 살 때 필요한 현금과 대출을 확인합니다." },
  ],
  faq: [
    {
      q: "월급은 10년 동안 얼마나 올랐나요?",
      a: `가장 최근 통계인 2024년까지 비교하면 월급 중앙값은 ${wage2016.median}만 원에서 ${wage2024.median}만 원으로 ${wageGrowth.toFixed(1)}%, 평균은 ${wage2016.mean}만 원에서 ${wage2024.mean}만 원으로 ${growth(wage2016.mean, wage2024.mean).toFixed(1)}% 올랐습니다. 모두 세금을 떼기 전 금액입니다.`,
    },
    {
      q: "평균 자산이 5억 원대라는데 왜 우리 집은 훨씬 적나요?",
      a: `자산이 많은 가구가 평균을 끌어올리기 때문입니다. 2026년 가구 평균 자산은 ${formatManwon(asset2026.asset)}이지만 가운데 가구는 ${formatManwon(assetMedian.y2026)}입니다. 내 형편을 비교할 때는 중앙값이 더 알맞습니다.`,
    },
    {
      q: "집이 있는 가구와 없는 가구의 차이는 얼마나 커졌나요?",
      a: `자산 중앙값으로 보면 자가 가구와 월세 등 가구의 차이는 2016년 ${formatManwon(owner.median.y2016 - rent.median.y2016)}에서 2026년 ${formatManwon(owner.median.y2026 - rent.median.y2026)}으로 벌어졌습니다. 늘어난 비율은 월세 등 가구가 더 높지만, 처음 금액이 작아 격차는 커졌습니다.`,
    },
    {
      q: "자산이 가장 많이 늘어난 나이대는 어디인가요?",
      a: `가구주가 ${ageTop.label}인 가구입니다. 평균 자산이 ${formatManwon(ageTop.y2016)}에서 ${formatManwon(ageTop.y2026)}으로 ${growth(ageTop.y2016, ageTop.y2026).toFixed(1)}% 늘었습니다. 같은 사람을 10년 동안 따라간 값이 아니라, 그해 그 나이대의 가구끼리 비교한 값입니다.`,
    },
    {
      q: "연봉으로 서울 집을 사려면 몇 년이 걸리나요?",
      a: `평균 연봉을 한 푼도 쓰지 않는다고 하면 서울 아파트 평균 매매가까지 2016년에는 ${homeToPay.y2016.toFixed(1)}년, 2024년에는 ${homeToPay.y2024.toFixed(1)}년이 걸립니다. 위 계산기에 내 연봉과 저축률을 넣으면 2026년 집값 기준으로 볼 수 있습니다.`,
    },
  ],
  ownerGap: {
    jeonseGrowth: growth(jeonse.median.y2016, jeonse.median.y2026),
    ownerGrowth: growth(owner.median.y2016, owner.median.y2026),
  },
  defaults: { incomeManwon: annualPay.y2024, savingRate: 30 },
};

export function calcCatchUp(incomeManwon: number, savingRate: number) {
  const yearly = Math.round((incomeManwon * savingRate) / 100);
  return {
    diff: incomeManwon - annualPay.y2024,
    saving: yearly * 10,
    homeMultiple: home2026.saleManwon / incomeManwon,
    homeYears: home2026.saleManwon / yearly,
    jeonseYears: home2026.jeonseManwon / yearly,
  };
}
