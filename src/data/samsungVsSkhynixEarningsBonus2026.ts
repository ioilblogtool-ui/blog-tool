import {
  semiconductorForecasts,
  getCompanyForecasts,
  type SemiconductorForecast,
} from "./semiconductorStocksForecast2026_2028";
import {
  rankPresets as samsungRankPresets,
  divisions as samsungDivisions,
  factAnchors as samsungFactAnchors,
  dsBonusRule,
  dsProfitScenarios,
  estimateDsSpecialBonus,
  type RankCode as SamsungRankCode,
  type ScenarioCode as SamsungScenarioCode,
  type DivisionCode as SamsungDivisionCode,
} from "./samsungCompensation";
import {
  rankPresets as hynixRankPresets,
  psMultipliersByYear,
  factAnchors as hynixFactAnchors,
  type RankCode as HynixRankCode,
  type TargetYear,
  type ScenarioCode as HynixScenarioCode,
} from "./skHynixCompensation";

export type CompanySlugSEVB = "samsung-electronics" | "sk-hynix";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RelatedLink {
  href: string;
  label: string;
  description: string;
}

export const SEVB_META = {
  slug: "samsung-vs-skhynix-earnings-bonus-2026",
  title: "삼성전자 vs SK하이닉스 2026~2028 실적·성과급 비교",
  seoTitle: "삼성전자 vs SK하이닉스 성과급 2026 | 실적 늘면 얼마 더 받을까",
  seoDescription:
    "삼성전자·SK하이닉스의 2026~2028년 영업이익 전망과 직급별 성과급 환산을 한 화면에서 비교합니다. 매출은 삼성, 영업이익률은 SK하이닉스가 앞서는데 성과급 체감은 어떻게 다를까요?",
  description:
    "삼성전자와 SK하이닉스의 2026~2028년 실적 전망(기존 반도체 실적 리포트 인용)과 직급별 성과급 환산을 연도·시나리오별로 비교하는 인터랙티브 리포트입니다.",
  updatedAt: "2026-12-21",
  dataNote:
    "매출·영업이익·영업이익률은 'semiconductor-stocks-forecast-2026-2028' 리포트와 같은 자료입니다. 2026년은 2026-12-21 컨센서스, 2027년은 11월 컨센서스, 2028년은 NH투자증권 전망이며 모두 추정입니다. 성과급 비율은 각 회사 성과급 계산기에 쓰인 보도 기준 비율이며, 실적 섹션과는 산출 시점·기준이 다른 별도 자료이므로 서로 곱해 새로운 숫자를 만들지 않습니다.",
};

export function getEarningsCompareRows(): Array<{
  year: 2026 | 2027 | 2028;
  samsung: SemiconductorForecast;
  hynix: SemiconductorForecast;
}> {
  const samsung = getCompanyForecasts("samsung-electronics");
  const hynix = getCompanyForecasts("sk-hynix");
  return [2026, 2027, 2028].map((year) => ({
    year: year as 2026 | 2027 | 2028,
    samsung: samsung.find((f) => f.year === year)!,
    hynix: hynix.find((f) => f.year === year)!,
  }));
}

export interface BonusEstimateResult {
  company: CompanySlugSEVB;
  rankLabel: string;
  baseSalary: number;
  ratePercent: number;
  rateLabel: string;
  estimatedBonus: number;
  scenarioLabel: string;
}

const scenarioLabelOf = (scenario: HynixScenarioCode | SamsungScenarioCode) =>
  scenario === "CONSERVATIVE" ? "보수적" : scenario === "BASE" ? "기준" : "공격적";

export function estimateHynixBonus(
  rankCode: HynixRankCode,
  year: TargetYear,
  scenario: HynixScenarioCode,
): BonusEstimateResult {
  const rank = hynixRankPresets.find((r) => r.code === rankCode)!;
  const yearData = psMultipliersByYear[year];
  const psMultiple =
    scenario === "CONSERVATIVE" ? yearData.conservative : scenario === "BASE" ? yearData.base : yearData.aggressive;
  // SK하이닉스 PS는 연봉이 아니라 "기준급(연봉/20)"에 배수를 곱하는 구조입니다.
  // 기존 sk-hynix-bonus 계산기(public/scripts/sk-hynix-bonus.js)의 calculatePerson()과 동일한 산식입니다.
  const psBaseSalary = rank.defaultSalary / 20;
  return {
    company: "sk-hynix",
    rankLabel: rank.label,
    baseSalary: rank.defaultSalary,
    ratePercent: psMultiple,
    rateLabel: `PS ${psMultiple.toFixed(2)}배`,
    estimatedBonus: Math.round(psBaseSalary * psMultiple),
    scenarioLabel: scenarioLabelOf(scenario),
  };
}

