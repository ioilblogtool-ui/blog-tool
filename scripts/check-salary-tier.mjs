// 연봉 티어 계산기: 국세청 구간 자료, 순위 계산, 회사 평균 급여, 화면 표시를 확인한다.
//   npm run build && node scripts/check-salary-tier.mjs
import { existsSync, readFileSync } from "node:fs";
import * as d from "../src/data/salaryTierData.ts";
import { cutMan, payAt } from "../public/scripts/salary-tier-core.js";

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };
const near = (a, b, gap) => Math.abs(a - b) <= gap;
const path = "dist/tools/salary-tier/index.html";
if (!existsSync(path)) { console.error(`${path} 없음. 먼저 npm run build 를 실행하세요.`); process.exit(1); }
const html = readFileSync(path, "utf8");
const body = html.split("<main")[1].split("</main>")[0];
const bins = d.WAGE_BINS;

// 1. 공공데이터포털 미리보기의 총급여(억 원). 0.1~1.0%, 2~41% 순서
const TOTALS = [
  210647, 92533, 73669, 63579, 57025, 52164, 48661, 45875, 43742, 42059, 365333, 310222, 276491, 252607, 234741, 220389, 209213, 200197,
  192172, 184848, 178188, 172033, 166247, 160753, 155494, 150669, 146126, 141794, 137731, 133886, 130268, 126929, 123811, 120711, 117673,
  114793, 112010, 109304, 106713, 104281, 101950, 99856, 97683, 95642, 93643, 91700, 89861, 88155, 86436, 84751,
];
const width = (i) => (bins[i][0] - (bins[i - 1]?.[0] ?? 0)) / 100;
TOTALS.forEach((total, i) => expect(near((bins[i][1] * d.WAGE_PEOPLE * width(i)) / 1e8 / total, 1, 0.0002), `상위 ${bins[i][0]}% 구간 총급여`));
const sum = bins.reduce((acc, [, mean], i) => acc + mean * d.WAGE_PEOPLE * width(i), 0) / 1e8;
expect(bins.length === 109 && bins.at(-1)[0] === 100, `구간 ${bins.length}개`);
expect(near(sum / 9_432_577, 1, 0.0001), `총급여 합계 ${sum.toFixed(0)}억`);
expect(bins.every((b, i) => i === 0 || (b[0] > bins[i - 1][0] && b[1] < bins[i - 1][1])), "구간 순서");

// 2. 순위 계산
expect(d.AVERAGE === 4475 && d.MEDIAN === 3387 && cutMan(10, bins) === 8943 && cutMan(1, bins) === 19715, "평균·중간·상위 10%·1%");
for (let top = 0.1; top < 99; top += 0.7) expect(near(d.topPercent(payAt(top, bins), bins), top, 1e-6), `${top.toFixed(1)}% 왕복`);
let last = 101;
for (let man = 0; man <= 120_000; man += 50) {
  const top = d.topOf(man);
  if (!(top <= last && top > 0 && top <= 100)) { expect(false, `${man}만 원 순위 ${top}`); break; }
  last = top;
}
expect(d.topOf(10_000) > 7 && d.topOf(10_000) < 8, "1억 원은 100명 중 7~8번째");
for (const [man, tier] of [[8943, "S"], [8942, "A"], [5005, "A"], [5004, "B"], [3387, "B"], [3386, "C"], [0, "C"]]) expect(d.tierOf(man, bins) === tier, `${man}만 원 티어`);

// 3. 회사 평균 급여. 전자공시에서 확인한 값과 다른 페이지의 값
const pay = Object.fromEntries(d.COMPANY_PAY.map((c) => [c.name, c]));
expect(d.COMPANY_PAY.length === 67 && Object.keys(pay).length === 67, `회사 ${d.COMPANY_PAY.length}곳`);
expect(d.COMPANY_PAY.every((c) => /^2026\d{10}$/.test(c.rcpNo) && c.sal > 5000 && c.sal < 20_000 && body.includes(c.rcpNo)), "접수번호와 금액 범위");
for (const [name, sal] of [["SK하이닉스", 18500], ["삼성전자", 15800], ["현대자동차", 13100], ["포스코", 11800], ["삼성물산", 12300], ["현대건설", 11200], ["GS건설", 10500], ["네이버", 14600]]) expect(pay[name]?.sal === sal, `${name} 평균 급여`);

// 4. 맞벌이 계산기도 같은 회사 목록을 쓴다
const couple = readFileSync("dist/tools/couple-salary-rank-calculator/index.html", "utf8");
const config = JSON.parse(couple.match(/<script id="csrConfig"[^>]*>([\s\S]*?)<\/script>/)[1]);
expect(config.companies.length === 67 && config.companies.every((c) => pay[c.name]?.sal === c.sal), "맞벌이 계산기 회사 금액");
expect(config.combos.every((c) => pay[c.meName] && (!c.spouseName || pay[c.spouseName])), "맞벌이 인기 조합의 회사");
expect(config.companies.every((c) => config.catLabel[c.cat]), "업종 이름");

// 5. 화면과 등록 정보
for (const text of ["상위 10%는 약 8,943만 원부터", "평균 연봉은 4,475만 원", "한가운데 연봉은 3,387만 원", "상위 23%", "공식 등급이 아닙니다"]) expect(body.includes(text), `화면에 없음: ${text}`);
const tools = readFileSync("src/data/tools.ts", "utf8").split('slug: "salary-tier"')[1].split("slug:")[0];
expect(tools.includes("8,943만부터") && tools.includes("3,387만"), "목록 카드 금액");
for (const old of ["블라인드", "잡플래닛", "커뮤니티 기반", "영끌", "ASML", "NaN", "undefined"]) expect(!(body + tools + couple).includes(old), `옛 문구 남음: ${old}`);
const { title, description } = d.SALARY_TIER_META;
expect(title.length <= 50 && description.length >= 80 && description.length <= 120, `제목 ${title.length}자, 설명 ${description.length}자`);
for (const [, id] of readFileSync("public/scripts/salary-tier.js", "utf8").matchAll(/\$\("([A-Za-z]+)"\)/g)) expect(html.includes(`id="${id}"`), `스크립트가 찾는 요소 ${id}`);

if (errors.length) { console.error(`❌ 연봉 티어 ${errors.length}건\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log("✅ 연봉 티어: 국세청 구간·순위·회사 평균 급여·화면 표시 정상");
