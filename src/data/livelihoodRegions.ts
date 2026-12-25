import { LIVELIHOOD_REGIONS } from "../../public/scripts/livelihood-income-core.js";

// 기초생활보장 지역 구분. 기초연금(대도시·중소도시·농어촌)과 다르다.
const pick = <T>(field: (area: { label: string; basic: number }) => T): Record<string, T> =>
  Object.fromEntries(Object.entries(LIVELIHOOD_REGIONS).map(([key, area]) => [key, field(area)]));

export const WBE_REGION_LABELS = pick((area) => area.label);
export const WBE_ASSET_DEDUCTION_BY_REGION = pick((area) => area.basic);
