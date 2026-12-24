import {
  SAC_SCHOOLS, SAC_LIVING_COSTS, SAC_FX_RATES, type SeaSchoolProfile,
} from "./southeastAsiaInternationalSchoolCostCalculator2026";

// 한국 vs 동남아 국제학교 리포트의 나라별 펼침 항목. 학비·생활비·환율은 비용 계산기 데이터를 그대로 쓴다.
type CityDef = { key: SeaSchoolProfile["city"]; label: string };
type CountryDef = {
  id: "malaysia" | "thailand" | "vietnam";
  label: string;
  currency: string;
  home: string;
  cities: CityDef[];
  intro: string[];
  tableNote?: string;
  cautions?: { title: string; text: string }[];
  faq: { question: string; answer: string }[];
};

const SCHOOL_NOTES: { schoolId: string; oneLinerKo: string; bestFor: string }[] = [
  { schoolId: "gis-kl", oneLinerKo: "쿠알라룸푸르에서 가장 오래된 영국식 국제학교 중 하나로 학년 전 구간 데이터가 가장 촘촘하게 확인됨.", bestFor: "영국식 커리큘럼(GCSE·A-Level)을 원하는 가정" },
  { schoolId: "mkis-kl", oneLinerKo: "5개교 중 중간 가격대, 미국식 커리큘럼.", bestFor: "미국 대학 진학을 염두에 둔 가정" },
  { schoolId: "alice-smith-kl", oneLinerKo: "전통 있는 영국식 학교, 고학년 학비가 5개교 중 상위권.", bestFor: "안정적인 영국식 명문교를 찾는 가정" },
  { schoolId: "nexus-kl", oneLinerKo: "IB 커리큘럼 전 학년 데이터가 가장 세분화되어 확인됨.", bestFor: "IB 디플로마를 목표로 하는 가정" },
  { schoolId: "sri-kdu-kl", oneLinerKo: "5개교 중 가장 학비가 낮은 편, 다만 데이터 확보 학년이 초등 구간뿐.", bestFor: "예산을 최우선으로 고려하는 가정(단, 중·고등 학비는 별도 확인 필요)" },
  { schoolId: "marlborough-jb", oneLinerKo: "조호바루 3개교 중 가장 비싸지만 학년 전 구간 데이터가 가장 촘촘하고 공식 확인됨. 기숙 옵션도 있음.", bestFor: "영국 명문 사립교 브랜드를 중시하는 가정" },
  { schoolId: "real-schools-jb", oneLinerKo: "조호바루에서 가장 저렴한 국제학교 — 같은 학교 안에 국제부(영국식)와 말레이시아 국가과정을 함께 운영.", bestFor: "예산을 최우선으로 고려하는 가정" },
  { schoolId: "crescendo-help-jb", oneLinerKo: "Marlborough와 R.E.A.L 사이 중간 가격대, 영국식 IPC·Cambridge 커리큘럼.", bestFor: "중간 가격대에서 영국식 커리큘럼을 원하는 가정" },
  { schoolId: "isb-bangkok", oneLinerKo: "방콕 7개교 중 학년별 데이터가 가장 촘촘한 미국식 프리미엄 학교.", bestFor: "미국 대학 진학을 목표로 하는 가정" },
  { schoolId: "harrow-bangkok", oneLinerKo: "영국 명문 Harrow의 방콕 분교, 학년별 세부 학비는 아직 확인되지 않음.", bestFor: "영국식 전통 명문교를 선호하는 가정(학년별 정확한 학비는 재확인 필요)" },
  { schoolId: "shrewsbury-city-bangkok", oneLinerKo: "City Campus 기준 유치~초등 데이터 확보, 중·고등은 별도 확인 필요.", bestFor: "유치~초등 자녀를 둔 영국식 커리큘럼 희망 가정" },
  { schoolId: "kis-bangkok", oneLinerKo: "IB 커리큘럼, 방콕 7개교 중 중간 가격대.", bestFor: "IB 디플로마를 목표로 하는 가정" },
  { schoolId: "patana-bangkok", oneLinerKo: "방콕의 대표 프리미엄 영국식 학교, 학년별 데이터가 가장 촘촘하게 공식 확인됨.", bestFor: "영국식 프리미엄 명문교를 원하는 가정" },
  { schoolId: "bangkok-prep", oneLinerKo: "방콕 7개교 중 중간~저가 구간을 대표하는 영국식 학교, 공식 확인됨.", bestFor: "합리적인 가격대의 영국식 커리큘럼을 원하는 가정" },
  { schoolId: "wells-bangkok", oneLinerKo: "방콕에서 가장 저렴한 축으로 추정되나, 공식 페이지 직접 확인은 아직 안 됨.", bestFor: "예산을 최우선으로 고려하는 가정(수치 재확인 권장)" },
  { schoolId: "ptis-chiangmai", oneLinerKo: "치앙마이의 대표 IB 국제학교, 다만 데이터가 2024-25학년도 기준으로 다소 오래됨.", bestFor: "IB 디플로마를 목표로 하는 가정" },
  { schoolId: "cmis-chiangmai", oneLinerKo: "치앙마이 4개교 중 최신 데이터(2026-27)로 공식 확인됨.", bestFor: "최신 학비 정보를 우선하는 가정" },
  { schoolId: "grace-chiangmai", oneLinerKo: "치앙마이 4개교 중 가장 저렴.", bestFor: "예산을 최우선으로 고려하는 가정" },
  { schoolId: "apis-chiangmai", oneLinerKo: "Primary와 Main Campus로 캠퍼스가 나뉘어 학년 간 학비 체계가 다름.", bestFor: "캠퍼스별 학비 차이를 감안할 수 있는 가정" },
  { schoolId: "ais-hcmc", oneLinerKo: "이 클러스터 전체에서 유일하게 학교 공식 Fee Schedule PDF 원문을 직접 확인한 학교 — 데이터 신뢰도가 가장 높음.", bestFor: "정확한 학비 정보를 우선하는 가정" },
  { schoolId: "bis-hcmc", oneLinerKo: "영국식 명문 Nord Anglia 계열, 다만 중간 학년 데이터는 아직 확인되지 않음.", bestFor: "영국식 커리큘럼을 원하는 가정(중간 학년은 별도 확인 필요)" },
  { schoolId: "ishcmc", oneLinerKo: "호치민에서 오래된 IB 국제학교 중 하나.", bestFor: "IB 디플로마를 목표로 하는 가정" },
  { schoolId: "renaissance-saigon", oneLinerKo: "호치민 4개교 중 상대적으로 학비가 낮은 편.", bestFor: "예산을 고려하면서 IB 커리큘럼을 원하는 가정" },
  { schoolId: "bis-hanoi", oneLinerKo: "하노이 5개교 중 학년별 데이터가 가장 촘촘하고 공식 확인됨(두 차례 독립 조사로 교차검증).", bestFor: "영국식 커리큘럼을 원하고 정확한 학비 정보를 우선하는 가정" },
  { schoolId: "bvis-hanoi", oneLinerKo: "BIS Hanoi 자매학교, 상대적으로 학비가 낮은 편.", bestFor: "영국식 커리큘럼을 원하면서 BIS보다 예산을 낮추고 싶은 가정" },
  { schoolId: "concordia-hanoi", oneLinerKo: "하노이 5개교 중 최고가, IB 커리큘럼.", bestFor: "IB 프리미엄 교육을 원하는 가정" },
  { schoolId: "unis-hanoi", oneLinerKo: "하노이의 대표 IB 국제학교 중 하나, 학년별 데이터가 세분화되어 있으나 3자 집계 기준.", bestFor: "IB 디플로마를 목표로 하는 가정" },
  { schoolId: "his-hanoi", oneLinerKo: "하노이 5개교 중 상대적으로 저렴한 미국식 학교.", bestFor: "예산을 고려하면서 미국식 커리큘럼을 원하는 가정" },
];

