// 분유 가격 비교표의 단가·비용 검사.   npm run build && node scripts/check-baby-formula-price.mjs
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../dist/reports/baby-formula-brand-cost-comparison-2026/index.html", import.meta.url), "utf8");
const errors = [];
const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) =>
  [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => c[1].replace(/<[^>]+>/g, "").trim()),
);
const expectRow = (first, rest) => {
  const found = rows.some((r) => r[0] === first && rest.every((v, i) => r[r.length - rest.length + i] === v));
  if (!found) errors.push(`${first}: ${rest.join(" / ")} 행이 없음`);
};

// 제품: 3캔 가격, 100g 단가, 12개월(37,800g) 비용
const products = [
  ["임페리얼드림 XO 골드", "62,820원", "2,618원", "989,415원"],
  ["앱솔루트 명작 2FL", "65,880원", "2,745원", "1,037,610원"],
  ["앱솔루트 유기농 궁", "89,280원", "3,720원", "1,406,160원"],
  ["아이엠마더", "98,990원", "4,125원", "1,559,093원"],
  ["위드맘 제왕", "95,400원", "4,240원", "1,602,720원"],
  ["트루맘 뉴클래스 슈퍼프리미엄", "114,790원", "4,783원", "1,807,943원"],
  ["일동후디스 산양분유 시그니처", "135,000원", "5,625원", "2,126,250원"],
  ["힙 콤비오틱 유기농", "135,960원", "5,665원", "2,141,370원"],
  ["압타밀 프로푸트라 듀오 어드밴스", "155,700원", "6,488원", "2,452,275원"],
  ["일루마", "196,290원", "8,078원", "3,053,400원"],
];
products.forEach(([name, ...values]) => expectRow(name, values));

// 월령별 한 달 비용: 명작, 아이엠마더, 힙
expectRow("0~1개월", ["2,400g", "3.0캔", "65,880원", "98,990원", "135,960원"]);
expectRow("2~3개월", ["3,600g", "4.5캔", "98,820원", "148,485원", "203,940원"]);
expectRow("4~6개월", ["4,200g", "5.3캔", "115,290원", "173,233원", "237,930원"]);
expectRow("7~9개월", ["3,000g", "3.8캔", "82,350원", "123,738원", "169,950원"]);
expectRow("10~11개월", ["2,100g", "2.6캔", "57,645원", "86,616원", "118,965원"]);

// 가격대
expectRow("3,000원 미만", [products.slice(0, 2).map((p) => p[0]).join(", ")]);
expectRow("3,000원 이상 5,000원 미만", [products.slice(2, 6).map((p) => p[0]).join(", ")]);
expectRow("5,000원 이상", [products.slice(6).map((p) => p[0]).join(", ")]);

for (const old of ["20,160", "베베쿡 유기농", "2026년 6월", "9개 브랜드", "국민 분유", "720ml"]) {
  if (html.includes(old)) errors.push(`옛 문구 "${old}"가 남음`);
}

// 분유값 계산기: 같은 제품을 같은 단가로 계산하고, 옛 가격과 잘못된 안내가 없는지
const calc = readFileSync(new URL("../dist/tools/formula-cost/index.html", import.meta.url), "utf8");
const brands = JSON.parse(calc.match(/id="formulaCostConfig"[^>]*>([\s\S]*?)<\/script>/)[1]).BRANDS;
if (brands.length !== products.length) errors.push(`계산기 제품이 ${brands.length}개`);
for (const [name, , unit] of products) {
  const brand = brands.find((b) => b.name === name);
  if (!brand || `${brand.defaultPricePer100g.toLocaleString("ko-KR")}원` !== unit) errors.push(`계산기 ${name}: ${brand?.defaultPricePer100g} (맞는 값 ${unit})`);
}
for (const text of ["37,800g", "약 99만원", "약 305만원", "약 11.5만원", "약 17.3만원", "월평균"]) if (!calc.includes(text)) errors.push(`계산기에 "${text}" 없음`);
for (const old of ["2026년 3월", "2,750원", "8,260원", "최대 5개", "캔 평균", "아이엠마더 유기농"]) if (calc.includes(old)) errors.push(`계산기에 옛 문구 "${old}"`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
