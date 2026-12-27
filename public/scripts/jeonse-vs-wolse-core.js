// 전세 vs 월세 총비용·손익분기 월세 계산 (DOM 없음)
// - 브라우저: /scripts/jeonse-vs-wolse-calculator.js
// - 빌드 시: src/pages/tools/jeonse-vs-wolse-calculator.astro 예시표
import { calcDepositCost } from "./jeonwolse-core.js";

/** 월세 세액공제: 공제율(%)과 1년에 공제되는 월세 한도. 2027년 지급분부터 1,400만원 (조세특례제한법 제95조의2) */
export const RENT_CREDITS = {
  none: { rate: 0, cap: 0, label: "넣지 않음" },
  y27r17: { rate: 17, cap: 14_000_000, label: "2027년 월세, 17%" },
  y27r15: { rate: 15, cap: 14_000_000, label: "2027년 월세, 15%" },
  y26r17: { rate: 17, cap: 10_000_000, label: "2026년 월세, 17%" },
  y26r15: { rate: 15, cap: 10_000_000, label: "2026년 월세, 15%" },
};

/** 1년 치 월세로 돌려받는 세금 */
export const yearlyRentCredit = (rent, { rate, cap }) => (Math.min(Math.max(0, rent) * 12, cap) * rate) / 100;

/** 공제를 뺀 실제 부담이 net 이 되는 월세 */
function rentForNet(net, { rate, cap }) {
  if (!rate || net <= 0) return net;
  const rent = net / (1 - rate / 100);
  return rent * 12 <= cap ? rent : net + yearlyRentCredit(rent, { rate, cap }) / 12;
}

/**
 * 보증금마다 자금비용을 한 번만 센다. 대출로 낸 돈은 이자, 자기 돈은 포기한 운용수익이다.
 * 월세 보증금은 모두 자기 돈으로 본다. 금리는 % 단위, extraFee는 월세 집이 더 내는 월 관리비,
 * guaranteeFee는 거주 기간 전체의 전세보증 보증료다.
 * @param {{ jeonseDeposit: number, jeonseLoan: number, loanRate: number, wolseDeposit: number, rent: number, returnRate: number, months: number, extraFee?: number, guaranteeFee?: number, credit?: { rate: number, cap: number } }} input
 */
export function compareJeonseWolse({ jeonseDeposit, jeonseLoan, loanRate, wolseDeposit, rent, returnRate, months, extraFee = 0, guaranteeFee = 0, credit = RENT_CREDITS.none }) {
  const years = months / 12;
  const appliedLoan = Math.min(jeonseLoan, jeonseDeposit);
  const opportunityRate = returnRate / 100;
  const jeonseTotal = guaranteeFee + calcDepositCost(jeonseDeposit, {
    loanRatio: jeonseDeposit > 0 ? appliedLoan / jeonseDeposit : 0,
    loanRate: loanRate / 100,
    opportunityRate,
    years,
  }).total;
  const wolseDepositCost = calcDepositCost(wolseDeposit, { opportunityRate, years }).total;
  const rentCredit = yearlyRentCredit(rent, credit) * years;
  const wolseTotal = (rent + extraFee) * months + wolseDepositCost - rentCredit;
  return {
    jeonseTotal,
    wolseTotal,
    rentCredit,
    /** 양수면 월세가, 음수면 전세가 그만큼 싸다 */
    diff: jeonseTotal - wolseTotal,
    breakevenRent: rentForNet((jeonseTotal - wolseDepositCost) / months - extraFee, credit),
    loanCapped: jeonseLoan > jeonseDeposit,
    ownCashShort: jeonseDeposit - appliedLoan < wolseDeposit,
  };
}
