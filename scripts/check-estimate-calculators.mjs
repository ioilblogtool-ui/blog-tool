// 추정형 계산기 가운데 결과가 크게 틀렸던 16개의 검사.
//   npm run build && node scripts/check-estimate-calculators.mjs
import { readFileSync } from "node:fs";
import { GROWTH_LMS, bandForMonth, growthCategory, growthPercentile, growthPoint } from "../public/scripts/baby-growth-core.js";
import { annualCarTax, carTaxTotal, comparePurchase, evAcquisitionTax, evSubsidyCap, evSubsidyRate, evVsIceCost, evVsIceYears, iceAcquisitionTax, lastingBreakEven } from "../public/scripts/vehicle-cost-core.js";
import { comparePetInsurance } from "../public/scripts/pet-insurance-core.js";
import { calcTripCost } from "../public/scripts/hometown-trip-core.js";
import { playerBonus } from "../public/scripts/worldcup-bonus-core.js";

const errors = [];
const eq = (name, actual, expected, gap = 0.5) => {
  if (!(Math.abs(actual - expected) <= gap)) errors.push(`${name}: ${actual} (기대 ${expected})`);
};
const same = (name, actual, expected) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) errors.push(`${name}: ${JSON.stringify(actual)} (기대 ${JSON.stringify(expected)})`);
};
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const page = (slug) => read(`dist/tools/${slug}/index.html`);
const config = (slug, id) => {
  const html = page(slug);
  const text = html.slice(html.indexOf(`id="${id}"`)).match(/>([\s\S]*?)<\/script>/)[1];
  return JSON.parse(text);
};

// 아기 성장: WHO 표의 중앙값과 97.7백분위
for (const [sex, metric, month, p50] of [["male", "head", 12, 46.0661], ["female", "head", 24, 47.1822], ["male", "weight", 6, 7.934], ["female", "height", 12, 74.015]]) {
  eq(`${sex} ${metric} ${month}개월 중앙값`, growthPoint(sex, metric, month).p50, p50, 0.06);
  eq(`${sex} ${metric} ${month}개월 백분위`, growthPercentile(sex, metric, month, p50), 50, 0.6);
}
eq("남아 6개월 97.7백분위", growthPercentile("male", "weight", 6, 9.848832), 97.7, 0.1);
for (const sex of ["male", "female"]) for (const table of Object.values(GROWTH_LMS[sex])) eq("월령 수", table.length, 25, 0);
same("6개월 3kg", growthCategory(growthPercentile("male", "weight", 6, 3)), "상담 권장 구간");
const growth = config("baby-growth-percentile-calculator", "babyGrowthConfig");
same("1.5개월 수유", bandForMonth(growth.FEEDING_GUIDES, 1.5).label, "0~1개월");
same("6.5개월 접종", bandForMonth(growth.VACCINATION_GUIDES, 6.5).label, "6~11개월");
same("1개월 접종", bandForMonth(growth.VACCINATION_GUIDES, 1.2).currentVaccines, ["B형간염 2차"]);
for (const key of ["FEEDING_GUIDES", "DEVELOPMENT_GUIDES", "VACCINATION_GUIDES"]) {
  for (let month = 0; month <= 24; month += 1) if (!growth[key].some((band) => month >= band.monthStart && month <= band.monthEnd)) errors.push(`${key}: ${month}개월 안내가 없음`);
}

