/**
 * 로고에서 파생되는 이미지를 한 번에 만든다.
 *   favicon.svg / favicon-dark.svg / favicon.ico / favicon-96x96.png
 *   apple-touch-icon.png / web-app-manifest-*.png
 *   og/og-home.svg·png, og-default.svg·png
 *
 * 실행: node scripts/generate-brand-assets.mjs
 * 공유 이미지 글자 때문에 Pretendard 글꼴이 설치된 환경에서 실행해야 한다.
 * 로고 모양과 사용 기준: docs/design/202612/brand-design-renewal-design.md 5번
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const PUBLIC = join(import.meta.dirname, '..', 'public');
const save = (name, data) => {
  writeFileSync(join(PUBLIC, name), data);
  console.log(`생성: public/${name}`);
};

const BRAND = '#0F6E56';
const GAP = '#7FB5A5';
const INK = '#14201C';
const MUTED = '#55635E';
const BASE = '#A9BBB4';
const GROUND = '#F5F8F6';

// 파비콘 전용: 16칸 격자에 맞춘 막대 두 개. 헤더 로고를 줄인 것이 아니다.
const favicon = (bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16"><rect width="16" height="16" rx="2" fill="${bg}"/><path fill="#fff" d="M3 8h4v5H3zM9 3h4v10H9z"/></svg>\n`;

// 헤더 로고와 같은 그림 (32칸 격자). 짧은 막대 위의 옅은 초록이 '차이'.
const bars = `<path fill="${GAP}" d="M7 7h8v8H7z"/><path fill="#fff" d="M7 15h8v10H7zM17 7h8v18h-8z"/>`;
// 앱 아이콘: 운영체제가 모서리를 깎으므로 바탕을 꽉 채우고 그림을 가운데 안전 영역에 둔다.
const appIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="512" height="512"><rect width="32" height="32" fill="${BRAND}"/><g transform="translate(16 16) scale(.86) translate(-16 -16)">${bars}</g></svg>`;

// width/height 를 바꿔 벡터 상태에서 원하는 크기로 그린다.
const sized = (svg, size) => Buffer.from(svg.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`));
const png = (svg, size) => sharp(sized(svg, size)).png({ compressionLevel: 9 }).toBuffer();

function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((x) => x.data)]);
}

const text = (x, y, size, weight, fill, value, extra = '') =>
  `<text x="${x}" y="${y}" font-family="Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${value}</text>`;

// 기본 공유 이미지. 오래되면 틀리는 숫자(계산기 개수 등)는 넣지 않는다.
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="${GROUND}"/>
  <svg x="72" y="64" width="64" height="64" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${BRAND}"/>${bars}</svg>
  ${text(156, 111, 42, 700, INK, '비교계산소', 'letter-spacing="-1.2"')}
  ${text(68, 268, 84, 700, INK, '숫자로 더 잘', 'letter-spacing="-2.5"')}
  ${text(68, 372, 84, 700, INK, '판단하세요', 'letter-spacing="-2.5"')}
  ${text(72, 440, 30, 500, MUTED, '연봉 · 성과급 · 육아휴직 · 부동산 · 투자', 'letter-spacing="-0.5"')}
  ${text(72, 560, 28, 600, BRAND, 'bigyocalc.com')}
  <rect x="690" y="64" width="438" height="502" rx="20" fill="#fff" stroke="#D5DDDA" stroke-width="2"/>
  ${text(734, 132, 28, 600, MUTED, '지금')}
  <rect x="734" y="156" width="210" height="64" fill="${BASE}"/>
  ${text(734, 296, 28, 600, MUTED, '바꾼 뒤')}
  <rect x="734" y="320" width="210" height="64" fill="${BASE}"/>
  <rect x="944" y="320" width="140" height="64" fill="${BRAND}"/>
  <path d="M944 410v14h140v-14" fill="none" stroke="${BRAND}" stroke-width="3"/>
  ${text(1014, 484, 44, 700, BRAND, '차이', 'text-anchor="middle" letter-spacing="-1"')}
</svg>
`;

save('favicon.svg', favicon(BRAND));
// 어두운 탭에서는 바탕이 묻히지 않도록 밝은 초록을 쓴다.
save('favicon-dark.svg', favicon('#1D9E75'));
save('favicon.ico', ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(favicon(BRAND), size) })))));
save('favicon-96x96.png', await png(favicon(BRAND), 96));
save('apple-touch-icon.png', await png(appIcon, 180));
for (const size of [192, 512]) save(`web-app-manifest-${size}x${size}.png`, await png(appIcon, size));
const ogPng = await sharp(Buffer.from(og)).png({ palette: true, compressionLevel: 9 }).toBuffer();
for (const name of ['og/og-home', 'og-default']) {
  save(`${name}.svg`, og);
  save(`${name}.png`, ogPng);
}
