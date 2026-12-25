// ============================================================
// retirementDcDbCalculator.ts
// DB형 vs DC형 퇴직연금 전환 계산기 데이터
// ============================================================

export interface DbDcScenario {
  dcReturnRate: number;   // DC 운용 수익률 %
  label: string;
  description: string;
  color: string;
}

export interface SalaryGrowthPreset {
  id: string;
  label: string;
  annualGrowthRate: number;  // 연봉 인상률 %
  description: string;
}

// ─── DC 수익률 시나리오 ──────────────────────────────────
export const DC_SCENARIOS: DbDcScenario[] = [
  { dcReturnRate: 2.0,  label: "예금·채권",        description: "원금 보장형 상품 위주", color: "#94a3b8" },
  { dcReturnRate: 5.0,  label: "혼합형",            description: "주식 30% + 채권 70%",  color: "#60a5fa" },
  { dcReturnRate: 8.0,  label: "S&P500 ETF",        description: "미국 지수 ETF 중심",   color: "#34d399" },
  { dcReturnRate: 10.0, label: "나스닥100 ETF",      description: "기술주 ETF 중심",      color: "#f59e0b" },
  { dcReturnRate: 12.0, label: "공격형 고수익",      description: "변동성이 큰 가정",   color: "#f87171" },
];

// ─── 연봉 인상률 프리셋 ───────────────────────────────────
export const SALARY_GROWTH_PRESETS: SalaryGrowthPreset[] = [
  { id: "low",    label: "낮음 (1~2%)",    annualGrowthRate: 1.5, description: "물가 상승분 수준" },
  { id: "avg",    label: "평균 (3~4%)",    annualGrowthRate: 3.5, description: "대기업 평균 수준" },
  { id: "high",   label: "높음 (5~7%)",    annualGrowthRate: 6.0, description: "빠른 성장 직군" },
  { id: "freeze", label: "동결 (0%)",       annualGrowthRate: 0,   description: "임금 피크제 적용" },
];

// ─── FAQ ─────────────────────────────────────────────────
export const FAQ = [
  {
    q: "운용 수익률이 몇 %면 DC형이 유리한가요?",
    a: "앞으로의 근속분만 보면 기준은 연봉 인상률입니다. 운용 수익률이 연봉 인상률과 같으면 두 제도의 퇴직금이 같고, 더 높으면 DC형, 더 낮으면 DB형이 유리합니다. 연봉 6,000만원에 매년 3.5% 오르고 20년 더 다닌다면 DB형은 약 1억 9,225만원이며, DC형은 연 3.5%를 넘게 굴려야 이보다 많아집니다.",
  },
  {
    q: "이미 다닌 기간의 퇴직금은 어떻게 되나요?",
    a: "이 계산기는 앞으로 다닐 기간만 비교합니다. DB형을 유지하면 이미 다닌 기간에도 퇴직 직전 임금이 적용되지만, DC형으로 바꾸면서 과거분까지 옮기면 전환 시점 임금으로 정산됩니다. 그래서 근속이 길고 앞으로 연봉이 많이 오를 사람은 결과보다 DB형이 더 유리할 수 있습니다.",
  },
  {
    q: "DB형과 DC형 퇴직연금의 핵심 차이는?",
    a: "DB형(확정급여형)은 퇴직 직전 3개월 평균임금 × 근속연수로 퇴직금이 결정됩니다. 회사가 운용 위험을 부담합니다. DC형(확정기여형)은 매년 연봉의 1/12이 내 계좌에 입금되고, 내가 직접 ETF·펀드로 운용합니다. 운용 수익에 따라 퇴직금이 달라집니다.",
  },
  {
    q: "DC형이 유리한 경우는?",
    a: "① 운용 수익률(ETF 등)이 연봉 인상률보다 높을 때 ② 이직이 잦아 누적 근속 기간이 짧을 때 ③ 임금 피크제 적용 예정인 경우 ④ 직접 투자에 관심이 있고 장기 우상향 자산에 투자할 때 유리합니다.",
  },
  {
    q: "DB형이 유리한 경우는?",
    a: "① 연봉 인상률이 높고 장기 근속 예정인 경우 ② 투자에 관심이 없거나 원금 손실이 불안한 경우 ③ 퇴직이 가까워 복리 운용 기간이 짧은 경우 유리합니다. 임금 피크제 없이 꾸준히 연봉이 오르는 직장인이라면 DB가 유리할 수 있습니다.",
  },
  {
    q: "DC형으로 전환하면 퇴직연금 계좌에서 ETF를 살 수 있나요?",
    a: "네, DC형 퇴직연금 계좌에서 국내 상장 ETF를 매매할 수 있습니다. 단, 레버리지·인버스 ETF는 편입이 제한됩니다. S&P500, 나스닥100, 미국배당 ETF 등은 편입 가능합니다.",
  },
  {
    q: "한번 DC형으로 전환하면 다시 DB형으로 돌아갈 수 있나요?",
    a: "일반적으로 DC → DB 재전환은 불가능합니다. 회사 규정에 따라 다를 수 있으나, 대부분 DC 전환은 되돌릴 수 없습니다. 전환 전 충분히 시뮬레이션해보세요.",
  },
  {
    q: "이 계산기 결과가 실제 퇴직금과 다를 수 있나요?",
    a: "네, 이 계산기는 참고용 시뮬레이션입니다. 실제 퇴직금은 상여금 포함 여부, 수당, 회사 적립 방식에 따라 달라질 수 있습니다. 정확한 계산은 회사 인사팀이나 퇴직연금 운용사에 문의하세요.",
  },
];