const COUNTRIES: CountryDef[] = [
  {
    id: "malaysia", label: "말레이시아", currency: "MYR", home: "콘도",
    cities: [{ key: "kuala_lumpur", label: "쿠알라룸푸르" }, { key: "johor_bahru", label: "조호바루" }],
    intro: [
      "말레이시아는 학교 선택지가 많고 학비 폭도 넓습니다. 쿠알라룸푸르는 영국식·미국식·IB 커리큘럼을 모두 갖춘 학교가 있고, 싱가포르와 가까운 조호바루는 상대적으로 저렴한 선택지로 꼽힙니다.",
      "실제로 조호바루 3개교의 학비를 확인해보면, 같은 도시 안에서도 R.E.A.L Schools(약 1만3,760 MYR부터)와 Marlborough College(약 6만3,000 MYR부터)의 격차가 4배 이상 납니다. '조호바루=저렴하다'는 인식은 학교를 특정하지 않으면 정확하지 않을 수 있습니다.",
    ],
    tableNote: "조호바루 3개교는 전부 학교 공식 페이지 원문으로 확인했고, 쿠알라룸푸르 5개교는 대부분 검색 결과 요약 기준입니다.",
    faq: [
      {
        question: "쿠알라룸푸르·조호바루 국제학교 중 가장 저렴한 곳은 어디인가요?",
        answer:
          "확보된 데이터 기준으로는 조호바루의 R.E.A.L Schools JB(국제부 기준, Early Years 연간 약 1만3,760 MYR)가 8개교 중 가장 낮습니다. 쿠알라룸푸르에서는 Sri KDU Kota Damansara의 초등 구간이 상대적으로 낮은 편입니다.",
      },
      {
        question: "말레이시아 국제학교 학비에 세금이 포함되어 있나요?",
        answer:
          "2025년 7월부터 연 수업료가 6만 MYR를 초과하는 부분에 6% 서비스세(SST)가 부과됩니다. Marlborough College Malaysia는 공식 페이지에 SST 별도 부과가 명시되어 있으며, 다른 학교도 실제 지원 전 세금 포함 여부를 확인하는 것이 안전합니다.",
      },
      {
        question: "쿠알라룸푸르에서 국제학교를 보내면 생활비는 얼마나 드나요?",
        answer:
          "외국인 4인 가족 기준 월 생활비(주거비 제외)는 약 9,042 MYR입니다. 콘도 월세는 3베드룸 기준 외곽 약 2,492 MYR, 시내중심 약 4,943 MYR로 조사되었습니다. 정확한 총비용은 계산기에서 학교·거주 형태를 선택해 확인할 수 있습니다.",
      },
      {
        question: "조호바루 국제학교는 왜 총비용을 계산할 수 없나요?",
        answer:
          "조호바루의 학교 학비는 확인했지만, 가족 생활비 데이터는 아직 조사하지 못했습니다. 계산기에서 조호바루를 선택하면 총비용 대신 학비만 표시됩니다. 생활비 데이터가 보강되는 대로 다른 도시와 동일하게 총비용을 계산할 수 있도록 업데이트할 예정입니다.",
      },
      {
        question: "조호바루 R.E.A.L Schools는 왜 다른 학교보다 훨씬 저렴한가요?",
        answer:
          "R.E.A.L Schools Johor Bahru는 국제부(영국 커리큘럼)와 말레이시아 국가교육과정 트랙을 함께 운영합니다. 이 페이지의 학비는 국제부 기준만 사용했습니다 — 국가교육과정 트랙은 이보다 더 저렴하지만 국제학교로 분류하기 어려워 제외했습니다.",
      },
      {
        question: "말레이시아 국제학교는 한국 국제학교보다 저렴한가요?",
        answer:
          "학비만 비교하면 대체로 낮은 편입니다. 하지만 부모가 동반 거주할 경우 생활비가 추가되므로, 정확한 비교는 학비와 생활비를 함께 계산하는 것이 중요합니다. 한국과의 총비용 비교는 관련 리포트와 계산기를 참고하세요.",
      },
    ],
  },
  {
    id: "thailand", label: "태국", currency: "THB", home: "콘도",
    cities: [{ key: "bangkok", label: "방콕" }, { key: "chiang_mai", label: "치앙마이" }],
    intro: [
      "방콕은 동남아에서 국제학교 밀도가 가장 높은 도시 중 하나로, 저가형부터 프리미엄까지 폭넓은 등급의 학교가 있습니다. 치앙마이는 저비용·느린 육아 콘셉트로 최근 관심이 높아지는 지역으로, 방콕보다 전반적으로 학비가 낮습니다.",
      "확인 수준은 학교마다 다릅니다. Bangkok Patana·Bangkok Prep·PTIS·CMIS는 학교 공식 자료로 직접 확인했고, 나머지는 검색 결과 요약을 기반으로 합니다.",
    ],
    tableNote: "Prem Tinsulanonda International School(PTIS)은 2024-2025학년도 공식 자료 기준입니다. 실제 2026-27학년도 학비는 연 5~8% 인상을 감안해 이보다 높을 수 있습니다.",
    cautions: [{ title: "NIST International School을 뺀 이유", text: "NIST International School(방콕)은 공식 홈페이지가 자바스크립트 렌더링 방식이라 실제 학비를 확인할 수 없었고, 검색 결과끼리도 서로 다른 수치(45만~113만 THB 범위)를 제시해 이 비교에서 제외했습니다." }],
    faq: [
      {
        question: "방콕과 치앙마이 중 어디가 더 저렴한가요?",
        answer:
          "치앙마이가 전반적으로 저렴한 편입니다. 치앙마이 4개교의 학비는 약 29만~74만 THB 범위인 반면, 방콕은 저가형(Wells·Bangkok Prep)도 24만~86만 THB, 프리미엄(ISB·Patana)은 100만 THB를 넘는 학교도 있습니다. 다만 방콕에도 저가형 학교가 있어 도시보다는 학교 등급이 더 중요한 변수입니다.",
      },
      {
        question: "방콕 국제학교 중 가장 저렴한 곳은 어디인가요?",
        answer:
          "확보된 데이터 기준으로는 Wells International School이 가장 낮은 것으로 추정되지만, 이 학교는 공식 페이지 직접 확인이 안 되어 수치의 확실성이 낮습니다. 공식 확인된 학교 중에서는 Bangkok Preparatory International School이 상대적으로 저렴한 편입니다.",
      },
      {
        question: "NIST International School은 왜 이 페이지에 없나요?",
        answer:
          "NIST의 공식 홈페이지는 자바스크립트로 학비를 표시하는 방식이라 직접 조회가 불가능했고, 검색 결과마다 제시하는 수치가 서로 달라(45만~113만 THB 범위) 신뢰할 수 있는 단일 수치를 확보하지 못했습니다. 확인되는 대로 추가할 예정입니다.",
      },
      {
        question: "치앙마이 국제학교 학비는 최신 정보인가요?",
        answer:
          "치앙마이 4개교 중 Chiang Mai International School(CMIS)은 2026-2027학년도 최신 정보입니다. 다만 Prem Tinsulanonda International School(PTIS)은 2024-2025학년도 공식 자료를 기준으로 하며, 국제학교 학비는 보통 연 5~8% 인상되므로 실제 2026-27학년도 학비는 이보다 10~15% 높을 수 있습니다.",
      },
      {
        question: "방콕·치앙마이 국제학교 학비에 생활비까지 더하면 얼마나 드나요?",
        answer:
          "방콕은 외국인 4인 가족 기준 월 생활비(주거비 제외) 약 8만 6,839 THB, 치앙마이는 약 6만 6,555 THB로 조사되었습니다. 정확한 총비용은 계산기에서 학교와 거주 형태를 선택해 확인할 수 있습니다.",
      },
    ],
  },
  {
    id: "vietnam", label: "베트남", currency: "VND", home: "아파트",
    cities: [{ key: "ho_chi_minh", label: "호치민" }, { key: "hanoi", label: "하노이" }],
    intro: [
      "호치민과 하노이는 한국 기업 주재원 가족이 많아 국제학교 정보 교류가 활발한 두 도시입니다.",
      "Australian International School Vietnam(AIS Saigon, 호치민), British International School Hanoi·British Vietnamese International School Hanoi·Concordia International School Hanoi(하노이)는 학교 공식 자료로 직접 확인했고, 나머지는 검색 결과 요약을 기반으로 합니다.",
    ],
    cautions: [
      { title: "학비가 유난히 저렴하다면 재정 건전성을 꼭 확인하세요", text: "American International School Vietnam(AISVN)은 학부모 예치금을 둘러싼 재정 스캔들로 2024년 7월부터 운영이 사실상 중단되었고, 2026년 1월 12일 호치민시가 공식 해산을 결정했습니다. 학비가 유난히 저렴하거나 최근 급성장한 학교, 재정 구조가 불투명한 학교는 입학 전 반드시 재정 건전성과 인가 현황을 확인해야 합니다." },
      { title: "회사 교육수당이 있다면 실부담은 달라집니다", text: "호치민·하노이는 한국 기업 주재원 가족 수요가 많은 지역입니다. 회사에서 자녀 교육수당(학자금)을 지원한다면 실제 가계 부담은 이 표의 학비보다 크게 낮아질 수 있습니다. 여기 적은 수치는 교육수당을 반영하지 않은 총학비 기준입니다." },
    ],
    faq: [
      {
        question: "호치민과 하노이 중 어디가 더 저렴한가요?",
        answer:
          "확보된 데이터 기준으로는 두 도시 모두 프리미엄 학교 위주라 큰 차이는 없지만, 호치민의 Renaissance International School Saigon(약 1억 9,000만 VND부터)과 하노이의 BVIS Hanoi(약 2억 5,170만 VND부터)가 각 도시에서 상대적으로 저렴한 편입니다.",
      },
      {
        question: "베트남 국제학교 학비는 어떤 통화로 확인해야 하나요?",
        answer:
          "베트남 국제학교는 보통 베트남 동(VND)으로 학비를 고지하지만, 계약서나 안내 자료에 미국 달러(USD) 환산액을 함께 표기하는 경우도 많습니다. 이 페이지는 VND 기준으로 정리했으며, 원화 환산은 계산기에서 확인할 수 있습니다.",
      },
      {
        question: "AISVN(American International School Vietnam)은 왜 이 페이지에 없나요?",
        answer:
          "AISVN은 학부모 예치금을 둘러싼 재정 스캔들로 2024년 7월부터 정상 운영이 어려워졌고, 2026년 1월 12일 호치민시가 공식 해산을 결정했습니다. 더 이상 유효한 선택지가 아니어서 데이터에서 제외했습니다. 자세한 내용은 위 '재정 건전성' 항목을 참고하세요.",
      },
      {
        question: "베트남 국제학교를 고를 때 학비 외에 무엇을 확인해야 하나요?",
        answer:
          "학비가 다른 학교보다 유난히 저렴하거나, 학교 역사가 짧거나, 재정 구조가 불투명하다면 입학 전 인가 현황과 재정 건전성을 반드시 확인해야 합니다. AISVN 사례처럼 재정 문제로 갑자기 폐교하면 이미 납부한 학비를 돌려받지 못할 위험이 있습니다.",
      },
      {
        question: "하노이 국제학교 학비 데이터는 얼마나 정확한가요?",
        answer:
          "학교마다 다릅니다. BIS Hanoi·BVIS Hanoi·Concordia International School Hanoi는 학교 공식 페이지 원문으로 확인했지만, UNIS Hanoi·Hanoi International School(HIS)은 3자 집계 사이트를 통해 확보해 재확인이 더 필요합니다. 학비 표의 '확인' 칸에서 학교별 확인 수준을 볼 수 있습니다.",
      },
    ],
  },
];

