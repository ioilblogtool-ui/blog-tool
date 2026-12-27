// ============================================================
// 약사 연봉 실수령 계산기. 금액은 pharmacistSalary2026.ts 의 공개 자료를 그대로 쓴다.
// ============================================================
import {
  CAREER_ROWS, EMPLOYED_2025, HOSPITAL_POSTINGS, OWNER_2024, OWNER_REGIONS, PHARMACIST_AVG_2023, PHARMACIST_FAQ, formatMan,
} from "./pharmacistSalary2026.ts";

export const PSC_META = {
  title: "약사 연봉 실수령 계산기",
  seoTitle: "약사 연봉 계산기 2027 | 병원·약국 세후 월급 바로 계산",
  seoDescription:
    "대학병원 채용 공고나 내 연봉을 고르면 세금과 4대보험을 뺀 약사 월 실수령액을 바로 계산. 경력별 평균 월급과 10개 지역 약국 운영 소득, 전체 약사 평균과의 차이 비교 포함.",
};

export const PSC_WORK_TYPES = [
  { id: "hospital", name: "대학병원 약사", badge: "채용 공고 금액" },
  { id: "employed", name: "월급 받는 약사", badge: "정부 조사 평균" },
  { id: "owner", name: "약국 운영", badge: "국세청 신고 평균" },
  { id: "custom", name: "내 연봉 입력", badge: "직접 계산" },
] as const;

const won = (man: number) => Math.round(man * 10_000);

/** 근무 형태마다 고를 수 있는 항목. annual 은 원 단위 세전 금액 */
export const PSC_OPTIONS = {
  hospital: HOSPITAL_POSTINGS.map((p) => ({
    id: p.id, label: `${p.name} (${p.area})`, annual: won(p.annual), note: `${p.date} 공고. ${p.note}${p.orMore ? ". 공고에는 이 금액 이상으로 적혀 있습니다" : ""}.`,
  })),
  employed: [
    { id: "average", label: "전체 평균 (2025년)", annual: won(EMPLOYED_2025.annual), note: "고용노동부 2025년 조사. 한약사 포함." },
    ...CAREER_ROWS.map((r) => ({ id: r.id, label: `경력 ${r.label} (2022년)`, annual: won(r.monthly * 12), note: "고용노동부 2022년 월급에 12를 곱한 금액. 한약사 포함." })),
  ],
  owner: [
    { id: "전국", label: "전국 평균", annual: won(OWNER_2024.average), note: "국세청 2024년 신고 소득. 한약사 포함." },
    ...OWNER_REGIONS.map((r) => ({ id: r.name, label: r.name, annual: won(r.income), note: "국세청 2024년 신고 소득. 한약사 포함." })),
  ],
};

export const PSC_AVERAGES = { employee: won(PHARMACIST_AVG_2023), owner: won(OWNER_2024.average) };
export const PSC_DEFAULT = { type: "hospital", option: HOSPITAL_POSTINGS.find((p) => p.id === "inha")!.id, annual: PHARMACIST_AVG_2023 };

export const PSC_INTRO = [
  "약사로 취업할 때 가장 궁금한 것은 통장에 들어오는 돈입니다. 이 계산기는 대학병원 채용 공고, 정부 조사 평균, 직접 넣은 연봉 가운데 하나를 골라 세금과 4대보험을 뺀 한 달 실수령을 계산합니다. 병원 공고 금액은 기사에 나온 날짜를 함께 보여 주므로, 지금 조건은 병원에 다시 확인해야 합니다.",
  `전체 약사의 평균 연봉은 보건복지부 2023년 조사에서 ${formatMan(PHARMACIST_AVG_2023)}이었습니다. 계산 결과에는 이 평균보다 얼마나 많거나 적은지도 나옵니다. 나이와 근무시간이 다른 약사를 모두 합친 평균이므로, 신입이라면 평균보다 낮게 나와도 이상한 일이 아닙니다. 병원과 약국을 나눈 평균은 발표되지 않았습니다.`,
  "약국을 운영하는 약사는 월급이 아니라 사업소득을 얻고 종합소득세를 냅니다. 건강보험료를 내는 방식과 공제도 달라 월급처럼 실수령을 계산하면 틀립니다. 그래서 약국 운영을 고르면 비용을 뺀 뒤 세금을 내기 전 소득을 12로 나눈 금액까지만 보여 줍니다. 실제로 쓸 수 있는 돈은 여기서 세금과 보험료, 대출 원금을 더 빼야 합니다.",
  "약국에 취업한 약사는 세후 금액으로 월급을 약속하는 경우가 있습니다. 세후 400만 원과 세전 400만 원은 다른 조건이고, 퇴직금을 계산할 때도 차이가 납니다. 제안받은 금액이 세후라면 세전 연봉이 얼마인지 물어본 뒤 직접 입력 칸에 넣어 다른 곳과 비교하세요. 주당 근무시간도 함께 맞춰야 합니다.",
];

export const PSC_FAQ = PHARMACIST_FAQ.map((item) => ({ question: item.q, answer: item.a }));

export const PSC_RELATED_LINKS = [
  { href: "/reports/pharmacist-salary-2026/", label: "약사 연봉 2026" },
  { href: "/tools/salary/", label: "연봉 실수령 계산기" },
  { href: "/tools/doctor-salary-calculator/", label: "의사 연봉 계산기" },
  { href: "/tools/nurse-salary-calculator/", label: "간호사 연봉 계산기" },
];
