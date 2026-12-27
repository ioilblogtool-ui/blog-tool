// 의사 연봉 실수령 계산기. 금액은 doctorSalary2026.ts 의 조사 값을 그대로 쓴다.
import {
  DOCTOR_AVG_2023, EMPLOYED_2020, HOSPITAL_ROWS, MOEL_DOCTOR, RESIDENT_NET_AVG_2022, RESIDENT_ROWS, SPECIALTY_ROWS,
  formatMan, monthlyNetMan as monthlyNetManByYear,
} from "./doctorSalary2026.ts";
import { fromNet } from "../../public/scripts/doctor-salary-core.js";

// 표와 본문 예시에 쓰는 요율 연도
const YEAR = "2027";
const monthlyNetMan = (annual: number) => monthlyNetManByYear(annual, YEAR);
const grossFromNet = (net: number) => Math.round(fromNet(net, { year: YEAR }).annual / 10_000);

export const DSC_META = {
  title: "의사 연봉 실수령 계산기",
  seoTitle: "의사 연봉 계산기 2027 | 네트 월급·세후 실수령 바로 계산",
  seoDescription:
    "세전 연봉을 넣으면 월 실수령액을, 세후 월급(네트)을 넣으면 세전 연봉을 바로 계산. 봉직의·전공의와 병원별 평균 연봉을 눌러 넣고 부양가족까지 반영한 2027년 세금과 4대보험 내역 포함.",
} as const;

const hospital = (id: string) => HOSPITAL_ROWS.find((h) => h.id === id)!;

export type DscPreset = { label: string; note: string; mode: "gross" | "net"; amount: number };
export const DSC_PRESETS: DscPreset[] = [
  { label: "의사 전체", note: "2023년 평균 연봉", mode: "gross", amount: DOCTOR_AVG_2023 },
  { label: "상급종합병원", note: "2023년 평균 연봉", mode: "gross", amount: hospital("tertiary").annual },
  { label: "종합병원", note: "2023년 평균 연봉", mode: "gross", amount: hospital("general").annual },
  { label: "병원", note: "2023년 평균 연봉", mode: "gross", amount: hospital("hospital").annual },
  { label: "봉직의", note: "2020년 평균 연봉", mode: "gross", amount: EMPLOYED_2020 },
  { label: "인턴·레지던트", note: "2022년 세후 월급", mode: "net", amount: RESIDENT_NET_AVG_2022 },
];

/** 전공과별 의원 연봉과 월 실수령 */
export const DSC_SPECIALTIES = SPECIALTY_ROWS.filter((s) => s.clinic2020).map((s) => {
  const annual = s.clinic2022 ?? s.clinic2020!;
  return { name: s.name, year: s.clinic2022 ? 2022 : 2020, annual, net: monthlyNetMan(annual) };
}).sort((a, b) => b.annual - a.annual);

const NET_EXAMPLE = 1_500;
const netExample = grossFromNet(NET_EXAMPLE);

export const DSC_INTRO = [
  `의사 채용 공고에는 연봉 대신 '네트 ${NET_EXAMPLE.toLocaleString("ko-KR")}만 원'처럼 세금과 4대보험을 뺀 월급을 적는 경우가 많습니다. 세전 연봉을 적은 공고와 바로 비교할 수 없어서, 이 계산기는 두 금액을 서로 바꿔 줍니다. 네트 ${NET_EXAMPLE.toLocaleString("ko-KR")}만 원은 2027년 요율과 1인 가구 기준으로 세전 연봉 약 ${formatMan(netExample)}에 해당합니다.`,
  `네트로 계약하면 약속한 월급이 통장에 들어오고 세금과 보험료는 병원이 맡습니다. 대신 퇴직금을 네트 월급으로 계산하는지 세전 월급으로 계산하는지, 연말정산에서 돌려받는 돈을 누가 갖는지는 병원마다 다릅니다. 이 두 가지에 따라 한 해에 받는 돈이 달라지므로 계약서에 적어 두어야 나중에 다투지 않습니다.`,
  `연봉이 높아질수록 실수령 비율은 낮아집니다. 2027년 요율로 세전 연봉이 1억 원이면 월 약 ${monthlyNetMan(10_000).toLocaleString("ko-KR")}만 원, 3억 원이면 월 약 ${monthlyNetMan(30_000).toLocaleString("ko-KR")}만 원을 받습니다. 연봉은 3배가 됐지만 실수령은 약 ${(monthlyNetMan(30_000) / monthlyNetMan(10_000)).toFixed(1)}배에 그칩니다. 소득세율이 구간마다 올라가기 때문이고, 부양가족이 많으면 공제가 늘어 실수령이 조금 많아집니다.`,
  "병원에서 월급을 받는 의사에게 맞춘 계산입니다. 의원을 직접 운영하는 원장은 매출에서 임대료와 직원 월급, 재료비를 뺀 금액에 사업소득세를 내고, 4대보험도 직장인과 다르게 냅니다. 그래서 원장이라면 전공과별 평균 연봉은 참고만 하고, 실제 세금은 장부를 맡긴 세무사에게 확인하는 것이 정확합니다.",
];

export const DSC_FAQ = [
  {
    question: "네트 월급을 세전 연봉으로 바꾸면 얼마인가요?",
    answer: `2027년 요율과 1인 가구 기준으로 네트 1,000만 원은 세전 연봉 약 ${formatMan(grossFromNet(1_000))}, 네트 ${NET_EXAMPLE.toLocaleString("ko-KR")}만 원은 약 ${formatMan(netExample)}입니다. 부양가족 수를 바꾸면 금액이 달라집니다.`,
  },
  {
    question: "봉직의(페이닥터) 연봉은 얼마인가요?",
    answer: `2020년 정부 조사에서 봉직의 평균은 ${formatMan(EMPLOYED_2020)}이었습니다. 고용노동부의 ${MOEL_DOCTOR.year}년 조사에서 월급을 받는 의료 진료 전문가의 연봉은 ${formatMan(MOEL_DOCTOR.annual)}이며, 여기에는 치과의사와 한의사, 수의사도 포함됩니다.`,
  },
  {
    question: "인턴 월급은 세후 얼마인가요?",
    answer: `대한전공의협의회의 2022년 조사에서 인턴의 세후 월급은 평균 ${RESIDENT_ROWS[0].net2022}만 원이었습니다. 당직 횟수와 병원에 따라 달라지므로, 내 급여명세서 금액을 넣어 계산하는 편이 정확합니다.`,
  },
  {
    question: "개원의도 이 계산기로 실수령을 볼 수 있나요?",
    answer: "정확하지 않습니다. 이 계산기는 직장인의 근로소득세와 4대보험으로 계산합니다. 개원의는 비용을 뺀 사업소득에 세금을 내고 건강보험료도 다르게 계산합니다.",
  },
];

export const DSC_RELATED_LINKS = [
  { href: "/reports/doctor-salary-2026/", label: "의사 연봉 2026, 전공과·병원별 비교" },
  { href: "/tools/salary/", label: "연봉 실수령액 계산기" },
  { href: "/tools/salary-tier/", label: "내 연봉은 상위 몇 %일까" },
  { href: "/tools/nurse-salary-calculator/", label: "간호사 연봉 계산기" },
  { href: "/reports/pharmacist-salary-2026/", label: "약사 연봉 2026" },
];
