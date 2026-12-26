// dist/ 빌드 결과물을 대상으로 SEO 규칙을 검사한다.
// 규칙 출처: docs/GOOGLE_SEO_RULES.md, CLAUDE.md(메타 타이틀·디스크립션 작성 규칙)
//
// 사용법:
//   npm run build && node scripts/check-seo.mjs          # 요약 + 규칙별 예시
//   node scripts/check-seo.mjs --all                     # 위반 전체 출력
//   node scripts/check-seo.mjs --json seo-report.json    # 전체 결과를 JSON 으로 저장
//
// 종료 코드: ERROR 등급 위반이 있으면 1, 경고만 있으면 0.
import { readFileSync, readdirSync, existsSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, sep, extname } from 'node:path';

const SITE = 'https://bigyocalc.com';
const DIST = 'dist';
const VALID_CHANGEFREQ = new Set(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never']);
const TITLE_MAX = 50;
const DESC_MIN = 80;
const DESC_MAX = 120;
const PLACEHOLDER_OG = ['/og/sample-tool.png', '/og/sample-report.png'];
// 연도 표기를 요구하는 콘텐츠 경로
const CONTENT_PREFIXES = ['/tools/', '/reports/', '/compare/', '/play/'];
const EXAMPLES_PER_RULE = 8;

// 규칙 정의: level 은 'error'(CI 실패) 또는 'warn'(경고만)
const RULES = {
  'sitemap-invalid-url': { level: 'error', label: 'sitemap URL 형식 오류 (도메인·트레일링 슬래시)' },
  'sitemap-duplicate': { level: 'error', label: 'sitemap URL 중복' },
  'sitemap-no-page': { level: 'error', label: 'sitemap 에 있지만 빌드된 페이지 없음' },
  'sitemap-changefreq': { level: 'error', label: 'sitemap changefreq 값이 유효하지 않음' },
  'page-not-in-sitemap': { level: 'error', label: '색인 대상 페이지가 sitemap 에 없음' },
  'noindex-in-sitemap': { level: 'error', label: 'noindex 페이지가 sitemap 에 있음' },
  'canonical-missing': { level: 'error', label: 'canonical 누락' },
  'canonical-mismatch': { level: 'error', label: 'canonical 이 페이지 자신의 URL 과 다름' },
  'title-missing': { level: 'error', label: 'title 누락' },
  'description-missing': { level: 'error', label: 'meta description 누락' },
  'broken-internal-link': { level: 'error', label: '깨진 내부 링크 (대상 페이지·파일 없음)' },
  'og-image-missing-file': { level: 'error', label: 'OG 이미지 파일이 dist 에 없음' },
  'og-image-placeholder': { level: 'error', label: 'OG 이미지가 견본(sample) 이미지' },
  'h1-count': { level: 'warn', label: 'H1 이 0개 또는 2개 이상' },
  'link-no-trailing-slash': { level: 'warn', label: '내부 링크에 트레일링 슬래시 없음' },
  'title-too-long': { level: 'warn', label: `title ${TITLE_MAX}자 초과` },
  'title-no-year': { level: 'warn', label: 'title 에 연도 없음 (계산기·리포트)' },
  'description-too-short': { level: 'warn', label: `description ${DESC_MIN}자 미만` },
  'description-too-long': { level: 'warn', label: `description ${DESC_MAX}자 초과` },
  'og-image-default': { level: 'error', label: '전용 OG 이미지 없이 기본 이미지(og-home) 사용 — scripts/share-image.mjs 확인' },
};

const args = process.argv.slice(2);
const showAll = args.includes('--all');
const jsonIdx = args.indexOf('--json');
const jsonPath = jsonIdx >= 0 ? args[jsonIdx + 1] : null;

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('dist/ 가 없습니다. 먼저 npm run build 를 실행하세요.');
  process.exit(1);
}

const findings = [];
const report = (rule, url, detail = '') => findings.push({ rule, url, detail });

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
const len = (s) => [...s].length;

// ── 1. 빌드된 페이지 수집 ──────────────────────────────────
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === '_astro') continue;
      walk(p, out);
    } else if (name === 'index.html') out.push(p);
  }
  return out;
}

const pages = new Map(); // path ("/tools/x/") -> html
for (const file of walk(DIST)) {
  const rel = relative(DIST, file).split(sep).join('/');
  const path = '/' + rel.replace(/index\.html$/, '');
  pages.set(path, readFileSync(file, 'utf8'));
}

// _redirects 의 출발 경로는 유효한 링크 대상으로 인정
const redirectSources = new Set();
if (existsSync(join(DIST, '_redirects'))) {
  for (const line of readFileSync(join(DIST, '_redirects'), 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    redirectSources.add(t.split(/\s+/)[0]);
  }
}

// ── 2. sitemap 검사 ───────────────────────────────────────
const sitemapXml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const sitemapPaths = new Set();
for (const block of sitemapXml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
  const loc = decode(block.match(/<loc>([\s\S]*?)<\/loc>/)?.[1] ?? '');
  const freq = block.match(/<changefreq>([\s\S]*?)<\/changefreq>/)?.[1]?.trim();
  if (freq && !VALID_CHANGEFREQ.has(freq)) report('sitemap-changefreq', loc, `"${freq}"`);
  if (!loc.startsWith(SITE + '/') || !loc.endsWith('/')) {
    report('sitemap-invalid-url', loc);
    continue;
  }
  const path = loc.slice(SITE.length);
  if (sitemapPaths.has(path)) report('sitemap-duplicate', loc);
  sitemapPaths.add(path);
  if (!pages.has(path)) report('sitemap-no-page', loc);
}

// ── 3. 페이지별 검사 ──────────────────────────────────────
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1];
const metaContent = (html, key, val) => {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if ((attr(tag, key) ?? '').toLowerCase() === val) return decode(attr(tag, 'content') ?? '');
  }
  return undefined;
};

