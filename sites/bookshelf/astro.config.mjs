// @ts-check
import { defineConfig } from "astro/config";

import cloudflare from "@astrojs/cloudflare";
import { unified } from "@astrojs/markdown-remark";

import sitemap from "@astrojs/sitemap";

import remarkFlags from "./src/remark-flags.ts";

// https://astro.build/config
export default defineConfig({
  site: "https://bookshelf.badrchoubai.dev",
  output: "server",
  compressHTML: true,
  server: { port: 4322 },
  adapter: cloudflare({
    // This page is server-rendered, so build-time-only optimization would pass
    // the original image through. Transform and cache it with the IMAGES binding.
    imageService: "cloudflare-binding",
    // Debugger port; each site needs its own so `npm run dev` can start them together
    inspectorPort: 9230,
  }),

  integrations: [sitemap()],

  // `> [!yellow]` blockquotes in book notes become coloured flags
  markdown: { processor: unified({ remarkPlugins: [remarkFlags] }) },
});
