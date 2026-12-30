// 빌드된 사이트를 실제 브라우저로 열어 본다. (빌드 뒤 실행)
// 1) 모든 계산기: 스크립트 오류가 없고, 화면에 NaN·undefined 가 없고, 휴대폰에서 옆으로 밀리지 않는다.
// 2) 주요 계산기(MAIN): 값을 바꾸면 결과가 바뀌고, 복사한 링크로 열면 같은 결과가 나오고, 초기화하면 처음으로 돌아간다.
// 광고·분석 등 외부 서비스에는 접속하지 않는다. PC 에 설치된 Chrome 이나 Edge 를 쓴다.
// 하나만 볼 때: node scripts/check-browser.mjs salary
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";

// [주소, 입력칸, 새 값("click" 이면 누른다), 결과 칸, 손으로 확인한 결과(선택)]
// 손으로 확인한 결과는 세율·요율만으로 바로 검산되는 것만 적는다. 기준이 바뀌는 해에는 함께 고친다.
const MAIN = [
  ["salary", "#currentAnnualInput", "60000000", "#currentTotalComp"],
  ["samsung-bonus", "#selfSalaryInput", "84000000", "#opiSummary", "3,948만 원"], // 8,400만 × 47%
  ["sk-hynix-bonus", "#selfSalaryInput", "96000000", "#totalSummary"],
  ["lg-bonus", "#lgMonthlyBaseInput", "5000000", "#lgTotalPiGross", "1,300만원"], // 500만 × 260%
  ["samsung-electro-mechanics-bonus-calculator-2026", "#semb-slider-profit", "18000", "#semb-kpi-fund", "1,800억원"], // 1조 8천억 × 10%
  ["professor-salary-calculator-2026", '[name="pscTypeId"][value="private"]', "click", "#pscMonthlyValue"],
  ["teacher-salary-calculator", '[data-tsc="step"]', "20", "#tscMonthlyNet"],
  ["pharmacist-salary-calculator", '[data-psc-type="owner"]', "click", "#pscMonthlyValue"],
  ["nurse-salary-calculator", '[data-nsc-type="hospital"]', "click", "#nscMonthlyNet"],
  ["livelihood-benefit-income-recognition", '[data-lbirc="earnedIncome"]', "1800000", '[data-lbirc-result="incomeRecognized"]', "126만 원"], // 180만 × 70%
  ["unemployment-benefit-calculator", '[data-ubc="insurancePeriodId"]', "last", "#ubcTotalBenefit"],
  ["retirement", "#yearsOfService", "10", "#retirementNet"],
  ["freelancer-vs-employee-calculator", "#fveRate", "1200", "#fveDiff", "프리랜서 +1,205만원"], // 설계 6절 사례 C와 매출·경비가 같음: 7,706.6 − 6,502.1
  ["parental-leave-pay", "#leavePayMonthlyWage", "1800000", "#leavePayReplacementSummary"],
  ["parental-leave-pay", "#sixFatherMonths", "last", "#sixFatherTotalValue", "3,870만원"], // 250+250+300+350+400+400 + 160×12
  ["parental-leave-short-work-calculator", "#plswMonthlyWage", "3000000", "#plswShortPaySummary"],
  ["birth-support-money", "#bsm-birth-order", "last", "#bsm-r-24m", "2,700만원"], // 셋째: 1,500만 + 50만 × 24개월
  ["ev-vs-ice-cost-calculator", "#evc-evPrice", "5000", "#evcEffectivePrice", "4,246만원"], // 5,000 − 580 − 174
  ["four-insurance-calculator", "#ficMonthlySalary", "4800000", "#ficAfterTotal"],
  ["health-insurance-premium-calculator", "#hip-employee-monthlyWage", "3600000", "#hipHealthPremium", "129,420원"], // 360만 × 7.19% ÷ 2
  ["year-end-tax-refund-calculator", "#yetc-input-grossSalary", "60000000", "#yetcMainValue"],
  ["minimum-wage-2027", "#mw27Hourly", "12000", "#mw27GrossVal", "2,508,000원"], // 12,000 × 209시간
  ["security-guard-salary-calculator-2026", '[data-sgsc="breakHours"]', "10", '[data-sgsc-result="netPay"]'],
  ["apartment-holding-tax", '[data-aht="officialPrice"]', "1500000000", '[data-aht-output="totalHoldingTax"]'],
  ["formula-cost", "#fcDurationSlider", "6", "#fc-min-cost", "약 53만원"], // 임페리얼 2,618원 × 20,400g ÷ 100
  ["diaper-cost", "#durationSlider", "6", "#dc-min-cost", "약 45만원"], // 보솜이 액션핏 276원 × 1,620장
  ["loan-refinancing-calculator", "#lrcCurrentRate", "5.5", "#lrcNetSaving"],
  ["fire-calculator", "#fireCurrentAge", "40", "#fireTargetAssetValue"],
  ["gift-tax-calculator", '[data-gtc-input="giftAmount"]', "120000000", '[data-gtc-output="finalTax"]', "6,790,000원"], // (1.2억 − 5천만) × 10% − 3%
  ["jeonse-vs-wolse-calculator", '[data-jvw-input="jeonseDeposit"]', "360000000", '[data-jvw-output="difference"]'],
];
const SIZES = { PC: { width: 1280, height: 900 }, 휴대폰: { width: 390, height: 844 } };

