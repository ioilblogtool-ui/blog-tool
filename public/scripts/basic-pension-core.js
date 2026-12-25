// 기초연금 소득인정액 계산식 (DOM 없음). 근거: 기초연금 지급대상자 선정기준액 등 고시 §6
/** 116만원 공제와 30% 추가 공제는 근로소득에만, 부부는 각각 적용한다. 사업·연금소득은 전액 더한다. */
export function evaluateIncome({ earned = [], other = 0, deduction, rate }) {
  return earned.reduce((sum, value) => sum + Math.max(value - deduction, 0) * rate, 0) + other;
}

/** {(일반재산 − 기본재산액) + (금융재산 − 2,000만원) − 부채} × 연 4% ÷ 12 */
export function convertAssets({ general, financial, debt, basicDeduction, financialDeduction, annualRate }) {
  const generalAfter = Math.max(general - basicDeduction, 0);
  const financialAfter = Math.max(financial - financialDeduction, 0);
  const netAsset = Math.max(generalAfter + financialAfter - debt, 0);
  return { generalAfter, financialAfter, netAsset, monthly: (netAsset * annualRate) / 12 };
}

export function judge(recognized, threshold) {
  if (recognized > threshold) return "기준 초과 (수급 어려움)";
  return recognized <= threshold * 0.9 ? "수급 가능성 높음" : "경계 구간 (조사 결과에 따라 달라질 수 있음)";
}
