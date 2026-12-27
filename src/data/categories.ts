// 계산기·리포트 분류. 여기 없는 분류를 tools.ts·reports.ts 에 적으면 타입 검사(npm run check:all)가 실패한다.

/** 계산기 분류(적은 순서대로 /tools/ 에 표시) → 홈에서 쓰는 이름 */
export const TOOL_CATEGORIES = {
  "연봉·이직": "연봉·이직",
  "성과급 비교": "성과급 비교",
  "출산·육아 제도": "육아휴직·출산",
  "육아 비용": "육아·양육",
  "복지·지원금": "복지·지원금",
  "부동산·집 마련": "부동산·내집마련",
  "대출·금융": "대출·금융",
  "보험·의료비": "보험·의료비",
  "결혼·웨딩": "결혼·웨딩",
  "세금·연말정산": "세금·연말정산",
  "여행·생활비": "여행·생활비",
  "투자·은퇴": "투자·재테크",
  "AI·생산성": "AI·생산성",
  "암호화폐": "암호화폐",
  "자동차": "자동차",
  "반려동물": "반려동물",
  "스포츠·레저": "스포츠",
} as const;
export type ToolCategory = keyof typeof TOOL_CATEGORIES;

/** 리포트 분류 → 화면에 보이는 이름 */
export const REPORT_CATEGORIES = {
  salary: "연봉",
  bonus: "성과급",
  estate: "부동산",
  asset: "자산",
  life: "생활",
  culture: "문화·엔터",
  support: "복지·지원금",
  insurance: "보험",
  tax: "세금",
  politics: "정치·선거",
  crypto: "암호화폐",
  sports: "스포츠",
} as const;
export type ReportCategory = keyof typeof REPORT_CATEGORIES;

/** 리포트 꼬리표. 글자만 적으면 리포트 분류와 같은 색이고, 다른 색을 쓰려면 mod 를 적는다 */
export type ReportTag = string | { label: string; mod: ReportCategory | "baby" };