/**
 * DS 메모리 기준 특별경영성과급이 연봉의 몇 배인지(세전 추정).
 * 2026년 지급분에는 없고 2027년부터 나온다. 보수적은 4분기가 3분기(106.5조)와 같다고 본 355.9조 원,
 * 기준·공격적은 2026년 전망 376.2조 원. 2028년은 2027년 DS 부문만의 전망을 확인하지 못해 같은 값을 쓴다.
 */
const dsSpecialByScenario: Record<SamsungScenarioCode, number> = {
  CONSERVATIVE: estimateDsSpecialBonus(1, "MEMORY", 355_900_000_000_000),
  BASE: estimateDsSpecialBonus(1, "MEMORY", dsProfitScenarios[0].operatingProfit),
  AGGRESSIVE: estimateDsSpecialBonus(1, "MEMORY", dsProfitScenarios[0].operatingProfit),
};

export const SEVB_DS_AGREEMENT = {
  opiRate: dsBonusRule.opiRate,
  specialRateByScenario: dsSpecialByScenario,
};

export function estimateSamsungBonus(
  rankCode: SamsungRankCode,
  divisionCode: SamsungDivisionCode,
  year: TargetYear,
  scenario: SamsungScenarioCode,
): BonusEstimateResult {
  const rank = samsungRankPresets.find((r) => r.code === rankCode)!;
  const division = samsungDivisions.find((d) => d.code === divisionCode)!;
  // 2026년은 이미 지급됐으므로 기준 시나리오에 실제 지급률(DS 47% 등)을 쓴다. SK하이닉스 PS 29.64배와 같은 방식.
  const usePaidRate = year === "2026" && scenario === "BASE";
  const rateFraction = usePaidRate ? division.actual2026Rate : division.scenarioRates[scenario];
  const ratePercent = rateFraction * 100;
  return {
    company: "samsung-electronics",
    rankLabel: `${rank.label} · ${division.label}`,
    baseSalary: rank.defaultSalary,
    ratePercent,
    rateLabel: `OPI ${ratePercent.toFixed(1)}%`,
    estimatedBonus: Math.round((rank.defaultSalary * ratePercent) / 100),
    scenarioLabel: usePaidRate ? "기준(2026년 지급률)" : scenarioLabelOf(scenario),
  };
}

export const SEVB_HYNIX_PS_BY_YEAR = psMultipliersByYear;

export const SEVB_CONSENSUS_REFERENCE_CARDS = [
  {
    company: "sk-hynix" as CompanySlugSEVB,
    label: "PS 비율 산정 시점 참고 컨센서스",
    value: hynixFactAnchors.find((a) => a.label === "2026 영업이익 전망")?.value ?? "약 283.5조 원",
    note: "LS증권 2026-11-16 전망(추정) — 위 실적 표의 284.8조 원(2026-12-21 컨센서스)과 금액은 비슷하지만 출처가 다릅니다.",
  },
  {
    company: "samsung-electronics" as CompanySlugSEVB,
    label: "DS 특별경영성과급 추정에 쓴 영업이익",
    value: "DS 약 376.2조 원 (2026년 전망)",
    note: "추정. 1~3분기 실적 249.4조 원 + 하나증권 4분기 전망 126.8조 원 — 반도체(DS) 부문만의 금액입니다. 위 실적 표의 381.6조 원은 회사 전체 영업이익입니다.",
  },
];

