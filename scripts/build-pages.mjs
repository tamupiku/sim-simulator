import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const env = { ...process.env, SIM_STATIC_EXPORT: "1" };
const site = env.NEXT_PUBLIC_SITE_URL?.trim();
if (site) {
  const url = new URL(site);
  if (
    url.protocol !== "https:" ||
    url.href !== url.origin + "/" ||
    ["localhost", "example.com", "127.0.0.1", "[::1]"].includes(url.hostname)
  ) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL に本番トップの HTTPS URL を指定してください。",
    );
  }
  env.NEXT_PUBLIC_SITE_URL = url.href;
}

const build = spawnSync(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "build", "--webpack"],
  {
    env,
    stdio: "inherit",
  },
);
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

const html = readFileSync("out/index.html", "utf8");
if (!html.includes("SIMくらべ") || !html.includes("お問い合わせフォーム")) {
  throw new Error("公開用 HTML の確認に失敗しました。");
}
writeFileSync(
  "out/_headers",
  [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: no-referrer",
    "  X-Frame-Options: DENY",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
    ...(!site || (env.CF_PAGES_BRANCH && env.CF_PAGES_BRANCH !== "main")
      ? ["  X-Robots-Tag: noindex"]
      : []),
    "",
  ].join("\n"),
);
