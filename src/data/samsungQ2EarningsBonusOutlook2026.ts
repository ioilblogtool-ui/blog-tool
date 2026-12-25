import { dsBonusRule, dsProfitScenarios, estimateDsSpecialBonus, formatTaiRate, taiRates2026 } from "./samsungCompensation";

// ── 타입 ──────────────────────────────────────────

export type EarningsCalendarStatus = "완료" | "예정" | "미정";

export type EarningsCalendarItem = {
  date: string;
  dateLabel: string;
  event: string;
  scope: string;
  status: EarningsCalendarStatus;
};

export type ProgressCard = {
  label: string;
  value: string;
  note: string;
  isPlaceholder: boolean;
};

export type SegmentRow = {
  segment: string;
  revenue: string;
  operatingProfit: string;
  note: string;
};

export type TaiRateRow = {
  unit: string;
  rate: string;
  note: string;
};

export type OpiStructureRow = {
  item: string;
  basis: string;
  capLabel: string;
  sourceNote: string;
};

export type ScenarioOutlookRow = {
  scenarioLabel: string;
  memory: string;
  common: string;
  lsiFoundry: string;
};

export type CheckpointItem = {
  order: number;
  text: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type RelatedLink = {
  href: string;
  label: string;
  description: string;
};

// ── 데이터 ────────────────────────────────────────

export const SQE_META = {
  slug: "samsung-q2-earnings-bonus-outlook-2026",
  title: "삼성전자 2분기 확정실적 영업이익 89.5조 — 컨콜·TAI·하반기 성과급 전망",
  seoTitle: "삼성전자 2분기 확정실적 2026 | DS 89조·컨콜 하반기 성과급은",
  seoDescription:
    "삼성전자 2026년 2분기 확정실적(매출 171.5조·영업이익 89.5조, DS 89.2조)과 컨퍼런스콜 내용을 반영해 상·하반기 TAI 지급률, 3분기까지의 실적으로 본 DS 특별경영성과급 추정까지 정리했습니다.",
  description:
    "7월 30일 발표된 2분기 확정실적과 컨퍼런스콜 내용, 상·하반기 TAI 지급률부터 3분기까지의 실적으로 본 DS 특별경영성과급 추정까지 한눈에 정리합니다.",
  updatedAt: "2026-12-25",
  dataNote:
    "2분기 확정실적(매출 171조 5,000억원·영업이익 89조 5,000억원, DS부문 영업이익 89조 2,000억원)은 2026년 7월 30일 삼성전자 공식 발표·컨퍼런스콜 기준입니다. 상반기 TAI(목표달성장려금) 지급률도 7월 6일 공지·7월 8일 지급된 실제 확정 수치이고, 하반기 TAI 지급률은 12월 22일 사내 공지(지급일 12월 24일)를 전한 언론 보도 기준입니다. 3분기 실적은 2026년 10월 29일 발표를 반영했습니다. DS 특별경영성과급의 지급 조건은 2026년 5월 27일 타결된 합의로 확정됐지만, 개인별 금액은 연간 실적과 사업부별 지급률이 나와야 정해지는 추정값입니다.",
};

export const SQE_EARNINGS_CALENDAR: EarningsCalendarItem[] = [
  {
    date: "2026-07-07",
    dateLabel: "2026년 7월 7일",
    event: "2분기 잠정실적 발표 (완료)",
    scope: "매출 171조원·영업이익 89.4조원 — 역대 최대 (사업부문별 실적 미공개)",
    status: "완료",
  },
  {
    date: "2026-07-30",
    dateLabel: "2026년 7월 30일",
    event: "2분기 확정실적 발표·컨퍼런스콜 (완료)",
    scope: "매출 171.5조원·영업이익 89.5조원, DS부문 영업이익 89.2조원 등 사업부문별 실적 공개",
    status: "완료",
  },
  {
    date: "2026-10-29",
    dateLabel: "2026년 10월 29일",
    event: "3분기 확정실적 발표 (완료)",
    scope: "매출 195.3조원·영업이익 107.4조원, DS부문 영업이익 106.5조원",
    status: "완료",
  },
];

// 2026-07-30 삼성전자 공식 확정실적 발표 기준
export const SQE_PROGRESS_CARDS: ProgressCard[] = [
  {
    label: "2026 DS부문 연간 영업이익 전망",
    value: "약 376.2조원 (추정)",
    note: "1~3분기 실적 249.4조원 + 4분기 전망 126.8조원(하나증권, 2026-12-17)",
    isPlaceholder: false,
  },
  {
    label: "1분기 확정실적",
    value: "매출 133.9조 · 영업이익 57.2조원",
    note: "DS부문 영업이익 53.7조원 (2026년 1분기 확정 공시 기준)",
    isPlaceholder: false,
  },
  {
    label: "2분기 확정실적",
    value: "매출 171.5조 · 영업이익 89.5조원",
    note: "DS부문 매출 127.5조·영업이익 89.2조원 — 2026-07-30 확정",
    isPlaceholder: false,
  },
  {
    label: "3분기 확정실적",
    value: "매출 195.3조 · 영업이익 107.4조원",
    note: "DS부문 영업이익 106.5조원 (2026-10-29 확정). 1~3분기 누적 영업이익은 254.1조원",
    isPlaceholder: false,
  },
];

export const SQE_Q2_SEGMENTS: SegmentRow[] = [
  {
    segment: "DS (반도체)",
    revenue: "127.5조원",
    operatingProfit: "89.2조원",
    note: "메모리사업부 매출 120.8조원 — D램 ASP 전분기 대비 약 58~63%·낸드 ASP 약 55~60% 상승, D램·낸드 판매량 모두 역대 최대(증권가 추정)",
  },
  {
    segment: "DX (완제품)",
    revenue: "48조원",
    operatingProfit: "-0.8조원 (영업손실)",
    note: "MX -0.7조원, VD -100억원 — 프리미엄·AI 제품 매출은 늘었으나 부품 원가 상승 영향",
  },
  {
    segment: "삼성디스플레이(SDC)",
    revenue: "7.5조원",
    operatingProfit: "0.7조원",
    note: "-",
  },
  {
    segment: "하만",
    revenue: "4.6조원",
    operatingProfit: "0.4조원",
    note: "-",
  },
];

export const SQE_Q2_HIGHLIGHTS = {
  eps: "10,849원 (전분기 대비 +52%)",
  rnd: "16조원 — 역대 최대 R&D 투자 (전분기 대비 +41%, 전년 동기 대비 +78%)",
  dsShare: "DS부문 영업이익이 전사 영업이익의 약 99.7%를 차지 (89.2조원 / 89.5조원)",
  dividend: "2분기 배당 주당 361원 — 배당기준일 6월 30일, 지급예정일 8월 20일 (2024~2026년 주주환원정책에 따른 분기 정규배당)",
};

export const SQE_MEMORY_PRICE_TREND = [
  "2분기 D램 고정거래가격(ASP)은 전분기 대비 약 58~63%, 서버용 낸드는 약 55~60% 상승한 것으로 증권가는 추정합니다. AI 데이터센터향 서버 D램·eSSD 수요 확대가 주된 배경입니다.",
  "3분기에도 범용 D램 고정거래가격이 15~20% 추가 상승할 것이라는 업계 전망이 나옵니다(공식 발표 아닌 업계 추정치).",
  "HBM은 지난 2월 6세대 HBM4를 업계 최초로 양산했고, 2분기 중 7세대 HBM4E 첫 샘플을 고객사에 공급했습니다(2026년 1분기 컨퍼런스콜 기준 발언). 올해 HBM 매출은 전년 대비 3배 이상 늘어날 것으로 전망됩니다.",
  "메모리사업은 하반기에 HBM4·HBM4E, DDR5, SOCAMM2, 기업용 eSSD 판매를 확대해 AI 인프라 수요에 대응하고 시장 주도권을 강화하겠다는 방침입니다.",
];

// 2026-07-06 공지, 2026-07-08 지급 — 이미 확정된 실제 수치 (전망 아님)
export const SQE_TAI_CONFIRMED: TaiRateRow[] = [
  { unit: "메모리사업부", rate: "100% (최대)", note: "HBM 수요 증가·범용 D램 가격 상승으로 업황 개선" },
  { unit: "시스템LSI·파운드리", rate: "75%", note: "직전 반기 대비 상향" },
  { unit: "MX(모바일)·네트워크", rate: "각 50%", note: "-" },
  { unit: "VD(영상디스플레이)", rate: "50%", note: "-" },
  { unit: "DA(생활가전)", rate: "25%", note: "-" },
];

// 2026-12-22 공지, 2026-12-24 지급일. 사내 공지를 전한 언론 보도 기준
export const SQE_TAI_H2_CONFIRMED: TaiRateRow[] = taiRates2026.map((row) => ({
  unit: row.unit,
  rate: formatTaiRate(row.secondHalf),
  note:
    row.secondHalf === row.firstHalf
      ? "상반기와 같음"
      : `상반기 ${formatTaiRate(row.firstHalf)}에서 ${row.secondHalf > row.firstHalf ? "상승" : "하락"}`,
}));

export const SQE_H2_OUTLOOK = [
  "2분기 컨퍼런스콜(7월 30일)에서 삼성전자는 2분기를 저점으로 하반기에 반등하는 '상저하고' 흐름을 예상한다고 밝혔습니다. 실제 3분기 영업이익은 107.4조원으로 2분기보다 20% 늘었습니다. 4분기 DS 영업이익은 약 126.8조원으로 전망됩니다(하나증권 추정이며 공식 가이던스 아님).",
  "메모리 사업은 HBM4E·DDR5 등 고부가 제품 공급을 하반기에 더 확대할 계획이라고 설명했습니다.",
  "파운드리는 2나노 2세대 공정 양산을 개시하고, 엑시노스 2600을 통해 공정 성숙도를 높여 향후 수주 경쟁력을 확보하겠다는 방침을 제시했습니다. 브로드컴과는 2030년까지 약 300조원 규모로 2나노 위탁생산 협력을 이어가기로 했습니다. 다만 파운드리·시스템LSI 등 비메모리 사업은 2분기에도 2조원 안팎의 적자를 낸 것으로 추정됩니다(보도 기준 추정, 공식 세부 수치 미공개).",
  "DX부문은 프리미엄·폴더블 중심 판매 전략으로 원가 상승분을 방어하겠다는 입장입니다.",
];

export const SQE_OPI_STRUCTURE: OpiStructureRow[] = [
  {
    item: "OPI (초과이익분배금)",
    basis: "사업부문별 연간 영업이익이 목표를 초과할 때 기준급 대비 지급",
    capLabel: "최대 50% 한도 (DS 2026 실제 참고 47%)",
    sourceNote: "samsungCompensation.ts > divisions 재사용",
  },
  {
    item: "TAI (목표달성장려금)",
    basis: "반기별 매출·영업이익 목표 초과 달성 시 지급",
    capLabel: "최대 100% (상하반기 별도 산정)",
    sourceNote: "samsungCompensation.ts > scenarioPresets 재사용",
  },
  {
    item: "DS 특별성과급",
    basis: "2026년 5월 27일 타결된 합의에 따라 DS부문 영업이익의 10.5%를 재원으로 별도 산정 (40%는 DS 전원, 60%는 사업부별)",
    capLabel: "금액 상한 없음. 지급 조건은 DS 영업이익 연 200조원(2026~2028년), 100조원(2029~2035년)",
    sourceNote: "언론 보도 기준 — 1~3분기 DS 누적 영업이익 249.4조원으로 2026년 조건 충족",
  },
];

const toEok = (value: number) => `약 ${(value / 100_000_000).toFixed(1)}억원`;

/** 연봉 8,200만 원 기준 세전 추정. OPI·TAI 제외 */
export const SQE_SCENARIO_OUTLOOK: ScenarioOutlookRow[] = dsProfitScenarios.map((scenario) => ({
  scenarioLabel: `${scenario.label} (${scenario.sourceLabel})`,
  memory: toEok(estimateDsSpecialBonus(dsBonusRule.referenceSalary, "MEMORY", scenario.operatingProfit)),
  common: toEok(estimateDsSpecialBonus(dsBonusRule.referenceSalary, "COMMON", scenario.operatingProfit)),
  lsiFoundry: toEok(estimateDsSpecialBonus(dsBonusRule.referenceSalary, "LSI_FOUNDRY", scenario.operatingProfit)),
}));

export const SQE_CHECKPOINTS: CheckpointItem[] = [
  { order: 1, text: "(완료) 1~3분기 DS 누적 영업이익 249.4조원 — 특별경영성과급 지급 조건(200조원) 충족" },
  { order: 2, text: "(완료) 상반기 TAI 지급률 확정 — 메모리 100%, 파운드리·시스템LSI 75%" },
  { order: 3, text: "(완료) 하반기 TAI 지급률 확정 — 메모리 100%, 파운드리·시스템LSI 75%, MX·VD 25%" },
  { order: 4, text: "4분기 DS 영업이익이 전망치(약 126.8조원)에 이르는지 여부" },
  { order: 5, text: "파운드리·시스템LSI 적자 축소 속도 (2나노 2세대 양산 성과)" },
  { order: 6, text: "2027년 2월 예정된 사업부별 최종 지급률 안내, 3월 말~4월 초 자사주 지급" },
];

export const SQE_PRECEDENT_NOTE =
  "2026년 5월 27일 타결된 합의로 DS 특별경영성과급의 재원(영업이익의 10.5%)과 배분 비율(40 대 60), 지급 방식(자사주)은 이미 정해졌습니다. 앞으로는 노사 협의가 아니라 연간 실적과 사업부별 지급률에 따라 금액이 정해집니다. 지급률은 2027년 2월, 지급은 3월 말~4월 초로 예정돼 있습니다. OPI는 사업부별 실적에 따라 연봉의 50% 안에서 따로 정해집니다.";

export const SQE_FAQ: FaqItem[] = [
  { question: "2분기 확정실적은 얼마였나요?", answer: "2026년 7월 30일 발표 기준 매출 171조 5,000억원, 영업이익 89조 5,000억원입니다. DS(반도체)부문 영업이익은 89조 2,000억원으로 사실상 전사 이익 대부분을 차지했습니다." },
  { question: "DX(완제품)부문 실적은 어땠나요?", answer: "매출 48조원에 영업손실 8,000억원을 기록했습니다. MX(스마트폰)가 7,000억원, VD가 100억원 손실이었습니다. 프리미엄·AI 제품 판매는 늘었지만 부품 원가 상승이 영향을 줬습니다." },
  { question: "상반기 TAI(목표달성장려금)는 이미 확정됐나요?", answer: "네, 7월 6일 공지되고 7월 8일 지급됐습니다. 메모리사업부는 최대치인 100%, 시스템LSI·파운드리는 75%, MX·네트워크·VD는 50%, DA(생활가전)는 25%였습니다." },
  { question: "실적이 좋으면 하반기 성과급도 바로 오르나요?", answer: "TAI처럼 반기 단위로 빠르게 반영되는 항목도 있지만, OPI와 DS 특별경영성과급은 연간 실적이 나온 뒤 다음 해 초에 확정됩니다. DS 특별경영성과급은 DS 영업이익의 10.5%가 재원이라, DS 이익이 늘면 재원도 같은 비율로 늘어납니다." },
  { question: "DS 특별성과급 조건은 충족됐나요?", answer: "네. 2026~2028년 지급 조건은 DS 영업이익 연 200조원 이상인데, 1~3분기 누적이 이미 249조 4,000억원입니다. 최종 금액은 4분기 실적과 사업부별 지급률이 나와야 정해집니다." },
  { question: "컨퍼런스콜에서 하반기 전망은 어떻게 나왔나요?", answer: "2분기를 저점으로 하반기 반등('상저하고')을 예상한다고 밝혔고, HBM4E·DDR5 공급 확대, 파운드리 2나노 2세대 양산 개시 등을 언급했습니다. 이후 발표된 3분기 영업이익은 107조 4,000억원으로 2분기보다 20% 늘었습니다." },
  { question: "D램·낸드 가격은 얼마나 올랐나요?", answer: "증권가 추정으로 2분기 D램 ASP는 전분기 대비 약 58~63%, 서버용 낸드는 약 55~60% 상승했습니다. 3분기에도 범용 D램 가격이 15~20% 추가 상승할 것이라는 업계 전망이 나옵니다." },
  { question: "파운드리·시스템LSI 적자 규모는 얼마인가요?", answer: "삼성전자가 세부 수치를 공개하지 않아 정확한 액수는 알 수 없지만, 보도 기준으로 2분기에도 2조원 안팎의 적자를 낸 것으로 추정됩니다. 2나노 2세대 양산과 브로드컴 등 신규 수주로 적자 축소를 추진하고 있습니다." },
  { question: "2분기 배당은 얼마인가요?", answer: "주당 361원이며, 배당기준일은 6월 30일, 지급예정일은 8월 20일입니다. 2024~2026년 주주환원정책에 따른 분기 정규배당입니다." },
  { question: "하반기 확정 성과급은 언제 알 수 있나요?", answer: "DS 특별경영성과급은 2027년 2월에 사업부별 지급률이 안내되고 3월 말~4월 초에 지급될 예정입니다. 2026년 하반기 TAI 지급률은 12월 22일 이미 공지됐고 지급일은 24일입니다. 메모리 100%, 시스템LSI·파운드리 75%, MX·VD 25%, DA(생활가전) 12.5%입니다." },
];

export const SQE_SEO_INTRO = [
  "삼성전자가 2026년 7월 30일 2분기 확정실적과 컨퍼런스콜을 진행했습니다. 매출 171조 5,000억원, 영업이익 89조 5,000억원을 기록했고, DS(반도체)부문 영업이익이 89조 2,000억원으로 사실상 실적 전체를 견인했습니다. DX(완제품)부문은 매출 48조원에도 부품 원가 상승 영향으로 8,000억원 영업손실을 기록했습니다.",
  "성과급과 관련해 이미 확정된 숫자도 있습니다. 상반기 TAI(목표달성장려금)는 7월 6일 공지, 7월 8일 지급됐고 메모리사업부가 최대치인 100%를 받았습니다. 하반기 TAI는 12월 22일 공지됐고, 메모리는 다시 100%, MX와 VD는 상반기의 절반인 25%입니다. DS 특별경영성과급은 5월 27일 타결된 합의로 지급 조건이 정해졌고, 금액은 연간 실적이 나와야 확정됩니다.",
  "10월 29일 발표된 3분기 영업이익은 107조 4,000억원이고, DS부문이 106조 5,000억원을 차지했습니다. DS부문의 1~3분기 누적 영업이익은 249조 4,000억원으로, 특별경영성과급 지급 조건인 연 200조원을 이미 넘었습니다. 4분기 전망(하나증권 126조 8,000억원)을 더하면 연간 약 376조원으로 추정됩니다.",
  "컨퍼런스콜에서 삼성전자는 2분기를 저점으로 하반기에 반등하는 '상저하고' 흐름을 예상한다고 밝혔습니다. HBM4E·DDR5 등 고부가 메모리 공급 확대, 파운드리 2나노 2세대 공정 양산 개시가 핵심 변수로 제시됐습니다. 다만 파운드리·시스템LSI는 2분기에도 적자를 이어갔습니다.",
  "가격 측면에서는 2분기 D램 ASP가 전분기 대비 약 58~63%, 서버용 낸드가 약 55~60% 상승한 것으로 증권가는 추정합니다. 2분기 발표 당시 업계는 3분기에도 범용 D램 가격이 15~20% 더 오를 것으로 봤습니다. HBM은 2월 6세대 HBM4를 세계 최초로 양산했고 2분기 중 HBM4E 첫 샘플을 고객사에 공급했는데, 올해 HBM 매출은 전년 대비 3배 이상 성장할 것으로 전망됩니다.",
  "파운드리는 2나노 2세대 공정 양산을 시작했고 브로드컴과 2030년까지 약 300조원 규모의 2나노 위탁생산 협력을 이어가기로 했습니다. 다만 파운드리·시스템LSI 등 비메모리 사업은 2분기에도 2조원 안팎의 적자를 낸 것으로 추정되는 만큼(보도 기준 추정), 실제 흑자 전환 시점은 여전히 지켜봐야 할 변수입니다.",
  "OPI는 사업부문 영업이익이 목표치를 초과할 때 기준급 대비 최대 50% 한도로 지급되고, DS 특별경영성과급은 2026년 5월 타결된 합의에 따라 DS 영업이익의 10.5%를 재원으로 따로 계산합니다. 재원의 40%는 DS 전원이, 60%는 사업부별로 나누기 때문에 메모리와 시스템LSI·파운드리의 금액 차이가 큽니다. 이 페이지의 개인별 금액은 DS 영업이익 가정에 따른 추정입니다.",
];

export const SQE_SEO_CRITERIA = [
  "2분기 확정실적(7월 30일 발표): 매출 171.5조원·영업이익 89.5조원, DS부문 영업이익 89.2조원",
  "DX(완제품)부문은 매출 48조원에 영업손실 8,000억원 (MX -7,000억원, VD -100억원)",
  "상반기 TAI 지급률(이미 확정): 메모리 100%, 파운드리·시스템LSI 75%, MX·네트워크·VD 50%, DA 25%",
  "하반기 TAI 지급률(이미 확정): 메모리 100%, 파운드리·시스템LSI 75%, 네트워크·의료기기 62.5%, 한국총괄 37.5%, MX·VD 25%, DA 12.5%",
  "2분기 D램 ASP 약 58~63%·낸드 ASP 약 55~60% 상승(증권가 추정), 3분기도 D램 15~20% 추가 상승 전망",
  "파운드리·시스템LSI 등 비메모리 사업은 2분기에도 2조원 안팎 적자 추정 — 2나노 2세대 양산·브로드컴 수주로 개선 추진",
  "3분기 확정실적(10월 29일 발표): 영업이익 107.4조원, DS부문 106.5조원 — DS 1~3분기 누적 249.4조원",
  "DS 특별경영성과급의 지급 조건은 확정, 개인별 금액은 DS 영업이익 가정과 보도된 인원으로 계산한 추정",
];

export const SQE_RELATED_LINKS: RelatedLink[] = [
  { href: "/tools/samsung-bonus/", label: "삼성전자 DS 성과급 계산기", description: "내 직급·사업부 기준 예상 성과급을 바로 계산합니다." },
  { href: "/tools/bonus-after-tax-calculator/", label: "성과급 세후 실수령액 계산기", description: "성과급에서 세금을 제외한 실수령액을 확인합니다." },
  { href: "/reports/samsung-vs-skhynix-earnings-bonus-2026/", label: "삼성전자 vs SK하이닉스 성과급 2026", description: "2026~2028년 연간 실적·성과급 시나리오를 두 회사로 비교합니다." },
  { href: "/reports/samsung-ds-bonus-calculation-guide/", label: "삼성전자 DS 성과급 완전 가이드", description: "OPI·TAI 산정 구조를 처음부터 자세히 설명합니다." },
  { href: "/reports/samsung-skhynix-800t-investment-comparison-2026/", label: "삼성전자·SK하이닉스 800조 투자 비교", description: "반도체 메가 투자가 장기 실적·성과급에 미칠 영향을 다룹니다." },
];