const only = process.argv[2];
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const cache = new Map();
function load(path) {
  const file = join("dist", normalize(path));
  return existsSync(file) ? readFileSync(file) : null;
}
const server = createServer((request, response) => {
  let path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  if (path.endsWith("/")) path += "index.html";
  if (!cache.has(path)) cache.set(path, load(path));
  const body = cache.get(path);
  if (!body) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream", "cache-control": "max-age=600" }).end(body);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://localhost:${server.address().port}`;

// 외부 주소는 아예 찾지 못하게 막는다. 요청을 하나씩 가로채면 캐시가 꺼져 훨씬 느리다.
const args = ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost"];
const browser = await chromium.launch({ channel: "chrome", args })
  .catch(() => chromium.launch({ channel: "msedge", args }))
  .catch((error) => { throw new Error("Chrome 이나 Edge 를 찾지 못했습니다. 브라우저를 설치한 뒤 다시 실행하세요.", { cause: error }); });

const failures = [];
/** 같은 창 크기끼리 브라우저 환경을 함께 써서 공통 파일을 다시 받지 않는다 */
async function newContext(viewport) {
  const context = await browser.newContext({ viewport, locale: "ko-KR", timezoneId: "Asia/Seoul" });
  context.setDefaultTimeout(10_000);
  await context.addInitScript(() => {
    window.copied = "";
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => { window.copied = text; } } });
  });
  return context;
}

async function visit(name, context, run) {
  const errors = [];
  const page = await context.newPage();
  try {
    page.on("pageerror", (error) => errors.push(`스크립트 오류: ${error.message.split("\n")[0]}`));
    page.on("dialog", (dialog) => dialog.accept());
    await run(page, (message) => errors.push(message));
  } catch (error) {
    errors.push(error.message.split("\n")[0]);
  } finally {
    await page.close();
  }
  if (errors.length) failures.push(`${name}\n    ${[...new Set(errors)].join("\n    ")}`);
}

const open = async (page, address) => {
  await page.goto(address);
  await page.waitForTimeout(200); // 화면을 연 직후 도는 계산을 기다린다
};

/** 스크립트 오류는 visit 가 모은다 */
const checkScreen = (path) => async (page, fail) => {
  await open(page, base + path);
  const { broken, wide } = await page.evaluate(() => ({
    broken: document.querySelector("main")?.innerText.match(/.{0,20}(\bNaN\b|undefined|Infinity|\[object Object\]).{0,20}/)?.[0],
    wide: document.documentElement.scrollWidth - innerWidth,
  }));
  if (broken) fail(`깨진 값이 보임: "${broken}"`);
  if (wide > 1) fail(`화면이 옆으로 ${wide}px 밀림`);
};