// 자동차 세금·보조금
eq("2,500cc 자동차세", annualCarTax(2500), 650_000);
eq("998cc 자동차세", annualCarTax(998), 103_792);
eq("12년째 50% 경감", annualCarTax(2000, 12), 260_000);
eq("3년 합계", carTaxTotal(2000, 3), 520_000 * 2.95);
same("보조금 비율", [52_990_000, 53_000_000, 85_000_000].map(evSubsidyRate), [1, 0.5, 0]);
eq("전기차 취득세 (2027년 감면 90만원)", evAcquisitionTax(55_000_000), 2_950_000);
eq("감면이 세금보다 크면 0원", evAcquisitionTax(12_000_000), 0);
eq("경차 취득세 4%", iceAcquisitionTax(19_000_000, 998), 10_000);
eq("1,000cc 부터 7%", iceAcquisitionTax(19_000_000, 1000), 1_330_000);
same("재역전되면 그 뒤를 본다", lastingBreakEven([5, 3, 9], [4, 4, 4]), null);
same("끝까지 앞서는 해", lastingBreakEven([5, 3, 3], [4, 4, 4]), 2);
same("보조금 상한", [5290, 5300, 8500].map(evSubsidyCap), [{ national: 580, local: 174 }, { national: 290, local: 87 }, { national: 0, local: 0 }]);
const evc = config("ev-vs-ice-cost-calculator", "evcConfig").defaults;
const ten = evVsIceCost({ ...evc, fuelPrice: 1850 }, 10);
eq("전기차 1년 충전비", ten.annualFuel.ev, 77.725, 0.001); // 2,500kWh × (295×0.7 + 348×0.3)
eq("전기차 10년", ten.ev.total, 5123 + 295 + 130 + 777.25 + 550 + 1000, 0.01);
eq("내연기관 10년", ten.ice.total, 4500 + 315 + 533 + 2134.62 + 1000 + 850, 0.01);
eq("배터리는 10년차부터", evVsIceCost({ ...evc, battery: 500 }, 10).ev.total - evVsIceCost(evc, 10).ev.total, 500, 0.001);
eq("9년차에는 배터리 없음", evVsIceCost({ ...evc, battery: 500 }, 9).ev.battery, 0, 0);
same("연비가 0이어도 숫자", Number.isFinite(evVsIceCost({ ...evc, evEff: 0, iceEff: 0 }, 5).saving), true);
same("그래프 15년", evVsIceYears(evc, 15).rows.length, 15);
const redirects = read("public/_redirects");
for (const end of ["/", ""]) if (!redirects.includes(`/tools/ev-vs-ice-10year-cost${end}  /tools/ev-vs-ice-cost-calculator/#years  301`)) errors.push(`10년 비교 주소 이동 없음: ${end}`);
if (!page("ev-vs-ice-cost-calculator").includes('id="years"')) errors.push("기간별 비교 항목이 없음");

// 리스·할부·현금
const buy = { carPrice: 3500, holdYears: 5, buyerType: "employee", residualPct: 40, leaseDepositPct: 20, leaseMonthly: 60, instDownPct: 20, instTerm: 60, instRate: 5.5, cashOppRate: 0 };
eq("리스는 낸 리스료만 비용", comparePurchase(buy).lease.total, 3600);
eq("현금은 차값에서 중고차 값을 뺀 금액", comparePurchase(buy).cash.total, 2100);
eq("할부 이자", comparePurchase(buy).inst.interest, 409, 1);
eq("사업자 현금 절세는 줄어든 차값 × 25%", comparePurchase({ ...buy, buyerType: "business" }).cash.taxSaving, 525);
eq("10년을 타도 차값보다 더 상각하지 않음", comparePurchase({ ...buy, buyerType: "business", holdYears: 10 }).cash.taxSaving, 525);
eq("리스 절세 한도", comparePurchase({ ...buy, buyerType: "business", leaseMonthly: 200 }).lease.taxSaving, (800 + 168) * 5 * 0.25);

// 펫보험
const pet = { monthlyPremium: 30_000, coverageLimit: 2_000_000, coverageRate: 0.8, annualRoutine: 300_000, annualTreatment: 0, emergencyProb: 0.1, emergencyCost: 5_000_000, analysisYears: 10 };
eq("한도는 사고 금액에 적용", pet.monthlyPremium * 12 * 10 + comparePetInsurance(pet).saving, 1_600_000);
eq("수술 1회", comparePetInsurance(pet, 1).saving, 1_600_000 - 3_600_000);

