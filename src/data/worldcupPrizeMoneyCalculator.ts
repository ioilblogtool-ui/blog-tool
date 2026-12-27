// worldcupPrizeMoneyCalculator.ts
// 월드컵 포상금 계산기 — 데이터

import { KWSS_EXCHANGE_RATES } from "./koreaWorldcupSquadSalary2026";

export type FinalStage = "GROUP_OUT" | "ROUND32" | "ROUND16" | "QUARTER" | "SEMI" | "THIRD" | "FINAL" | "WINNER";

export interface StageOption {
  code: FinalStage;
  label: string; // "조별리그 탈락" 등
  shortLabel: string; // "조별리그", "16강" 등 (그래프/표 라벨용)
}

export interface PageFaqItem {
  question: string;
  answer: string;
}

export const WPM_META = {
  slug: "worldcup-prize-money-calculator",
  title: "월드컵 포상금 계산기 2026 | 대표팀 1인당 8,000만원 계산 근거",
  subtitle: "대표팀 성적 단계별 FIFA 협회 상금과 선수단 포상금을 비교합니다.",
  methodology:
    "대한축구협회가 2026년 5월 25일 발표한 북중미 월드컵 포상금 기준과 FIFA 상금표로 계산합니다. 한국은 조별리그 1승 2패로 탈락해 선수 1인당 8,000만원을 받습니다.",
  caution:
    "실제 포상금 지급 기준, 세금, 선수단 배분 방식은 대한축구협회 공식 발표와 다를 수 있는 참고용 추정입니다.",
  updatedAt: "2026년 12월 기준",
};

export const STAGE_ORDER: StageOption[] = [
  { code: "GROUP_OUT", label: "조별리그 탈락", shortLabel: "조별리그" },
  { code: "ROUND32", label: "32강", shortLabel: "32강" },
  { code: "ROUND16", label: "16강", shortLabel: "16강" },
  { code: "QUARTER", label: "8강", shortLabel: "8강" },
  { code: "SEMI", label: "4위", shortLabel: "4위" },
  { code: "THIRD", label: "3위", shortLabel: "3위" },
  { code: "FINAL", label: "준우승", shortLabel: "준우승" },
  { code: "WINNER", label: "우승", shortLabel: "우승" },
];

// FIFA 성적 상금 (USD). 2026년 4월 인상 뒤 금액. 참가 준비금 250만 달러는 따로 받으므로 넣지 않았다.
export const FIFA_PRIZE_TABLE: Record<FinalStage, number> = {
  GROUP_OUT: 10_000_000,
  ROUND32: 12_000_000,
  ROUND16: 16_000_000,
  QUARTER: 20_000_000,
  SEMI: 28_000_000,
  THIRD: 30_000_000,
  FINAL: 34_000_000,
  WINNER: 51_000_000,
};

// 대한축구협회 선수단 포상금 (1인당 만원). 2026-05-25 발표
export const KFA_BONUS_RULE = {
  base: 5000,
  winBonus: 3000,
  drawBonus: 1000,
  // 32강, 16강, 8강, 준결승, 결승에서 이겼을 때의 승리 수당
  knockoutWins: [5000, 8000, 14000, 20000, 30000],
  // 최종 단계까지 이긴 토너먼트 경기 수. 3·4위전 승리 수당은 발표되지 않아 넣지 않았다.
  stageWins: { GROUP_OUT: 0, ROUND32: 0, ROUND16: 1, QUARTER: 2, SEMI: 3, THIRD: 3, FINAL: 4, WINNER: 5 } as Record<FinalStage, number>,
  stageBonus: { GROUP_OUT: 0, ROUND32: 10000, ROUND16: 20000, QUARTER: 30000, SEMI: 40000, THIRD: 45000, FINAL: 50000, WINNER: 60000 } as Record<FinalStage, number>,
};

export const SQUAD_SIZE = 26; // FIFA 월드컵 등록 엔트리 기준
export const OTHER_INCOME_TAX_RATE = 0.22; // 기타소득 단순 가정(소득세 20% + 지방소득세 2%)

// 손흥민 비교용 (koreaWorldcupSquadSalary2026.ts와 동일 출처/금액 — 갱신 시 두 파일 모두 확인)
export const SON_HEUNGMIN_SALARY_USD = 11_200_000;

export const DEFAULT_EXCHANGE_RATE =
  KWSS_EXCHANGE_RATES.find((r) => r.code === "USD")?.krwRate ?? 1375;

export const WPM_FAQ: PageFaqItem[] = [
  {
    question: "2026 월드컵 대표팀은 실제로 얼마를 받나요?",
    answer:
      "조별리그 1승 2패로 탈락해 선수 1인당 8,000만원입니다. 기본 수당 5,000만원에 1승 수당 3,000만원을 더한 금액이고, 26명 합계는 20억 8,000만원입니다.",
  },
  {
    question: "FIFA 협회 상금은 어디서 가져온 데이터인가요?",
    answer:
      "2026년 4월 FIFA 평의회가 인상한 뒤의 단계별 상금(조별리그 탈락 1,000만 달러, 우승 5,100만 달러)을 썼습니다. 인상 전 금액을 싣는 매체도 있습니다. 준비금 250만 달러는 모든 참가국이 따로 받습니다. 이 돈은 선수 개인이 아니라 각국 축구협회에 지급됩니다.",
  },
  {
    question: "선수단 포상금은 어떤 기준으로 계산하나요?",
    answer:
      "대한축구협회가 2026년 5월 25일 발표한 기준입니다. 기본 5,000만원에 조별리그 승리 3,000만원·무승부 1,000만원, 토너먼트 승리 수당(32강 5,000만원부터 결승 3억원까지), 최종 단계 포상금(32강 1억원부터 우승 6억원까지)을 더합니다.",
  },
  {
    question: "세후 추정액은 정확한 금액인가요?",
    answer:
      "아닙니다. 포상금을 기타소득으로 보고 22%(소득세 20% + 지방소득세 2%)를 단순 차감한 참고용 추정치입니다. 실제로는 비과세 여부, 증여세 적용, 소속 구단과의 계약 조건 등에 따라 실수령액이 달라질 수 있습니다.",
  },
  {
    question: "선수단 26명에게 똑같이 나눠주나요?",
    answer:
      "이 계산기는 선수단 26명에게 균등 배분한다고 가정한 단순 추정입니다. 실제로는 코칭스태프·지원 스태프도 포상금을 나눠 받을 수 있고, 출전 경기 수나 기여도에 따라 배분 비율이 달라질 수 있습니다.",
  },
];

export const WPM_RELATED_LINKS = [
  { href: "/reports/worldcup-squad-salary-total-comparison-2026/", label: "월드컵 대표팀 연봉 순위 2026" },
  { href: "/tools/bonus-after-tax-calculator/", label: "성과급 세후 계산기" },
  { href: "/tools/salary-tier/", label: "연봉 티어 계산기" },
];
