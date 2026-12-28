/**
 * 실제 사이트의 사이트맵 주소를 모두 열어 구글 색인을 막는 문제가 있는지 확인한다. 약 30초 걸린다.
 *
 * 사용: node scripts/measure-live-seo.mjs
 * 실제 사이트에 요청하므로 PR 검사(check-*.mjs)에는 넣지 않는다. 배포 뒤나 색인 수가 바뀌었을 때 직접 돌린다.
 */
import { NOINDEX_PATHS } from '../src/data/noindexPaths.ts';

const ORIGIN = 'https://bigyocalc.com';
const CORE = [
  'salary', 'retirement', 'four-insurance-calculator', 'national-pension-calculator', 'unemployment-benefit-calculator',
  'year-end-tax-refund-calculator', 'parental-leave-pay', 'minimum-wage-2027', 'bonus-after-tax-calculator',
  'overtime-pay-calculator', 'health-insurance-premium-calculator', 'capital-gains-tax-calculator',
  'real-estate-acquisition-tax', 'gift-tax-calculator', 'jeonwolse-conversion', 'jeonse-vs-wolse-calculator',
  'loan-refinancing-calculator', 'apt-cheonyak-gajum-calculator', 'dca-investment-calculator', 'fire-calculator',
].map((slug) => `/tools/${slug}/`);

async function get(url) {
  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
    return { status: response.status, to: response.headers.get('location'), robots: response.headers.get('x-robots-tag') ?? '', html: await response.text() };
  } catch (error) {
    return { status: `응답 없음(${error.message})`, to: null, robots: '', html: '' };
  }
}

const attribute = (html, tag, key, name) => {
  const found = html.match(new RegExp(`<${tag}\\b[^>]*\\b${key}[^>]*>`, 'i'))?.[0] ?? '';
  return found.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1] ?? '';
};

const sitemap = await get(`${ORIGIN}/sitemap.xml`);
const urls = [...sitemap.html.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
if (sitemap.status !== 200 || !urls.length) {
  console.error(`사이트맵을 읽지 못했습니다: ${sitemap.status}`);
  process.exit(1);
}

const problems = [];
const linkedFrom = new Map();
const queue = [...urls];
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) {
    const url = queue.shift();
    const page = await get(url);
    const canonical = attribute(page.html, 'link', 'rel="canonical"', 'href');
    const robots = attribute(page.html, 'meta', 'name="robots"', 'content');
    if (page.status !== 200) problems.push(`${url} 응답 ${page.status}${page.to ? ` → ${page.to}` : ''}`);
    else if (canonical !== url) problems.push(`${url} canonical이 다름: ${canonical || '없음'}`);
    if (/noindex/i.test(`${robots} ${page.robots}`)) problems.push(`${url} 사이트맵에 있는데 noindex`);
    const paths = new Set([...page.html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)/g)].map((match) => match[1]));
    for (const path of paths) {
      if (ORIGIN + path !== url) linkedFrom.set(path, (linkedFrom.get(path) ?? 0) + 1);
    }
  }
}));

for (const [url, status, to] of [
  ['http://bigyocalc.com/', 301, `${ORIGIN}/`],
  ['https://www.bigyocalc.com/', 301, `${ORIGIN}/`],
  [`${ORIGIN}/tools/salary`, 301, '/tools/salary/'],
  [`${ORIGIN}/no-such-page/`, 404, null],
]) {
  const page = await get(url);
  if (page.status !== status || page.to !== to) problems.push(`${url} 응답 ${page.status} → ${page.to} (기대 ${status} → ${to})`);
}

// Cloudflare 기본 주소로 열리는 같은 사이트는 검색에서 빠져 있어야 한다 (public/_headers)
const mirror = await get('https://blog-tool-ciw.pages.dev/tools/salary/');
if (mirror.status === 200 && !/noindex/i.test(mirror.robots)) problems.push('blog-tool-ciw.pages.dev 가 검색에서 빠지지 않음');

// 스크립트를 오래 저장하면 배포 직후 방문자의 계산기가 멈출 수 있다 (public/_headers)
const scriptCache = (await fetch('https://bigyocalc.com/scripts/url-state.js', { method: 'HEAD' })).headers.get('cache-control') ?? '';
if (!scriptCache.includes('no-cache')) problems.push(`스크립트 캐시 설정이 ${scriptCache || '없음'}`);

// 색인에서 뺀 페이지가 절반 넘는 페이지에 걸려 있으면 메뉴나 바닥글에 남은 것이다
for (const path of NOINDEX_PATHS) {
  const count = linkedFrom.get(path) ?? 0;
  if (count > urls.length / 2) problems.push(`${path} 색인에서 뺐는데 ${count}개 페이지에서 링크`);
}

console.log(`사이트맵 ${urls.length}개, 문제 ${problems.length}개`);
problems.forEach((problem) => console.log(`- ${problem}`));
console.log('\n핵심 계산기를 링크한 페이지 수');
CORE.map((path) => [linkedFrom.get(path) ?? 0, path]).sort((a, b) => a[0] - b[0]).forEach(([count, path]) => console.log(`${String(count).padStart(4)}  ${path}`));
process.exit(problems.length ? 1 : 0);
