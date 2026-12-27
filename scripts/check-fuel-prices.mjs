// 유가 자료와 유가를 쓰는 계산기 3개를 검사한다. (빌드 후 실행)   node scripts/check-fuel-prices.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FUEL_FETCHED_AT, FUEL_MONTHS, FUEL_MONTH_LABEL, FUEL_PRICE } from "../src/data/fuelPrices.ts";
import { checkFuel, monthRange, parseMonths, render } from "./update-fuel-prices.mjs";

// 저장한 자료: 1년치가 빠짐없이 있고 받은 날의 지난달까지다
checkFuel(FUEL_MONTHS);
assert.deepEqual(FUEL_MONTHS.map((row) => row[0]), monthRange(FUEL_MONTHS.at(-1)[0], 13));
assert.ok(FUEL_MONTHS.at(-1)[0] < FUEL_FETCHED_AT.slice(0, 7), "끝나지 않은 달이 들어감");
assert.deepEqual(monthRange("2027-01", 3), ["2026-11", "2026-12", "2027-01"]);

// 받은 표 읽기: 이전 달, 천 단위 쉼표, 두 자리 연도
assert.deepEqual(parseMonths("<th>구분</th><th>A</th><td>2026년11월</td><td>1854.67</td><td>1,841.44</td><p>끝</p>", /구분 A/, 2), { "2026-11": [1854.67, 1841.44] });
assert.deepEqual(parseMonths("<th>기간 A</th><td>26년11월</td><td>1177.59</td><p>끝</p>", /기간 A/, 1), { "2026-11": [1177.59] });
assert.throws(() => parseMonths("<p>점검 중</p>", /구분 A/, 2), /머리글/);

// 이상한 값이면 저장하지 않고 멈춘다
const good = ["2026-10", 1850, 1840, 1140];
assert.throws(() => checkFuel([["2026-10", 1850, 1840]]), /없거나 이상/);
assert.throws(() => checkFuel([good, ["2026-11", 2500, 1840, 1140]]), /25%/);
assert.throws(() => checkFuel([["2026-10", 1100, 1840, 1140]]), /LPG/);
assert.throws(() => checkFuel([good], [["2026-10", 1700, 1840, 1140]]), /저장한 값/);
assert.ok(render([good], "2026-11-07").includes('["2026-10", 1850, 1840, 1140],'));

// 화면: 계산기 3개가 같은 유가와 기준 달을 쓴다
const page = (slug) => readFileSync(`dist/tools/${slug}/index.html`, "utf8");
const ev = page("ev-vs-ice-cost-calculator");
for (const price of Object.values(FUEL_PRICE)) assert.ok(ev.includes(`${price.toLocaleString("ko-KR")}원/L`), `전기차 비교에 ${price}원 없음`);
assert.match(ev, new RegExp(`id="evcFuelPriceInput"[^>]*value="${FUEL_PRICE.gasoline}"`));
assert.match(page("ev-vs-ice-10year-cost"), new RegExp(`iceFuelPrice(&quot;|"):${FUEL_PRICE.gasoline}\\b`));
assert.match(page("hometown-trip-cost-calculator"), new RegExp(`value="${FUEL_PRICE.gasoline.toLocaleString("ko-KR")}"[^>]*data-htc-input="fuelPricePerLiter"|data-htc-input="fuelPricePerLiter"[^>]*value="${FUEL_PRICE.gasoline.toLocaleString("ko-KR")}"`));
for (const slug of ["ev-vs-ice-cost-calculator", "ev-vs-ice-10year-cost", "hometown-trip-cost-calculator"]) assert.ok(page(slug).includes(`${FUEL_MONTH_LABEL} 전국 평균(한국석유공사 오피넷)`), `${slug}: 유가 기준 달 없음`);

console.log(`유가 검사 통과 (${FUEL_MONTH_LABEL}, 휘발유 ${FUEL_PRICE.gasoline}원)`);
