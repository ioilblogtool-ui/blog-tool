export type AcquisitionType = "buy" | "gift" | "inherit";
export type PropertyType = "housing" | "nonHousing" | "farmland";

export interface SimulationCase {
  label: string;
  condition: string;
  price: number;
  rateLabel: string;
  acquisitionTax: number;
  localEducationTax: number;
  ruralSpecialTax: number;
  totalTax: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const REAT_META = {
  slug: "real-estate-acquisition-tax",
  title: "부동산 취득세 계산기",
  seoTitle: "취득세 계산기 2026 | 아파트 매매·증여 취득세 바로 계산",
  description:
    "집값과 주택 수, 조정대상지역 여부 입력하면 2026년 취득세·지방교육세·농어촌특별세 총액 바로 계산. 5억 1주택 550만 원 등 생애최초·출산 감면 비교표 포함.",
  updatedAt: "2026-12",
  caution:
    "이 계산기는 2026년 공개 법령 기준의 참고용 추정 도구입니다. 실제 신고 전에는 위택스, 관할 지자체 또는 세무 전문가에게 최종 확인하세요.",
} as const;

export const REAT_DEFAULTS = {
  acquisitionType: "buy" as AcquisitionType,
  propertyType: "housing" as PropertyType,
  price: 500_000_000,
  houseCountAfter: 1,
  isAdjusted: false,
  giftAppraisalPrice: 0,
  area: 84,
};

export const REAT_QUICK_PRICES = [
  { label: "3억", value: 300_000_000 },
  { label: "5억", value: 500_000_000 },
  { label: "7.5억", value: 750_000_000 },
  { label: "9억", value: 900_000_000 },
  { label: "12억", value: 1_200_000_000 },
];

export const REAT_SIMULATION_CASES: SimulationCase[] = [
  {
    label: "1주택 3억 매매",
    condition: "비조정 · 84㎡",
    price: 300_000_000,
    rateLabel: "1%",
    acquisitionTax: 3_000_000,
    localEducationTax: 300_000,
    ruralSpecialTax: 0,
    totalTax: 3_300_000,
  },
  {
    label: "1주택 5억 매매",
    condition: "비조정 · 84㎡",
    price: 500_000_000,
    rateLabel: "1%",
    acquisitionTax: 5_000_000,
    localEducationTax: 500_000,
    ruralSpecialTax: 0,
    totalTax: 5_500_000,
  },
  {
    label: "1주택 7.5억 매매",
    condition: "비조정 · 84㎡",
    price: 750_000_000,
    rateLabel: "2%",
    acquisitionTax: 15_000_000,
    localEducationTax: 1_500_000,
    ruralSpecialTax: 0,
    totalTax: 16_500_000,
  },
  {
    label: "1주택 9억 매매",
    condition: "비조정 · 84㎡",
    price: 900_000_000,
    rateLabel: "3%",
    acquisitionTax: 27_000_000,
    localEducationTax: 2_700_000,
    ruralSpecialTax: 0,
    totalTax: 29_700_000,
  },
  {
    label: "1주택 12억 매매",
    condition: "비조정 · 84㎡",
    price: 1_200_000_000,
    rateLabel: "3%",
    acquisitionTax: 36_000_000,
    localEducationTax: 3_600_000,
    ruralSpecialTax: 0,
    totalTax: 39_600_000,
  },
  {
    label: "2주택 8억 매매",
    condition: "조정대상지역 · 90㎡",
    price: 800_000_000,
    rateLabel: "8%",
    acquisitionTax: 64_000_000,
    localEducationTax: 3_200_000,
    ruralSpecialTax: 4_800_000,
    totalTax: 72_000_000,
  },
  {
    label: "3주택 6억 매매",
    condition: "중과 · 84㎡",
    price: 600_000_000,
    rateLabel: "12%",
    acquisitionTax: 72_000_000,
    localEducationTax: 2_400_000,
    ruralSpecialTax: 0,
    totalTax: 74_400_000,
  },
];

export const REAT_TIPS = [
  {
    title: "매매",
    points: [
      "취득세 신고·납부 기한은 취득일로부터 60일 이내입니다.",
      "취득가액은 실거래가 기준이며 허위 신고 시 추징 대상이 될 수 있습니다.",
      "일시적 2주택, 생애최초 감면 등 특례는 별도 요건 확인이 필요합니다.",
    ],
  },
  {
    title: "증여",
    points: [
      "증여 취득세는 증여받은 날이 속한 달의 말일부터 3개월 이내에 신고·납부하며, 증여세와 별도로 계산됩니다.",
      "조정대상지역 내 공시가격 3억 원 이상 주택 증여는 중과 가능성이 큽니다.",
      "공시가격과 시가 중 어떤 기준을 쓸지는 실제 신고 전 확인해야 합니다.",
    ],
  },
  {
    title: "상속",
    points: [
      "상속 취득세는 일반적으로 상속 개시일이 속한 달의 말일부터 6개월 이내 신고합니다.",
      "상속 취득세율은 주택·상가·토지 2.8%, 농지 2.3%입니다.",
      "상속세와 취득세는 별도 세목이므로 함께 검토해야 합니다.",
    ],
  },
];

export const REAT_FAQ: FaqItem[] = [
  {
    question: "취득세는 언제 납부해야 하나요?",
    answer:
      "매매는 취득일부터 60일 이내, 증여는 증여받은 날이 속한 달의 말일부터 3개월 이내, 상속은 상속 개시일이 속한 달의 말일부터 6개월 이내에 신고·납부합니다. 그 전에 등기한다면 등기 신청 전까지 내야 합니다. 기한을 넘기면 가산세가 발생할 수 있습니다.",
  },
  {
    question: "6억~9억 주택은 취득세율이 2%로 고정인가요?",
    answer:
      "아닙니다. 6억 원 초과~9억 원 이하 주택은 가격에 따라 1~3% 사이에서 비례 세율이 적용됩니다. 예를 들어 7억 5천만 원은 2%, 8억 원은 약 2.33%입니다.",
  },
  {
    question: "2주택자는 무조건 8%인가요?",
    answer:
      "취득 후 2주택이라도 비조정대상지역은 일반세율이 적용될 수 있고, 조정대상지역 주택을 취득하면 8% 중과세율이 적용될 수 있습니다. 일시적 2주택 특례 등은 별도 확인이 필요합니다.",
  },
  {
    question: "주택을 증여받으면 취득세는 얼마인가요?",
    answer:
      "주택 증여 취득세는 시가인정액 기준 3.5%이고, 지방교육세 0.3%가 더해져 85㎡ 이하 주택이면 총 3.8%입니다. 85㎡ 초과면 농어촌특별세 0.2%가 붙어 4.0%가 됩니다. 예를 들어 5억 원 아파트(84㎡)를 증여받으면 취득세 1,750만 원 + 지방교육세 150만 원 = 약 1,900만 원입니다. 조정대상지역 안의 공시가격 3억 원 이상 주택을 증여받으면 12% 중과(지방교육세 0.4% 포함 12.4%)가 적용될 수 있으며, 1세대 1주택자가 배우자·직계존비속에게 증여하는 경우는 중과에서 제외됩니다.",
  },
  {
    question: "농어촌특별세는 언제 붙나요?",
    answer:
      "일반 주택 유상취득에서는 전용면적 85㎡ 초과 주택에 주로 붙습니다. 중과세율이 적용되는 경우 농어촌특별세율도 달라질 수 있어 계산 결과의 노트를 함께 봐야 합니다.",
  },
  {
    question: "증여받은 주택의 취득세는 누가 내나요?",
    answer:
      "취득세는 주택을 받는 사람, 즉 수증자가 신고·납부합니다. 증여세도 별도 신고 대상이므로 증여 계획 단계에서는 취득세와 증여세를 함께 계산해야 합니다.",
  },
  {
    question: "오피스텔은 주택인가요, 비주택인가요?",
    answer:
      "오피스텔은 공부상 용도와 실제 사용 현황에 따라 판단이 달라질 수 있습니다. 주거용으로 사용되는 경우 주택 수 산정과 세율 적용에 영향을 줄 수 있으므로 관할 지자체 확인이 필요합니다.",
  },
  {
    question: "생애최초 취득세 감면은 얼마인가요?",
    answer:
      "12억 원 이하 집을 처음 사면 취득세를 최대 200만 원 깎아 줍니다. 3억 원(수도권 6억 원) 이하이면서 전용 60㎡ 이하인 아파트 외 소형 주택과 인구감소지역 주택은 최대 300만 원입니다. 2027년 1월 1일부터는 40세 미만이 사는 집도 최대 300만 원입니다. 소득 제한은 없고 2028년 12월 31일까지입니다. 계산기 결과에는 들어가지 않으므로 나온 취득세에서 감면액을 빼 보세요.",
  },
  {
    question: "2027년에 생애최초 감면이 늘어나나요?",
    answer:
      "네. 2027년 1월 1일 이후 취득하면 40세 미만은 한도가 200만 원에서 300만 원으로 늘고, 오피스텔도 감면 대상이 됩니다. 계약일이 아니라 취득일 기준이며, 보통 잔금일과 등기일 중 빠른 날입니다. 2026년에 이미 취득한 집에는 적용되지 않습니다. 이 개정안은 2026년 12월 29일 국회 본회의를 통과했고, 12월 30일 현재 공포를 앞두고 있습니다.",
  },
  {
    question: "오피스텔도 생애최초 감면을 받을 수 있나요?",
    answer:
      "2027년 1월 1일 이후 취득하는 12억 원 이하 오피스텔부터 받을 수 있습니다. 40세 미만은 최대 300만 원입니다. 40세 이상은 전용 60㎡ 이하이면서 3억 원(수도권 6억 원) 이하이면 최대 300만 원, 그 밖에는 최대 200만 원입니다. 오피스텔은 취득세율이 4%라서 2억 원이면 취득세가 800만 원이고, 300만 원을 감면받으면 500만 원이 남습니다.",
  },
  {
    question: "계산기 결과와 실제 납부액이 다를 수 있나요?",
    answer:
      "네. 실제 세액은 취득일, 주택 수 산정, 조정대상지역 여부, 감면 요건, 지자체 해석에 따라 달라질 수 있습니다. 최종 신고 전 위택스나 관할 시·군·구청 확인이 필요합니다.",
  },
];

export const REAT_RELATED_LINKS = [
  { href: "/tools/home-purchase-fund/", label: "내 집 마련 자금 계산기" },
  { href: "/tools/jeonse-vs-wolse-calculator/", label: "전세 vs 월세 손익 계산기" },
  { href: "/tools/jeonwolse-conversion/", label: "전월세 전환율 계산기" },
  { href: "/tools/apt-cheonyak-gajum-calculator/", label: "아파트 청약 가점 계산기" },
  { href: "/reports/seoul-apartment-price-2026/", label: "서울 구별 아파트 실거래가" },
];

/** 2026-12-17 주거정책심의위원회에서 해제 없이 유지. 동탄·기흥·구리는 2026-07-01 추가 */
export const REAT_ADJUSTED_AREAS =
  "서울 25개 구 전체, 과천, 광명, 의왕, 하남, 성남 분당·수정·중원, 수원 영통·장안·팔달, 안양 동안, 용인 수지·기흥, 화성 동탄, 구리입니다. 지정과 해제가 바뀔 수 있으니 계약 전에 다시 확인하세요.";

export const REAT_SOURCE_LINKS = [
  { href: "https://www.law.go.kr/법령/지방세특례제한법/제36조의3", label: "지방세특례제한법 제36조의3 생애최초 감면 (국가법령정보센터)" },
  { href: "https://likms.assembly.go.kr/bill/billDetail.do?billId=PRC_F0035E23BF18473F9449394C391EAD", label: "2027년 시행 지방세특례제한법 개정안 (국회 의안정보시스템)" },
  { href: "https://www.law.go.kr/lsLawLinkInfo.do?chrClsCd=010202&lsJoLnkSeq=1000225625", label: "국가법령정보센터 지방세법 제11조" },
  { href: "https://www.easylaw.go.kr/CSP/CnpClsMain.laf?ccfNo=2&cciNo=2&cnpClsNo=4&csmSeq=666&menuType=cnpcls&popMenu=ov", label: "찾기쉬운 생활법령정보 취득세 안내" },
  { href: "https://www.wetax.go.kr/", label: "위택스" },
];
