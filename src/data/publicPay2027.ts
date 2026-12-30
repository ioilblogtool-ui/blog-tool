// 2026-12-29 국무회의에서 의결된 2027년 공무원 보수·수당. 경찰·소방·군인 페이지가 함께 쓴다.
// 호봉별 봉급표(공무원보수규정 별표)는 확인일 현재 공포 전이다. 공포되면 *PayTable2026.ts 의 표를 바꾸고 이 안내를 정리한다.
import { POLICE_FIRE_BASE_2026 } from "./policeFirePayTable2026.ts";

export const PAY_2027_AS_OF = "2026년 12월 30일";
export const PAY_2027_SOURCE_URL = "https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?boardId=bbs_0000000000000029&mode=view&cntId=4396";
/** 7~9급(상당) 1호봉: 공통 3.9% + 추가 2.0% */
const ENTRY_RAISE = 1.059;

const manWon = (won: number) => `${(Math.round(won / 1000) / 10).toLocaleString("ko-KR")}만 원`;
/** 순경·경장·경사(소방사·소방교·소방장) 1호봉의 2027년 봉급 추정 */
export const entryBase2027 = (rank: 0 | 1 | 2) => manWon(POLICE_FIRE_BASE_2026[rank][0] * ENTRY_RAISE);
const entryBase2026 = (rank: 0 | 1 | 2) => manWon(POLICE_FIRE_BASE_2026[rank][0]);

export interface Pay2027Row {
  item: string;
  before: string;
  after: string;
  estimated?: boolean;
}

const entryRows = (names: [string, string, string]): Pay2027Row[] =>
  names.map((name, i) => ({ item: `${name} 1호봉 봉급`, before: entryBase2026(i as 0 | 1 | 2), after: `약 ${entryBase2027(i as 0 | 1 | 2)}`, estimated: true }));

const DANGER: Pay2027Row = { item: "위험근무수당", before: "월 8만 원", after: "월 9만 원" };
const POLICE_ROWS: Pay2027Row[] = [
  { item: "수사 담당 특수업무수당", before: "과학수사 등 일부 월 4만~6만 원", after: "모든 수사 담당 월 6만 원" },
  { item: "책임수사관 가산금", before: "없음", after: "월 5만 원" },
];
const FIRE_ROWS: Pay2027Row[] = [{ item: "인명구조·화재진화 수당", before: "월 8만 원", after: "월 12만 원" }];
const ENTRY_NOTE = "1호봉 봉급은 2026년 금액에 5.9%를 곱한 추정입니다. 실제 금액은 봉급표가 공포되면 확정됩니다.";

export const PAY_2027 = {
  police: { title: "2027년 경찰 월급은 얼마나 오르나", rows: [...entryRows(["순경", "경장", "경사"]), DANGER, ...POLICE_ROWS], note: ENTRY_NOTE },
  fire: { title: "2027년 소방관 월급은 얼마나 오르나", rows: [...entryRows(["소방사", "소방교", "소방장"]), DANGER, ...FIRE_ROWS], note: ENTRY_NOTE },
  policeFire: {
    title: "2027년 경찰·소방 월급은 얼마나 오르나",
    rows: [...entryRows(["순경·소방사", "경장·소방교", "경사·소방장"]), DANGER, ...FIRE_ROWS, ...POLICE_ROWS],
    note: `${ENTRY_NOTE} 이 계산기의 결과는 2026년 봉급과 수당 기준입니다.`,
  },
  military: {
    title: "2027년 군인 월급은 얼마나 오르나",
    rows: [
      { item: "하사 직급보조비", before: "월 16만 5,000원", after: "월 17만 5,000원" },
      { item: "비무장지대 작전 위험근무수당", before: "없음", after: "계급별 월 11만 9,000~22만 6,000원" },
      { item: "조종사 연장복무 장려수당", before: "월 100만 원", after: "1~3년차 월 150만 원, 4~6년차 월 130만 원" },
    ] as Pay2027Row[],
    note: "하사·중사·소위·중위 봉급은 3.9%보다 더 오르지만, 계급·호봉별 인상률은 보도자료에 없습니다. 2027년 병 봉급도 나와 있지 않습니다.",
  },
} as const;

export const POLICE_FIRE_2027_ANSWER = `공무원 보수가 3.9% 오르고, 7~9급 상당 1호봉은 5.9% 오릅니다. 순경·소방사 1호봉 봉급은 213.3만 원에서 약 ${entryBase2027(0)}으로 추정됩니다. 위험근무수당은 월 8만 원에서 9만 원이 됩니다. 2026년 12월 29일 국무회의에서 의결됐고 2027년 1월 1일부터 적용됩니다. 호봉별 봉급표는 ${PAY_2027_AS_OF} 현재 공포 전입니다.`;
export const MILITARY_2027_ANSWER = `공무원 보수가 3.9% 오르고, 하사·중사·소위·중위 봉급은 그보다 더 오릅니다. 하사 직급보조비는 월 17만 5,000원이 됩니다. 2026년 12월 29일 국무회의에서 의결됐고 2027년 1월 1일부터 적용됩니다. 계급·호봉별 봉급표와 병 봉급은 ${PAY_2027_AS_OF} 현재 확인되지 않았습니다.`;