// 귀성길
const htc = config("hometown-trip-cost-calculator", "htc-data");
const trip = calcTripCost(htc.routes[0], { ...htc.defaultInput, trafficScenario: "normal" }, htc.trafficScenarios);
eq("KTX 2명 왕복 운임", trip.ktx.fareCost, 217_600);
eq("KTX 문전 편도", trip.ktx.totalDurationMin, 200);
same("평시 가장 빠른 수단", trip.fastestLabel, "KTX");
eq("일반고속 어린이 50%", calcTripCost(htc.routes[0], { ...htc.defaultInput, adultCount: 1, childCount: 2 }, htc.trafficScenarios).bus.fareCost, htc.routes[0].busGeneralFareOneWay * 4);

// 월드컵 포상금
const rule = config("worldcup-prize-money-calculator", "wpmConfig").kfaRule;
eq("조별리그 1승 2패", playerBonus({ stage: "GROUP_OUT", wins: 1, draws: 0 }, rule).total, 8000, 0);
eq("3승 16강", playerBonus({ stage: "ROUND16", wins: 3, draws: 0 }, rule).total, 39_000, 0);

// 산후도우미 공개표
const pnc = config("postnatal-care-cost", "postnatalCareConfig").POSTNATAL_CARE_RATES_2026;
eq("산후도우미 표 칸 수", pnc.length, 63, 0);
const rate = (match) => pnc.find((row) => Object.entries(match).every(([key, value]) => row[key] === value));
eq("둘째 표준 본인부담", rate({ birthType: "single", childOrder: "second", incomeType: "tonghap", servicePeriod: "standard" }).userPayment, 671_000);
eq("쌍태아 1명 표준 지원", rate({ birthType: "twin", staff: "base", incomeType: "tonghap", servicePeriod: "standard" }).governmentSubsidy, 2_050_000);
eq("삼태아 2명 표준 일수", rate({ birthType: "triplet_plus", staff: "base", incomeType: "tonghap", servicePeriod: "standard" }).serviceDays, 25, 0);

// 어린이집·시터·유치원
const dvb = config("daycare-vs-babysitter-cost-2026", "dvbConfig");
same("집에서 돌볼 때 현금", dvb.homeCareAllowance, { age0: 1_000_000, age1: 500_000, age2: 100_000, age3to5: 100_000 });
eq("0세 어린이집 차액", dvb.daycareCash.age0, 416_000);
if (/Number\(event\.target\.value\) \|\| 3/.test(read("public/scripts/daycare-vs-kindergarten-cost.js"))) errors.push("어린이집 vs 유치원: 만 0세가 만 3세로 바뀜");

// 치과: 단위는 만원
const scaling = config("dental-treatment-cost-calculator", "dtcConfig").treatments.find((item) => item.id === "scaling").options[0];
if (scaling.high > 3) errors.push(`치과: 보험 스케일링이 ${scaling.high}만원`);

// 초기화·링크 복사 버튼 id 를 스크립트가 찾는지
for (const [slug, file] of [["dental-treatment-cost-calculator", "dental-treatment-cost-calculator"]]) {
  const script = read(`public/scripts/${file}.js`);
  for (const [, id] of page(slug).matchAll(/<button id="([^"]+)" class="button button--(?:secondary button--icon-reset|ghost button--icon-link)"/g)) if (!script.includes(id)) errors.push(`${slug}: 버튼 ${id} 가 연결되지 않음`);
}

// 공유 링크에 담는 입력칸이 화면에 있는지
for (const slug of ["ai-tutoring-vs-academy-cost", "daycare-vs-kindergarten-cost", "delivery-vs-cooking-cost"]) {
  const map = read(`public/scripts/${slug}.js`).match(/shareInputs\(\{([^}]*)\}\)/)?.[1] ?? "";
  const ids = [...map.matchAll(/: "([^"]+)"/g)].map((m) => m[1]);
  if (!ids.length) errors.push(`${slug}: 공유 링크 연결이 없음`);
  const html = page(slug);
  for (const id of ids) if (!html.includes(`id="${id}"`) && !html.includes(`name="${id}"`)) errors.push(`${slug}: 입력칸 ${id} 가 화면에 없음`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