const checkMain = ([slug, input, value, output, expected]) => async (page, fail) => {
  const address = `${base}/tools/${slug}/`;
  const result = () => page.locator(output).first().innerText();
  const settles = async (matches) => {
    for (let i = 0; i < 30; i++) {
      if (matches(await result())) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };
  await open(page, address);
  const before = await result();
  if (!/\d/.test(before)) fail(`처음 결과에 숫자가 없음: "${before}"`);

  const field = page.locator(input).first();
  if (value === "click") await field.evaluate((element) => element.click());
  else if (value === "last") await field.selectOption({ index: (await field.locator("option").count()) - 1 });
  else if ((await field.getAttribute("type")) === "range") await field.fill(value);
  else {
    // 사람처럼 누르고, 전체를 고르고, 친다. 포커스를 받을 때 쉼표를 지우는 칸이 있어 fill 은 뒤에 덧붙는다.
    await field.click();
    await field.press("ControlOrMeta+a");
    await field.pressSequentially(value);
  }
  await field.dispatchEvent("change");
  if (!(await settles((text) => text !== before))) return fail(`값을 바꿔도 결과가 그대로: "${before}"`);
  await page.waitForTimeout(300);
  const after = await result();
  if (!/\d/.test(after)) fail(`바뀐 결과에 숫자가 없음: "${after}"`);
  if (expected && after !== expected) fail(`결과가 "${after}", 맞는 값은 "${expected}"`);
  if (new URL(page.url()).search) fail(`입력값이 주소에 남음: ${page.url()}`);

  const copy = page.locator('main button[id*="opy"]').first();
  if (await copy.count()) {
    await copy.click();
    await page.waitForTimeout(100);
    const copied = await page.evaluate(() => window.copied);
    if (!copied) fail("링크 복사를 눌러도 복사되지 않음");
    else if (copied.startsWith("http") && new URL(copied).search) {
      const friend = await page.context().newPage();
      await open(friend, copied);
      const shared = await friend.locator(output).first().innerText();
      if (shared !== after) fail(`복사한 링크로 열면 결과가 다름: "${after}" → "${shared}"`);
      await friend.close();
    }
  }

  const reset = page.locator('main button[id*="eset"]').first();
  if (await reset.count()) {
    await reset.click();
    if (!(await settles((text) => text === before))) fail(`초기화해도 처음 결과로 돌아가지 않음: "${before}" → "${await result()}"`);
  }
};

const paths = readdirSync("dist", { recursive: true })
  .map((file) => `/${file.replaceAll("\\", "/")}`)
  .filter((file) => file.endsWith("/index.html"))
  .map((file) => file.slice(0, -"index.html".length));
const jobs = [
  ...MAIN.flatMap((row) => Object.entries(SIZES).map(([size, viewport]) => [`/tools/${row[0]}/ (${size})`, viewport, checkMain(row)])),
  ...paths.map((path) => [`${path} (휴대폰)`, SIZES.휴대폰, checkScreen(path)]),
].filter(([name]) => !only || name.includes(only));
const total = jobs.length;
if (!total) throw new Error(`"${only}" 이 들어간 페이지가 없습니다.`);
await Promise.all(Array.from({ length: 6 }, async () => {
  const contexts = new Map();
  while (jobs.length) {
    const [name, viewport, run] = jobs.shift();
    if (!contexts.has(viewport)) contexts.set(viewport, await newContext(viewport));
    await visit(name, contexts.get(viewport), run);
  }
}));
await browser.close();
server.close();

if (failures.length) {
  console.error(`브라우저 검사 실패 ${failures.length}건\n${failures.map((text) => `- ${text}`).join("\n")}`);
  process.exit(1);
}
console.log(`통과: 화면 ${total}개${only ? "" : ` (주요 계산기 ${MAIN.length}개는 PC·휴대폰에서 입력·링크 복사·초기화까지)`}`);
