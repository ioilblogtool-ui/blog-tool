// 12px(0.75rem)보다 작은 글자 크기를 막는다. 휴대폰에서 읽기 어렵다.
import fs from 'node:fs';
import path from 'node:path';

const MIN = 12;
const targets = [['src', /\.(scss|css|astro|ts)$/], ['public/scripts', /\.js$/]];
const pattern = /(?:font-size|--text-[\w-]+-size)\s*:\s*(\d*\.?\d+)(px|rem)(?![\w.])/g;
const problems = [];

for (const [root, extension] of targets) {
  for (const entry of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !extension.test(entry.name)) continue;
    const file = path.join(entry.parentPath ?? entry.path, entry.name);
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
      for (const [text, size, unit] of line.matchAll(pattern)) {
        const px = unit === 'px' ? Number(size) : Number(size) * 16;
        // 0 은 글자를 일부러 숨기는 용도라 제외한다.
        if (px > 0 && px < MIN) problems.push(`${file}:${index + 1} ${text}`);
      }
    });
  }
}

if (problems.length) {
  console.error(`12px보다 작은 글자 ${problems.length}곳:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('글자 크기 검사 통과: 12px 미만 없음');
