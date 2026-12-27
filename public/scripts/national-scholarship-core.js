// 국가장학금 계산식 (DOM 없음). 경곗값·금액: 한국장학재단 2027년 학자금 지원구간 안내(tuition04_09_07, tuition04_09_01)
const FULL = Infinity; // 등록금 전액
// 2027년 1학기부터 10개 구간이 가~마 5개로 통합. cap: 월 소득인정액 상한, before: 2026년 구간
export const BRACKETS = [
  { name: "가", cap: 4_850_920, ratio: "70%", before: "1~3구간", NONE: 6_000_000, SECOND: 6_100_000, THIRD_OR_MORE: FULL },
  { name: "나", cap: 9_008_851, ratio: "130%", before: "4~6구간", NONE: 4_400_000, SECOND: 5_050_000, THIRD_OR_MORE: FULL },
  { name: "다", cap: 13_859_770, ratio: "200%", before: "7~8구간", NONE: 3_600_000, SECOND: 4_650_000, THIRD_OR_MORE: FULL },
  { name: "라", cap: 20_789_655, ratio: "300%", before: "9구간", NONE: 1_000_000, SECOND: 1_350_000, THIRD_OR_MORE: 2_000_000 },
  { name: "마", cap: Infinity, ratio: "300% 초과", before: "10구간", NONE: 0, SECOND: 0, THIRD_OR_MORE: 0 },
];

export function calcNationalScholarship({ householdMonthlyIncome, multiChildStatus, annualTuition }) {
  const row = BRACKETS.find((item) => householdMonthlyIncome <= item.cap);
  const annualAmount = Math.min(row[multiChildStatus] ?? row.NONE, annualTuition);
  const tuitionCoverageRatio = annualTuition > 0 ? Math.round((annualAmount / annualTuition) * 100) : 0;
  return { bracket: row.name, annualAmount, tuitionCoverageRatio };
}
