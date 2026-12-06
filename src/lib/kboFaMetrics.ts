import type { KboFaApprovedPlayer } from "../data/kboFa2027";
import { KBO_FA_TEAMS, type KboFaContract, type KboFaTeamId } from "../data/kboFaContracts";

export type KboFaStatus = "retained" | "transferred" | "unsigned" | "closed";

export interface KboFaMarketRow {
  readonly player: KboFaApprovedPlayer;
  readonly contract: KboFaContract | null;
  readonly status: KboFaStatus;
}

export function buildKboFaMarket(
  season: number,
  approved: readonly KboFaApprovedPlayer[],
  contracts: readonly KboFaContract[],
): KboFaMarketRow[] {
  const contractsByPlayer = new Map<string, KboFaContract>();
  const approvedById = new Map(approved.map((player) => [player.playerId, player]));

  if (approvedById.size !== approved.length) {
    throw new Error(`${season} FA 승인 명단에 중복 선수가 있습니다.`);
  }

  for (const contract of contracts) {
    if (contract.faSeason !== season || contract.kind !== "fa") continue;

    const player = approvedById.get(contract.playerId);
    if (player?.originalTeamId !== contract.priorTeamId || !player) {
      throw new Error(`FA 계약의 승인 선수 또는 원소속이 일치하지 않습니다. ${contract.id}`);
    }
    if (contractsByPlayer.has(contract.playerId)) {
      throw new Error(`같은 FA 시즌에 중복 계약이 있습니다. ${contract.id}`);
    }
    contractsByPlayer.set(contract.playerId, contract);
  }

  return approved.map((player) => {
    const contract = contractsByPlayer.get(player.playerId) ?? null;
    if (!contract) {
      return { player, contract, status: player.officialExit ? "closed" : "unsigned" };
    }
    const status = player.originalTeamId === contract.signedTeamId ? "retained" : "transferred";
    return { player, contract, status };
  });
}

export function summarizeKboFaTeamSpend(rows: readonly KboFaMarketRow[]) {
  return summarizeKboFaContractSpend(rows.flatMap(({ contract }) => contract ? [contract] : []));
}

export function summarizeKboFaContractSpend(contracts: readonly KboFaContract[]) {
  return Object.keys(KBO_FA_TEAMS).map((teamId) => {
    const teamContracts = contracts.filter((contract) => contract.kind === "fa" && contract.signedTeamId === teamId);
    const maxTotals = teamContracts.flatMap(({ maxTotalWon }) =>
      maxTotalWon === null ? [] : [maxTotalWon],
    );
    const guaranteedTotals = teamContracts.flatMap(({ verifiedGuaranteedTotalWon }) =>
      verifiedGuaranteedTotalWon === null ? [] : [verifiedGuaranteedTotalWon],
    );

    return {
      teamId: teamId as KboFaTeamId,
      contractCount: teamContracts.length,
      maxTotalKnownCount: maxTotals.length,
      maxTotalWon: maxTotals.length ? maxTotals.reduce((sum, value) => sum + value, 0) : null,
      guaranteedTotalKnownCount: guaranteedTotals.length,
      guaranteedTotalWon: guaranteedTotals.length
        ? guaranteedTotals.reduce((sum, value) => sum + value, 0)
        : null,
    };
  });
}

// 연평균 동률은 표시 반올림과 독립적으로 계약 금액과 기간을 교차 곱해 판정한다.
type FaRankMetric = "total" | "annual" | "guaranteed";

export function rankKboFaContracts(
  contracts: readonly KboFaContract[],
  metric: FaRankMetric,
  limit?: number,
) {
  const entries = contracts.flatMap((contract) => {
    if (contract.kind !== "fa") return [];
    const won = metric === "guaranteed" ? contract.verifiedGuaranteedTotalWon : contract.maxTotalWon;
    const years = metric === "annual" ? contract.maxYears : 1;
    return won === null || years === null || years <= 0 ? [] : [{ contract, won, years }];
  });
  const compare = (a: (typeof entries)[number], b: (typeof entries)[number]) =>
    b.won * a.years - a.won * b.years;
  entries.sort((a, b) => compare(a, b) || b.contract.announcedOn.localeCompare(a.contract.announcedOn)
    || a.contract.id.localeCompare(b.contract.id));

  let rank = 0;
  return entries.flatMap((entry, index) => {
    if (index === 0 || compare(entries[index - 1], entry) !== 0) rank = index + 1;
    return limit !== undefined && rank > limit ? [] : [{
      contract: entry.contract,
      valueWon: entry.won / entry.years,
      rank,
    }];
  });
}
