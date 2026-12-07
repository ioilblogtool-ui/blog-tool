/**
 * 검색 색인에서 제외(noindex,follow)할 페이지 경로 목록.
 *
 * - BaseLayout 이 이 목록에 있는 경로에 `<meta name="robots" content="noindex,follow">` 를 출력한다.
 * - 여기 넣은 경로는 public/sitemap.xml 에서도 빼야 한다 (scripts/check-seo.mjs 가 검사).
 * - 페이지 자체는 그대로 두고 내부 링크·직접 방문은 유지된다. 되돌릴 때는 목록에서 지우고 sitemap 에 다시 추가.
 *
 * 근거: docs/exec-plans/2026-12-07-index-pruning-candidates.md (Tier 1)
 */
export const NOINDEX_PATHS: readonly string[] = [
  // A. 시의성 만료 시황·뉴스
  "/reports/kospi-sidecar-record-2026/",
  "/reports/kospi-october-crash-2026/",
  "/reports/sk-hynix-liquidation-upper-limit-2026/",
  "/reports/samsung-q2-earnings-bonus-outlook-2026/",
  "/reports/sk-hynix-earnings-ps-outlook-2026/",
  "/reports/kospi-large-cap-2026-q2-earnings/",
  "/reports/us-bigtech-q2-2026-earnings/",
  "/reports/nvidia-jensen-huang-earnings-2026/",
  "/reports/samsung-broadcom-partnership-2026/",
  "/reports/skhynix-nvidia-partnership-2026/",
  "/reports/samsung-skhynix-800t-investment-comparison-2026/",
  "/reports/ai-capex-slowdown-korea-semiconductor-2026/",
  "/reports/ai-stocks-h1-2026/",
  "/reports/semiconductor-stocks-h1-2026/",
  "/reports/samsung-ai-modular-home-2026/",
  "/reports/real-estate-policy-debate-2026/",
  "/reports/gyeonggi-fiscal-crisis-2026/",
  "/reports/hyundai-motor-union-bonus-2026/",
  "/reports/samsung-biologics-union-bonus-2026/",
  "/reports/kakao-union-bonus-2026/",

  // B. 정치·선거·특정인 재산
  "/reports/local-election-byeollection-2026/",
  "/reports/local-election-governor-2026/",
  "/reports/local-election-superintendent-2026/",
  "/reports/local-election-seoul-2026/",
  "/reports/local-election-winners-assets-2026/",
  "/reports/local-election-candidate-assets-ranking-2026/",
  "/reports/local-election-candidate-real-estate-2026/",
  "/reports/governor-mayor-candidate-assets-comparison-2026/",
  "/reports/gyeonggi-governor-candidate-assets-2026/",
  "/reports/seoul-mayor-candidate-assets-2026/",
  "/reports/local-leaders-wealth-gap-2026/",
  "/reports/han-seong-sook-pm-nominee-career-assets-2026/",
  "/reports/president-bundang-apartment-mortgage-sale-2026/",
  "/reports/lee-jaemyung-government-officials-assets-salary-2026/",
  "/reports/national-assembly-wealth-2026/",
  "/reports/national-assembly-district-wealth-2026/",

  // C. 주제 이탈 — 인물·코인 담론
  "/reports/satoshi-nakamoto-bitcoin-creator/",
  "/reports/vitalik-buterin-ethereum-creator/",
  "/reports/messi-ronaldo-career-comparison-2026/",
  "/reports/soccer-innovation-committee-2026/",
  "/reports/bitmine-vs-strategy-2026/",
  "/reports/ethereum-undervaluation-thesis-2026/",
  "/reports/spacex-ipo-outlook-2026/",
  "/tools/high-oil-support-payment-calculator/",
];

const NOINDEX_SET = new Set(NOINDEX_PATHS);

/** 경로(트레일링 슬래시 유무 무관)가 noindex 대상인지 */
export function isNoindexPath(pathname: string): boolean {
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return NOINDEX_SET.has(normalized);
}
