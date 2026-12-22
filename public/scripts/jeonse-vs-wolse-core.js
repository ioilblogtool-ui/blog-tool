// 전세 vs 월세 총비용·손익분기 월세 계산 (DOM 없음)
// - 브라우저: /scripts/jeonse-vs-wolse-calculator.js
// - 빌드 시: src/pages/tools/jeonse-vs-wolse-calculator.astro 예시표
import { calcDepositCost } from "./jeonwolse-core.js";

/**
 * 보증금마다 자금비용을 한 번만 센다. 대출로 낸 돈은 이자, 자기 돈은 포기한 운용수익이다.
 * 월세 보증금은 모두 자기 돈으로 본다. 금리는 % 단위, extraFee는 월세 집이 더 내는 월 관리비다.
 * @param {{ jeonseDeposit: number, jeonseLoan: number, loanRate: number, wolseDeposit: number, rent: number, returnRate: number, months: number, extraFee?: number }} input
 */
export function compareJeonseWolse({ jeonseDeposit, jeonseLoan, loanRate, wolseDeposit, rent, returnRate, months, extraFee = 0 }) {
  const years = months / 12;
  const appliedLoan = Math.min(jeonseLoan, jeonseDeposit);
  const opportunityRate = returnRate / 100;
  const jeonseTotal = calcDepositCost(jeonseDeposit, {
    loanRatio: jeonseDeposit > 0 ? appliedLoan / jeonseDeposit : 0,
    loanRate: loanRate / 100,
    opportunityRate,
    years,
  }).total;
  const wolseDepositCost = calcDepositCost(wolseDeposit, { opportunityRate, years }).total;
  const wolseTotal = (rent + extraFee) * months + wolseDepositCost;
  return {
    jeonseTotal,
    wolseTotal,
    /** 양수면 월세가, 음수면 전세가 그만큼 싸다 */
    diff: jeonseTotal - wolseTotal,
    breakevenRent: (jeonseTotal - wolseDepositCost) / months - extraFee,
    loanCapped: jeonseLoan > jeonseDeposit,
    ownCashShort: jeonseDeposit - appliedLoan < wolseDeposit,
  };
}
