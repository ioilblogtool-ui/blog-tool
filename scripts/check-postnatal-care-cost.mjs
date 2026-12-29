// 산후도우미 비용 계산기의 2027년 가격표와 150% 초과 처리 검사.   npm run build && node scripts/check-postnatal-care-cost.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const configText = read("../dist/tools/postnatal-care-cost/index.html").match(/id="postnatalCareConfig"[^>]*>([\s\S]*?)<\/script>/)[1];
const config = JSON.parse(configText);

// 대구 동구 보건소 2027년 표의 본인부담금 (천원, 단축·표준·연장). 가격 − 지원금과 따로 적은 값이다
const payments = {
  "single first": { ga: [76, 309, 693], tonghap: [168, 477, 923], ra: [285, 723, 1199] },
  "single second": { ga: [123, 416, 861], tonghap: [309, 693, 1199], ra: [539, 1036, 1537] },
  "single third_plus": { ga: [93, 370, 800], tonghap: [277, 669, 1168], ra: [507, 992, 1475] },
  "twin base": { ga: [76, 403, 921], tonghap: [268, 719, 1265], ra: [575, 1178, 1764] },
  "twin plus": { ga: [241, 816, 1447], tonghap: [492, 1138, 1831], ra: [868, 1618, 2408] },
  "triplet_plus base": { ga: [116, 961, 2766], tonghap: [575, 1921, 3843], ra: [1325, 2979, 5380] },
  "triplet_plus plus": { ga: [134, 1114, 3207], tonghap: [667, 2227, 4455], ra: [1536, 3453, 6238] },
};
assert.equal(config.POSTNATAL_CARE_RATES_2027.length, 63);
for (const rate of config.POSTNATAL_CARE_RATES_2027) {
  const key = `${rate.birthType} ${rate.childOrder ?? rate.staff}`;
  const index = ["short", "standard", "extended"].indexOf(rate.servicePeriod);
  assert.equal(rate.userPayment, payments[key][rate.incomeType][index] * 1000, `${key} ${rate.incomeType} ${rate.servicePeriod}`);
}

// 화면 요소는 모두 없는 것으로 두고, 이벤트 연결 앞까지만 실행한다
const source = read("../public/scripts/postnatal-care-cost.js").replaceAll("\r\n", "\n").split("\n// 지역마다 묻는 내용이")[0];
const document = { getElementById: (id) => (id === "postnatalCareConfig" ? { textContent: configText } : null) };
const { calculate } = new Function("document", `${source}\nreturn { calculate };`)(document);
const run = (input) => {
  const r = calculate({ startYear: 2027, region: "seoul", birthType: "single", childOrder: "first", staff: "base", incomeType: "tonghap", overIncomeOk: false, useVoucher: true,
    servicePeriod: "standard", careTimeType: "day", localSubsidy: 0, privateExtraCost: 0, ...input });
  return [r.totalPrice, r.governmentSubsidy, r.finalUserPayment, r.sourceBadge];
};
const over = { incomeType: "ra" };
assert.deepEqual(run({}), [1512000, 1035000, 477000, "공식"]);
assert.deepEqual(run({ startYear: 2026 }), [1464000, 1002000, 462000, "공식"]);
assert.deepEqual(run(over), [1512000, 789000, 723000, "공식"]);
assert.deepEqual(run({ ...over, region: "gyeonggi" }), [1512000, 0, 1512000, "공식"]);
assert.deepEqual(run({ ...over, region: "gyeonggi", childOrder: "second" }), [2268000, 0, 2268000, "공식"]);
assert.deepEqual(run({ ...over, region: "incheon" }), [1512000, 0, 1512000, "공식"]);
assert.deepEqual(run({ ...over, region: "incheon", childOrder: "second" }), [2268000, 1232000, 1036000, "공식"]);
assert.deepEqual(run({ ...over, startYear: 2026, birthType: "triplet_plus", staff: "plus", servicePeriod: "short" }), [6408000, 4914000, 1494000, "공식"]);

// 지원 여부를 확인하지 못한 지역의 첫째 단태아는 지원금 없이 계산하고 "확인 필요"로 표시한다
for (const region of ["busan", "daegu", "daejeon", "gwangju", "local"]) {
  assert.deepEqual(run({ ...over, region }), [1512000, 0, 1512000, "확인 필요"]);
  assert.deepEqual(run({ ...over, region, overIncomeOk: true }), [1512000, 789000, 723000, "공식"]);
  assert.deepEqual(run({ ...over, region, childOrder: "second" }), [2268000, 1232000, 1036000, "공식"]);
  assert.deepEqual(run({ ...over, region, useVoucher: false }), [1512000, 0, 1512000, "공식"]);
}
console.log("OK");
