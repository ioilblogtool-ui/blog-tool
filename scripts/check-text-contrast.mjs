// 글자색(color)에 흰 바탕 대비 4.5:1 미만인 색을 직접 쓰면 실패한다.
// 흐린 설명 글자는 var(--color-text-muted)를 쓴다.
// 어두운 바탕 위의 밝은 글자는 같은 줄에 "어두운 바탕" 주석을 달면 통과한다.
// 실행: node scripts/check-text-contrast.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIN = 4.5;
// 이보다 밝은 색은 흰 바탕에서 아예 읽히지 않아 어두운 바탕용으로 본다.
const LIGHT_ONLY = 1.9;
const ALLOW = "어두운 바탕";

const luminance = (hex) => {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((x) => x + x).join("");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(scss|astro)$/.test(entry.name)) files.push(full);
  }
};
walk(path.join(root, "src"));

const problems = [];
for (const file of files) {
  fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
    if (line.includes(ALLOW)) return;
    for (const m of line.matchAll(/(?:^|[\s;{"'])color:\s*(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})(?![0-9a-fA-F])/g)) {
      const ratio = 1.05 / (luminance(m[1]) + 0.05);
      if (ratio >= LIGHT_ONLY && ratio < MIN) {
        problems.push(`${path.relative(root, file).replace(/\\/g, "/")}:${i + 1} ${m[1]} (흰 바탕 ${ratio.toFixed(2)}:1)`);
      }
    }
  });
}

if (problems.length) {
  console.error(`글자색 대비 부족 ${problems.length}건 (기준 ${MIN}:1)`);
  problems.forEach((p) => console.error(`  - ${p}`));
  process.exit(1);
}
console.log(`글자색 대비 검사 통과: 파일 ${files.length}개`);
