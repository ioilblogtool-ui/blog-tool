// 나이별 월 지원금 (원). 출산지원금 계산기의 나이별 표와 어린이집·베이비시터 비용 비교가 함께 쓴다.

export const BGS_PARENTAL_BENEFIT: Record<string, number> = { age0: 1_000_000, age1: 500_000 };

// 2026년도 보육사업안내 297쪽 (법제처 찾기쉬운 생활법령). 2027년 반별 단가는 고시 전이다.
export const BGS_DAYCARE_SUBSIDY: Record<string, number> = {
  age0: 584_000,
  age1: 515_000,
  age2: 426_000,
  age3to5: 280_000,
};

// 24개월부터 취학 전까지
export const BGS_HOME_CARE_ALLOWANCE: Record<string, number> = { age2: 100_000, age3to5: 100_000 };

/** 수도권 금액 */
export const BGS_CHILD_ALLOWANCE = 100_000;

export const BGS_AGES = [
  { id: "age0", label: "0세 (0~11개월)" },
  { id: "age1", label: "1세 (12~23개월)" },
  { id: "age2", label: "2세" },
  { id: "age3to5", label: "3~5세" },
  { id: "age6to9", label: "6~9세" },
];

/** 2026년까지 태어난 아이 한 명의 월 지원금. voucher 는 어린이집·유치원으로 바로 나간다. */
export function monthlySupport(age: string, care: "home" | "daycare") {
  const parental = BGS_PARENTAL_BENEFIT[age] ?? 0;
  if (care === "home") return { cash: parental + (BGS_HOME_CARE_ALLOWANCE[age] ?? 0) + BGS_CHILD_ALLOWANCE, voucher: 0 };
  const voucher = BGS_DAYCARE_SUBSIDY[age] ?? 0;
  return { cash: Math.max(0, parental - voucher) + BGS_CHILD_ALLOWANCE, voucher };
}
