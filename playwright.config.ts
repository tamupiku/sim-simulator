import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  use: {
    channel: process.env.BROWSER_CHANNEL || "msedge",
    baseURL: "http://127.0.0.1:3127",
  },
  webServer: {
    command:
      process.env.TEST_STATIC === "1"
        ? "node scripts/preview-pages.mjs"
        : "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3127",
    url: "http://127.0.0.1:3127",
    timeout: 90000,
  },
});
