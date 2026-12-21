// 2026년 경찰·소방 봉급표 — 경찰 리포트, 소방 리포트, 경찰·소방 계산기가 함께 쓴다.
// 출처: 인사혁신처 2026년 봉급표, 공무원보수규정 별표 10 (확인일 2026-12-21)
// https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/
import { policeFirePay } from "../../public/scripts/police-fire-pay-2026-core.js";

export const PAY_TABLE_SOURCE_URL = "https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/";

/** 순경(소방사)부터 치안정감(소방정감)까지, 1호봉부터의 월 봉급(원) */
export const POLICE_FIRE_BASE_2026: readonly (readonly number[])[] = [
  // 순경·소방사
  [2133000, 2155600, 2187500, 2229200, 2281100, 2343900, 2418400, 2505600, 2595100, 2680900, 2762900, 2844100, 2922200, 2998100, 3070500, 3140600, 3209100, 3273000, 3335700, 3395400, 3451600, 3506000, 3557600, 3607200, 3654200, 3697100, 3733900, 3769300, 3803400, 3836800, 3869200],
  // 경장·소방교
  [2215300, 2245500, 2290400, 2350700, 2427500, 2522200, 2628900, 2731700, 2829500, 2922200, 3012000, 3099500, 3183800, 3264300, 3341600, 3416300, 3486000, 3553600, 3618500, 3680400, 3739400, 3796100, 3850000, 3902200, 3951600, 3999600, 4039500, 4078000, 4114300, 4149600, 4183800],
  // 경사·소방장
  [2472100, 2493100, 2539000, 2610800, 2710600, 2826000, 2942100, 3059100, 3170300, 3276600, 3376800, 3475200, 3568600, 3657900, 3743200, 3823900, 3901400, 3975500, 4045300, 4111700, 4175200, 4235000, 4293000, 4347900, 4399900, 4449900, 4492000, 4531300, 4569300, 4605800, 4639900],
  // 경위·소방위
  [2507700, 2567700, 2640000, 2758200, 2879500, 3001800, 3125400, 3249000, 3373300, 3490700, 3600800, 3709400, 3812400, 3909100, 4002700, 4090100, 4173700, 4252700, 4327900, 4399300, 4467200, 4531200, 4592000, 4650300, 4705700, 4756500, 4800000, 4841900, 4881500, 4918600, 4954300],
  // 경감·소방경
  [2698600, 2814700, 2933000, 3054900, 3178700, 3305500, 3435100, 3565700, 3697600, 3820800, 3937600, 4051200, 4158400, 4261000, 4357000, 4449500, 4535400, 4618100, 4695400, 4768800, 4837900, 4904700, 4965900, 5025200, 5081100, 5134000, 5183300, 5225600, 5264800, 5303200, 5338600, 5372500],
  // 경정·소방령
  [3126100, 3243100, 3364700, 3491000, 3620600, 3752700, 3887000, 4022900, 4159300, 4296500, 4425000, 4548700, 4666100, 4775600, 4879100, 4976500, 5068100, 5154500, 5236000, 5312400, 5384200, 5451700, 5515300, 5574900, 5631200, 5684200, 5728100, 5770400, 5809200, 5846900],
  // 총경·소방정
  [3619000, 3751300, 3885800, 4023500, 4163000, 4304000, 4446100, 4588900, 4732300, 4875500, 5019900, 5155900, 5282900, 5401600, 5513300, 5618700, 5716500, 5807900, 5893300, 5973100, 6047600, 6117500, 6183200, 6245100, 6301600, 6349600, 6393700, 6436100],
  // 경무관·소방준감
  [4167700, 4307600, 4451700, 4596800, 4744300, 4893200, 5044000, 5195000, 5347400, 5499600, 5652200, 5810200, 5957200, 6093600, 6219400, 6336500, 6445400, 6546700, 6640300, 6728100, 6809300, 6884500, 6953800, 7018800, 7071800, 7122700, 7169800],
  // 치안감·소방감
  [4563500, 4719000, 4876600, 5035600, 5197000, 5358400, 5522100, 5685500, 5850100, 6014400, 6179600, 6350500, 6522400, 6678100, 6821500, 6952900, 7073900, 7184600, 7286800, 7380000, 7465300, 7543500, 7615000, 7673600, 7729500],
  // 치안정감·소방정감
  [4905100, 5068300, 5235600, 5406700, 5582000, 5759400, 5939400, 6120900, 6305100, 6490300, 6675000, 6866100, 7058200, 7250800, 7419100, 7568600, 7701100, 7819100, 7924800, 8019600, 8106800, 8184600, 8250400],
];

