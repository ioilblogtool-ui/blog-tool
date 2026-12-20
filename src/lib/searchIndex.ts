// 빌드 시 검색 데이터를 만든다. tools.ts·reports.ts 에 등록된 페이지는 자동으로 포함된다.
import { createHash } from "node:crypto";
import { tools } from "../data/tools";
import { reports } from "../data/reports";
import { isNoindexPath } from "../data/noindexPaths";
import { RC_META } from "../data/raiseChildTo20";
import type { SearchDoc } from "./siteSearch";

// tools.ts 의 category 에는 내부 분류용 영문 코드가 섞여 있어 한글 라벨만 쓴다.
const displayCategory = (value?: string) => (value && /[가-힣]/.test(value) ? value : "");
// "신규"·"추천" 같은 상태 배지는 검색 키워드가 아니다.
const STATUS_BADGES = new Set(["신규", "추천", "인기", "NEW"]);
const keywordsOf = (badges: string[] = [], extra = "") =>
  [extra, ...badges.filter((badge) => !STATUS_BADGES.has(badge))].filter(Boolean).join(" ");

const comparePages: SearchDoc[] = [
  { type: "compare", title: "비교표 전체 보기", description: "성과급, 지원제도 등 주제별 비교표 모음", category: "", keywords: "비교 허브", href: "/compare/" },
  { type: "compare", title: "성과급 비교표", description: "대기업·업종별 성과급을 한눈에 비교", category: "성과급", keywords: "", href: "/compare/bonus/" },
  { type: "compare", title: "지원제도 비교표", description: "복지·지원금 제도를 한눈에 비교", category: "복지·지원금", keywords: "청년 지원금", href: "/compare/welfare/" },
];

const playPages: SearchDoc[] = [
  { type: "play", title: RC_META.h1, description: RC_META.description, category: "육아·출산", keywords: "육아비 양육비 시뮬레이션 게임", href: `/play/${RC_META.slug}/` },
];

const markStale = (doc: SearchDoc): SearchDoc => (isNoindexPath(doc.href) ? { ...doc, stale: true } : doc);

const searchIndex: SearchDoc[] = [
  ...tools.map((tool) => markStale({
    type: "tool",
    title: tool.title,
    description: tool.description,
    category: displayCategory(tool.category),
    keywords: keywordsOf(tool.badges, tool.eyebrow),
    href: `/tools/${tool.slug}/`,
  })),
  ...comparePages,
  ...playPages,
  ...reports.map((report) => markStale({
    type: "report",
    title: report.title,
    description: report.description,
    category: "",
    keywords: keywordsOf(report.badges),
    href: `/reports/${report.slug}/`,
  })),
];

export const searchIndexJson = JSON.stringify(searchIndex);

/** 내용이 바뀌면 주소도 바뀌어, 브라우저에 남은 예전 검색 데이터를 쓰지 않는다. */
export const searchIndexVersion = createHash("sha256").update(searchIndexJson).digest("hex").slice(0, 10);
