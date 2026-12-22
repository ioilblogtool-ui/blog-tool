// 전세 vs 월세 계산 검증. 기대값은 설계 문서의 손계산 값
import assert from "node:assert/strict";
import { compareJeonseWolse } from "../public/scripts/jeonse-vs-wolse-core.js";

const base = { jeonseDeposit: 300_000_000, jeonseLoan: 200_000_000, loanRate: 4, wolseDeposit: 50_000_000, rent: 800_000, returnRate: 3, months: 24 };
const cases = {
  "A 기본값": [{}, 22_000_000, 22_200_000, 791_667],
  "B 12개월": [{ months: 12 }, 11_000_000, 11_100_000, 791_667],
  "C 관리비 포함": [{ extraFee: 100_000 }, 22_000_000, 24_600_000, 691_667],
  "D 대출 없음": [{ jeonseLoan: 0 }, 18_000_000, 22_200_000, 625_000],
  "E 대출이 보증금 초과": [{ jeonseDeposit: 100_000_000 }, 8_000_000, 22_200_000, 208_333, true, true],
  "F 월세 보증금이 더 큼": [{ jeonseDeposit: 100_000_000, jeonseLoan: 0, wolseDeposit: 200_000_000 }, 6_000_000, 31_200_000, -250_000, false, true],
  "G 금리 5%": [{ loanRate: 5 }, 26_000_000, 22_200_000, 958_333],
  "H 전세보증금 0": [{ jeonseDeposit: 0 }, 0, 22_200_000, -125_000, true, true],
};
for (const [name, [change, jeonse, wolse, breakeven, capped = false, short = false]] of Object.entries(cases)) {
  const r = compareJeonseWolse({ ...base, ...change });
  assert.deepEqual([r.jeonseTotal, r.wolseTotal, r.breakevenRent].map(Math.round), [jeonse, wolse, breakeven], name);
  assert.equal(Math.round(r.diff), jeonse - wolse, name);
  assert.deepEqual([r.loanCapped, r.ownCashShort], [capped, short], name);
}
const table = [3, 4, 5].map((loanRate) => [30_000_000, 50_000_000, 100_000_000].map((wolseDeposit) => Math.round(compareJeonseWolse({ ...base, loanRate, wolseDeposit }).breakevenRent)));
assert.deepEqual(table, [[675_000, 625_000, 500_000], [841_667, 791_667, 666_667], [1_008_333, 958_333, 833_333]]);
console.log("전세 vs 월세 계산 검증 통과");
