import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "www",
    compatibilityDate: "2025-11-11",
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    workersDev: false,
    observability: {
      enabled: true,
    },
    domains: ["badrchoubai.dev", "www.badrchoubai.dev"],
    env: {
      IMAGES: bindings.images({}),
    },
  },
});
