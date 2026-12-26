// 최근 환율 검사.
//   node scripts/check-exchange-rates.mjs          서버 함수(가짜 응답)와 계산기 연결
//   node scripts/check-exchange-rates.mjs --live   실제 사이트 환율을 다른 공개 자료와 대조
//   node scripts/check-exchange-rates.mjs --live https://….pages.dev   미리보기 주소로 대조
import { readFileSync } from "node:fs";
import { onRequestGet } from "../functions/api/exchange-rates.js";
import { rateNote, roundRate } from "../public/scripts/exchange-rate.js";

const errors = [];
const check = (name, ok, detail = "") => { if (!ok) errors.push(`${name} ${detail}`.trim()); };
const CODES = ["USD", "EUR", "JPY", "GBP", "AUD", "SGD", "THB", "PHP", "VND", "TWD"];

if (process.argv.includes("--live")) {
  const site = process.argv[process.argv.indexOf("--live") + 1] ?? "https://bigyocalc.com";
  const { rates } = await (await fetch(`${site}/api/exchange-rates`)).json();
  const other = (await (await fetch("https://open.er-api.com/v6/latest/KRW")).json()).rates;
  for (const code of CODES) {
    const gap = rates[code] ? Math.abs(rates[code].krw * other[code] - 1) : 1;
    check("다른 자료와 3% 안", gap < 0.03, `${code} ${rates[code]?.krw} 차이 ${(gap * 100).toFixed(1)}%`);
    console.log(code, rates[code]?.krw, rates[code]?.date, rates[code]?.source);
  }
} else {
  const day = (ago) => new Date(Date.now() - ago * 86400000).toISOString().slice(0, 10);
  const perEuro = { USD: 1.0695, JPY: 173.21, GBP: 0.83718, AUD: 1.6412, SGD: 1.3894, THB: 36.267, PHP: 68.56, KRW: 1427.52 };
  const xml = (date, r = perEuro) => `<Cube time='${date}'>${Object.entries(r).map(([c, v]) => `<Cube currency='${c}' rate='${v}'/>`).join("")}</Cube>`;
  const extra = [["KRW", 1429], ["VND", 27824], ["TWD", 35.352]].map(([quote, rate]) => ({ date: day(1), quote, rate }));
  let up; // 주소 조각별 응답. 없으면 실패
  globalThis.fetch = async (url) => {
    const key = Object.keys(up).find((k) => String(url).includes(k));
    if (!key) throw new Error("down");
    return new Response(typeof up[key] === "string" ? up[key] : JSON.stringify(up[key]));
  };
  const store = new Map();
  globalThis.caches = { default: { match: async (k) => store.get(k.url)?.clone(), put: async (k, v) => void store.set(k.url, v) } };
  const call = async () => {
    const jobs = [];
    const response = await onRequestGet({ request: new Request("https://x.dev/api/exchange-rates?a=1"), waitUntil: (p) => jobs.push(p) });
    await Promise.all(jobs);
    return { status: response.status, cache: response.headers.get("cache-control"), ...(await response.json()) };
  };
  const expire = () => store.delete("https://x.dev/api/exchange-rates");

  up = { "ecb.europa": xml(day(1)), "/v2/": extra };
  let r = await call();
  check("모든 통화", CODES.every((c) => r.rates[c]?.krw > 0), Object.keys(r.rates).join());
  check("달러 = 1427.52 ÷ 1.0695", Math.abs(r.rates.USD.krw - 1334.76) < 0.01, r.rates.USD.krw);
  check("유로", r.rates.EUR.krw === 1427.52);
  check("동·대만달러 출처", r.rates.VND.source === "Frankfurter" && r.rates.TWD.source === "Frankfurter");
  up = {};
  check("저장된 응답 사용", (await call()).rates?.USD);
  expire();
  r = await call();
  check("모두 실패하면 마지막 환율, 저장하지 않음", r.rates?.USD && r.cache === "no-store");
  store.clear();
  check("마지막 환율도 없으면 502", (await call()).status === 502);
  up = { "/v1/": { date: day(1), rates: perEuro }, "/v2/": extra };
  check("유럽중앙은행이 막히면 예비 주소", (await call()).rates?.USD?.krw > 1300);
  store.clear();
  up = { "ecb.europa": xml(day(1)) };
  r = await call();
  check("동·대만달러만 실패하면 나머지는 줌", r.rates?.USD && !r.rates.VND);
  store.clear();
  up = { "ecb.europa": xml(day(30)) };
  check("오래된 환율은 쓰지 않음", (await call()).status === 502);
  up = { "ecb.europa": xml(day(1), { ...perEuro, USD: 106.95 }) };
  check("터무니없는 달러 환율은 쓰지 않음", (await call()).status === 502);

  const rate = { krw: 8.24155, date: "2026-12-04", source: "유럽중앙은행" };
  check("안내 문구", rateNote("JPY", rate) === "최근 환율: 100엔 824.2원 (12월 4일, 유럽중앙은행 자료)", rateNote("JPY", rate));
  check("네 자리 반올림", roundRate(1334.76) === 1335 && roundRate(39.361) === 39.36 && roundRate(0.0513601 * 100) === 5.136);

  // 계산기 연결: 스크립트가 최근 환율을 쓰고, 안내 문구 자리가 페이지에 있다
  const pages = {
    "ai-subscription-cost": "aisFxNote", "ai-stack-cost-calculator": "aiFxNote", "us-dividend-tax-calculator": "udtaFxNote",
    "international-school-tuition-calculator-2026": "istFxNote", "us-bigtech-salary-by-level-calculator": "ubgFxNote",
    "tax-free-refund-calculator": "tfrFxNote", "travel-exchange-calculator": "tecFxNote", "travel-expense-split": "tesFxNote",
  };
  for (const [slug, id] of Object.entries(pages)) {
    const script = readFileSync(`public/scripts/${slug}.js`, "utf8");
    check("최근 환율 사용", script.includes("useTodayRates({") && script.includes(id), slug);
    check("안내 문구 자리", readFileSync(`src/pages/tools/${slug}.astro`, "utf8").includes(`id="${id}"`), slug);
  }
}

if (errors.length) {
  console.error(`환율 검사 실패 ${errors.length}건\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log("환율 검사 통과");
