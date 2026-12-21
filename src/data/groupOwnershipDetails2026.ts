import type { GroupCompany, GroupOwnershipFaqItem, GroupOwnershipMeta, OwnershipFact } from "./groupOwnershipTypes";
import * as HW from "./hanwhaGroupOwnership2026";
import * as LT from "./lotteGroupOwnership2026";
import * as HD from "./hdHyundaiGroupOwnership2026";
import * as LS from "./lsGroupOwnership2026";
import * as DS from "./doosanGroupOwnership2026";

export interface DetailTable {
  title: string;
  note?: string;
  columns: string[];
  rows: string[][];
}

export interface DetailList {
  title: string;
  note?: string;
  items: string[];
}

export interface GroupOwnershipDetail {
  /** 주소 끝의 #id. 옛 그룹별 페이지 주소가 여기로 이동하므로 바꾸지 않는다 */
  id: string;
  meta: GroupOwnershipMeta;
  headline: string;
  intro: string[];
  kpis: { label: string; value: string; note: string }[];
  treeNodes: GroupCompany[];
  treeNote: string;
  facts: OwnershipFact[];
  sections: (DetailTable | DetailList)[];
  listed: DetailTable;
  criteria: string[];
  faq: GroupOwnershipFaqItem[];
}

/** 객체 배열에서 지정한 항목만 순서대로 뽑아 표의 행으로 만든다 */
function toRows<T extends object>(items: T[], keys: (keyof T)[]): string[][] {
  return items.map((item) => keys.map((key) => String(item[key])));
}

