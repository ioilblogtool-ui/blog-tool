export type HighOilTargetType =
  | "basic-livelihood-recipient"
  | "near-poverty-class"
  | "single-parent-family"
  | "income-70";

export type HighOilResidenceArea = "capital" | "nonCapital" | "depopPreferred" | "depopSpecial";

export interface HighOilPreset {
  id: string;
  label: string;
  description: string;
  targetType: HighOilTargetType;
  eligiblePeople: number;
  residenceArea: HighOilResidenceArea;
}

export const HIGH_OIL_META = {
  slug: "high-oil-support-payment-calculator",
  title: "고유가 피해지원금 계산기",
  description:
    "2026년 고유가 피해지원금이 대상 유형과 거주 지역별로 얼마였는지 확인합니다. 신청은 7월 3일, 사용은 8월 31일에 끝났습니다.",
  updatedAt: "2026.12.26",
};

export const HIGH_OIL_SUPPORT_2026 = {
  year: 2026,
  firstRoundStart: "2026-04-27",
  secondRoundStart: "2026-05-18",
  secondRoundEnd: "2026-07-03",
  useBy: "2026-08-31",
  baseAmounts: {
    "basic-livelihood-recipient": 550000,
    "near-poverty-class": 450000,
    "single-parent-family": 450000,
  } satisfies Record<Exclude<HighOilTargetType, "income-70">, number>,
  // 소득 하위 70%(2차)
  generalAmounts: { capital: 100000, nonCapital: 150000, depopPreferred: 200000, depopSpecial: 250000 } satisfies Record<HighOilResidenceArea, number>,
  regionalExtraAmount: 50000,
  maxPeople: 20,
  sources: [
    {
      label: "대한민국 정책브리핑 대상·지역별 지급액(2026.4.13)",
      url: "https://korea.kr/news/policyNewsView.do?newsId=148962546",
    },
    {
      label: "대한민국 정책브리핑 고유가 피해지원금 지급 개시",
      url: "https://www.korea.kr/news/policyFocusView.do?newsId=148963458&pWise=main&pWiseMain=F2&pkgId=49500834",
    },
    {
      label: "대한민국 정책브리핑 고유가 피해지원금 지급계획",
      url: "https://www.korea.kr/news/policyFocusView.do?newsId=148962496&pkgId=49500834",
    },
  ],
};

export const HIGH_OIL_TARGET_OPTIONS = [
  {
    value: "basic-livelihood-recipient",
    label: "기초생활수급자",
    amountLabel: "1인 55만~60만 원",
    description: "생계·의료·주거·교육급여 수급자 기준으로 계산합니다.",
  },
  {
    value: "near-poverty-class",
    label: "차상위계층",
    amountLabel: "1인 45만~50만 원",
    description: "차상위 확인서 등 지자체 인정 기준을 확인해야 합니다.",
  },
  {
    value: "single-parent-family",
    label: "한부모가족",
    amountLabel: "1인 45만~50만 원",
    description: "한부모가족 증명 또는 지자체 확인 기준으로 계산합니다.",
  },
  {
    value: "income-70",
    label: "소득 하위 70%",
    amountLabel: "1인 10만~25만 원",
    description: "2차 대상입니다. 수도권 10만, 비수도권 15만, 인구감소지역 20만~25만 원이었습니다.",
  },
] satisfies Array<{
  value: HighOilTargetType;
  label: string;
  amountLabel: string;
  description: string;
}>;

export const HIGH_OIL_PRESETS: HighOilPreset[] = [
  {
    id: "basic-single",
    label: "기초수급 1인",
    description: "가장 기본적인 1인 수급자 계산",
    targetType: "basic-livelihood-recipient",
    eligiblePeople: 1,
    residenceArea: "capital",
  },
  {
    id: "near-poverty-two",
    label: "차상위 2인",
    description: "2인 가구 차상위계층 계산",
    targetType: "near-poverty-class",
    eligiblePeople: 2,
    residenceArea: "capital",
  },
  {
    id: "regional-four",
    label: "비수도권 4인",
    description: "비수도권은 1인 5만 원 더 지급",
    targetType: "basic-livelihood-recipient",
    eligiblePeople: 4,
    residenceArea: "nonCapital",
  },
];

export const HIGH_OIL_CHECKLIST = [
  "신청은 2026년 7월 3일 오후 6시에 끝났고, 이의신청은 7월 17일까지 받았습니다.",
  "지급받은 금액은 2026년 8월 31일까지 쓸 수 있었고, 남은 금액은 환불 없이 소멸됐습니다.",
  "이미 받은 지원금의 사용 내역은 카드사나 지역사랑상품권 앱에서 확인할 수 있습니다.",
  "비슷한 지원이 다시 나오면 정부24와 주민센터 안내에서 대상과 신청 기간을 먼저 확인하세요.",
];

