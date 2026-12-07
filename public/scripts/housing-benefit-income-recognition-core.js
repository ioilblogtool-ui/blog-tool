export function defaultYear(date = new Date()) {
  return new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', year: 'numeric' }).format(date) >= '2027' ? '2027' : '2026';
}

export function restoreYear(params, fallback) {
  const year = params.get('year');
  if (year === '2026' || year === '2027') return year;
  return params.has('hh') ? '2026' : fallback;
}

export function standardRentFor(table, zone, size) {
  const rents = table[zone];
  if (size <= 6) return rents[size];
  const steps = Math.floor((size - 6) / 2);
  return rents[6] + steps * (rents[6] / 10);
}

export function rentBenefit({ monthlyRent, deposit, standardRent, income, livelihood, eligible }) {
  const actualRent = monthlyRent + deposit * 0.04 / 12;
  const effectiveRent = Math.min(actualRent, standardRent);
  const selfBurden = Math.max(income - livelihood, 0) * 0.3;
  const calculated = Math.ceil((effectiveRent - selfBurden) / 10) * 10;
  const estimatedBenefit = !eligible || actualRent === 0 ? 0
    : actualRent > standardRent * 5 ? 10000 : Math.max(calculated, 10000);
  return { actualRent, effectiveRent, selfBurden, estimatedBenefit, overStandard: actualRent > standardRent };
}

export function repairRatio(income, { livelihood, medical, housing }) {
  if (income <= livelihood) return 1;
  if (income <= medical) return 0.9;
  return income <= housing ? 0.8 : 0;
}
