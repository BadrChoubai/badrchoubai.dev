import { bindings, defineConfig } from "cf/config";

export default defineConfig((ctx) => ({
  worker: {
    name: "bookshelf",
    compatibilityDate: "2025-11-11",
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    workersDev: false,
    observability: {
      enabled: true,
    },
    domains: ["bookshelf.badrchoubai.dev"],
    env: {
      API_URL: bindings.text(
        process.env.API_URL ?? "https://bookshelf-api-t03qxg.fly.dev",
      ),
      IMAGES: bindings.images({}),
      // Values stay in .dev.vars locally and in Cloudflare's secret storage.
      // Development requires M2M; --mode legacy swaps those bindings for API_TOKEN.
      // Production declares both so all existing bindings are retained.
      ...(ctx.mode === "development" ? {} : { API_TOKEN: bindings.secret() }),
      ...(ctx.mode === "legacy"
        ? {}
        : {
            BOOKSHELF_AUTH0_DOMAIN: bindings.secret(),
            BOOKSHELF_API_CLIENT_ID: bindings.secret(),
            BOOKSHELF_API_CLIENT_SECRET: bindings.secret(),
            BOOKSHELF_API_AUDIENCE: bindings.secret(),
          }),
    },
  },
}));