/** 상당 직급과 월 직급보조비. 봉급표와 같은 순서 */
export const POLICE_FIRE_GRADES = [
  { equiv: "9급", support: 175_000 },
  { equiv: "8급", support: 175_000 },
  { equiv: "7급", support: 180_000 },
  { equiv: "6급", support: 185_000 },
  { equiv: "6급", support: 185_000 },
  { equiv: "5급", support: 250_000 },
  { equiv: "4급", support: 400_000 },
  { equiv: "3급", support: 500_000 },
  { equiv: "2급", support: 650_000 },
  { equiv: "1급", support: 750_000 },
] as const;

export const JOB_GRADE_SUPPORT: Record<string, number> = Object.fromEntries(
  POLICE_FIRE_GRADES.map(({ equiv, support }) => [equiv, support]),
);

export interface PayStep {
  step: number;
  monthlyBase: number;
  /** 매달 나오는 수당을 더한 세전 월급 */
  monthlyGross: number;
  monthlyNet: number;
}

export interface RankPay {
  equiv: string;
  officialBase1: number;
  steps: PayStep[];
  /** 예시 호봉의 월급과 연봉 */
  pay: ReturnType<typeof policeFirePay>;
}

const payAt = (rank: number, step: number, years: number, extra: number) =>
  policeFirePay({ base: POLICE_FIRE_BASE_2026[rank][step - 1], support: POLICE_FIRE_GRADES[rank].support, years, extra });

/** 근무연수는 (호봉 - 1)년으로 본다. extra는 예시 호봉에만 더하는 월 교대수당 */
export function rankPay(rank: number, exampleStep: number, extra = 0): RankPay {
  return {
    equiv: `${POLICE_FIRE_GRADES[rank].equiv} 상당`,
    officialBase1: POLICE_FIRE_BASE_2026[rank][0],
    steps: POLICE_FIRE_BASE_2026[rank].map((monthlyBase, index) => {
      const { monthlyGross, monthlyNet } = payAt(rank, index + 1, index, 0);
      return { step: index + 1, monthlyBase, monthlyGross, monthlyNet };
    }),
    pay: payAt(rank, exampleStep, exampleStep - 1, extra),
  };
}

/**
 * 2026년 봉급표가 그대로라고 볼 때 30년 동안의 세전 연봉(만원).
 * 한 해에 1호봉씩 오르고 승진하면 1호봉 내려간다.
 * @param promotions [계급 순서, 그 계급이 되는 연차]
 * @param shiftExtra 소방위 이하에게 더하는 월 교대수당
 */
export function careerIncome(promotions: [rank: number, fromYear: number][], shiftExtra = 0): number[] {
  return Array.from({ length: 30 }, (_, index) => {
    const year = index + 1;
    const reached = promotions.filter(([, fromYear]) => fromYear <= year);
    const rank = reached[reached.length - 1][0];
    const step = Math.min(year - (reached.length - 1), POLICE_FIRE_BASE_2026[rank].length);
    return Math.round(payAt(rank, step, index, rank <= 3 ? shiftExtra : 0).annualGross / 10_000);
  });
}

/** 순경·소방사가 근속승진(4년, 5년, 6년 6개월, 8년)만으로 오를 때 */
export const NORMAL_CAREER: [number, number][] = [[0, 1], [1, 5], [2, 10], [3, 17], [4, 25]];
export const FAST_CAREER: [number, number][] = [[0, 1], [1, 3], [2, 6], [3, 10], [4, 16], [5, 24]];
export const OFFICER_CAREER: [number, number][] = [[3, 1], [4, 6], [5, 13], [6, 22]];
