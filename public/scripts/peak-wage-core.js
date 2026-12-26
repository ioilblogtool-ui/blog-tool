// 임금피크제 DB 유지·DC 전환 비교 계산식 (DOM 없음). 금액은 만원.
const MIN_RETURN = -20;
const MAX_RETURN = 15;

function project(input) {
  const currentSalary = Math.max(input.currentSalaryManwon, 0);
  const yearsAfterPeak = Math.max(input.yearsAfterPeak, 0);
  const cutRate = Math.min(Math.max(input.salaryCutRate, 0), 80);
  const dcReturn = Math.max(input.dcReturnRate, MIN_RETURN) / 100;

  const serviceAtSwitch = Math.max(input.currentServiceYears, 0) + Math.max(input.yearsUntilPeak, 0);
  const totalServiceYears = serviceAtSwitch + yearsAfterPeak;
  const postPeakSalaryManwon = currentSalary * (1 - cutRate / 100);
  const dbKeepManwon = (postPeakSalaryManwon / 12) * totalServiceYears;
  const dbNoCutBasisManwon = (currentSalary / 12) * totalServiceYears;
  const transferPrincipalManwon = (currentSalary / 12) * serviceAtSwitch;

  let dcFutureContributionManwon = 0;
  for (let year = 1; year <= yearsAfterPeak; year += 1) {
    dcFutureContributionManwon += (postPeakSalaryManwon / 12) * Math.pow(1 + dcReturn, yearsAfterPeak - year);
  }
  const switchToDcManwon = transferPrincipalManwon * Math.pow(1 + dcReturn, yearsAfterPeak) + dcFutureContributionManwon;
  return {
    serviceAtSwitch,
    totalServiceYears,
    postPeakSalaryManwon,
    dbKeepManwon,
    dbNoCutBasisManwon,
    dbImpactManwon: Math.max(dbNoCutBasisManwon - dbKeepManwon, 0),
    transferPrincipalManwon,
    dcFutureContributionManwon,
    switchToDcManwon,
    diffManwon: switchToDcManwon - dbKeepManwon,
  };
}

/**
 * DC 전환액이 DB 유지액과 같아지는 연 수익률(%). 임금이 깎이면 0% 운용도 DC가 앞서므로 대개 음수다.
 * 피크 뒤 근무기간이 없으면 수익률이 결과에 영향을 주지 않아 null.
 */
export function findBreakEvenReturn(input) {
  if (!(input.yearsAfterPeak > 0) || !(input.currentSalaryManwon > 0)) return null;
  const diff = (dcReturnRate) => project({ ...input, dcReturnRate }).diffManwon;
  if (diff(MIN_RETURN) >= 0) return MIN_RETURN;
  if (diff(MAX_RETURN) < 0) return MAX_RETURN;
  let low = MIN_RETURN;
  let high = MAX_RETURN;
  for (let i = 0; i < 50; i += 1) {
    const mid = (low + high) / 2;
    if (diff(mid) >= 0) high = mid;
    else low = mid;
  }
  return high;
}

export function breakEvenLabel(rate) {
  if (rate === null) return "해당 없음";
  if (rate <= MIN_RETURN) return "-20% 이하";
  if (rate >= MAX_RETURN) return "15% 초과";
  return `${(Math.abs(rate) < 0.05 ? 0 : rate).toFixed(1)}%`;
}

export function calculatePeakWage(input) {
  const result = project(input);
  const diffPct = result.dbKeepManwon > 0 ? (result.diffManwon / result.dbKeepManwon) * 100 : 0;
  return {
    ...result,
    diffPct,
    breakEvenReturnRate: findBreakEvenReturn(input),
    verdict: Math.abs(diffPct) < 3 ? "similar" : result.diffManwon > 0 ? "switch" : "keep",
  };
}
