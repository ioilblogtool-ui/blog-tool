// 삼성전자 2016 vs 2026 리포트의 계산값과 옛 문구 검사.   npm run build && node scripts/check-samsung-stock-10year.mjs
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../dist/reports/samsung-electronics-stock-2016-vs-2026/index.html", import.meta.url), "utf8");
// 하단 공통 문구("참고용 추정치")는 빼고 본문만 본다
const text = html.match(/<main[\s\S]*<\/main>/)[0].replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const errors = [];

// 28,500원 → 183,700원, 배당 20,019원. 1월 24,100원·20,039원, 12월 36,040원·19,469원
for (const want of ["6.45배", "7.15배", "7.62배", "8.45배", "5.10배", "5.64배", "+544.6%", "+614.8%", "19.5%", "-49.3%",
  "715만원", "7억 1,480만원", "-32.2%", "+125.4%", "+53.2%", "183,700원", "362,500원", "20,019원", "28,500원", "4,601원", "약 84%", "23%"])
  if (!text.includes(want)) errors.push(`"${want}" 없음`);
// 연도별 표: 연말 종가와 그해 최저~최고 종가
const years = [[2016, "36,040", "22,520", "36,240"], [2017, "50,960", "35,560", "57,220"], [2018, "38,700", "38,250", "53,000"], [2019, "55,800", "37,450", "56,700"],
  [2020, "81,000", "42,500", "81,000"], [2021, "78,300", "68,800", "91,000"], [2022, "55,300", "52,600", "78,900"], [2023, "78,500", "55,400", "78,500"],
  [2024, "53,200", "49,900", "87,800"], [2025, "119,900", "51,000", "119,900"], [2026, "183,700", "128,500", "362,500"]];
for (const [year, close, low, high] of years)
  if (!new RegExp(`${year} ${close}원 \\S+ \\S+ ${low}원~${high}원`).test(text)) errors.push(`${year}년 표 값이 다름`);
// 직접 쓴 FAQ 의 배수는 화면과 구조화 데이터 두 곳에 있어야 한다
for (const faq of ["7.62배, 6월 30일(28,500원)은 6.45배, 마지막 거래일(36,040원)은 5.10배", "각각 8.45배, 7.15배, 5.64배"])
  if (html.split(faq).length < 3) errors.push(`FAQ 배수가 다름: ${faq}`);
for (const old of ["299,000", "29만 9,000", "28,600", "2만 8,600", "10.5배", "12,900", "2026년 6월 현재", "추정치", "대표 주가", "NaN", "undefined"])
  if (text.includes(old)) errors.push(`옛 문구 "${old}"`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("OK");