export const HIGH_OIL_FAQ = [
  {
    question: "고유가 피해지원금을 지금도 신청할 수 있나요?",
    answer:
      "아니요. 2차 신청이 2026년 7월 3일에 끝났고 이의신청도 7월 17일에 마감됐습니다. 받은 지원금은 8월 31일까지 써야 했고 남은 금액은 소멸됐습니다.",
  },
  {
    question: "고유가 피해지원금은 누구에게 얼마나 지급됐나요?",
    answer:
      "기초생활수급자는 1인 55만 원, 차상위계층과 한부모가족은 45만 원이었고 수도권 밖에 살면 5만 원을 더 받았습니다. 그 밖의 소득 하위 70%는 수도권 10만 원, 비수도권 15만 원, 인구감소 우대지역 20만 원, 특별지역 25만 원이었습니다.",
  },
  {
    question: "비수도권이면 모두 5만 원이 추가됐나요?",
    answer:
      "기초생활수급자·차상위계층·한부모가족은 그렇습니다. 인구감소지역인지와 관계없이 수도권 밖이면 1인 60만 원 또는 50만 원이었습니다.",
  },
  {
    question: "1차에 받은 사람도 2차에 신청할 수 있었나요?",
    answer:
      "아니요. 1차에 받은 기초생활수급자·차상위·한부모 가구는 2차에 다시 신청할 수 없었습니다. 1차에 신청하지 못한 경우만 2차 기간에 신청할 수 있었습니다.",
  },
  {
    question: "앞으로 다시 지급되나요?",
    answer:
      "한시 지원금이라 다시 지급된다는 발표는 확인하지 못했습니다. 새 지원이 나오면 정부24와 주민센터 안내를 확인하세요.",
  },
];

export const HIGH_OIL_RELATED_LINKS = [
  {
    title: "복지급여 자격 체크 계산기",
    description: "소득·가구 기준으로 받을 수 있는 복지급여를 함께 점검합니다.",
    href: "/tools/welfare-benefit-eligibility/",
  },
  {
    title: "청년미래적금 2026 출시판",
    description: "6월 출시 기준의 청년 자산형성 상품을 비교합니다.",
    href: "/reports/youth-future-savings-2026/",
  },
  {
    title: "청년미래적금 만기 계산기",
    description: "월 납입액과 정부기여금에 따른 예상 만기액을 계산합니다.",
    href: "/tools/youth-savings-maturity-calculator/",
  },
];

export const HIGH_OIL_SEO_CONTENT = {
  introTitle: "2026년 고유가 피해지원금, 대상별로 얼마였나",
  intro: [
    "고유가 피해지원금은 2026년 상반기에 기름값과 난방비 부담을 덜기 위해 지급한 한시 지원금입니다. 신청은 2026년 7월 3일, 사용은 8월 31일에 끝났습니다. 이 페이지는 내가 대상이었는지, 얼마를 받을 수 있었는지 확인하는 용도로 남겨 둔 기록입니다.",
    "지급은 두 차례였습니다. 1차(4월 27일~5월 8일)는 기초생활수급자와 차상위계층, 한부모가족이 대상이었고, 2차(5월 18일~7월 3일)는 소득 하위 70%와 1차에 신청하지 못한 가구가 대상이었습니다.",
    "기초생활수급자는 1인 55만 원, 차상위계층과 한부모가족은 45만 원이었고 수도권 밖에 살면 5만 원을 더 받았습니다. 소득 하위 70%는 수도권 10만 원, 비수도권 15만 원, 인구감소 우대지역 20만 원, 특별지역 25만 원이었습니다.",
    "금액은 가구가 아니라 1인당 기준입니다. 대상 인원에는 실제로 자격이 있는 가구원만 넣어야 하고, 1차와 2차를 겹쳐 받을 수는 없었습니다. 그래서 가구원마다 대상 유형이 다르면 유형별로 나눠 계산해 더해야 합니다.",
    "지금 생활비 지원이 필요하다면 생계급여·주거급여·에너지바우처처럼 계속 신청할 수 있는 제도를 먼저 확인하는 것이 좋습니다. 소득과 가구원 수로 받을 가능성을 살펴보려면 복지급여 자격 체크 계산기를 이용해 보세요.",
  ],
  inputPoints: [
    "대상 유형: 기초생활수급자, 차상위계층, 한부모가족, 소득 하위 70% 중 하나",
    "대상 인원: 자격이 있는 가구원 수",
    "거주 지역: 수도권, 비수도권, 인구감소 우대·특별지역",
  ],
  criteria: [
    {
      title: "기본 지원액",
      body: "기초생활수급자 1인 55만 원, 차상위계층과 한부모가족 45만 원, 소득 하위 70% 10만~25만 원입니다.",
    },
    {
      title: "지역 추가 지원",
      body: "기초생활수급자·차상위·한부모는 수도권 밖이면 1인 5만 원을 더합니다.",
    },
    {
      title: "신청 종료",
      body: "신청은 2026년 7월 3일, 사용은 8월 31일에 끝났습니다.",
    },
  ],
};
