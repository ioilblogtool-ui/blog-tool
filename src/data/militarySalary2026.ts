// ============================================================
// 2026 군인 봉급표 리포트 데이터
// 봉급·세후 추정: militaryPayTable2026.ts
// 수당: 공무원수당 등에 관한 규정 (시행 2026-10-02, 확인일 2026-12-22)
// ============================================================
import { GENERAL_BASE_2026, NCO_BASE_2026, OFFICER_BASE_2026, SOLDIER_BASE_2026, militaryMonthlyNet } from "./militaryPayTable2026.ts";

export type SoldierPay = {
  rank: string;
  rankEn: string;
  monthlyBase: number;
  monthlyNet: number;
  serviceMonths: string;
  note: string;
};

export type NCOStep = {
  rank: string;
  step: number;
  monthlyBase: number;
  annualGross: number;
  monthlyNet: number;
};

export type OfficerStep = {
  rank: string;
  rankGroup: "위관" | "영관" | "장성" | "준사관";
  /** 대장·중장은 호봉이 없어 null */
  step: number | null;
  monthlyBase: number;
  annualGross: number;
  monthlyNet: number;
};

export type MilitaryAllowance = {
  name: string;
  amount: string;
  condition: string;
  type: "fixed" | "special" | "annual";
};

export type CivilianCompRow = {
  category: string;
  military: string;
  civilian: string;
  note: string;
};

export type MilitaryFAQ = {
  q: string;
  a: string;
};

// ─── Meta ─────────────────────────────────────────────────
export const ML_META = {
  title: "2026 군인 봉급표 | 병장 150만 원, 하사·소위 호봉별 월급",
  description:
    "2026년 군인 봉급표를 이병부터 대장까지 전 호봉으로 정리. 병장 월 150만 원, 하사 1호봉 213만 3,000원. 세후 추정 월급과 주택수당·직급보조비 등 수당표 제공.",
} as const;

export const ML_HERO_STATS = [
  { label: "2026 이병 월급", value: SOLDIER_BASE_2026[0].monthlyBase, sub: "공제 없이 그대로 지급" },
  { label: "2026 병장 월급", value: SOLDIER_BASE_2026[3].monthlyBase, sub: "공제 없이 그대로 지급" },
  { label: "하사 1호봉 봉급", value: NCO_BASE_2026.하사[0], sub: "수당 제외, 세전" },
  { label: "소위 1호봉 봉급", value: OFFICER_BASE_2026.소위[0], sub: "수당 제외, 세전" },
];

// ─── 병사 봉급표 ──────────────────────────────────────────
const SOLDIER_INFO: Record<string, Pick<SoldierPay, "rankEn" | "serviceMonths" | "note">> = {
  이병: { rankEn: "Private", serviceMonths: "입대 후 1~2개월", note: "2개월을 채우면 일병 진급 심사 대상" },
  일병: { rankEn: "Private 1st Class", serviceMonths: "3~8개월", note: "6개월을 채우면 상병 진급 심사 대상" },
  상병: { rankEn: "Corporal", serviceMonths: "9~14개월", note: "6개월을 채우면 병장 진급 심사 대상" },
  병장: { rankEn: "Sergeant", serviceMonths: "15개월~전역", note: "육군 18개월 복무 기준 병장 기간은 4개월" },
};

/** 병 급여는 비과세이고 건강보험 직장가입자·군인연금 대상이 아니어서 세후가 봉급과 같다 */
export const SOLDIER_PAY: SoldierPay[] = SOLDIER_BASE_2026.map(({ rank, monthlyBase }) => ({
  rank,
  monthlyBase,
  monthlyNet: monthlyBase,
  ...SOLDIER_INFO[rank],
}));

const payRow = (monthlyBase: number) => ({
  monthlyBase,
  annualGross: monthlyBase * 12,
  monthlyNet: militaryMonthlyNet(monthlyBase).monthlyNet,
});

// ─── 부사관 봉급표 ────────────────────────────────────────
export const NCO_STEPS: NCOStep[] = Object.entries(NCO_BASE_2026).flatMap(([rank, bases]) =>
  bases.map((base, index) => ({ rank, step: index + 1, ...payRow(base) })),
);

// ─── 장교·준사관 봉급표 ───────────────────────────────────
const OFFICER_GROUP: Record<string, OfficerStep["rankGroup"]> = {
  준위: "준사관", 소위: "위관", 중위: "위관", 대위: "위관", 소령: "영관", 중령: "영관", 대령: "영관", 준장: "장성", 소장: "장성",
};

export const OFFICER_STEPS: OfficerStep[] = [
  ...Object.entries(OFFICER_BASE_2026).flatMap(([rank, bases]) =>
    bases.map((base, index) => ({ rank, rankGroup: OFFICER_GROUP[rank], step: index + 1, ...payRow(base) })),
  ),
  ...Object.entries(GENERAL_BASE_2026).map(([rank, base]) => ({ rank, rankGroup: "장성" as const, step: null, ...payRow(base) })),
];