export const SEA_COUNTRY_DETAILS = COUNTRIES.map((country) => {
  const fx = SAC_FX_RATES.find((rate) => rate.currency === country.currency);
  if (!fx?.krwPerUnit) throw new Error(`환율 없음: ${country.currency}`);
  const krwPerUnit = fx.krwPerUnit;
  const cities = country.cities.map((city) => ({
    ...city,
    schools: SAC_SCHOOLS.filter((school) => school.city === city.key),
    living: SAC_LIVING_COSTS.find((cost) => cost.city === city.key),
  }));
  // 대표 학년(첫 번째 학년 구간)의 원화 환산액이 낮은 순
  const ranked = cities.flatMap(({ schools }) => schools).map((school) => {
    const note = SCHOOL_NOTES.find(({ schoolId }) => schoolId === school.id);
    if (!note) throw new Error(`학교 설명 없음: ${school.id}`);
    return { school, note, krw: school.tuitionTiers[0].annualLocal * krwPerUnit };
  }).sort((a, b) => a.krw - b.krw);
  return { ...country, cities, ranked, krwPerUnit, fxDate: fx.asOfDate };
});
export const SEA_SCHOOL_TOTAL = SEA_COUNTRY_DETAILS.reduce((sum, { ranked }) => sum + ranked.length, 0);