for (const [path, html] of pages) {
  const url = SITE + path;
  const robots = (metaContent(html, 'name', 'robots') ?? '').toLowerCase();
  const noindex = robots.includes('noindex');
  const isContent = CONTENT_PREFIXES.some((p) => path.startsWith(p) && path !== p);

  if (path === '/404/') continue;
  if (!noindex && !sitemapPaths.has(path)) report('page-not-in-sitemap', url);
  if (noindex && sitemapPaths.has(path)) report('noindex-in-sitemap', url);

  // canonical
  const canonTag = (html.match(/<link\b[^>]*rel="canonical"[^>]*>/i) ?? [])[0];
  const canonical = canonTag ? attr(canonTag, 'href') : undefined;
  if (!canonical) report('canonical-missing', url);
  else if (!noindex && canonical !== url) report('canonical-mismatch', url, canonical);

  // title / description
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
  if (!title) report('title-missing', url);
  else {
    if (len(title) > TITLE_MAX) report('title-too-long', url, `${len(title)}자: ${title}`);
    if (isContent && !/20\d{2}/.test(title)) report('title-no-year', url, title);
  }
  const desc = metaContent(html, 'name', 'description');
  if (!desc) report('description-missing', url);
  else if (len(desc) < DESC_MIN) report('description-too-short', url, `${len(desc)}자`);
  else if (len(desc) > DESC_MAX) report('description-too-long', url, `${len(desc)}자`);

  // H1
  const h1 = (html.match(/<h1\b/gi) ?? []).length;
  if (h1 !== 1) report('h1-count', url, `${h1}개`);

  // OG 이미지
  const og = metaContent(html, 'property', 'og:image');
  if (og && og.startsWith(SITE + '/')) {
    const ogPath = og.slice(SITE.length);
    if (!existsSync(join(DIST, decodeURIComponent(ogPath)))) report('og-image-missing-file', url, ogPath);
    if (PLACEHOLDER_OG.includes(ogPath)) report('og-image-placeholder', url, ogPath);
    else if (ogPath === '/og/og-home.png' && path !== '/') report('og-image-default', url);
  }

  // 내부 링크
  const seen = new Set();
  for (const tag of html.match(/<a\b[^>]*>/gi) ?? []) {
    let href = attr(tag, 'href');
    if (!href) continue;
    href = decode(href);
    if (href.startsWith(SITE)) href = href.slice(SITE.length) || '/';
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const target = href.split('#')[0].split('?')[0];
    if (!target || seen.has(target)) continue;
    seen.add(target);

    if (extname(target)) {
      if (!existsSync(join(DIST, decodeURIComponent(target)))) report('broken-internal-link', url, href);
      continue;
    }
    const withSlash = target.endsWith('/') ? target : target + '/';
    if (!target.endsWith('/') && !redirectSources.has(target)) report('link-no-trailing-slash', url, href);
    if (!pages.has(decodeURIComponent(withSlash)) && !redirectSources.has(target)) {
      report('broken-internal-link', url, href);
    }
  }
}

// ── 4. 결과 출력 ──────────────────────────────────────────
const byRule = new Map(Object.keys(RULES).map((r) => [r, []]));
for (const f of findings) byRule.get(f.rule).push(f);

const isCI = !!process.env.GITHUB_ACTIONS;
let errorCount = 0;
let warnCount = 0;

console.log(`SEO 검사: 페이지 ${pages.size}개, sitemap URL ${sitemapPaths.size}개\n`);
for (const level of ['error', 'warn']) {
  for (const [rule, list] of byRule) {
    const def = RULES[rule];
    if (def.level !== level || list.length === 0) continue;
    if (level === 'error') errorCount += list.length;
    else warnCount += list.length;
    const mark = level === 'error' ? '❌ ERROR' : '⚠️  WARN ';
    console.log(`${mark} [${rule}] ${def.label} — ${list.length}건`);
    const shown = showAll ? list : list.slice(0, EXAMPLES_PER_RULE);
    for (const f of shown) console.log(`    ${f.url}${f.detail ? `  →  ${f.detail}` : ''}`);
    if (shown.length < list.length) console.log(`    … 외 ${list.length - shown.length}건 (--all 로 전체 보기)`);
    if (isCI && level === 'error') {
      for (const f of list.slice(0, 50)) console.log(`::error title=SEO ${rule}::${f.url} ${f.detail}`);
    }
    console.log('');
  }
}

if (jsonPath) {
  writeFileSync(jsonPath, JSON.stringify({ pages: pages.size, rules: RULES, findings }, null, 2));
  console.log(`전체 결과 저장: ${jsonPath}`);
}

console.log(`요약: 오류 ${errorCount}건, 경고 ${warnCount}건`);
if (errorCount > 0) {
  console.log('오류 등급 위반이 있어 실패 처리합니다.');
  process.exit(1);
}
console.log('SEO 검사 통과 (경고는 참고용)');
