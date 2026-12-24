// 청약 가점 계산 (DOM 없음). 계산기 화면과 페이지 빌드가 함께 쓴다.
// 근거: 주택공급에 관한 규칙 별표 1 (2026-11-24 시행본)

export const MAX_HOMELESS = 32;
export const MAX_DEPENDENTS = 35;
export const MAX_SUBSCRIPTION = 17;

/** 무주택기간 점수. 만 30세 미만 미혼은 기간을 세는 날이 아직 오지 않아 0점이다. */
export function homelessScore(years, under30Single = false) {
  if (under30Single) return 0;
  return Math.min(MAX_HOMELESS, 2 + Math.floor(Math.max(0, years)) * 2);
}

/** 부양가족 점수(본인 제외 인원) */
export function dependentsScore(count) {
  return Math.min(MAX_DEPENDENTS, 5 + Math.floor(Math.max(0, count)) * 5);
}

/** 본인 청약통장 점수(가입 개월 수) */
export function subscriptionScore(months) {
  if (months < 6) return 1;
  if (months < 12) return 2;
  return Math.min(MAX_SUBSCRIPTION, Math.floor(months / 12) + 2);
}

/** 배우자 통장 점수. 가입기간의 50%로 점수표를 적용하고 3점까지만 더한다. */
export const SPOUSE_OPTIONS = [
  { points: 0, label: "없음 (미혼 포함)" },
  { points: 1, label: "1년 미만 (+1점)" },
  { points: 2, label: "1년 이상 2년 미만 (+2점)" },
  { points: 3, label: "2년 이상 (+3점)" },
];

export function calcGajum({ homelessYears, under30Single = false, dependentsCount, subscriptionYears, subscriptionMonths = 0, spousePoints = 0 }) {
  const homeless = homelessScore(homelessYears, under30Single);
  const dependents = dependentsScore(dependentsCount);
  const ownSubscription = subscriptionScore(subscriptionYears * 12 + subscriptionMonths);
  const subscription = Math.min(MAX_SUBSCRIPTION, ownSubscription + spousePoints);
  return { homeless, dependents, ownSubscription, subscription, total: homeless + dependents + subscription };
}