export const GROUP_OWNERSHIP_DETAILS: GroupOwnershipDetail[] = [
  {
    id: "hanwha",
    meta: HW.HANWHA_META,
    headline: "인적분할로 ㈜한화와 한화M&S 두 축",
    intro: HW.HANWHA_INTRO,
    kpis: HW.HANWHA_KPI_CARDS,
    treeNodes: HW.HANWHA_TREE_NODES,
    treeNote:
      "2026년 8월 분할 이후 구조입니다. 한화에너지의 80%는 김동관 50%, 김동원 20%, 김동선 10%를 더한 값이고 나머지 20%는 재무적 투자자가 보유합니다.",
    facts: HW.HANWHA_OWNERSHIP_FACTS,
    sections: [
      { title: "㈜한화와 한화M&S는 무엇이 다른가?", columns: ["구분", "㈜한화 (존속)", "한화M&S (신설)"], rows: toRows(HW.HANWHA_TWO_COMPANY_COMPARISON, ["label", "corp", "ms"]) },
      { title: "인적분할과 지분 정리 일정", columns: ["날짜", "내용", "의미"], rows: toRows(HW.HANWHA_SPLIT_SCHEDULE, ["date", "event", "meaning"]) },
      {
        title: "기존 주주가 받은 주식",
        note: "보통주 기준 단순 계산이며 1주 미만은 단주로 처리됩니다.",
        columns: ["분할 전 ㈜한화", "분할 후 ㈜한화", "한화M&S"],
        rows: HW.HANWHA_SHARE_ALLOCATION_EXAMPLES.map((row) => [`${row.ownedShares.toLocaleString("ko-KR")}주`, `약 ${row.survivingShares}주`, `약 ${row.newCompanyShares}주`]),
      },
      {
        title: "3형제가 한화에너지를 통해 연결된 지분",
        note: "한화에너지 지분율에 한화에너지의 보유 지분율을 곱한 참고값입니다. 직접 가진 지분과는 다릅니다.",
        columns: ["이름", "한화에너지 지분", "㈜한화 간접", "한화M&S 간접"],
        rows: toRows(HW.HANWHA_ENERGY_CONNECTIONS, ["owner", "energyStake", "corpVia", "msVia"]),
      },
      { title: "3형제 사업축", columns: ["이름", "사업", "주요 회사", "지금 상황"], rows: toRows(HW.HANWHA_BROTHER_BUSINESS_AXES, ["person", "axis", "companies", "interpretation"]) },
      { title: "분할이 종목별로 미치는 영향", columns: ["종목", "기대 요인", "주의할 점"], rows: toRows(HW.HANWHA_SPLIT_IMPACT_ROWS, ["stock", "upside", "risk"]) },
      { title: "일반 지주회사와 한화의 차이", columns: ["구분", "일반 지주회사", "㈜한화"], rows: toRows(HW.HANWHA_HOLDING_COMPANY_COMPARISON, ["label", "legalHolding", "hanwha"]) },
    ],
    listed: {
      title: "상장 계열사",
      columns: ["회사", "종목코드", "시장", "구분"],
      rows: HW.HANWHA_LISTED_AFFILIATES.map((row) => [row.name, row.stockCode, row.market === "KOSPI" ? "코스피" : "코스닥", row.sector === "FINANCIAL" ? "금융" : "비금융"]),
    },
    criteria: HW.HANWHA_CRITERIA,
    faq: HW.HANWHA_FAQ,
  },
  {
    id: "lotte",
    meta: LT.LOTTE_META,
    headline: "롯데지주와 호텔롯데, 한국·일본 두 축",
    intro: LT.LOTTE_INTRO,
    kpis: LT.LOTTE_KPI_CARDS,
    treeNodes: LT.LOTTE_TREE_NODES,
    treeNote:
      "국내 최대주주 등→롯데지주 축과 일본 롯데홀딩스·L투자회사→호텔롯데 축을 나눠 그렸습니다. 일본 롯데홀딩스가 롯데지주를 한 줄로 직접 지배하는 구조는 아닙니다.",
    facts: LT.LOTTE_OWNERSHIP_FACTS,
    sections: [
      { title: "국내 축과 한·일 연결 축", columns: ["축", "연결 경로", "설명"], rows: LT.LOTTE_DUAL_AXIS.map((row) => [row.title, row.path.join(" → "), row.note]) },
      { title: "한국 롯데와 일본 롯데 비교", columns: ["구분", "한국 롯데", "일본 롯데"], rows: toRows(LT.LOTTE_KOREA_JAPAN_COMPARISON, ["label", "korea", "japan"]) },
      { title: "비상장사 호텔롯데가 중요한 이유", columns: ["이유", "설명"], rows: toRows(LT.LOTTE_HOTEL_ROLE_ROWS, ["reason", "description"]) },
      { title: "신동빈 회장 지분 구분해서 보기", columns: ["구분", "수치", "주의할 점"], rows: toRows(LT.LOTTE_OWNER_STAKE_GUIDE, ["type", "value", "caution"]) },
      { title: "순환출자 해소 전후", columns: ["시기", "변화", "의미"], rows: toRows(LT.LOTTE_TIMELINE, ["period", "change", "meaning"]) },
      { title: "사업축별 회사", columns: ["사업", "회사", "특징"], rows: toRows(LT.LOTTE_BUSINESS_AXES, ["axis", "companies", "note"]) },
      { title: "종목별 주가 변수", columns: ["종목", "주요 변수"], rows: toRows(LT.LOTTE_STOCK_DRIVER_ROWS, ["stock", "driver"]) },
      { title: "롯데지주 순자산가치(NAV) 계산 항목", items: LT.LOTTE_NAV_FORMULA_ROWS },
    ],
    listed: { title: "상장 계열사", columns: ["회사", "종목코드", "사업", "주요 주주", "역할"], rows: toRows(LT.LOTTE_LISTED_DETAIL_ROWS, ["name", "code", "business", "parent", "role"]) },
    criteria: LT.LOTTE_CRITERIA,
    faq: LT.LOTTE_FAQ,
  },
  {
    id: "hd-hyundai",
    meta: HD.HD_HYUNDAI_META,
    headline: "조선은 중간지주, 나머지는 HD현대 직접 보유",
    intro: HD.HD_HYUNDAI_INTRO,
    kpis: HD.HD_HYUNDAI_KPI_CARDS,
    treeNodes: HD.HD_HYUNDAI_TREE_NODES,
    treeNote:
      "조선 부문은 HD한국조선해양을 거치지만 HD현대마린솔루션과 HD현대일렉트릭은 HD현대가 직접 보유합니다. 건설기계는 비상장사 HD현대사이트솔루션을 거칩니다.",
    facts: HD.HD_HYUNDAI_OWNERSHIP_FACTS,
    sections: [
      { title: "조선 3개 상장사의 역할", columns: ["회사", "역할", "투자 노출", "할인 요인"], rows: toRows(HD.HD_HYUNDAI_SHIPBUILDING_ROLES, ["company", "role", "exposure", "discount"]) },
      { title: "HD현대의 HD현대중공업 간접 연결값", note: "두 단계 지분율을 단순히 곱한 참고값이며 직접 의결권 비율이 아닙니다.", columns: ["단계", "지분율"], rows: toRows(HD.HD_HYUNDAI_INDIRECT_CONNECTIONS, ["step", "rate"]) },
      { title: "HD한국조선해양과 HD현대마린솔루션 비교", columns: ["구분", "HD한국조선해양", "HD현대마린솔루션"], rows: toRows(HD.HD_HYUNDAI_MARINE_SOLUTION_COMPARISON, ["item", "shipbuilding", "marine"]) },
      { title: "건설기계 재편 전후", columns: ["구분", "구조", "설명"], rows: toRows(HD.HD_HYUNDAI_CONSTRUCTION_RESTRUCTURING, ["label", "structure", "note"]) },
      { title: "상장 단계", columns: ["경로", "단계", "의미"], rows: toRows(HD.HD_HYUNDAI_LISTING_DEPTH_ROWS, ["path", "depth", "meaning"]) },
      { title: "사업 부문별 회사", columns: ["사업", "보유 회사", "주요 회사"], rows: toRows(HD.HD_HYUNDAI_BUSINESS_AXES, ["axis", "holder", "companies"]) },
      { title: "그룹 재편 타임라인", columns: ["시기", "내용", "의미"], rows: toRows(HD.HD_HYUNDAI_RESTRUCTURING_TIMELINE, ["period", "event", "meaning"]) },
      { title: "비상장사 HD현대오일뱅크 체크 포인트", items: HD.HD_HYUNDAI_OILBANK_POINTS },
      { title: "HD현대 순자산가치(NAV) 계산 항목", items: HD.HD_HYUNDAI_NAV_FORMULA_ROWS },
    ],
    listed: { title: "상장 계열사", columns: ["회사", "종목코드", "사업", "주요 주주", "단계", "투자 노출"], rows: toRows(HD.HD_HYUNDAI_LISTED_DETAIL_ROWS, ["name", "code", "business", "parent", "depth", "nature"]) },
    criteria: HD.HD_HYUNDAI_CRITERIA,
    faq: HD.HD_HYUNDAI_FAQ,
  },
  {
    id: "ls",
    meta: LS.LS_META,
    headline: "㈜LS·E1·인베니로 나뉜 사촌경영",
    intro: LS.LS_INTRO,
    kpis: LS.LS_KPI_CARDS,
    treeNodes: LS.LS_TREE_NODES,
    treeNote: "세 그루의 나무는 하나의 상하 구조가 아닙니다. ㈜LS가 E1·인베니를 자회사로 두는 것이 아니라 각각 주주가 따로 있는 병렬 구조입니다.",
    facts: LS.LS_OWNERSHIP_FACTS,
    sections: [
      { title: "일반 그룹과 사촌경영의 차이", columns: ["구분", "일반 지주회사 그룹", "LS그룹"], rows: toRows(LS.LS_COSIN_MANAGEMENT_COMPARISON, ["label", "common", "ls"]) },
      { title: "㈜LS·E1·인베니 3개 축", columns: ["축", "산업", "상장사", "비상장사", "관계"], rows: toRows(LS.LS_AXIS_COMPARISON, ["axis", "industry", "listed", "unlisted", "relation"]) },
      { title: "비상장 LS전선과 주변 상장사", columns: ["회사", "역할", "사업 노출"], rows: toRows(LS.LS_CABLE_STRUCTURE, ["company", "role", "exposure"]) },
      { title: "㈜LS·LS전선·LS ELECTRIC 차이", columns: ["구분", "㈜LS", "LS전선", "LS ELECTRIC"], rows: toRows(LS.LS_THREE_STOCK_COMPARISON, ["item", "ls", "cable", "electric"]) },
      { title: "전력망·해저케이블 밸류체인", columns: ["단계", "회사", "역할"], rows: toRows(LS.LS_POWER_VALUE_CHAIN, ["stage", "companies", "role"]) },
      { title: "E1 축", columns: ["항목", "내용"], rows: toRows(LS.LS_E1_AXIS_POINTS, ["item", "value"]) },
      { title: "인베니 축", columns: ["항목", "내용"], rows: toRows(LS.LS_INVENI_AXIS_POINTS, ["item", "value"]) },
      { title: "㈜LS 순자산가치(NAV) 계산 항목", items: LS.LS_NAV_FORMULA_ROWS },
    ],
    listed: { title: "상장 계열사", columns: ["회사", "종목코드", "축", "사업", "주요 주주", "투자 노출"], rows: toRows(LS.LS_LISTED_DETAIL_ROWS, ["name", "code", "axis", "business", "parent", "exposure"]) },
    criteria: LS.LS_CRITERIA,
    faq: LS.LS_FAQ,
  },
  {
    id: "doosan",
    meta: DS.DOOSAN_META,
    headline: "㈜두산 아래 에너빌리티와 로보틱스 분리",
    intro: DS.DOOSAN_INTRO,
    kpis: DS.DOOSAN_KPI_CARDS,
    treeNodes: DS.DOOSAN_TREE_NODES,
    treeNote: "두산로보틱스는 ㈜두산이, 두산밥캣은 두산에너빌리티가 보유합니다. 두산밥캣을 로보틱스 아래로 옮기려던 과거 재편안은 반영하지 않았습니다.",
    facts: DS.DOOSAN_OWNERSHIP_FACTS,
    sections: [
      { title: "현재 구조와 과거 추진안", columns: ["항목", "현재", "과거·추진안", "투자자가 볼 점"], rows: toRows(DS.DOOSAN_STRUCTURE_STATUS_ROWS, ["item", "current", "previous", "investor"]) },
      { title: "지배구조 재편 타임라인", columns: ["시기", "내용", "의미", "상태"], rows: toRows(DS.DOOSAN_RESTRUCTURING_TIMELINE, ["period", "event", "meaning", "status"]) },
      { title: "주요 5개사는 무엇이 다른가?", columns: ["회사", "사업", "종목코드", "주요 변수"], rows: toRows(DS.DOOSAN_BUSINESS_AXIS_ROWS, ["axis", "business", "listed", "signal"]) },
      { title: "에너지·로봇·반도체 사업 지도", columns: ["분야", "회사", "역할"], rows: toRows(DS.DOOSAN_VALUE_CHAIN_ROWS, ["stage", "companies", "role"]) },
      { title: "단순 간접 지분율 계산", columns: ["경로", "계산식", "결과", "설명"], rows: toRows(DS.DOOSAN_INDIRECT_CALC_ROWS, ["target", "formula", "result", "note"]) },
      { title: "지주회사 여부 확인 항목", columns: ["항목", "기준", "설명"], rows: toRows(DS.DOOSAN_HOLDING_CHECK_ROWS, ["label", "value", "note"]) },
      { title: "㈜두산 순자산가치(NAV) 계산 항목", items: DS.DOOSAN_NAV_FORMULA_ROWS },
    ],
    listed: { title: "상장 계열사", columns: ["회사", "종목코드", "시장", "사업", "주요 주주", "투자 노출"], rows: toRows(DS.DOOSAN_LISTED_DETAIL_ROWS, ["name", "code", "market", "business", "parent", "exposure"]) },
    criteria: DS.DOOSAN_CRITERIA,
    faq: DS.DOOSAN_FAQ,
  },
];
