import { defineConfig } from "astro/config";
import scriptVersion from "./scripts/script-version.mjs";
import shareImage from "./scripts/share-image.mjs";

export default defineConfig({
  site: "https://bigyocalc.com",
  trailingSlash: "always",
  // Astro 7 기본값('jsx')은 줄바꿈으로 띄운 글자 사이 공백을 없앤다
  compressHTML: true,
  // 기본값으로 두면 오래된 브라우저용 CSS 가 빠진다. chrome88 보다 낮추면 :is() 를 옛 문법으로도 써서 우선순위가 바뀐다
  vite: { build: { cssTarget: ["chrome88", "edge88", "firefox78", "safari14"] } },
  integrations: [scriptVersion(), shareImage()],
});
