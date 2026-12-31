// @ts-check
import { defineConfig } from "astro/config";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

/* Your own content lives in my/, which Git ignores. Without it the page is built from example/. */
const me = existsSync(new URL("./my/content.ts", import.meta.url))
  ? "my"
  : "example";
console.log(`Content from ${me}/`);
const { site } = await import(`./${me}/content.ts`);

export default defineConfig({
  site: site.url,
  devToolbar: { enabled: false },
  vite: {
    resolve: {
      alias: { "@me": fileURLToPath(new URL(`./${me}`, import.meta.url)) },
    },
  },
});
