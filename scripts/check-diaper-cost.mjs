// 기저귀값 계산기의 가격과 문구 검사.   npm run build && node scripts/check-diaper-cost.mjs
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../dist/tools/diaper-cost/index.html", import.meta.url), "utf8");
const { BRANDS, DEFAULT_BRAND_IDS } = JSON.parse(html.match(/id="diaperCostConfig"[^>]*>([\s\S]*?)<\/script>/)[1]);
const errors = [];

// 묶음 가격 ÷ 장수 (2026-12-27 다나와 4단계)
const units = {
  bosomiDry: 255, bosomiAction: 276, mamypokoSuper: 310, bosomiCotton: 331, mamypokoRunner: 352,
  hagisMagic: 367, pampers: 417, pampersTouch: 449, hagisNature: 482, hagisPants: 509,
};
if (BRANDS.length !== Object.keys(units).length) errors.push(`제품이 ${BRANDS.length}개`);
for (const [id, unit] of Object.entries(units)) {
  const got = BRANDS.find((brand) => brand.id === id)?.defaultPricePerUnit;
  if (got !== unit) errors.push(`${id}: ${got} (맞는 값 ${unit})`);
}
for (const id of DEFAULT_BRAND_IDS) if (!units[id]) errors.push(`처음 고르는 제품 "${id}"이 없음`);

// 2,700장 × 255원·509원·367원, 첫 달 330장 × 276원
for (const text of ["2,700장", "약 69만원", "약 137만원", "약 99만원", "약 9.1만원", "월평균", "2026년 12월 27일"])
  if (!html.includes(text)) errors.push(`"${text}" 없음`);
for (const old of ["2026년 3월", "팩 평균", "스킨에센스", "메가 슬림핏", "에어핏", "476원", "323원"])
  if (html.includes(old)) errors.push(`옛 문구 "${old}"`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