// ─── 수당 구조 ────────────────────────────────────────────
export const MILITARY_ALLOWANCES: MilitaryAllowance[] = [
  {
    name: "직급보조비",
    amount: "월 16.5만~90만 원",
    condition:
      "하사 16.5만, 중사·소위·중위 17.5만, 상사 18만, 원사 18.5만, 준위 20만, 대위 25만, 소령 40만, 중령 50만, 대령 65만, 준장 75만, 소장 90만 원. 소장 이하는 전용승용차량을 받으면 감액. 중장은 95만 원에 30만 원, 대장은 124만 원에 41만 원을 더해 받음",
    type: "fixed",
  },
  { name: "정액급식비", amount: "월 16만 원", condition: "하사 이상. 지원하지 않고 임용된 하사는 제외", type: "fixed" },
  { name: "주택수당", amount: "월 16만 원", condition: "하사 이상 중령 이하. 정부가 소유하거나 빌린 주택에 임차료 없이 살면 제외", type: "fixed" },
  { name: "가족수당", amount: "배우자 월 4만 원", condition: "첫째 자녀 5만, 둘째 8만, 셋째부터 12만 원. 그 밖의 부양가족은 1명당 2만 원", type: "fixed" },
  { name: "위험근무수당", amount: "봉급의 30·50·70% 이하", condition: "낙하산 강하, 잠수, 불발탄 제거 등 업무 등급별. 하사 이하는 장기하사 최저 호봉 봉급이 기준", type: "special" },
  { name: "특수업무수당", amount: "업무별로 다름", condition: "규정 별표 11에 정한 업무를 맡은 경우", type: "special" },
  { name: "시간외근무수당", amount: "계급별 기준호봉으로 계산", condition: "근무명령에 따라 정해진 시간 외에 근무한 경우", type: "special" },
  { name: "명절휴가비", amount: "봉급의 60%씩 연 2회", condition: "설날과 추석날 재직 중인 경우", type: "annual" },
  { name: "정근수당", amount: "봉급의 10~50%씩 연 2회", condition: "1월과 7월에 근무연수별로 지급. 매달 받는 가산금은 3만~13만 원이며 의무복무기간이 3년 이하인 군인은 가산금 제외", type: "annual" },
];

// ─── 민간 비교 ────────────────────────────────────────────
export const CIVILIAN_COMP: CivilianCompRow[] = [
  {
    category: "급여 결정",
    military: "계급·호봉별 봉급표와 수당 규정",
    civilian: "회사별 연봉 계약과 취업규칙",
    note: "군인 봉급은 공무원보수규정 별표로 매년 공개",
  },
  {
    category: "주거",
    military: "관사 등 군 주거 또는 주택수당 월 16만 원",
    civilian: "회사별 복지에 따라 다름",
    note: "주택수당은 하사 이상 중령 이하 대상",
  },
  {
    category: "연금",
    military: "군인연금. 20년 이상 복무하면 퇴직 때부터 퇴역연금",
    civilian: "국민연금. 정해진 수급 연령부터 노령연금",
    note: "군인연금 기여금은 기준소득월액의 7%",
  },
];

// ─── FAQ ──────────────────────────────────────────────────
export const MILITARY_FAQ: MilitaryFAQ[] = [
  {
    q: "2026년 병장 월급은 얼마인가요?",
    a: "월 150만 원입니다. 이병 75만 원, 일병 90만 원, 상병 120만 원입니다. 최저복무기간대로 진급하면 육군 18개월 동안 받는 봉급은 약 2,010만 원으로 추정됩니다.",
  },
  {
    q: "병사 월급에서 세금을 떼나요?",
    a: "떼지 않습니다. 복무 중인 병이 받는 급여는 소득세 비과세이고, 현역병은 건강보험 직장가입자와 군인연금 적용 대상이 아닙니다.",
  },
  {
    q: "하사와 소위의 2026년 초봉은 얼마인가요?",
    a: "1호봉 봉급은 하사 2,133,000원, 소위 2,150,400원입니다. 여기에 직급보조비와 정액급식비, 조건에 따라 주택수당 등이 더해집니다. 지원하지 않고 임용된 하사는 봉급이 월 150만 원이며 직급보조비와 정액급식비를 받지 않습니다.",
  },
  {
    q: "군인은 봉급 외에 어떤 수당을 받나요?",
    a: "하사 이상은 매달 직급보조비와 정액급식비 16만 원을 받고, 조건에 따라 주택수당 16만 원과 가족수당을 받습니다. 명절휴가비는 설과 추석에 봉급의 60%씩, 정근수당은 1월과 7월에 근무연수별로 나옵니다. 지원하지 않고 임용된 하사는 직급보조비, 정액급식비, 가족수당, 명절휴가비, 정근수당 대상이 아닙니다.",
  },
  {
    q: "군인연금은 언제부터 받을 수 있나요?",
    a: "20년 이상 복무하고 퇴직하면 그때부터 퇴역연금을 받습니다(군인연금법 제21조). 연금액은 복무기간 1년마다 평균기준소득월액의 1.9%입니다.",
  },
  {
    q: "2027년 군인 봉급표는 나왔나요?",
    a: "2026년 12월 22일 현재 공포되지 않았습니다. 2027년 예산에는 공통 인상률 3.9%와 하사·중사·소위·중위 등 저연차 초급간부 기본급 최대 5.9% 인상이 반영됐다고 보도됐습니다. 병 봉급의 2027년 금액은 확인되지 않았습니다.",
  },
];
