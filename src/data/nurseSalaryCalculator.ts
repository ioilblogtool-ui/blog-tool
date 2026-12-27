// ============================================================
// 간호사 연봉 실수령 계산기. 금액은 nurseSalary2026.ts 의 공개 자료를 그대로 쓴다.
// ============================================================
import {
  CAREER_ROWS, HOSPITAL_ROWS, NEW_HIRE_AVG, NEW_HIRE_MAX, NEW_HIRE_MIN, NEW_HIRE_ROWS, NURSE_AVG_2023, NURSE_FAQ, REGION_ROWS, formatMan, monthlyNetMan,
} from "./nurseSalary2026.ts";

const num = (n: number) => n.toLocaleString("ko-KR");

export const NSC_META = {
  title: "간호사 연봉 실수령 계산기",
  seoTitle: "간호사 연봉 계산기 2027 | 신규·경력별 세후 월급 계산",
  seoDescription:
    "신규 초봉, 경력, 병원 종류, 지역을 고르거나 내 연봉을 넣으면 세금과 4대보험을 뺀 간호사 월 실수령액을 바로 계산. 전체 간호사 평균 연봉과의 차이, 조건별 비교표 포함.",
};

export const NSC_WORK_TYPES = [
  { id: "newhire", name: "신규 간호사", badge: "2023년 초봉" },
  { id: "career", name: "경력별", badge: "2022년 평균" },
  { id: "hospital", name: "병원 종류별", badge: "2020년 평균" },
  { id: "region", name: "지역별", badge: "2023년 평균" },
  { id: "custom", name: "내 연봉 입력", badge: "직접 계산" },
] as const;

const won = (man: number) => Math.round(man * 10_000);
const NEW_HIRE_NOTE = "병원간호사회가 병원 200곳을 조사한 4년제 졸업자의 2023년 초봉.";

/** 고르는 방법마다 선택할 수 있는 항목. annual 은 원 단위 세전 금액 */
export const NSC_OPTIONS = {
  newhire: [
    { id: "average", label: "전체 평균", annual: won(NEW_HIRE_AVG), note: NEW_HIRE_NOTE },
    ...NEW_HIRE_ROWS.map((r) => ({ id: r.id, label: `${r.name} 병원`, annual: won(r.four), note: NEW_HIRE_NOTE })),
    { id: "min", label: "가장 낮은 병원", annual: won(NEW_HIRE_MIN), note: NEW_HIRE_NOTE },
    { id: "max", label: "가장 높은 병원", annual: won(NEW_HIRE_MAX), note: NEW_HIRE_NOTE },
  ],
  career: CAREER_ROWS.map((r) => ({ id: r.id, label: `경력 ${r.label}`, annual: won(r.monthly * 12), note: "고용노동부 2022년 월급에 12를 곱한 금액. 병원 종류를 나누지 않은 평균." })),
  hospital: HOSPITAL_ROWS.map((r) => ({ id: r.id, label: r.name, annual: won(r.annual), note: "보건복지부 2020년 조사의 평균. 신규부터 관리자까지 포함하고, 지금은 이보다 올랐을 수 있습니다." })),
  region: REGION_ROWS.map((r) => ({ id: r.name, label: r.name, annual: won(r.annual), note: "보건복지부 2023년 조사의 평균. 신규부터 관리자까지 포함." })),
};

export const NSC_AVERAGE = won(NURSE_AVG_2023);
export const NSC_DEFAULT = { type: "newhire", annual: NURSE_AVG_2023 };

export const NSC_INTRO = [
  "간호사로 취업하거나 옮길 때 가장 궁금한 것은 통장에 들어오는 돈입니다. 이 계산기는 신규 초봉, 경력, 병원 종류, 지역 가운데 하나를 고르거나 내 연봉을 직접 넣으면 세금과 4대보험을 뺀 한 달 실수령을 계산합니다. 금액은 모두 정부와 병원간호사회 조사에서 가져왔고, 조사한 해를 버튼에 함께 적었습니다.",
  `신규 간호사의 평균 초봉 ${formatMan(NEW_HIRE_AVG)}을 전부 월급으로 받으면 2027년 요율로 한 달 실수령은 약 ${num(monthlyNetMan(NEW_HIRE_AVG, "2027"))}만 원입니다. 실제로는 명절 상여금이나 성과급을 특정한 달에 몰아 주는 병원이 많아 평소 월급은 이보다 적을 수 있습니다. 합격한 병원에 상여금을 뺀 월급이 얼마인지 물어보면 차이를 알 수 있습니다.`,
  "조사마다 연도가 달라 서로 다른 버튼의 금액을 그대로 견주면 안 됩니다. 병원 종류별 평균은 2020년, 경력별 월급은 2022년, 신규 초봉과 지역별 평균은 2023년 금액입니다. 같은 버튼 안에서 고른 항목끼리 비교하는 것이 정확합니다. 병원 종류와 경력을 함께 나눈 공개 자료는 찾지 못해 넣지 않았습니다.",
  "근로계약서나 채용 공고의 연봉을 알고 있다면 내 연봉 입력을 고르세요. 나이트 수당과 성과급이 포함된 금액인지에 따라 결과가 달라지므로, 두 병원을 비교할 때는 같은 기준으로 맞춘 연봉을 넣어야 합니다. 식대처럼 세금을 내지 않는 돈이 많거나 부양가족이 있으면 실제 실수령은 계산보다 늘어납니다.",
];

export const NSC_FAQ = NURSE_FAQ.map((item) => ({ question: item.q, answer: item.a }));

export const NSC_RELATED_LINKS = [
  { href: "/reports/nurse-salary-2026/", label: "간호사 연봉 2026" },
  { href: "/tools/salary/", label: "연봉 실수령 계산기" },
  { href: "/tools/salary-tier/", label: "연봉 티어 계산기" },
  { href: "/tools/pharmacist-salary-calculator/", label: "약사 연봉 계산기" },
];
