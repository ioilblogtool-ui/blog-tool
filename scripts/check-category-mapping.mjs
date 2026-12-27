/**
 * 등록 검사 (npm run check:mapping)
 *
 * 계산기는 src/data/tools.ts, 리포트는 src/data/reports.ts 한 곳에만 등록한다.
 * 홈·목록 페이지·검색은 이 두 파일을 읽는다. 분류 이름은 src/data/categories.ts 에 있다.
 *   - 페이지 파일과 등록이 서로 짝이 맞는지
 *   - 같은 페이지를 두 번 등록하지 않았는지
 *   - 분류가 정해진 이름인지
 */
import { readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';

// src/data 끼리는 확장자 없이 import 하므로 Node 가 못 찾으면 .ts 를 붙여 다시 찾는다.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (error.code !== 'ERR_MODULE_NOT_FOUND' || !specifier.startsWith('.')) throw error;
      return nextResolve(`${specifier}.ts`, context);
    }
  },
});

const { tools } = await import('../src/data/tools.ts');
const { reports } = await import('../src/data/reports.ts');
const { TOOL_CATEGORIES, REPORT_CATEGORIES } = await import('../src/data/categories.ts');

const problems = [];
function check(folder, file, entries, categories) {
  const pages = new Set(readdirSync(`src/pages/${folder}`)
    .filter((name) => name.endsWith('.astro') && name !== 'index.astro')
    .map((name) => name.slice(0, -'.astro'.length)));
  const slugs = new Set();
  for (const { slug, category } of entries) {
    if (slugs.has(slug)) problems.push(`${file}: ${slug} 를 두 번 등록함`);
    slugs.add(slug);
    if (!pages.has(slug)) problems.push(`${file}: ${slug} 의 페이지(src/pages/${folder}/${slug}.astro)가 없음`);
    if (!Object.hasOwn(categories, category)) problems.push(`${file}: ${slug} 의 분류 "${category}" 가 categories.ts 에 없음`);
  }
  for (const page of pages) if (!slugs.has(page)) problems.push(`${file}: src/pages/${folder}/${page}.astro 가 등록되지 않아 목록과 검색에 나오지 않음`);
}
check('tools', 'src/data/tools.ts', tools, TOOL_CATEGORIES);
check('reports', 'src/data/reports.ts', reports, REPORT_CATEGORIES);

if (problems.length) {
  console.error(`등록 검사 실패 ${problems.length}건\n${problems.map((text) => `- ${text}`).join('\n')}`);
  process.exit(1);
}
console.log(`✅ 등록 확인 — 계산기 ${tools.length}개, 리포트 ${reports.length}개`);
