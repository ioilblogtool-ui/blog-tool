// 다른 페이지로 합친 주소(public/_redirects)가 제대로 정리됐는지 빌드 결과로 확인한다.
//   npm run build && node scripts/check-merged-pages.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const errors = [];
const rules = readFileSync('public/_redirects', 'utf8').split(/\r?\n/)
  .map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
  .map((line) => line.split(/\s+/));
const slash = (path) => (path.endsWith('/') ? path : `${path}/`);
// 끝 슬래시만 붙이는 규칙은 합친 페이지가 아니다
const merged = rules.filter(([from, to]) => slash(from) !== slash(to));
const sources = new Set(merged.map(([from]) => from));
const pages = new Set(merged.map(([from]) => slash(from)));
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const pageOf = (path) => `dist${path}index.html`;

for (const [from, to, status] of merged) {
  const [target, hash] = to.split('#');
  if (status !== '301') errors.push(`${from}: 301 이 아님`);
  if (from.includes('*')) errors.push(`${from}: 와일드카드 금지`);
  if (pages.has(target)) errors.push(`${from}: 합쳐진 페이지로 다시 보냄`);
  if (!existsSync(pageOf(target))) { errors.push(`${from}: 대상 페이지 없음 ${target}`); continue; }
  const html = readFileSync(pageOf(target), 'utf8');
  if (hash && !html.includes(`id="${hash}"`)) errors.push(`${from}: 대상에 #${hash} 없음`);
  if (/<meta name="robots" content="noindex/.test(html)) errors.push(`${from}: 대상이 noindex`);
  if (!sitemap.includes(`bigyocalc.com${target}</loc>`)) errors.push(`${from}: 대상이 sitemap 에 없음`);
}
for (const page of pages) {
  if (!sources.has(page) || !sources.has(page.slice(0, -1))) errors.push(`${page}: 슬래시 있는 주소와 없는 주소가 모두 필요`);
  if (existsSync(pageOf(page))) errors.push(`${page}: 페이지가 아직 있음`);
  if (sitemap.includes(`bigyocalc.com${page}</loc>`)) errors.push(`${page}: sitemap 에 남음`);
}

// 내부 링크는 새 주소로 바로 가야 한다
// 이름이 더 긴 다른 주소(parental-leave 와 parental-leave-pay)는 옛 주소로 보지 않는다
const links = [...pages].map((page) => [page, new RegExp(`${page.slice(0, -1)}(?![\\w-])`)]);
const files = readdirSync('dist', { recursive: true }).map(String).filter((file) => /\.(html|js)$/.test(file));
for (const file of files) {
  const text = readFileSync(`dist/${file}`, 'utf8');
  for (const [page, link] of links) if (link.test(text)) errors.push(`${file}: 옛 주소 ${page} 링크가 남음`);
}

if (errors.length > 0) {
  console.error(`합친 페이지 검사 실패 ${errors.length}건`);
  errors.slice(0, 40).forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
console.log(`합친 페이지 검사 통과 (${pages.size}개 주소, 파일 ${files.length}개 확인)`);
