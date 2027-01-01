// 가족돌봄수당 판정과 금액 계산식 (DOM 없음). 달은 연도×12 + 월 − 1 로 바꿔 센다.

export const toMonth = (year, month) => year * 12 + month - 1;
const parseMonth = (text) => toMonth(...text.split("-").map(Number));
export const isMonth = (month) => Number.isInteger(month) && month >= 1 && month <= 12;
export const monthLabel = (index) => `${Math.floor(index / 12)}년 ${(index % 12) + 1}월`;

// 경기 2027년 사업: 2026년 12월부터 2027년 11월까지 신청하고, 다음 달부터 2027년 12월까지 돌본다
const GYEONGGI_FIRST_APPLY = toMonth(2026, 12);
const GYEONGGI_LAST_APPLY = toMonth(2027, 11);
const GYEONGGI_LAST_CARE = toMonth(2027, 12);

/**
 * 지역 규칙으로 신청 가능성과 지원금을 낸다.
 * @param input { region, city, birth, apply, childCount, hours, hasCareGap, isDualIncome, fee } birth·apply 는 toMonth 값
 * @param rule { minAge, maxAge, minHours, amounts, maxMonths, careOffset, dualDiscount, cityOpen }
 * @param incomeLimitFor 신청 연도를 받아 건강보험료 기준을 돌려주는 함수
 */
export function familyCareResult(input, rule, incomeLimitFor) {
  const { cityOpen } = rule;
  let apply = input.apply;
  let area = input.region === "etc" ? "check" : "open";
  if (cityOpen) {
    if (apply < GYEONGGI_FIRST_APPLY) area = "past";
    else if (apply > GYEONGGI_LAST_APPLY) area = "future";
    else if (!input.city) area = "choose";
    else if (!cityOpen[input.city]) area = "excluded";
    else {
      const open = parseMonth(cityOpen[input.city]);
      if (open > apply) { area = "later"; apply = open; }
    }
  }

  const care = apply + rule.careOffset;
  const age = care - input.birth;
  const first = Math.max(care, input.birth + rule.minAge);
  const last = cityOpen ? Math.min(input.birth + rule.maxAge, GYEONGGI_LAST_CARE) : input.birth + rule.maxAge;
  const months = Math.min(rule.maxMonths, Math.max(0, last - first + 1));
  const monthly = rule.amounts[Math.min(Math.max(Math.trunc(input.childCount) || 1, 1), 3)];

  const incomeYear = Math.floor(apply / 12);
  const incomeLimit = incomeLimitFor(incomeYear);
  let income = "over";
  if (!(input.fee > 0)) income = "unknown";
  else if (input.fee <= incomeLimit) income = "ok";
  else if (input.isDualIncome && rule.dualDiscount && input.fee * (1 - rule.dualDiscount) <= incomeLimit) income = "discount";

  const ageOk = age >= rule.minAge && age <= rule.maxAge;
  const hoursOk = input.hours >= rule.minHours;
  const blocked = ["past", "future", "excluded"].includes(area);
  let level = "likely";
  if (blocked) level = "blocked";
  else if (!ageOk || !hoursOk || !input.hasCareGap || income === "over") level = "partial";
  else if (income !== "ok" || area === "choose") level = "check";

  return {
    level, area, apply, care, age, ageOk, hoursOk, income, incomeYear, incomeLimit, monthly,
    first, last: first + months - 1, months: blocked ? 0 : months, total: blocked ? 0 : monthly * months,
    noMonthsReason: blocked || months > 0 ? null : age > rule.maxAge ? "old" : "young",
  };
}

/**
 * 경기 2027년 사업에서 가장 빨리 신청할 수 있는 달과 돌봄 기간.
 * @param birth toMonth 값 @param open "2027-02" 같은 접수 시작 달 @param today { year, month, day } 한국 날짜
 */
export function gyeonggiApplyWindow({ birth, open = "2026-12", today, minAge, maxAge }) {
  // 매월 15일에 접수가 끝나므로 16일부터는 다음 달에 신청한다
  const now = toMonth(today.year, today.month) + (today.day > 15 ? 1 : 0);
  const apply = Math.max(GYEONGGI_FIRST_APPLY, parseMonth(open), birth + minAge - 1, now);
  if (now > GYEONGGI_LAST_APPLY) return { reason: "closed" };
  if (birth + minAge - 1 > GYEONGGI_LAST_APPLY) return { reason: "young" };
  if (apply > Math.min(birth + maxAge - 1, GYEONGGI_LAST_APPLY)) return { reason: "old" };
  const last = Math.min(birth + maxAge, GYEONGGI_LAST_CARE);
  return { reason: null, apply, first: apply + 1, last, months: last - apply };
}