export const SEVB_FAQ: FaqItem[] = [
  {
    question: "삼성전자와 SK하이닉스 중 어느 쪽 성과급이 더 많나요?",
    answer:
      "직급과 시나리오에 따라 다릅니다. SK하이닉스는 PS가 기준급의 24~332배(연도·시나리오별, 2027년부터는 추정)로 계산되는 구조이고, 삼성전자는 사업부별 OPI 비율(DS 47% 등)에 2027년 지급분부터 DS 특별경영성과급(DS 영업이익의 10.5%를 재원으로 나눔)이 더해지는 구조입니다. 같은 연봉이라도 시나리오와 소속에 따라 우위가 바뀔 수 있어 이 페이지에서 직급·시나리오를 선택해 직접 비교해야 합니다.",
  },
  {
    question: "이 페이지의 영업이익 수치는 성과급 비율과 같은 자료에서 나온 건가요?",
    answer:
      "아닙니다. 실적 비교 섹션의 매출·영업이익은 'semiconductor-stocks-forecast-2026-2028' 리포트와 같은 컨센서스·증권사 전망이고, 성과급 비율(PS/OPI)은 각 회사 성과급 계산기에 쓰인 보도 기준 비율로 산출 시점과 기준이 다릅니다. 두 수치를 곱해서 새로운 총액을 만들면 안 됩니다.",
  },
  {
    question: "2027년, 2028년 성과급도 확정된 건가요?",
    answer:
      "아닙니다. 2026년 지급분만 일부 확정·보도된 실제값(SK하이닉스 PS 2,964%, 삼성전자 DS OPI 47%)이 있고, 2027·2028년 금액은 모두 추정값입니다. 삼성전자의 특별경영성과급 지급 조건은 2026년 5월 27일 타결로 확정됐지만 개인별 금액은 아직 정해지지 않았습니다.",
  },
  {
    question: "직급별 기준급은 어떻게 정해졌나요?",
    answer:
      "각 회사의 기존 성과급 계산기(삼성전자 성과급 계산기, SK하이닉스 성과급 계산기)에서 쓰는 사원~부장 기준급 프리셋을 그대로 가져왔습니다. 실제 개인별 기준급은 입사 연차, 평가 등급에 따라 달라질 수 있어 참고용으로만 사용해야 합니다.",
  },
  {
    question: "이 리포트는 이직이나 투자를 추천하나요?",
    answer:
      "아닙니다. 공개된 실적 전망과 보도된 성과급 비율을 비교해서 보여주는 정보 제공용 리포트이며, 이직·투자 추천이 아닙니다. 실제 의사결정은 최신 공시와 본인 상황을 기준으로 별도 판단해야 합니다.",
  },
  {
    question: "삼성전자 DS 특별경영성과급 10.5%는 매년 나오나요?",
    answer:
      "조건을 채운 해에만 나옵니다. 2026년 5월 타결된 합의는 10년간 적용되며, DS 영업이익이 2026~2028년에는 연 200조 원, 2029~2035년에는 연 100조 원을 넘어야 합니다. 2026년은 3분기까지 249.4조 원으로 조건을 넘었습니다. 금액은 해마다 DS 영업이익에 따라 달라집니다.",
  },
];

export const SEVB_RELATED_LINKS: RelatedLink[] = [
  { href: "/reports/semiconductor-stocks-forecast-2026-2028/", label: "반도체 4대장 2026~2028 실적 전망 비교", description: "삼성전자·SK하이닉스·마이크론·TSMC 매출·영업이익 전망 원본 리포트" },
  { href: "/tools/samsung-bonus/", label: "삼성전자 성과급 계산기", description: "사업부·직급별 OPI·TAI 상세 계산" },
  { href: "/tools/sk-hynix-bonus/", label: "SK하이닉스 성과급 계산기", description: "연도·시나리오별 PS 상세 계산" },
  { href: "/tools/semiconductor-bonus-comparison/", label: "반도체 성과급 비교 계산기", description: "삼성전자·SK하이닉스·DB하이텍 동시 비교" },
];

