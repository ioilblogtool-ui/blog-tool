// 산후도우미 비용 계산기의 사태아 이상(D형) 가격 검사.   npm run build && node scripts/check-postnatal-quad.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const configText = read("../dist/tools/postnatal-care-cost/index.html").match(/id="postnatalCareConfig"[^>]*>([\s\S]*?)<\/script>/)[1];
// 화면 요소는 모두 없는 것으로 두고, 이벤트 연결 앞까지만 실행한다
const source = read("../public/scripts/postnatal-care-cost.js").replaceAll("\r\n", "\n").split("\n// 지역마다 묻는 내용이")[0];
const document = { getElementById: (id) => (id === "postnatalCareConfig" ? { textContent: configText } : null) };
const { calculate } = new Function("document", `${source}\nreturn { calculate };`)(document);
const run = (input) => {
  const r = calculate({ startYear: 2027, region: "seoul", birthType: "quad_plus", childOrder: "first", staff: "base", incomeType: "tonghap", overIncomeOk: false, useVoucher: true,
    servicePeriod: "standard", careTimeType: "day", localSubsidy: 0, privateExtraCost: 0, ...input });
  return [r.totalPrice, r.governmentSubsidy, r.finalUserPayment];
};

// 대구 동구 보건소 표의 가격과 본인부담금 (천원, 단축·표준·연장). 본인부담금은 가격 − 지원금과 따로 적은 값이다
const official = {
  "2026 base": { price: [5976, 9960, 15936], ga: [122, 1008, 2901], tonghap: [604, 2014, 4030], ra: [1390, 3124, 5643] },
  "2026 plus": { price: [8544, 14240, 22784], ga: [175, 1451, 4180], tonghap: [870, 2902, 5806], ra: [2002, 4500, 8129] },
  "2027 base": { price: [6144, 10240, 16384], ga: [125, 1036, 2983], tonghap: [621, 2070, 4143], ra: [1429, 3211, 5801] },
  "2027 plus": { price: [8784, 14640, 23424], ga: [180, 1491, 4297], tonghap: [895, 2984, 5969], ra: [2059, 4626, 8357] },
};
let cells = 0;
for (const [key, row] of Object.entries(official)) {
  const [year, staff] = key.split(" ");
  for (const incomeType of ["ga", "tonghap", "ra"]) {
    ["short", "standard", "extended"].forEach((servicePeriod, i) => {
      const [price, , payment] = run({ startYear: Number(year), staff, incomeType, servicePeriod });
      assert.deepEqual([price, payment], [row.price[i] * 1000, row[incomeType][i] * 1000], `${key} ${incomeType} ${servicePeriod}`);
      cells += 1;
    });
  }
}
assert.equal(cells, 36);
assert.deepEqual(run({}), [10240000, 8170000, 2070000]);
assert.deepEqual(run({ incomeType: "ra", region: "gyeonggi" }), [10240000, 0, 10240000]);
assert.deepEqual(run({ birthType: "triplet_plus" }), [9480000, 7559000, 1921000]);
console.log("OK");
