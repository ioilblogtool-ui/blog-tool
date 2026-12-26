import { defineConfig } from "astro/config";
import scriptVersion from "./scripts/script-version.mjs";

export default defineConfig({
  site: "https://bigyocalc.com",
  trailingSlash: "always",
  integrations: [scriptVersion()],
});