export const SEVB_SEO_INTRO: string[] = [
  "삼성전자와 SK하이닉스는 같은 한국 반도체 양강이지만 돈 버는 구조가 다릅니다. 'semiconductor-stocks-forecast-2026-2028' 리포트 기준으로 2026년 매출 전망은 삼성전자 719.6조 원, SK하이닉스 364.2조 원으로 삼성전자가 약 2배입니다. 영업이익률 전망은 SK하이닉스가 78.2%로 삼성전자(53.0%)보다 높습니다. 1~3분기 실제 영업이익은 삼성전자 254.1조 원, SK하이닉스 181.5조 원입니다. 이 리포트는 이 실적 격차가 실제로 직원 성과급 체감으로 어떻게 이어지는지를 직급별로 환산해서 보여줍니다.",
  "성과급 환산은 각 회사의 기존 성과급 계산기에 쓰이는 보도 기준 비율을 그대로 사용합니다. SK하이닉스는 PS(생산성격려금) 비율로 2026년 보수적 24배부터 공격적 33배까지, 2027년에는 약 166~186배, 2028년에는 약 238~332배까지 시나리오별로 제시됩니다(기준급 대비, 2027년부터 추정). 삼성전자는 사업부별 OPI 비율(예: DS부문 47%)에 2027년 지급분부터 DS 특별경영성과급이 더해집니다. 이 돈은 연봉의 10.5%가 아니라 DS 영업이익의 10.5%를 직원들이 나누는 것이며, 이 페이지는 메모리 소속을 기준으로 추정합니다.",
  "한 가지 꼭 짚어야 할 점이 있습니다. 이 페이지의 실적 비교 섹션(매출·영업이익)과 성과급 비율 산정에 참고된 컨센서스는 출처와 산출 시점이 다릅니다. 예를 들어 SK하이닉스의 2026년 영업이익은 실적 표에서 컨센서스 284.8조 원이지만, PS 추정에는 LS증권의 2026년 11월 전망 283.5조 원을 썼습니다. 삼성전자도 실적 표는 회사 전체 381.6조 원이고, 성과급 추정에는 DS 부문 376.2조 원을 썼습니다. 두 수치를 곱해 새로운 회사 전체 성과급 총액을 계산하는 것은 이 페이지의 목적이 아니며, 그렇게 계산하면 잘못된 숫자가 나옵니다.",
  "이 페이지가 실제로 답하는 질문은 '내 직급이면 얼마를 받을까'입니다. 직급(사원~부장)과 연도(2026~2028), 시나리오(보수적·기준·공격적)를 선택하면 두 회사의 예상 성과급을 같은 화면에서 비교할 수 있습니다. 2026년은 SK하이닉스 PS 2,964%, 삼성전자 DS OPI 47%처럼 일부 실제 발표값이 있고, 2027·2028년은 모두 시나리오 추정값입니다.",
  "이 리포트는 이직이나 투자를 추천하지 않습니다. 두 회사의 성과급 구조와 실적 전망을 비교해서 보여주는 정보 제공용 콘텐츠이며, 실제 성과급은 회사 전체 실적, 사업부 성과, 개인 평가 등급에 따라 달라집니다. 정확한 개인별 계산은 삼성전자 성과급 계산기, SK하이닉스 성과급 계산기에서 더 상세한 입력값으로 확인할 수 있습니다.",
];

export const SEVB_SEO_CRITERIA: string[] = [
  "매출·영업이익·영업이익률은 'semiconductor-stocks-forecast-2026-2028' 리포트와 같은 자료입니다. 2026·2027년은 컨센서스, 2028년은 NH투자증권 전망입니다. 매출을 확인하지 못한 해는 '미확인'으로 적었습니다.",
  "성과급 비율(PS/OPI/특별경영성과급)은 각 회사 성과급 계산기에 쓰이는 보도 기준 비율로, 실적 비교 섹션과 출처·시점이 다릅니다.",
  "2027·2028년 삼성전자 DS는 OPI 50%(상한)에 메모리 기준 특별경영성과급을 더합니다. 2028년은 2027년 DS 부문만의 실적 전망을 확인하지 못해 2026년 DS 영업이익을 그대로 적용한 추정입니다.",
  "실적 수치와 성과급 비율을 곱해 회사 전체 성과급 총액을 추정하지 않습니다 — 이 페이지는 개인 직급 기준 환산만 제공합니다.",
  "2026년 일부 수치는 실제 발표·보도 기준이며, 2027·2028년은 모두 시나리오 기반 추정입니다.",
  "이 리포트는 투자·이직 추천이 아닙니다.",
];

export { semiconductorForecasts, samsungFactAnchors };
