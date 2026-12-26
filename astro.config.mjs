import { defineConfig } from "astro/config";
import scriptVersion from "./scripts/script-version.mjs";
import shareImage from "./scripts/share-image.mjs";

export default defineConfig({
  site: "https://bigyocalc.com",
  trailingSlash: "always",
  integrations: [scriptVersion(), shareImage()],
});
