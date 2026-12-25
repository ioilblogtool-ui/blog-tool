/**
 * 상세 안내(SeoContent) 검사 — 빌드 후 실행.
 * - FAQ 가 있는 페이지에는 FAQ 스키마가 정확히 하나만 있어야 한다.
 * - 활용 방법 목록은 한 번만, 같은 문장 없이 나와야 한다.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const files = readdirSync('dist', { recursive: true }).filter((f) => String(f).endsWith('index.html'));
const errors = [];
let checked = 0;

for (const file of files) {
  const html = readFileSync(join('dist', String(file)), 'utf8');
  if (!html.includes('seo-content--guide')) continue;
  checked += 1;
  const jsonLd = (html.match(/"@type":\s*"FAQPage"/g) ?? []).length;
  const micro = (html.match(/itemtype="https:\/\/schema\.org\/FAQPage"/g) ?? []).length;
  if (/id="faq"/.test(html) && jsonLd + micro !== 1) errors.push(`${file}: FAQ 스키마 ${jsonLd + micro}개 (JSON-LD ${jsonLd}, 마이크로데이터 ${micro})`);

  const usage = html.split('<h2 class="panel__title">이렇게 활용하세요</h2>');
  if (usage.length > 2) errors.push(`${file}: 활용 방법이 ${usage.length - 1}번 나옴`);
  if (usage.length === 2) {
    const items = [...usage[1].split('</ul>')[0].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
    if (!items.length) errors.push(`${file}: 활용 방법 목록이 비어 있음`);
    if (new Set(items).size !== items.length) errors.push(`${file}: 활용 방법에 같은 문장이 반복됨`);
  }
}

if (!checked) errors.push('검사한 페이지가 없음 — 먼저 빌드하세요');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`상세 안내 ${checked}개 페이지: FAQ 스키마 중복·누락 없음, 활용 방법 반복 없음`);
