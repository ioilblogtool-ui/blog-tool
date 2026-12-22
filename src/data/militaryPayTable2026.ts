// 2026년 군인 봉급표 — 군인 월급 계산기와 군인 봉급 리포트가 함께 쓴다.
// 출처: 인사혁신처 2026년도 군인의 봉급표, 공무원보수규정 별표 13 (확인일 2026-12-22)
import { PAYROLL_2026, salaryNetFromInsurance } from "../../public/scripts/payroll-estimate-2026-core.js";

export const MILITARY_PAY_SOURCE_URL = "https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/";
export const MILITARY_RAISE_2027_SOURCE_URL = "https://www.sidae.com/article/2026120222091230857";

/** 1호봉부터의 월 봉급(원) */
export const NCO_BASE_2026 = {
  하사: [2133000, 2154300, 2175600, 2196900, 2218200, 2249100, 2280000, 2310900, 2341800, 2372700],
  중사: [2181500, 2252000, 2322500, 2393000, 2463500, 2534000, 2604500, 2706900, 2809300, 2911700, 3014100, 3116500, 3218900, 3321300, 3423700, 3526100, 3628500, 3730900, 3833300, 3935700, 4038100, 4140500],
  상사: [2468000, 2577500, 2687000, 2796500, 2906000, 3015500, 3125000, 3234500, 3344000, 3453500, 3563000, 3672500, 3782000, 3891500, 4001000, 4110500, 4220000, 4329500, 4439000],
  원사: [3568100, 3682100, 3796100, 3910100, 4024100, 4138100, 4252100, 4366100, 4480100, 4594100, 4708100, 4822100, 4936100, 5050100, 5164100],
} as const;

export const OFFICER_BASE_2026 = {
  준위: [2544300, 2665400, 2786500, 2907600, 3028700, 3149800, 3270900, 3392000, 3513100, 3634200, 3755300, 3876400, 3997500, 4118600, 4239700, 4360800, 4481900, 4603000, 4724100, 4845200, 4966300, 5087400, 5208500, 5329600, 5450700, 5571800, 5692900],
  소위: [2150400, 2240400, 2330400],
  중위: [2306700, 2385000, 2463300, 2541600, 2619900, 2741300, 2862700],
  대위: [2805000, 2922900, 3040800, 3185400, 3330000, 3474600, 3619200, 3763800, 3908400, 4053000, 4197600, 4342200],
  소령: [3382700, 3536000, 3689300, 3842600, 3995900, 4149200, 4302500, 4455800, 4609100, 4762400, 4915700, 5069000, 5222300, 5375600],
  중령: [4105800, 4262800, 4419800, 4576800, 4733800, 4890800, 5047800, 5204800, 5361800, 5518800, 5675800, 5832800, 5989800, 6146800, 6303800],
  대령: [4671200, 4828300, 4985400, 5142500, 5299600, 5456700, 5613800, 5770900, 5928000, 6085100, 6242200, 6399300, 6556400, 6713500, 6870600],
  준장: [5753700, 5903200, 6052700, 6202200, 6351700, 6501200, 6650700, 6800200, 6949700, 7099200, 7248700, 7398200, 7547700],
  소장: [6099000, 6249900, 6400800, 6551700, 6702600, 6853500, 7004400, 7155300, 7306200, 7457100, 7608000, 7758900, 7909800],
} as const;

/** 호봉이 없는 계급 (봉급표 비고 1호) */
export const GENERAL_BASE_2026 = { 중장: 9447300, 대장: 9618800 } as const;

/** 병 봉급 (봉급표 비고 6호). minMonths는 다음 계급까지의 진급 최저복무기간(군인사법 시행규칙 제32조) */
export const SOLDIER_BASE_2026 = [
  { rank: "이병", monthlyBase: 750000, minMonths: 2 },
  { rank: "일병", monthlyBase: 900000, minMonths: 6 },
  { rank: "상병", monthlyBase: 1200000, minMonths: 6 },
  { rank: "병장", monthlyBase: 1500000, minMonths: 0 },
] as const;

const MILITARY_PENSION_RATE = 0.07; // 군인연금 기여금 (군인연금법 제42조)
const floor10 = (value: number) => Math.floor(Math.round(value) / 10) * 10;

/** 하사 이상이 봉급만 받는다고 볼 때의 월 세후 추정. 본인 1인, 건강보험료 경감 미적용 */
export function militaryMonthlyNet(base: number) {
  const pension = floor10(base * MILITARY_PENSION_RATE);
  const health = floor10(base * PAYROLL_2026.healthRate);
  const longTermCare = floor10(health * PAYROLL_2026.longTermCareOnHealth);
  return salaryNetFromInsurance(base, base, { pension, health, longTermCare, employment: 0 });
}

/** 최저복무기간대로 진급할 때 전역까지 받는 봉급 합계(추정) */
export function soldierServiceTotal(months: number) {
  let left = months;
  return SOLDIER_BASE_2026.reduce((total, { monthlyBase, minMonths }) => {
    const served = minMonths ? Math.min(left, minMonths) : left;
    left -= served;
    return total + monthlyBase * served;
  }, 0);
}

export const SOLDIER_SERVICE_TOTALS = [
  { branch: "육군·해병대", months: 18 },
  { branch: "해군", months: 20 },
  { branch: "공군", months: 21 },
].map((row) => ({ ...row, sergeantMonths: row.months - 14, total: soldierServiceTotal(row.months) }));
