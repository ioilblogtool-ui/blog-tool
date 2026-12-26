// 대표팀 선수 1인당 포상금 (DOM 없음). 만원 단위
/** 기본 수당 + 조별리그 승·무 수당 + 토너먼트 승리 수당(이긴 라운드까지 누적) + 최종 단계 포상금 */
export function playerBonus({ stage, wins, draws }, rule) {
  const group = wins * rule.winBonus + draws * rule.drawBonus;
  const knockout = rule.knockoutWins.slice(0, rule.stageWins[stage]).reduce((sum, value) => sum + value, 0);
  return { base: rule.base, group, knockout, stage: rule.stageBonus[stage], total: rule.base + group + knockout + rule.stageBonus[stage] };
}
